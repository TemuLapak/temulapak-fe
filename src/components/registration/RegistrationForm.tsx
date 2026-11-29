"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { MSME_CATEGORIES } from "@/constants/registration";
import type { RegistrationFormValues } from "@/types/registration";
import { btn, ui } from "./classes";

const schema = z.object({
  businessName: z.string().min(2, "Nama usaha minimal 2 karakter"),
  category: z.string().min(1, "Pilih kategori produk"),
  description: z.string().min(10, "Jelaskan produkmu minimal 10 karakter"),
  boothCount: z
    .number({ message: "Isi jumlah lapak" })
    .int()
    .min(1, "Minimal 1 lapak")
    .max(10, "Maksimal 10 lapak"),
  phone: z
    .string()
    .regex(/^(\+62|62|0)8[\d\s-]{7,14}$/, "Nomor WhatsApp tidak valid"),
  documents: z.custom<FileList>().optional(),
  agree: z.boolean().refine((v) => v, "Setujui syarat dan ketentuan dulu"),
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
      <h2 className="mb-4 mt-0 text-xl font-extrabold">Data Usaha</h2>

      <div className="mb-4">
        <label className={ui.label}>
          Nama usaha
          <input className={ui.field} {...register("businessName")} />
        </label>
        {errors.businessName && (
          <p className={ui.error}>{errors.businessName.message}</p>
        )}
      </div>

      <div className="mb-4">
        <label className={ui.label}>
          Kategori produk
          <select className={ui.field} {...register("category")}>
            <option value="">Pilih kategori</option>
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
          Deskripsi produk
          <textarea rows={4} className={ui.field} {...register("description")} />
        </label>
        {errors.description && (
          <p className={ui.error}>{errors.description.message}</p>
        )}
      </div>

      <div className="mb-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label className={ui.label}>
            Jumlah lapak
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
            Nomor WhatsApp
            <input type="tel" className={ui.field} {...register("phone")} />
          </label>
          {errors.phone && <p className={ui.error}>{errors.phone.message}</p>}
        </div>
      </div>

      <label className={`${ui.label} mb-4`}>
        Dokumen pendukung (NIB / foto produk)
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
          Saya setuju dengan syarat dan ketentuan event.
        </label>
        {errors.agree && <p className={ui.error}>{errors.agree.message}</p>}
      </div>

      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={isSubmitting} className={btn("primary")}>
          {isSubmitting ? "Mengirim..." : "Kirim pendaftaran"}
        </button>
        {onCancel ? (
          <button type="button" onClick={onCancel} className={btn("outline")}>
            Batal
          </button>
        ) : (
          <Link href={cancelHref} className={btn("outline")}>
            Batal
          </Link>
        )}
      </div>
    </form>
  );
}