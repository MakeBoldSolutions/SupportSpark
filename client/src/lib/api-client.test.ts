import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { api, ApiError } from "./api-client";
import { queryClient } from "./queryClient";

const ROOT = "https://makeboldspark.com/api/members/supportspark";
const fetchMock = vi.fn();
const prepared = new Blob(["smaller"], { type: "image/jpeg" });
vi.mock("@/lib/images", () => ({ prepareImage: vi.fn(async () => prepared) }));

const reply = (status: number, body?: unknown) => ({
  ok: status < 400,
  status,
  json: async () => {
    if (body === undefined) throw new SyntaxError("no body");
    return body;
  },
});
const conversation = {
  id: 4,
  memberId: "me",
  title: "Journey",
  createdAt: "2026-12-26T10:00:00Z",
  data: {
    messages: [
      {
        id: "m",
        authorId: "me",
        authorName: "Jane",
        content: "News",
        timestamp: "2026-12-26T10:00:00Z",
        images: ["/api/members/supportspark/images/p1"],
      },
    ],
  },
};
beforeEach(() => vi.stubGlobal("fetch", fetchMock));
afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

it("sends the session cookie and makes picture addresses complete", async () => {
  fetchMock.mockResolvedValue(reply(200, [conversation]));
  const [first] = await api.getConversations();
  expect(fetchMock).toHaveBeenCalledWith(
    `${ROOT}/conversations`,
    expect.objectContaining({ method: "GET", credentials: "include" })
  );
  expect(first.data.messages[0].images).toEqual([`${ROOT}/images/p1`]);
});
it("uploads every picture before publishing", async () => {
  fetchMock
    .mockResolvedValueOnce(reply(201, { id: "p1", url: "/x" }))
    .mockResolvedValueOnce(reply(201, { id: "p2", url: "/y" }))
    .mockResolvedValueOnce(reply(201, conversation));
  const image = new File(["image"], "image.png", { type: "image/png" });
  await api.createConversation({ title: "T", initialMessage: "M", images: [image, image] });
  expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
    `${ROOT}/images`,
    `${ROOT}/images`,
    `${ROOT}/conversations`,
  ]);
  expect(fetchMock.mock.calls[0][1]).toMatchObject({
    body: prepared,
    headers: { "Content-Type": "image/jpeg" },
  });
  expect(JSON.parse(fetchMock.mock.calls[2][1].body)).toEqual({
    title: "T",
    initialMessage: "M",
    imageIds: ["p1", "p2"],
  });
});
it("publishes nothing when a picture cannot be uploaded", async () => {
  fetchMock.mockResolvedValue(reply(413, { message: "Pictures can be up to 5 MB." }));
  const image = new File(["image"], "image.png", { type: "image/png" });
  await expect(
    api.createConversation({ title: "T", initialMessage: "M", images: [image] })
  ).rejects.toThrow("Pictures can be up to 5 MB.");
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
it("explains refusals, missing explanations and an unreachable server", async () => {
  fetchMock.mockResolvedValueOnce(reply(403, { message: "Your account is waiting." }));
  await expect(api.login({ email: "a", password: "b" })).rejects.toThrow("waiting");
  fetchMock.mockResolvedValueOnce(reply(502));
  await expect(api.getSupporters()).rejects.toThrow("Something went wrong");
  fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));
  await expect(api.getSupporters()).rejects.toThrow("cannot be reached");
});
it("treats no session as signed out, and an unexpected answer as an error", async () => {
  fetchMock.mockResolvedValueOnce(reply(401));
  expect(await api.getCurrentUser()).toBeNull();
  fetchMock.mockResolvedValueOnce(reply(503, { message: "Not available right now." }));
  await expect(api.getCurrentUser()).rejects.toBeInstanceOf(ApiError);
  fetchMock.mockResolvedValueOnce(reply(200, { unexpected: true }));
  await expect(api.getCurrentUser()).rejects.toThrow();
});
it("calls the right route for every other action", async () => {
  const supporter = {
    id: 1,
    memberId: "me",
    supporterId: "",
    status: "pending",
    createdAt: "2026-12-26T10:00:00Z",
  };
  fetchMock.mockImplementation(async (url: string) =>
    reply(200, url.includes("/supporters") ? supporter : conversation)
  );
  await api.getConversation(4);
  await api.addMessage(4, { content: "Hi" });
  await api.deleteConversation(4);
  await api.deleteMessage(4, "m");
  await api.reportMessage(4, "m", "Unkind");
  await api.inviteSupporter({ email: "a@example.com" });
  await api.updateSupporterStatus(1, "accepted");
  await api.removeSupporter(1);
  await api.logout();
  await api.resetPassword({ email: "a", code: "b", newPassword: "c" });
  await api.changePassword({ currentPassword: "a", newPassword: "b" });
  await api.deleteAccount("a");
  expect(
    fetchMock.mock.calls.map(([url, options]) => `${options.method} ${url.slice(ROOT.length)}`)
  ).toEqual([
    "GET /conversations/4",
    "POST /conversations/4/messages",
    "DELETE /conversations/4",
    "DELETE /conversations/4/messages/m",
    "POST /conversations/4/messages/m/report",
    "POST /supporters/invite",
    "PATCH /supporters/1/status",
    "DELETE /supporters/1",
    "POST /auth/logout",
    "POST /auth/reset",
    "POST /account/password",
    "POST /account/delete",
  ]);
});
it("returns to signed out, with nothing left loaded, when a session ends", async () => {
  queryClient.setQueryData(["/api/auth/user"], { id: "me" });
  queryClient.setQueryData(["/api/supporters"], "private");
  await queryClient
    .fetchQuery({
      queryKey: ["/api/conversations"],
      queryFn: () => Promise.reject(new ApiError(401, "Please sign in again.")),
    })
    .catch(() => null);
  expect(queryClient.getQueryData(["/api/auth/user"])).toBeNull();
  expect(queryClient.getQueryData(["/api/supporters"])).toBeUndefined();
});
