"use client";

import { useActionState, useEffect, useRef, startTransition, type FormEvent } from "react";
import { initialFormState, type FormState } from "@/lib/types";

type Action = (state: FormState, formData: FormData) => Promise<FormState>;

/**
 * Wraps a server action for a form. Keeps what the visitor typed when there
 * is an error, and clears the form after a successful submission. The form
 * still works without JavaScript through the `action` attribute.
 */
export function useForm(action: Action, opts?: { beforeSubmit?: (fd: FormData) => Promise<boolean | void> }) {
  const [state, formAction, pending] = useActionState(action, initialFormState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    if (opts?.beforeSubmit) {
      const proceed = await opts.beforeSubmit(fd);
      if (proceed === false) return;
    }
    startTransition(() => formAction(fd));
  }

  return {
    state,
    pending,
    formProps: { ref: formRef, action: formAction, onSubmit, noValidate: true },
  };
}
