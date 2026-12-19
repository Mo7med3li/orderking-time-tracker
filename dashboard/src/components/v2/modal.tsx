import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "./button";
import { cn } from "@/lib/utils";

const widthClass = {
  sm: "sm:max-w-[480px]",
  md: "sm:max-w-[620px]",
  lg: "sm:max-w-[800px]",
  confirm: "sm:max-w-[440px]",
  form: "sm:max-w-[700px]",
} as const;

export type ModalSize = keyof typeof widthClass;

export function Modal({
  open,
  onOpenChange,
  title,
  description,
  size = "md",
  busy = false,
  footer,
  confirmLabel,
  onConfirm,
  cancelLabel = "Cancel",
  confirmVariant = "primary",
  className,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  size?: ModalSize;
  busy?: boolean;
  footer?: React.ReactNode;
  confirmLabel?: string;
  onConfirm?: () => void;
  cancelLabel?: string;
  confirmVariant?: "primary" | "danger";
  className?: string;
  children?: React.ReactNode;
}) {
  const builtInFooter =
    confirmLabel && onConfirm ? (
      <>
        <Button
          variant="outline"
          disabled={busy}
          onClick={() => onOpenChange(false)}
        >
          {cancelLabel}
        </Button>
        <Button
          variant={confirmVariant}
          loading={busy}
          disabled={busy}
          onClick={onConfirm}
        >
          {confirmLabel}
        </Button>
      </>
    ) : null;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next && busy) return;
        onOpenChange(next);
      }}
    >
      <DialogContent
        showCloseButton={!busy}
        className={cn("gap-4", widthClass[size], className)}
        onEscapeKeyDown={(event) => {
          if (busy) event.preventDefault();
        }}
        onPointerDownOutside={(event) => {
          if (busy) event.preventDefault();
        }}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description ? (
            <DialogDescription>{description}</DialogDescription>
          ) : null}
        </DialogHeader>
        {children}
        {footer || builtInFooter ? (
          <DialogFooter>{footer ?? builtInFooter}</DialogFooter>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
