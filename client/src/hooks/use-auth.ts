import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { AccountRequest, Member } from "@shared/schema";
import { api } from "@/lib/api-client";
import { isDemoMode, setDemoMode } from "@/lib/backend";
import { storage } from "@/lib/local-storage-adapter";
import { useToast } from "@/hooks/use-toast";

const USER_KEY = ["/api/auth/user"];

export function useAuth() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Nothing loaded for one person may be left for the next one to use this browser.
  const switchTo = (user: Member | null) => {
    queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== USER_KEY[0] });
    queryClient.setQueryData(USER_KEY, user);
  };
  const showError = (title: string) => (error: Error) => {
    toast({ title, description: error.message, variant: "destructive" });
  };

  const {
    data: user,
    isLoading,
    error,
  } = useQuery<Member | null>({
    queryKey: USER_KEY,
    queryFn: () => (isDemoMode() ? storage.getCurrentUser() : api.getCurrentUser()),
    retry: false,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const loginMutation = useMutation({
    mutationFn: api.login,
    onSuccess: (user: Member) => {
      setDemoMode(false);
      switchTo(user);
      toast({
        title: "Welcome back!",
        description: `Signed in as ${user.firstName || user.email}`,
      });
    },
    onError: showError("Sign-in failed"),
  });

  const registerMutation = useMutation({
    mutationFn: (request: AccountRequest) => api.register(request),
    onError: showError("Your request was not sent"),
  });

  const resetMutation = useMutation({
    mutationFn: api.resetPassword,
    onSuccess: () =>
      toast({ title: "Password changed", description: "You can sign in with it now." }),
    onError: showError("Password not changed"),
  });

  const demoMutation = useMutation({
    mutationFn: async (role: "member" | "supporter") => storage.startDemo(role),
    onSuccess: (user: Member) => {
      setDemoMode(true);
      switchTo(user);
    },
    onError: showError("The demo could not start"),
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      if (!isDemoMode()) {
        await api.logout();
        return null;
      }
      storage.logout();
      setDemoMode(false);
      // Someone may have opened the demo while signed in for real.
      return api.getCurrentUser().catch(() => null);
    },
    onSuccess: (user) => switchTo(user),
    onError: showError("You are still signed in"),
  });

  const deleteAccountMutation = useMutation({
    mutationFn: api.deleteAccount,
    onSuccess: () => {
      switchTo(null);
      toast({
        title: "Account deleted",
        description: "Everything you wrote here was deleted too.",
      });
    },
    onError: showError("Your account was not deleted"),
  });

  return {
    user,
    isLoading,
    error,
    loginMutation,
    registerMutation,
    resetMutation,
    demoMutation,
    logoutMutation,
    deleteAccountMutation,
  };
}
