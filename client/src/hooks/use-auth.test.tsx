import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor, act } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { useAuth } from "./use-auth";
import { storage } from "@/lib/local-storage-adapter";
import { isDemoMode, setDemoMode } from "@/lib/backend";

const toast = vi.hoisted(() => vi.fn());
const api = vi.hoisted(() => ({
  getCurrentUser: vi.fn(),
  login: vi.fn(),
  register: vi.fn(),
  resetPassword: vi.fn(),
  logout: vi.fn(),
  deleteAccount: vi.fn(),
}));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast }) }));
vi.mock("@/lib/api-client", () => ({ api }));

const jane = { id: "jane", email: "jane@example.com", firstName: "Jane" };
let queryClient: QueryClient;

async function open() {
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(() => useAuth(), { wrapper });
  await waitFor(() => expect(result.current.isLoading).toBe(false));
  // Something another person might have loaded in this browser.
  queryClient.setQueryData(["/api/conversations"], ["private"]);
  return result;
}
const loaded = () => queryClient.getQueryData(["/api/conversations"]);

beforeEach(() => {
  vi.resetAllMocks();
  storage.resetAllData();
  setDemoMode(false);
  api.getCurrentUser.mockResolvedValue(null);
});

describe("useAuth", () => {
  it("signs in and forgets what was loaded before", async () => {
    api.login.mockResolvedValue(jane);
    const result = await open();
    expect(result.current.user).toBeNull();
    await act(() => result.current.loginMutation.mutateAsync({ email: "a", password: "b" }));
    await waitFor(() => expect(result.current.user).toEqual(jane));
    expect(loaded()).toBeUndefined();
  });

  it("shows why a sign-in failed", async () => {
    api.login.mockRejectedValue(new Error("Your account is waiting for approval."));
    const result = await open();
    await act(async () => result.current.loginMutation.mutate({ email: "a", password: "b" }));
    await waitFor(() =>
      expect(toast).toHaveBeenCalledWith(
        expect.objectContaining({ description: "Your account is waiting for approval." })
      )
    );
    expect(result.current.user).toBeNull();
  });

  it("does not sign in after an account request", async () => {
    const result = await open();
    await act(() =>
      result.current.registerMutation.mutateAsync({
        email: "new@example.com",
        password: "a fictional passphrase",
        firstName: "New",
        acceptPrivacy: true,
      })
    );
    expect(result.current.user).toBeNull();
  });

  it("signs out on the server and forgets what was loaded", async () => {
    api.getCurrentUser.mockResolvedValue(jane);
    const result = await open();
    await act(() => result.current.logoutMutation.mutateAsync());
    expect(api.logout).toHaveBeenCalled();
    await waitFor(() => expect(result.current.user).toBeNull());
    expect(loaded()).toBeUndefined();
  });

  it("says so when signing out fails, because the session is still open", async () => {
    api.getCurrentUser.mockResolvedValue(jane);
    api.logout.mockRejectedValue(new Error("offline"));
    const result = await open();
    await act(async () => result.current.logoutMutation.mutate());
    await waitFor(() =>
      expect(toast).toHaveBeenCalledWith(
        expect.objectContaining({ title: "You are still signed in" })
      )
    );
    expect(result.current.user).toEqual(jane);
  });

  it("enters the demo without the server and returns to the real account", async () => {
    api.getCurrentUser.mockResolvedValue(jane);
    const result = await open();
    await act(() => result.current.demoMutation.mutateAsync("supporter"));
    await waitFor(() => expect(result.current.user?.firstName).toBe("Alex"));
    expect(isDemoMode()).toBe(true);
    expect(loaded()).toBeUndefined();
    await act(() => result.current.logoutMutation.mutateAsync());
    expect(api.logout).not.toHaveBeenCalled();
    expect(isDemoMode()).toBe(false);
    await waitFor(() => expect(result.current.user).toEqual(jane));
  });

  it("clears everything after deleting the account", async () => {
    api.getCurrentUser.mockResolvedValue(jane);
    const result = await open();
    await act(() => result.current.deleteAccountMutation.mutateAsync("my passphrase"));
    await waitFor(() => expect(result.current.user).toBeNull());
    expect(loaded()).toBeUndefined();
  });
});
