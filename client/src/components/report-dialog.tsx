import { useState, type FormEvent } from "react";
import { Flag } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useReportMessage } from "@/hooks/use-conversations";
import { useToast } from "@/hooks/use-toast";

export function ReportDialog({
  conversationId,
  messageId,
}: {
  conversationId: number;
  messageId: string;
}) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const report = useReportMessage(conversationId);
  const { toast } = useToast();

  async function submit(event: FormEvent) {
    event.preventDefault();
    try {
      await report.mutateAsync({ messageId, reason });
      toast({ title: "Report sent", description: "Thank you. An administrator will read it." });
      setOpen(false);
      setReason("");
    } catch (error) {
      toast({
        title: "Report not sent",
        description: error instanceof Error ? error.message : undefined,
        variant: "destructive",
      });
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="text-stone-500">
          <Flag className="w-3 h-3 mr-1" /> Report
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Report this message</DialogTitle>
          <DialogDescription>
            An administrator will see the message, your name and what you write here. The person who
            wrote it is not told.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <Textarea
            aria-label="What is wrong?"
            placeholder="What is wrong?"
            maxLength={1000}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          />
          <div className="flex justify-end">
            <Button type="submit" disabled={!reason.trim() || report.isPending}>
              Send Report
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
