import { useState, useEffect } from "react";
import { storage } from "@/lib/local-storage-adapter";
import { setDemoMode, useDemoMode } from "@/lib/backend";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

/** Shown only in the demo, so nobody mistakes it for a real account. */
export function PreviewBanner() {
  const isDemo = useDemoMode();
  const [storageWarning, setStorageWarning] = useState(false);

  useEffect(() => {
    if (!isDemo) return;
    storage.getStorageUsagePercent().then((pct) => setStorageWarning(pct >= 80));
  }, [isDemo]);

  if (!isDemo) return null;

  const handleReset = () => {
    storage.resetAllData();
    setDemoMode(false);
    window.location.hash = "#/demo";
    window.location.reload();
  };

  return (
    <div className="bg-amber-100 border-b border-amber-300 px-4 py-2 text-center text-sm text-amber-900">
      <span className="font-semibold">Demo</span>
      <span className="mx-2">—</span>
      <span>The people here are made up, and what you add stays in this browser.</span>
      {storageWarning && (
        <span className="ml-2 inline-flex items-center gap-1 text-amber-700">
          <AlertTriangle className="w-3 h-3" />
          Storage nearly full
        </span>
      )}
      <Button
        variant="link"
        size="sm"
        className="ml-2 text-amber-900 underline h-auto p-0"
        onClick={handleReset}
      >
        Reset Demo Data
      </Button>
    </div>
  );
}
