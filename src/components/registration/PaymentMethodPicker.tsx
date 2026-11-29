"use client";

import { PAYMENT_METHODS } from "@/constants/registration";
import type { PaymentMethod } from "@/types/payment";
import { ui } from "./classes";

interface Props {
  value: PaymentMethod;
  onChange: (m: PaymentMethod) => void;
}

export function PaymentMethodPicker({ value, onChange }: Props) {
  return (
    <fieldset className={`${ui.card} m-0 border-0`}>
      <legend className="float-left mb-4 text-xl font-extrabold">Metode Pembayaran</legend>
      <div className="clear-both">
        {PAYMENT_METHODS.map((m) => (
          <label
            key={m.value}
            className="mb-3 flex cursor-pointer items-center gap-3 rounded-[14px] border-2 border-[#1F2937] px-4 py-3.5 font-bold has-[:checked]:bg-[#FFEDD5]"
          >
            <input
              type="radio"
              name="payment-method"
              className="size-[18px]"
              checked={value === m.value}
              onChange={() => onChange(m.value)}
            />
            {m.label}
          </label>
        ))}
        <p className="m-0 text-sm text-gray-600">
          Status pembayaran diperbarui otomatis setelah pembayaran terkonfirmasi.
        </p>
      </div>
    </fieldset>
  );
}
