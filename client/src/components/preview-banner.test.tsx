import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PreviewBanner } from "./preview-banner";
import { isDemoMode, setDemoMode } from "@/lib/backend";
const state = vi.hoisted(() => ({ usage: 0, reset: vi.fn() }));
vi.mock("@/lib/local-storage-adapter", () => ({
  storage: { getStorageUsagePercent: async () => state.usage, resetAllData: state.reset },
}));
beforeEach(() => setDemoMode(false));
afterEach(() => {
  vi.unstubAllGlobals();
});
it("appears only while the demo is on", async () => {
  state.usage = 0;
  render(<PreviewBanner />);
  expect(screen.queryByText("Demo")).not.toBeInTheDocument();
  await act(async () => setDemoMode(true));
  expect(screen.getByText(/stays in this browser/)).toBeInTheDocument();
  expect(screen.queryByText("Storage nearly full")).not.toBeInTheDocument();
});
it("warns about storage capacity and resets the demo", async () => {
  setDemoMode(true);
  state.usage = 90;
  render(<PreviewBanner />);
  expect(await screen.findByText("Storage nearly full")).toBeInTheDocument();
  // jsdom does not implement full navigation; verify the requested reset/reload.
  const originalWindow = window;
  const location = { hash: "", reload: vi.fn() };
  const button = screen.getByRole("button", { name: "Reset Demo Data" });
  const user = userEvent.setup();
  vi.stubGlobal(
    "window",
    new Proxy(originalWindow, {
      get(target, key) {
        return key === "location" ? location : Reflect.get(target, key);
      },
    })
  );
  await user.click(button);
  expect(state.reset).toHaveBeenCalled();
  expect(isDemoMode()).toBe(false);
  expect(location.hash).toBe("#/demo");
  expect(location.reload).toHaveBeenCalled();
});
