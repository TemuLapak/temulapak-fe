// Token gaya TemuLapak: oranye #F97316, teal #0F766E, tinta #1F2937.
export const cx = (...c: (string | false | undefined)[]) =>
  c.filter(Boolean).join(" ");

export const ui = {
  card: "rounded-[20px] bg-white p-6 shadow-[0_12px_32px_rgba(31,41,55,0.13)]",
  btn: "inline-flex min-h-11 items-center justify-center rounded-full border-2 px-6 font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] disabled:cursor-not-allowed disabled:opacity-50",
  sm: "min-h-9 px-4 text-sm",
  primary: "border-[#F97316] bg-[#F97316] text-[#1F2937] hover:bg-[#FB923C]",
  teal: "border-[#0F766E] bg-[#0F766E] text-white hover:bg-[#115E59]",
  outline: "border-[#0F766E] bg-white text-[#0F766E] hover:bg-[#F0FDFA]",
  danger: "border-[#B91C1C] bg-white text-[#B91C1C] hover:bg-[#FEF2F2]",
  label: "block text-sm font-bold",
  field:
    "mt-1.5 block min-h-11 w-full rounded-xl border-2 border-[#1F2937] bg-white px-3.5 py-2.5 font-normal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]",
  th: "border-b-2 border-[#1F2937] px-3 py-2.5 text-left text-[13px] font-semibold text-gray-600",
  td: "border-b border-gray-200 px-3 py-3.5 align-middle",
  error: "mt-1 text-sm font-medium text-[#B91C1C]",
} as const;

export const btn = (
  variant: "primary" | "teal" | "outline" | "danger",
  small = false,
) => cx(ui.btn, ui[variant], small && ui.sm);
