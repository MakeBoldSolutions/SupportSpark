import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import { backend } from "@/lib/backend";

const LIST_KEY = ["/api/conversations"];

// Fetch all conversations (for dashboard/timeline)
export function useConversations() {
  return useQuery({ queryKey: LIST_KEY, queryFn: () => backend().getConversations() });
}

// Fetch single conversation by ID
export function useConversation(id: number) {
  return useQuery({
    queryKey: [...LIST_KEY, id],
    queryFn: () => backend().getConversation(id),
    enabled: !!id,
  });
}

// Create a new conversation (Update), with its pictures
export function useCreateConversation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { title: string; initialMessage: string; images?: File[] }) =>
      backend().createConversation(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: LIST_KEY }),
  });
}

// Add message/reply to conversation
export function useAddMessage(conversationId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { content: string; images?: File[] }) =>
      backend().addMessage(conversationId, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: LIST_KEY }),
  });
}

export function useDeleteConversation(id: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => backend().deleteConversation(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: LIST_KEY, exact: true }),
  });
}

export function useDeleteMessage(conversationId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (messageId: string) => backend().deleteMessage(conversationId, messageId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: LIST_KEY }),
  });
}

export function useReportMessage(conversationId: number) {
  return useMutation({
    mutationFn: (data: { messageId: string; reason: string }) =>
      api.reportMessage(conversationId, data.messageId, data.reason),
  });
}
