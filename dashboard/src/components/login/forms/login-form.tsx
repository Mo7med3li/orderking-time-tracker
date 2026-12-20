import { useForm } from "@tanstack/react-form";
import { Lock, Mail } from "lucide-react";
import { Alert } from "@/components/alert";
import { Button } from "@/components/button";
import { fieldError } from "@/components/form-field-error";
import { Input } from "@/components/input";
import {
  loginFormSchema,
  type LoginFormValues,
} from "@/components/login/schema/login-form.schema";
import { PasswordInput } from "@/components/password-input";

function isLoginFormValid(values: LoginFormValues) {
  return loginFormSchema.safeParse(values).success;
}

/** Owns login field state and validation. The page supplies the sign-in request and its error. */
export function LoginForm({
  formError,
  onClearError,
  onSubmit,
}: {
  formError: string | null;
  onClearError: () => void;
  onSubmit: (values: LoginFormValues) => Promise<void>;
}) {
  const form = useForm({
    defaultValues: { email: "", password: "" },
    validators: {
      onChange: loginFormSchema,
      onSubmit: loginFormSchema,
    },
    onSubmit: async ({ value }) => {
      onClearError();
      await onSubmit(value);
    },
  });

  return (
    <form
      className="mt-6 flex flex-col gap-4"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        void form.handleSubmit();
      }}
    >
      {formError ? (
        <Alert tone="error" title="Sign in failed">
          {formError}
        </Alert>
      ) : null}

      <form.Subscribe
        selector={(state) => ({ isSubmitting: state.isSubmitting })}
      >
        {({ isSubmitting }) => (
          <>
            <form.Field name="email">
              {(field) => (
                <Input
                  label="Email"
                  type="email"
                  autoComplete="username"
                  autoFocus
                  required
                  disabled={isSubmitting}
                  placeholder="admin@company.com"
                  iconLeading={<Mail className="size-4" />}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => {
                    onClearError();
                    field.handleChange(event.target.value);
                  }}
                  error={fieldError(field.state.meta)}
                />
              )}
            </form.Field>

            <form.Field name="password">
              {(field) => (
                <PasswordInput
                  label="Password"
                  required
                  disabled={isSubmitting}
                  placeholder="Enter your password"
                  iconLeading={<Lock className="size-4" />}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => {
                    onClearError();
                    field.handleChange(event.target.value);
                  }}
                  error={fieldError(field.state.meta)}
                />
              )}
            </form.Field>
          </>
        )}
      </form.Subscribe>

      <form.Subscribe
        selector={(state) => ({
          isSubmitting: state.isSubmitting,
          values: state.values,
        })}
      >
        {({ isSubmitting, values }) => {
          const formValid = isLoginFormValid(values);
          return (
            <Button
              type="submit"
              className="mt-1 w-full"
              size="lg"
              loading={isSubmitting}
              disabled={!formValid || isSubmitting}
            >
              {isSubmitting ? "Signing in…" : "Sign in"}
            </Button>
          );
        }}
      </form.Subscribe>
    </form>
  );
}
