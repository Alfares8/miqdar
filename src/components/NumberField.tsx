import { type ReactNode, useId, useState } from "react";
import { fieldText, parseAmount } from "../numbers";

interface Props {
  label: string;
  value: number;
  onChange: (value: number) => void;
  /** Unit shown inside the field, or a control such as a unit list. */
  unit?: ReactNode;
  hint?: string;
  /** Only for screen readers, when a table head already names the column. */
  hideLabel?: boolean;
  /** Longer name for screen readers, for example with the ingredient. */
  describe?: string;
  max?: number;
}

/**
 * A text field on purpose: number fields show Arabic digits in some browsers and refuse them in others.
 * This one takes both.
 */
export function NumberField({ label, value, onChange, unit, hint, hideLabel, describe, max }: Props) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <div className="min-w-0">
      <label htmlFor={id} className={hideLabel ? "mb-1 block text-sm text-soft @2xl:sr-only" : "mb-1 block text-sm text-soft"}>
        {label}
      </label>
      <div className="field">
        <input
          id={id}
          className="grow tabular-nums"
          inputMode="decimal"
          autoComplete="off"
          placeholder="0"
          aria-label={describe}
          aria-describedby={hint ? `${id}-hint` : undefined}
          value={draft ?? fieldText(value)}
          onFocus={(event) => event.target.select()}
          onChange={(event) => {
            setDraft(event.target.value);
            onChange(Math.min(parseAmount(event.target.value), max ?? Number.MAX_SAFE_INTEGER));
          }}
          onBlur={() => setDraft(null)}
        />
        {typeof unit === "string" ? <span className="pe-3 text-sm whitespace-nowrap text-soft">{unit}</span> : unit}
      </div>
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-sm text-soft">
          {hint}
        </p>
      )}
    </div>
  );
}
