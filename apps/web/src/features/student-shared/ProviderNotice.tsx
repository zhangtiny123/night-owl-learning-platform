import { CloudOff, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui";

export function ProviderNotice({
  message,
  retry,
  service
}: {
  message: string | null;
  retry: () => void;
  service: "LMS" | "SIS";
}) {
  return (
    <div
      aria-label={`${service} data degraded`}
      className="mt-6 flex flex-col gap-4 border-l-2 border-amber-500 bg-amber-50 px-4 py-4 text-amber-950 sm:flex-row sm:items-start sm:justify-between"
      role="status"
    >
      <div className="flex gap-3">
        <CloudOff aria-hidden="true" className="mt-0.5 shrink-0" size={18} />
        <div>
          <p className="font-semibold">{service} verification is temporarily unavailable</p>
          <p className="mt-1 text-sm leading-6">
            {message || "Night Owl is showing verified persisted data while the school service recovers."}
          </p>
        </div>
      </div>
      <Button className="shrink-0" onClick={retry} variant="secondary">
        <RefreshCw aria-hidden="true" size={16} /> Retry
      </Button>
    </div>
  );
}

export function StaleDataNotice({ retry }: { retry: () => void }) {
  return (
    <div className="mt-6 border-l-2 border-amber-500 bg-amber-50 px-4 py-4 text-sm text-amber-950" role="status">
      <p className="font-semibold">Showing the last loaded learning context</p>
      <p className="mt-1">The latest refresh failed. Your validated data was retained.</p>
      <Button className="mt-3" onClick={retry} variant="secondary">
        <RefreshCw aria-hidden="true" size={16} /> Try again
      </Button>
    </div>
  );
}
