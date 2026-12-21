import type { ReactNode } from "react";
import "./ui.css";

interface SegmentedProps<T extends string> {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: ReactNode }[];
  label: string;
}

/** Accessible segmented control (a row of toggle buttons). */
export function Segmented<T extends string>({ value, onChange, options, label }: SegmentedProps<T>) {
  return (
    <div className="ss-seg" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" className="ss-seg__btn" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
export default Segmented;
