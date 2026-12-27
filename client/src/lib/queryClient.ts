import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";
import { ApiError } from "@/lib/api-client";

// When the server no longer knows this session, show the sign-in page and forget what was loaded.
function handleError(error: Error) {
  if (!(error instanceof ApiError) || error.status !== 401) return;
  queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== "/api/auth/user" });
  queryClient.setQueryData(["/api/auth/user"], null);
}

export const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: handleError }),
  mutationCache: new MutationCache({ onError: handleError }),
  defaultOptions: {
    queries: {
      refetchInterval: false,
      refetchOnWindowFocus: true, // other people post too
      staleTime: 30 * 1000,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
