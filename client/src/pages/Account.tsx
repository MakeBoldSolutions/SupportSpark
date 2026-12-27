import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api-client";
import { useDemoMode } from "@/lib/backend";
import { newPasswordSchema } from "@shared/schema";

export default function Account() {
  const { user } = useAuth();
  const isDemo = useDemoMode();

  return (
    <div className="min-h-screen bg-stone-50">
      <Navbar />
      <main className="container mx-auto px-4 py-8 max-w-2xl space-y-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-primary mb-2">Your Account</h1>
          <p className="text-muted-foreground">
            {[user?.firstName, user?.lastName].filter(Boolean).join(" ")} · {user?.email}
          </p>
        </div>
        {isDemo ? (
          <p>The demo has no account to manage.</p>
        ) : (
          <>
            <ChangePassword />
            <DeleteAccount />
          </>
        )}
      </main>
    </div>
  );
}

function ChangePassword() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const { toast } = useToast();
  const change = useMutation({
    mutationFn: api.changePassword,
    onSuccess: () => {
      toast({ title: "Password changed", description: "Other browsers were signed out." });
      setCurrentPassword("");
      setNewPassword("");
    },
    onError: (error: Error) =>
      toast({
        title: "Password not changed",
        description: error.message,
        variant: "destructive",
      }),
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    change.mutate({ currentPassword, newPassword });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Change password</CardTitle>
        <CardDescription>Use 12 to 72 characters. A few unrelated words work well.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="current-password">Current password</Label>
            <Input
              id="current-password"
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="new-password">New password</Label>
            <Input
              id="new-password"
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
            />
          </div>
          <Button
            type="submit"
            disabled={
              !currentPassword ||
              !newPasswordSchema.safeParse(newPassword).success ||
              change.isPending
            }
          >
            Change Password
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function DeleteAccount() {
  const [password, setPassword] = useState("");
  const { deleteAccountMutation } = useAuth();

  function submit(event: FormEvent) {
    event.preventDefault();
    deleteAccountMutation.mutate(password);
  }

  return (
    <Card className="border-destructive/30">
      <CardHeader>
        <CardTitle>Delete account</CardTitle>
        <CardDescription>
          This deletes your account, your updates with their pictures and replies, and your replies
          to other people. It cannot be undone.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="delete-password">Type your password to confirm</Label>
            <Input
              id="delete-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>
          <Button
            type="submit"
            variant="destructive"
            disabled={!password || deleteAccountMutation.isPending}
          >
            Delete My Account
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
