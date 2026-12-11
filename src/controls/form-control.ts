import { useEffect, useRef, useState } from "react";

type FormControl = HTMLInputElement | HTMLTextAreaElement | HTMLFieldSetElement;

/** Restore React ownership after the browser's reset default action, including form changes. */
export function useFormReset(control: FormControl | null, reset: () => void): void {
  const latest = useRef(reset);
  latest.current = reset;
  const binding = useRef<{ control: FormControl; form: HTMLFormElement; dispose: () => void } | null>(null);
  useEffect(() => {
    const form = control?.form;
    if (binding.current?.control === control && binding.current?.form === form) return;
    binding.current?.dispose();
    binding.current = null;
    if (!control || !form) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onReset = (event: Event) => {
      clearTimeout(timer);
      // A microtask may run before the browser applies reset's default action.
      timer = setTimeout(() => {
        if (!event.defaultPrevented && control.isConnected && control.form === form) latest.current();
      }, 0);
    };
    form.addEventListener("reset", onReset);
    binding.current = {
      control,
      form,
      dispose: () => {
        clearTimeout(timer);
        form.removeEventListener("reset", onReset);
      },
    };
  });
  useEffect(
    () => () => {
      binding.current?.dispose();
      binding.current = null;
    },
    [],
  );
}

/** Native :disabled includes nested fieldsets and the first-legend exception. */
export function useNativeDisabled(
  control: HTMLInputElement | HTMLButtonElement | null,
  disabled: boolean,
): boolean {
  const [inherited, setInherited] = useState(false);
  useEffect(() => {
    if (!control) return;
    const update = () => setInherited(control.matches(":disabled"));
    update();
    const observer = new MutationObserver(update);
    observer.observe(control, { attributes: true, attributeFilter: ["disabled"] });
    for (let ancestor = control.parentElement; ancestor; ancestor = ancestor.parentElement) {
      if (ancestor.tagName === "FIELDSET")
        observer.observe(ancestor, { attributes: true, attributeFilter: ["disabled"] });
    }
    return () => observer.disconnect();
  }, [control]);
  return disabled || inherited;
}

export function idRefs(...values: readonly (string | undefined)[]): string | undefined {
  const tokens = values.flatMap((value) => value?.split(/\s+/).filter(Boolean) ?? []);
  return tokens.length ? [...new Set(tokens)].join(" ") : undefined;
}
