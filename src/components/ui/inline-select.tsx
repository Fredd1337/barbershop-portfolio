"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

type Option = { value: string; label: string };

export function InlineSelect({
  label,
  name,
  defaultValue,
  options,
  styles,
  onValueChange,
  placeholder,
  testId,
  singleLine = false,
}: {
  label: string;
  name: string;
  defaultValue: string;
  options: Option[];
  styles: { label?: string; trigger: string; list: string; option: string };
  onValueChange?: (value: string) => void;
  placeholder?: string;
  testId?: string;
  singleLine?: boolean;
}) {
  const id = useId();
  const [value, setValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const options = list.current;
    (
      options?.querySelector<HTMLElement>('[aria-selected="true"]') ??
      options?.querySelector<HTMLElement>('[role="option"]')
    )?.focus();
    function dismiss(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);

  function close() {
    setOpen(false);
    trigger.current?.focus();
  }

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const items = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>(
        '[role="option"]',
      ),
    );
    const index = items.findIndex((item) => item === document.activeElement);
    const last = items.length - 1;
    const next = {
      ArrowDown: Math.min(index + 1, last),
      ArrowUp: Math.max(index - 1, 0),
      Home: 0,
      End: last,
    }[event.key as "ArrowDown" | "ArrowUp" | "Home" | "End"];
    items[next]?.focus();
  }

  return (
    <div
      className="relative grid min-w-0 gap-1"
      ref={root}
      onBlur={(event) => {
        // Dragging a native scrollbar can blur the option without another focus target.
        if (
          event.relatedTarget &&
          !event.currentTarget.contains(event.relatedTarget)
        )
          setOpen(false);
      }}
      onKeyDown={(event) => {
        if (open && event.key === "Tab") close();
      }}
    >
      <span id={`${id}-label`} className={styles.label}>
        {label}
      </span>
      <input type="hidden" name={name} value={value} />
      <button
        ref={trigger}
        type="button"
        data-testid={testId}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}-options` : undefined}
        aria-labelledby={`${id}-label ${id}-value`}
        className={`${styles.trigger} flex items-center justify-between gap-2 text-left`}
        onClick={() => setOpen((visible) => !visible)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            setOpen(true);
          }
        }}
      >
        <span
          id={`${id}-value`}
          className={singleLine ? "min-w-0 truncate" : "min-w-0 wrap-anywhere"}
        >
          {options.find((option) => option.value === value)?.label ??
            placeholder}
        </span>
        <span aria-hidden="true" className="shrink-0">
          {open ? "▴" : "▾"}
        </span>
      </button>
      {open && (
        <div
          ref={list}
          role="listbox"
          tabIndex={-1}
          id={`${id}-options`}
          aria-labelledby={`${id}-label`}
          onKeyDown={navigate}
          className={`absolute inset-x-0 top-full z-10 mt-1 max-h-60 overflow-y-auto overscroll-contain ${styles.list}`}
        >
          {options.map(({ value: optionValue, label }) => (
            <button
              key={optionValue}
              type="button"
              role="option"
              data-testid={testId && `${testId}-option-${optionValue}`}
              tabIndex={-1}
              aria-selected={optionValue === value}
              className={`block min-h-11 w-full text-left wrap-anywhere ${styles.option}`}
              onClick={() => {
                if (optionValue !== value) {
                  setValue(optionValue);
                  onValueChange?.(optionValue);
                }
                close();
              }}
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
