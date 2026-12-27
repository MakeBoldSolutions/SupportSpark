import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { backend } from "@/lib/backend";

export function useSupporters() {
  return useQuery({
    queryKey: ["/api/supporters"],
    queryFn: () => backend().getSupporters(),
  });
}

// Who supports whom also decides which updates are visible.
function useSupporterMutation<Input, Result>(mutationFn: (input: Input) => Promise<Result>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/supporters"] });
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
    },
  });
}

export function useInviteSupporter() {
  return useSupporterMutation((data: { email: string }) => backend().inviteSupporter(data));
}

export function useUpdateSupporterStatus() {
  return useSupporterMutation((answer: { id: number; status: "accepted" | "rejected" }) =>
    backend().updateSupporterStatus(answer.id, answer.status)
  );
}

export function useRemoveSupporter() {
  return useSupporterMutation((id: number) => backend().removeSupporter(id));
}
