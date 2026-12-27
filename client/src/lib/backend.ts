import { useSyncExternalStore } from "react";
import { api } from "@/lib/api-client";
import { prepareImage, toDataUrl } from "@/lib/images";
import { storage } from "@/lib/local-storage-adapter";

// The demo is a mode of one browser tab. Another tab that is signed in for real is not affected.
const MODE_KEY = "supportSpark_mode";
const listeners = new Set<() => void>();

export function isDemoMode(): boolean {
  try {
    return sessionStorage.getItem(MODE_KEY) === "demo";
  } catch {
    return false; // storage is blocked in this browser
  }
}

export function setDemoMode(on: boolean): void {
  if (on) sessionStorage.setItem(MODE_KEY, "demo");
  else if (isDemoMode()) sessionStorage.removeItem(MODE_KEY);
  listeners.forEach((listener) => listener());
}

export function useDemoMode(): boolean {
  return useSyncExternalStore((listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }, isDemoMode);
}

const demoImages = (files: File[] = []) =>
  Promise.all(files.map(async (file) => toDataUrl(await prepareImage(file, 800))));

type Backend = Pick<
  typeof api,
  | "getConversations"
  | "getConversation"
  | "createConversation"
  | "addMessage"
  | "deleteConversation"
  | "deleteMessage"
  | "getSupporters"
  | "inviteSupporter"
  | "updateSupporterStatus"
  | "removeSupporter"
>;

/** The made-up demo data, kept in this browser only. */
const demo: Backend = {
  getConversations: async () => storage.getConversations(),
  getConversation: async (id) => {
    const conversation = storage.getConversation(id);
    if (!conversation) throw new Error("Not found.");
    return conversation;
  },
  createConversation: async ({ images, ...data }) =>
    storage.createConversation({ ...data, images: await demoImages(images) }),
  addMessage: async (id, { content, images }) =>
    storage.addMessage(id, { content, images: await demoImages(images) }),
  deleteConversation: async (id) => storage.deleteConversation(id),
  deleteMessage: async (id, messageId) => storage.deleteMessage(id, messageId),
  getSupporters: async () => storage.getSupporters(),
  inviteSupporter: async (data) => storage.inviteSupporter(data),
  updateSupporterStatus: async (id, status) => storage.updateSupporterStatus(id, status),
  removeSupporter: async (id) => storage.removeSupporter(id),
};

export const backend = (): Backend => (isDemoMode() ? demo : api);
