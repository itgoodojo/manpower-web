"use client";

import { useEffect, useRef, type RefObject } from "react";

const DEFAULT_MESSAGE = "You have unsaved changes. Leave this page anyway?";

/**
 * Guards a form against losing edits: warns on tab close/back and intercepts
 * in-app link clicks (capture phase) while the form is dirty. Pass `saved`
 * from the action state to clear the dirty flag (and reset the form) once a
 * submit succeeds.
 */
export function useUnsavedChanges(
  formRef: RefObject<HTMLFormElement | null>,
  options: {
    result?: { ok?: boolean; error?: string };
    disabled?: boolean;
    message?: string;
  } = {},
) {
  const { result, disabled = false, message = DEFAULT_MESSAGE } = options;
  const dirtyRef = useRef(false);
  const disabledRef = useRef(disabled);
  const messageRef = useRef(message);

  useEffect(() => {
    disabledRef.current = disabled;
    messageRef.current = message;
  }, [disabled, message]);

  useEffect(() => {
    const form = formRef.current;
    if (!form) return;

    const markDirty = () => {
      dirtyRef.current = true;
    };
    form.addEventListener("input", markDirty);
    form.addEventListener("change", markDirty);
    return () => {
      form.removeEventListener("input", markDirty);
      form.removeEventListener("change", markDirty);
    };
  }, [formRef]);

  useEffect(() => {
    if (!result?.ok) return;
    dirtyRef.current = false;
    formRef.current?.reset();
  }, [result, formRef]);

  useEffect(() => {
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!dirtyRef.current || disabledRef.current) return;
      event.preventDefault();
      event.returnValue = messageRef.current;
      return messageRef.current;
    };

    const onClick = (event: MouseEvent) => {
      if (!dirtyRef.current || disabledRef.current) return;
      const anchor = (event.target as HTMLElement | null)?.closest?.("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#")) return;
      if (anchor.target === "_blank" || anchor.hasAttribute("download")) return;

      const url = new URL(href, window.location.href);
      if (url.pathname === location.pathname && url.search === location.search) return;

      if (!window.confirm(messageRef.current)) {
        event.preventDefault();
        event.stopPropagation();
      }
    };

    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, []);
}
