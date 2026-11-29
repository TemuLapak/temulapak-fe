import { STATUS_META } from "@/constants/registration";
import type { RegistrationStatus } from "@/types/registration";
import { cx } from "./classes";

export function StatusBadge({ status }: { status: RegistrationStatus }) {
  const { label, className } = STATUS_META[status];
  return (
    <span
      className={cx(
        "inline-block rounded-full px-3 py-0.5 text-[13px] font-bold",
        className,
      )}
    >
      {label}
    </span>
  );
}
