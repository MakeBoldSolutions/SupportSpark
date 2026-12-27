import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Conversation } from "@shared/schema";
import ConversationView from "./ConversationView";
const state = vi.hoisted(() => ({
  data: undefined as Conversation | undefined,
  isLoading: false,
  error: null as Error | null,
}));
const auth = vi.hoisted(() => ({
  user: { id: "owner", firstName: "Jane" },
  logoutMutation: { mutate: vi.fn() },
}));
const mutation = vi.hoisted(() => ({ mutateAsync: vi.fn(), isPending: false }));
const removeUpdate = vi.hoisted(() => vi.fn());
const removeMessage = vi.hoisted(() => vi.fn());
const report = vi.hoisted(() => vi.fn());
const toast = vi.hoisted(() => vi.fn());
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast }) }));
vi.mock("@/hooks/use-auth", () => ({ useAuth: () => auth }));
vi.mock("@/hooks/use-conversations", () => ({
  useConversation: () => state,
  useAddMessage: () => mutation,
  useDeleteConversation: () => ({ mutateAsync: removeUpdate }),
  useDeleteMessage: () => ({ mutateAsync: removeMessage }),
  useReportMessage: () => ({ mutateAsync: report, isPending: false }),
}));
beforeEach(() => {
  URL.createObjectURL = vi.fn(() => "blob:preview");
  URL.revokeObjectURL = vi.fn();
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  );
  window.history.replaceState({}, "", "/conversation/1");
  state.data = {
    id: 1,
    memberId: "owner",
    title: "Journey",
    memberName: "Jane",
    createdAt: "2026-09-21",
    data: {
      messages: [
        {
          id: "first",
          authorId: "owner",
          authorName: "Jane",
          timestamp: "2026-09-21",
          content: "Initial update",
          images: ["/first.png"],
        },
      ],
    },
  };
  state.isLoading = false;
  state.error = null;
  auth.user.id = "owner";
  mutation.isPending = false;
  mutation.mutateAsync.mockResolvedValue({});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  window.history.replaceState({}, "", "/");
});
it("renders loading and missing conversations", () => {
  state.isLoading = true;
  const view = render(<ConversationView />);
  expect(screen.getByTestId("loading-spinner")).toBeInTheDocument();
  state.isLoading = false;
  state.data = undefined;
  view.rerender(<ConversationView />);
  expect(screen.getByText("Update not found")).toBeInTheDocument();
});
it("renders messages in order and submits a reply", async () => {
  state.data!.data.messages.push({
    id: "second",
    authorId: "friend",
    authorName: "Alex",
    timestamp: "2026-09-22",
    content: "Encouragement",
    images: ["/reply.png"],
  });
  render(<ConversationView />);
  expect(screen.getByText("Initial update")).toBeInTheDocument();
  expect(screen.getByText("Encouragement")).toBeInTheDocument();
  expect(screen.getByAltText("Reply image 1")).toHaveAttribute("src", "/reply.png");
  expect(screen.getByTestId("button-send-message")).toBeDisabled();
  await userEvent.type(screen.getByTestId("input-reply-content"), "Thank you");
  await userEvent.click(screen.getByTestId("button-send-message"));
  await waitFor(() =>
    expect(mutation.mutateAsync).toHaveBeenCalledWith({ content: "Thank you", images: [] })
  );
  expect(screen.getByTestId("input-reply-content")).toHaveValue("");
});
it("supports formatting, picture choice and removal, and sends the pictures", async () => {
  const image = new File(["image"], "image.png", { type: "image/png" });
  render(<ConversationView />);
  expect(screen.getByText(/No replies yet/)).toBeInTheDocument();
  for (const button of ["bold", "italic", "link"])
    await userEvent.click(screen.getByTestId(`button-${button}`));
  expect(screen.getByTestId("input-reply-content")).not.toHaveValue("");
  await userEvent.click(screen.getByTestId("button-add-image"));
  await userEvent.upload(screen.getByTestId("input-image-upload"), image);
  await userEvent.click(screen.getByRole("button", { name: "Remove picture 1" }));
  expect(screen.queryByAltText("Upload 1")).not.toBeInTheDocument();
  await userEvent.upload(screen.getByTestId("input-image-upload"), image);
  await userEvent.click(screen.getByTestId("button-send-message"));
  await waitFor(() =>
    expect(mutation.mutateAsync).toHaveBeenCalledWith(expect.objectContaining({ images: [image] }))
  );
  await waitFor(() => expect(screen.queryByAltText("Upload 1")).not.toBeInTheDocument());
});
it("keeps the text and pictures when sending fails", async () => {
  mutation.mutateAsync.mockRejectedValueOnce(new Error("offline"));
  render(<ConversationView />);
  await userEvent.type(screen.getByTestId("input-reply-content"), "Thank you");
  await userEvent.upload(
    screen.getByTestId("input-image-upload"),
    new File(["image"], "image.png", { type: "image/png" })
  );
  await userEvent.click(screen.getByTestId("button-send-message"));
  await waitFor(() =>
    expect(toast).toHaveBeenCalledWith(expect.objectContaining({ description: "offline" }))
  );
  expect(screen.getByTestId("input-reply-content")).toHaveValue("Thank you");
  expect(screen.getByAltText("Upload 1")).toBeInTheDocument();
});
it("does not load pictures that a message links from other sites", () => {
  state.data!.data.messages[0].content = "Hello ![tracker](https://example.com/pixel.png)";
  render(<ConversationView />);
  expect(screen.queryByAltText("tracker")).not.toBeInTheDocument();
});
it("lets the owner delete the update or any reply", async () => {
  state.data!.data.messages.push({
    id: "second",
    authorId: "friend",
    authorName: "Alex",
    timestamp: "2026-09-22",
    content: "Encouragement",
  });
  render(<ConversationView />);
  await userEvent.click(screen.getByRole("button", { name: "Delete" }));
  await userEvent.click(screen.getByRole("button", { name: "Delete Message" }));
  expect(removeMessage).toHaveBeenCalledWith("second");
  await userEvent.click(screen.getByRole("button", { name: "Delete update" }));
  await userEvent.click(screen.getByRole("button", { name: "Delete Update" }));
  expect(removeUpdate).toHaveBeenCalled();
  await waitFor(() => expect(window.location.pathname).toBe("/dashboard"));
});
it("lets a supporter report but not delete or add pictures", async () => {
  auth.user.id = "supporter";
  render(<ConversationView />);
  expect(screen.queryByTestId("button-add-image")).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /Delete/ })).not.toBeInTheDocument();
  expect(screen.getByText(/Jane and everyone they invited can read this/)).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Report" }));
  expect(screen.getByRole("button", { name: "Send Report" })).toBeDisabled();
  await userEvent.type(screen.getByLabelText("What is wrong?"), "Unkind");
  await userEvent.click(screen.getByRole("button", { name: "Send Report" }));
  await waitFor(() =>
    expect(report).toHaveBeenCalledWith({ messageId: "first", reason: "Unkind" })
  );
});
