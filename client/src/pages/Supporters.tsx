import { Navbar } from "@/components/navbar";
import {
  useRemoveSupporter,
  useSupporters,
  useUpdateSupporterStatus,
} from "@/hooks/use-supporters";
import { useToast } from "@/hooks/use-toast";
import { ConfirmButton } from "@/components/confirm-button";
import { InviteSupporterDialog } from "@/components/invite-supporter-dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { X, User, Loader2, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Supporters() {
  const { data: supportersData, isLoading } = useSupporters();
  const { toast } = useToast();
  const onError = (error: Error) =>
    toast({ title: "That did not work", description: error.message, variant: "destructive" });
  const answer = useUpdateSupporterStatus();
  const remove = useRemoveSupporter();

  // API now returns {mySupporters, supporting}
  const mySupporters = supportersData?.mySupporters || [];
  const supporting = supportersData?.supporting || [];
  const invitations = supporting.filter((s) => s.status === "pending");
  const iSupport = supporting.filter((s) => s.status === "accepted");
  const declinedByMe = supporting.filter((s) => s.status === "rejected");

  const pendingInvites = mySupporters.filter((s) => s.status !== "accepted");
  const activeSupporters = mySupporters.filter((s) => s.status === "accepted");

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50">
      <Navbar />

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-serif font-bold text-primary">Community Circle</h1>
          <InviteSupporterDialog />
        </div>

        <Tabs defaultValue={invitations.length > 0 ? "following" : "my-circle"} className="w-full">
          <TabsList className="mb-8 w-full justify-start bg-transparent border-b rounded-none p-0 h-auto">
            <TabsTrigger
              value="my-circle"
              className="px-6 py-3 rounded-t-lg data-[state=active]:bg-white data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none bg-transparent border-b-2 border-transparent"
            >
              My Supporters
            </TabsTrigger>
            <TabsTrigger
              value="following"
              className="px-6 py-3 rounded-t-lg data-[state=active]:bg-white data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none bg-transparent border-b-2 border-transparent"
            >
              People I Support
            </TabsTrigger>
          </TabsList>

          <TabsContent value="my-circle" className="space-y-8">
            {pendingInvites.length > 0 && (
              <section>
                <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-4">
                  Pending Invites
                </h3>
                <div className="grid gap-4">
                  {pendingInvites.map((s) => (
                    <Card key={s.id} className="bg-orange-50/50 border-orange-100">
                      <CardContent className="p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 bg-orange-100 rounded-full flex items-center justify-center text-orange-600">
                            <Clock className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="font-medium text-stone-900">
                              {s.supporterEmail || "Unknown User"}
                            </p>
                            <p className="text-xs text-stone-500">
                              {s.status === "pending"
                                ? "Waiting for them to sign in and accept"
                                : "They declined. Only they can change that."}
                            </p>
                          </div>
                        </div>
                        {s.status === "pending" ? (
                          <ConfirmButton
                            size="sm"
                            title="Withdraw this invitation?"
                            description={`${s.supporterEmail} will not be able to accept it.`}
                            action="Withdraw"
                            onConfirm={() => remove.mutate(s.id, { onError })}
                          >
                            Withdraw
                          </ConfirmButton>
                        ) : (
                          <Badge
                            variant="outline"
                            className="bg-white text-orange-600 border-orange-200"
                          >
                            Declined
                          </Badge>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </section>
            )}

            <section>
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-4">
                Active Supporters
              </h3>
              <div className="grid gap-4">
                {activeSupporters.length > 0 ? (
                  activeSupporters.map((s) => (
                    <Card key={s.id}>
                      <CardContent className="p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                            <User className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="font-medium text-stone-900">
                              {s.supporterName || s.supporterEmail}
                            </p>
                            <p className="text-xs text-stone-500">Can read all your updates</p>
                          </div>
                        </div>
                        <ConfirmButton
                          size="icon"
                          className="text-destructive hover:bg-destructive/10"
                          aria-label={`Remove ${s.supporterName || s.supporterEmail}`}
                          title={`Remove ${s.supporterName || s.supporterEmail}?`}
                          description="They will no longer be able to read your updates."
                          action="Remove"
                          onConfirm={() => remove.mutate(s.id, { onError })}
                        >
                          <X className="w-4 h-4" />
                        </ConfirmButton>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <div className="text-center py-12 border-2 border-dashed rounded-xl text-muted-foreground">
                    You haven&apos;t added any supporters yet. Invite friends and family to get
                    started.
                  </div>
                )}
              </div>
            </section>
          </TabsContent>

          <TabsContent value="following" className="space-y-8">
            {[...invitations, ...declinedByMe].map((s) => (
              <Card key={s.id} className="bg-orange-50/50 border-orange-100">
                <CardContent className="p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-medium text-stone-900">
                      {s.memberName} {s.status === "pending" ? "invited you" : "— you declined"}
                    </p>
                    <p className="text-xs text-stone-500">{s.memberEmail}</p>
                  </div>
                  <div className="flex gap-2">
                    {s.status === "pending" && (
                      <Button
                        variant="ghost"
                        disabled={answer.isPending}
                        onClick={() => answer.mutate({ id: s.id, status: "rejected" }, { onError })}
                      >
                        Decline
                      </Button>
                    )}
                    <Button
                      disabled={answer.isPending}
                      onClick={() => answer.mutate({ id: s.id, status: "accepted" }, { onError })}
                    >
                      Accept
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
            <div className="grid gap-4">
              {iSupport.length > 0 ? (
                iSupport.map((s) => (
                  <Card key={s.id}>
                    <CardContent className="p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-secondary rounded-full flex items-center justify-center text-secondary-foreground">
                          <User className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-medium text-stone-900">{s.memberName}</p>
                          <p className="text-xs text-stone-500">Supporting</p>
                        </div>
                      </div>
                      <ConfirmButton
                        size="sm"
                        title={`Stop following ${s.memberName}?`}
                        description="You will no longer see their updates. You can accept again later."
                        action="Stop Following"
                        onConfirm={() => remove.mutate(s.id, { onError })}
                      >
                        Stop following
                      </ConfirmButton>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="text-center py-12 border-2 border-dashed rounded-xl text-muted-foreground">
                  You aren&apos;t following anyone yet.
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
