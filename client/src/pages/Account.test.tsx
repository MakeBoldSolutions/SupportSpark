import { beforeEach, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Account from "./Account";
import { setDemoMode } from "@/lib/backend";
const auth = vi.hoisted(() => ({
  user: { id: "me", email: "jane@example.com", firstName: "Jane", lastName: null },
  logoutMutation: { mutate: vi.fn() },
  deleteAccountMutation: { mutate: vi.fn(), isPending: false },
}));
const changePassword = vi.hoisted(() => vi.fn());
const toast = vi.hoisted(() => vi.fn());
vi.mock("@/hooks/use-auth", () => ({ useAuth: () => auth }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast }) }));
vi.mock("@/lib/api-client", () => ({ api: { changePassword } }));
beforeEach(() => setDemoMode(false));
const open = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <Account />
    </QueryClientProvider>
  );

it("changes the password, and explains a failure", async () => {
  changePassword.mockRejectedValueOnce(new Error("Your current password is incorrect."));
  open();
  await userEvent.type(screen.getByLabelText("Current password"), "old");
  await userEvent.type(screen.getByLabelText("New password"), "too short");
  expect(screen.getByRole("button", { name: "Change Password" })).toBeDisabled();
  await userEvent.type(screen.getByLabelText("New password"), " but longer now");
  await userEvent.click(screen.getByRole("button", { name: "Change Password" }));
  await waitFor(() =>
    expect(toast).toHaveBeenCalledWith(
      expect.objectContaining({ description: "Your current password is incorrect." })
    )
  );
  await userEvent.click(screen.getByRole("button", { name: "Change Password" }));
  await waitFor(() => expect(screen.getByLabelText("Current password")).toHaveValue(""));
});
it("deletes the account only with the password", async () => {
  open();
  expect(screen.getByRole("button", { name: "Delete My Account" })).toBeDisabled();
  await userEvent.type(screen.getByLabelText(/Type your password/), "my passphrase");
  await userEvent.click(screen.getByRole("button", { name: "Delete My Account" }));
  expect(auth.deleteAccountMutation.mutate).toHaveBeenCalledWith("my passphrase");
});
it("offers nothing to change in the demo", () => {
  setDemoMode(true);
  open();
  expect(screen.queryByLabelText("Current password")).not.toBeInTheDocument();
});
