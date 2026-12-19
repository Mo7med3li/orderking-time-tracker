import type { ReactNode } from "react";
import { Button } from "./button";
import { Modal } from "./modal";

export interface FormModalFormState {
  canSubmit: boolean;
  isSubmitting: boolean;
}

export interface FormModalForm {
  handleSubmit: () => unknown;
  reset: () => void;
  Subscribe: (props: {
    selector?: (state: FormModalFormState) => FormModalFormState;
    children: (state: FormModalFormState) => ReactNode;
  }) => unknown;
}

export function FormModal({
  open,
  onOpenChange,
  title,
  description,
  form,
  loading = false,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  form: FormModalForm;
  loading?: boolean;
  confirmLabel?: string;
  cancelLabel?: string;
  children: ReactNode;
}) {
  const Subscribe = form.Subscribe as FormModalForm["Subscribe"];

  return Subscribe({
    selector: (state) => ({
      canSubmit: state.canSubmit,
      isSubmitting: state.isSubmitting,
    }),
    children: ({ canSubmit, isSubmitting }) => {
      const busy = loading || isSubmitting;
      return (
        <Modal
          open={open}
          onOpenChange={(next) => {
            if (!next) form.reset();
            onOpenChange(next);
          }}
          title={title}
          description={description}
          size="form"
          busy={busy}
          footer={
            <>
              <Button
                variant="outline"
                disabled={busy}
                onClick={() => {
                  form.reset();
                  onOpenChange(false);
                }}
              >
                {cancelLabel}
              </Button>
              <Button
                loading={busy}
                disabled={busy || !canSubmit}
                onClick={() => {
                  void form.handleSubmit();
                }}
              >
                {confirmLabel}
              </Button>
            </>
          }
        >
          {children}
        </Modal>
      );
    },
  }) as ReactNode;
}
