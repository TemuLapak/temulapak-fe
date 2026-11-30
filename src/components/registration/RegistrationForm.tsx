"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { MSME_CATEGORIES } from "@/constants/registration";
import type { RegistrationFormValues } from "@/types/registration";
import { btn, ui } from "./classes";

const schema = z.object({
  businessName: z.string().min(2, "Business name must be at least 2 characters."),
  category: z.string().min(1, "Select a product category."),
  description: z.string().min(10, "Describe your product in at least 10 characters."),
  boothCount: z
    .number({ message: "Enter the number of booths." })
    .int()
    .min(1, "At least 1 booth is required.")
    .max(10, "You can apply for up to 10 booths."),
  phone: z
    .string()
    .regex(/^(\+62|62|0)8[\d\s-]{7,14}$/, "Enter a valid WhatsApp number."),
  documents: z.custom<FileList>().optional(),
  agree: z.boolean().refine((v) => v, "Please agree to the event terms and conditions."),
});

interface Props {
  onSubmit: (values: RegistrationFormValues) => void | Promise<void>;
  cancelHref: string;
  onCancel?: () => void;
  defaultValues?: Partial<RegistrationFormValues>;
}

export function RegistrationForm({
  onSubmit,
  cancelHref,
  onCancel,
  defaultValues,
}: Props) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegistrationFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { boothCount: 1, agree: false, ...defaultValues },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className={ui.card}>
      <h2 className="mb-4 mt-0 text-xl font-extrabold">Business Details</h2>

      <div className="mb-4">
        <label className={ui.label}>
          Business name
          <input className={ui.field} {...register("businessName")} />
        </label>
        {errors.businessName && (
          <p className={ui.error}>{errors.businessName.message}</p>
        )}
      </div>

      <div className="mb-4">
        <label className={ui.label}>
          Product category
          <select className={ui.field} {...register("category")}>
            <option value="">Select a category</option>
            {MSME_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
        {errors.category && (
          <p className={ui.error}>{errors.category.message}</p>
        )}
      </div>

      <div className="mb-4">
        <label className={ui.label}>
          Product description
          <textarea rows={4} className={ui.field} {...register("description")} />
        </label>
        {errors.description && (
          <p className={ui.error}>{errors.description.message}</p>
        )}
      </div>

      <div className="mb-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label className={ui.label}>
            Number of booths
            <input
              type="number"
              min={1}
              className={ui.field}
              {...register("boothCount", { valueAsNumber: true })}
            />
          </label>
          {errors.boothCount && (
            <p className={ui.error}>{errors.boothCount.message}</p>
          )}
        </div>
        <div>
          <label className={ui.label}>
            WhatsApp number
            <input type="tel" className={ui.field} {...register("phone")} />
          </label>
          {errors.phone && <p className={ui.error}>{errors.phone.message}</p>}
        </div>
      </div>

      <label className={`${ui.label} mb-4`}>
        Supporting documents (business license / product photos)
        <input
          type="file"
          multiple
          className={ui.field}
          {...register("documents")}
        />
      </label>

      <div className="mb-5">
        <label className="flex items-center gap-2.5 text-sm font-normal">
          <input type="checkbox" className="size-5" {...register("agree")} />
          I agree to the event terms and conditions.
        </label>
        {errors.agree && <p className={ui.error}>{errors.agree.message}</p>}
      </div>

      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={isSubmitting} className={btn("primary")}>
          {isSubmitting ? "Submitting..." : "Submit application"}
        </button>
        {onCancel ? (
          <button type="button" onClick={onCancel} className={btn("outline")}>
            Cancel
          </button>
        ) : (
          <Link href={cancelHref} className={btn("outline")}>
            Cancel
          </Link>
        )}
      </div>
    </form>
  );
}