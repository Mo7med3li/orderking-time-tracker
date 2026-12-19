import { AlertTriangle, CheckCircle, Info, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export type AlertTone = "info" | "success" | "warning" | "error";

const toneClass: Record<AlertTone, { wrap: string; icon: React.ReactNode }> = {
  info: {
    wrap: "border-sky-200 bg-sky-50 text-sky-900",
    icon: <Info className="size-4" />,
  },
  success: {
    wrap: "border-emerald-200 bg-emerald-50 text-emerald-900",
    icon: <CheckCircle className="size-4" />,
  },
  warning: {
    wrap: "border-amber-200 bg-amber-50 text-amber-900",
    icon: <AlertTriangle className="size-4" />,
  },
  error: {
    wrap: "border-red-200 bg-red-50 text-red-900",
    icon: <XCircle className="size-4" />,
  },
};

export function Alert({
  tone = "info",
  title,
  children,
  className,
}: {
  tone?: AlertTone;
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const chrome = toneClass[tone];
  return (
    <div
      role="alert"
      className={cn(
        "flex gap-3 rounded-lg border px-3 py-2 text-sm",
        chrome.wrap,
        className,
      )}
    >
      <span aria-hidden className="mt-0.5">
        {chrome.icon}
      </span>
      <div>
        {title ? <p className="font-medium">{title}</p> : null}
        <div>{children}</div>
      </div>
    </div>
  );
}
