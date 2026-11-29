import { TIMELINE_STEPS } from "@/constants/registration";
import { cx } from "./classes";

/** `completed` = jumlah langkah yang sudah selesai (0–4). */
export function StatusTimeline({ completed }: { completed: number }) {
  return (
    <ol className="m-0 list-none p-0">
      {TIMELINE_STEPS.map((label, i) => {
        const done = i < completed;
        const current = i === completed;
        return (
          <li
            key={label}
            aria-current={current ? "step" : undefined}
            className={cx("flex items-center gap-3.5 py-2.5", current && "font-bold")}
          >
            <span
              className={cx(
                "grid size-[34px] flex-none place-items-center rounded-full border-2 border-[#0F766E] font-extrabold",
                done ? "bg-[#0F766E] text-white" : "text-[#0F766E]",
              )}
            >
              {i + 1}
            </span>
            {label}
          </li>
        );
      })}
    </ol>
  );
}
