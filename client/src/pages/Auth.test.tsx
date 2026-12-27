import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Auth from "./Auth";
const auth = vi.hoisted(() => ({
  user: null,
  loginMutation: { mutate: vi.fn(), isPending: false },
  registerMutation: { mutate: vi.fn(), isPending: false, isSuccess: false },
  resetMutation: { mutate: vi.fn(), isPending: false },
}));
vi.mock("@/hooks/use-auth", () => ({ useAuth: () => auth }));
beforeEach(() => {
  // The checkbox measures itself, which jsdom does not support.
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  );
  vi.clearAllMocks();
  auth.loginMutation.isPending = false;
  auth.registerMutation.isSuccess = false;
});
describe("Auth page", () => {
  it("submits credentials from the real login form", async () => {
    const user = userEvent.setup();
    render(<Auth />);
    await user.type(screen.getByLabelText("Email"), "reader@example.com");
    await user.type(screen.getByLabelText("Password"), "Secret123!");
    await user.click(screen.getByRole("button", { name: "Login" }));
    await waitFor(() =>
      expect(auth.loginMutation.mutate).toHaveBeenCalledWith({
        email: "reader@example.com",
        password: "Secret123!",
      })
    );
  });
  it("needs complete details and the privacy notice before asking for an account", async () => {
    const user = userEvent.setup();
    render(<Auth />);
    await user.click(screen.getByRole("tab", { name: "Register" }));
    await user.type(screen.getByLabelText("Email"), "new@example.com");
    await user.type(screen.getByLabelText("Password"), "too short");
    await user.click(screen.getByRole("button", { name: "Request Account" }));
    expect(await screen.findByText("Use at least 12 characters")).toBeInTheDocument();
    expect(screen.getByText("Enter your first name")).toBeInTheDocument();
    expect(screen.getByText("Please read and accept the privacy notice")).toBeInTheDocument();
    expect(auth.registerMutation.mutate).not.toHaveBeenCalled();
    await user.type(screen.getByLabelText("Password"), " but longer now");
    await user.type(screen.getByLabelText("First Name"), "Jane");
    await user.type(screen.getByLabelText("Last Name"), "Doe");
    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: "Request Account" }));
    await waitFor(() =>
      expect(auth.registerMutation.mutate).toHaveBeenCalledWith({
        email: "new@example.com",
        password: "too short but longer now",
        firstName: "Jane",
        lastName: "Doe",
        acceptPrivacy: true,
      })
    );
  });
  it("explains approval after an account request", async () => {
    auth.registerMutation.isSuccess = true;
    render(<Auth />);
    await userEvent.click(screen.getByRole("tab", { name: "Register" }));
    expect(screen.getByRole("status")).toHaveTextContent("An administrator approves each account");
  });
  it("changes a forgotten password with a code and returns to login", async () => {
    auth.resetMutation.mutate.mockImplementation((_data, { onSuccess }) => onSuccess());
    const user = userEvent.setup();
    render(<Auth />);
    await user.click(screen.getByRole("button", { name: "Forgot your password?" }));
    await user.type(screen.getByLabelText("Email"), "reader@example.com");
    await user.type(screen.getByLabelText("Reset code"), "ABCD-EFGH");
    await user.type(screen.getByLabelText("New password"), "a brand new passphrase");
    await user.click(screen.getByRole("button", { name: "Change Password" }));
    expect(await screen.findByRole("tab", { name: "Login" })).toBeInTheDocument();
    expect(auth.resetMutation.mutate).toHaveBeenCalledWith(
      { email: "reader@example.com", code: "ABCD-EFGH", newPassword: "a brand new passphrase" },
      expect.anything()
    );
  });
  it("disables submission while a login is pending", () => {
    auth.loginMutation.isPending = true;
    render(<Auth />);
    expect(screen.getByRole("button", { name: "Logging in..." })).toBeDisabled();
  });
});
