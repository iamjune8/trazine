"use client";

import { startTransition, useActionState, useEffect, useRef, type ComponentProps, type FormEvent } from "react";
import type { AdminFormAction, AdminFormState } from "@/lib/admin/formState";

type Props = Omit<ComponentProps<"form">, "action" | "onSubmit"> & {
  action: AdminFormAction;
};

/**
 * An admin <form> whose server action can answer with a message (see
 * lib/admin/formState). The message shows under the form's button, and the
 * fields keep what the admin typed so they can fix it and save again.
 */
export function AdminActionForm({ action, children, ...formProps }: Props) {
  const [state, formAction, pending] = useActionState<AdminFormState, FormData>(action, null);
  const messageRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (state?.error) messageRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [state]);

  // Submitting through onSubmit (not the form's action prop) stops React
  // from clearing the fields when the action answers with a problem.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const formData = new FormData(event.currentTarget, submitter);
    startTransition(() => formAction(formData));
  }

  return (
    <form {...formProps} onSubmit={handleSubmit} aria-busy={pending || undefined}>
      {children}
      {state?.error ? (
        <p
          ref={messageRef}
          role="alert"
          className="mt-3 w-full max-w-xl basis-full rounded-xl border border-admin-danger/30 bg-admin-danger/10 px-4 py-3 text-sm text-admin-danger"
        >
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
