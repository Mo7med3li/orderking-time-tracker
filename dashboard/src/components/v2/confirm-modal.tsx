import * as React from "react";
import { Button } from "./button";
import { Modal } from "./modal";

export function ConfirmModal({
  open,
  onOpenChange,
  title,
  confirmLabel,
  cancelLabel = "Cancel",
  tone = "danger",
  loading = false,
  error,
  onConfirm,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: "danger" | "primary";
  loading?: boolean;
  error?: React.ReactNode;
  onConfirm: () => void;
  children: React.ReactNode;
}) {
  const cancelRef = React.useRef<HTMLButtonElement>(null);
  const firing = React.useRef(false);

  React.useEffect(() => {
    firing.current = false;
  });

  React.useEffect(() => {
    if (open) cancelRef.current?.focus();
  }, [open]);

  const confirmOnce = () => {
    if (firing.current || loading) return;
    firing.current = true;
    onConfirm();
  };

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      size="confirm"
      busy={loading}
      footer={
        <>
          <Button
            ref={cancelRef}
            variant="outline"
            disabled={loading}
            onClick={() => onOpenChange(false)}
          >
            {cancelLabel}
          </Button>
          <Button
            variant={tone === "danger" ? "danger" : "primary"}
            loading={loading}
            disabled={loading}
            onClick={confirmOnce}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="text-sm text-muted-foreground">{children}</div>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </Modal>
  );
}
