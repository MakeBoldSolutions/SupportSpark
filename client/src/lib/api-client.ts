import { z } from "zod";
import {
  conversationSchema,
  memberSchema,
  supporterListsSchema,
  supporterSchema,
  type AccountRequest,
  type Conversation,
  type Member,
  type Supporter,
  type SupporterLists,
} from "@shared/schema";
import { prepareImage } from "@/lib/images";

// The API runs in ApiSpark. Its contract is .knowledge/system/contracts/supportspark.yaml there.
const SERVER = import.meta.env.VITE_API_BASE_URL ?? "https://makeboldspark.com";
const ROOT = "/api/members/supportspark";

/** A refusal or failure whose message can be shown to the person. */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string
  ) {
    super(message);
  }
}

async function send(path: string, method = "GET", body?: object | Blob): Promise<Response> {
  const isFile = body instanceof Blob;
  let response: Response;
  try {
    response = await fetch(`${SERVER}${ROOT}${path}`, {
      method,
      credentials: "include", // the session cookie
      headers: body ? { "Content-Type": isFile ? body.type : "application/json" } : undefined,
      body: isFile ? body : body && JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, "SupportSpark cannot be reached right now. Please try again.");
  }
  if (response.ok) return response;
  const refusal = z
    .object({ message: z.string() })
    .safeParse(await response.json().catch(() => null));
  const fallback =
    response.status === 401 ? "Please sign in again." : "Something went wrong. Please try again.";
  throw new ApiError(response.status, refusal.success ? refusal.data.message : fallback);
}

async function read<T>(schema: z.ZodType<T>, ...request: Parameters<typeof send>): Promise<T> {
  return schema.parse(await (await send(...request)).json());
}

// The server returns picture addresses without its own name.
const liveConversationSchema = conversationSchema.transform((conversation) => ({
  ...conversation,
  data: {
    messages: conversation.data.messages.map((message) => ({
      ...message,
      images: message.images?.map((path) => `${SERVER}${path}`),
    })),
  },
}));

async function upload(files: File[]): Promise<string[]> {
  const ids: string[] = [];
  for (const file of files) {
    const image = await read(
      z.object({ id: z.string() }),
      "/images",
      "POST",
      await prepareImage(file)
    );
    ids.push(image.id);
  }
  return ids;
}

export const api = {
  async register(request: AccountRequest): Promise<void> {
    await send("/auth/register", "POST", request);
  },
  login: (credentials: { email: string; password: string }): Promise<Member> =>
    read(memberSchema, "/auth/login", "POST", credentials),
  async logout(): Promise<void> {
    await send("/auth/logout", "POST");
  },
  async resetPassword(request: {
    email: string;
    code: string;
    newPassword: string;
  }): Promise<void> {
    await send("/auth/reset", "POST", request);
  },
  async getCurrentUser(): Promise<Member | null> {
    try {
      return await read(memberSchema, "/auth/user");
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) return null;
      throw error;
    }
  },
  async changePassword(request: { currentPassword: string; newPassword: string }): Promise<void> {
    await send("/account/password", "POST", request);
  },
  async deleteAccount(password: string): Promise<void> {
    await send("/account/delete", "POST", { password });
  },

  getConversations: (): Promise<Conversation[]> =>
    read(z.array(liveConversationSchema), "/conversations"),
  getConversation: (id: number): Promise<Conversation> =>
    read(liveConversationSchema, `/conversations/${id}`),
  // Pictures go first, so an update is never published without the pictures chosen for it.
  createConversation: async (data: {
    title: string;
    initialMessage: string;
    images?: File[];
  }): Promise<Conversation> => {
    const { images = [], ...text } = data;
    const imageIds = await upload(images);
    return read(liveConversationSchema, "/conversations", "POST", { ...text, imageIds });
  },
  addMessage: async (
    id: number,
    data: { content: string; images?: File[] }
  ): Promise<Conversation> => {
    const imageIds = await upload(data.images ?? []);
    const message = { content: data.content, imageIds };
    return read(liveConversationSchema, `/conversations/${id}/messages`, "POST", message);
  },
  async deleteConversation(id: number): Promise<void> {
    await send(`/conversations/${id}`, "DELETE");
  },
  async deleteMessage(id: number, messageId: string): Promise<void> {
    await send(`/conversations/${id}/messages/${messageId}`, "DELETE");
  },
  async reportMessage(id: number, messageId: string, reason: string): Promise<void> {
    await send(`/conversations/${id}/messages/${messageId}/report`, "POST", { reason });
  },

  getSupporters: (): Promise<SupporterLists> => read(supporterListsSchema, "/supporters"),
  inviteSupporter: (data: { email: string }): Promise<Supporter> =>
    read(supporterSchema, "/supporters/invite", "POST", data),
  updateSupporterStatus: (id: number, status: "accepted" | "rejected"): Promise<Supporter> =>
    read(supporterSchema, `/supporters/${id}/status`, "PATCH", { status }),
  async removeSupporter(id: number): Promise<void> {
    await send(`/supporters/${id}`, "DELETE");
  },
};
