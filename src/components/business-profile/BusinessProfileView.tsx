'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  addMsmeProduct,
  createMsmeProfile,
  fetchMyMsmeProfile,
  removeMsmeProduct,
  updateMsmeProfile,
  type MsmeBusinessProfile,
} from '@/services/msme/profile';
import type { MsmeCategory } from '@/types/registration';
import { ALERT_VARIANT_THEMES } from '@/constants/alert'; // sesuaikan path jika berbeda

const MSME_CATEGORY_OPTIONS: { value: MsmeCategory; label: string }[] = [
  { value: 'food', label: 'Makanan & Minuman' },
  { value: 'fashion', label: 'Fashion' },
  { value: 'services', label: 'Jasa' },
  { value: 'trade and retail', label: 'Perdagangan & Ritel' },
  { value: 'agribusiness', label: 'Agribisnis' },
  { value: 'creative', label: 'Kreatif & Kriya' },
];

function isMsmeCategory(val: string): val is MsmeCategory {
  return MSME_CATEGORY_OPTIONS.some((opt) => opt.value === val);
}

export function BusinessProfileView() {
  const [profile, setProfile] = useState<MsmeBusinessProfile | null>(null);
  const [msmeName, setMsmeName] = useState('');
  const [category, setCategory] = useState<MsmeCategory>('food');
  const [city, setCity] = useState('');
  const [province, setProvince] = useState('');
  const [description, setDescription] = useState('');

  const [newProductName, setNewProductName] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [deletingProductId, setDeletingProductId] = useState<string | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchMyMsmeProfile();
      setProfile(data);
      if (data) {
        setMsmeName(data.msme_name);
        setCategory(isMsmeCategory(data.category) ? data.category : 'food');
        setCity(data.city);
        setProvince(data.province);
        setDescription(data.description);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Gagal memuat profil usaha'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (!msmeName.trim() || !category.trim()) {
      setError('Nama usaha dan kategori usaha wajib diisi.');
      return;
    }

    setIsSavingProfile(true);
    try {
      const payload = {
        msme_name: msmeName.trim(),
        category,
        city: city.trim(),
        province: province.trim(),
        description: description.trim(),
      };

      if (profile?.id) {
        const updated = await updateMsmeProfile(profile.id, payload);
        setProfile((prev) => ({
          ...updated,
          products:
            updated.products.length > 0
              ? updated.products
              : (prev?.products ?? []),
        }));
        setSuccessMessage('Profil usaha berhasil diperbarui.');
      } else {
        const created = await createMsmeProfile(payload);
        setProfile(created);
        setSuccessMessage(
          'Profil usaha berhasil dibuat! Sekarang kamu bisa menambahkan daftar produk usaha.'
        );
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Gagal menyimpan profil usaha'
      );
    } finally {
      setIsSavingProfile(false);
    }
  }

  async function handleAddProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!profile?.id) {
      setError('Simpan profil usaha terlebih dahulu sebelum menambah produk.');
      return;
    }
    const trimmed = newProductName.trim();
    if (!trimmed) return;

    setIsAddingProduct(true);
    setError(null);
    setSuccessMessage(null);
    try {
      const added = await addMsmeProduct(profile.id, trimmed);
      setProfile((prev) =>
        prev ? { ...prev, products: [...prev.products, added] } : prev
      );
      setNewProductName('');
      setSuccessMessage('Produk usaha berhasil ditambahkan.');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Gagal menambahkan produk'
      );
    } finally {
      setIsAddingProduct(false);
    }
  }

  async function handleRemoveProduct(productId: string) {
    if (!profile?.id) return;
    setDeletingProductId(productId);
    setError(null);
    setSuccessMessage(null);
    try {
      await removeMsmeProduct(profile.id, productId);
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              products: prev.products.filter((p) => p.id !== productId),
            }
          : prev
      );
      setSuccessMessage('Produk usaha berhasil dihapus.');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Gagal menghapus produk'
      );
    } finally {
      setDeletingProductId(null);
    }
  }

  const errorTheme = ALERT_VARIANT_THEMES.error;
  const successTheme = ALERT_VARIANT_THEMES.success;

  if (isLoading) {
    return (
      <div className="h-96 rounded-[24px] bg-white border-2 border-[#1F2937] animate-pulse" />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-[28px] md:text-[34px] font-extrabold text-[#1F2937] m-0 leading-tight">
          Business <span className="text-[#0F766E]">Profile</span>
        </h1>
        <p className="text-[14px] text-[#6B7280] mt-1 mb-0">
          Kelola profil usaha dan daftar produk yang akan kamu tawarkan saat
          mendaftar event.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className={`flex items-center gap-3 rounded-2xl bg-white border-2 ${errorTheme.borderClass} shadow-[0_4px_0_#1F2937] px-4 py-3 text-[13px] font-bold`}
        >
          <span
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${errorTheme.badgeBgClass} ${errorTheme.badgeTextClass}`}
          >
            Error
          </span>
          <span className={errorTheme.badgeTextClass}>{error}</span>
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className={`flex items-center gap-3 rounded-2xl bg-white border-2 ${successTheme.borderClass} shadow-[0_4px_0_#1F2937] px-4 py-3 text-[13px] font-bold`}
        >
          <span
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${successTheme.badgeBgClass} ${successTheme.badgeTextClass}`}
          >
            Berhasil
          </span>
          <span className={successTheme.badgeTextClass}>{successMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Form Profil Usaha */}
        <form
          onSubmit={(e) => void handleSaveProfile(e)}
          className="lg:col-span-2 rounded-[24px] bg-white border-2 border-[#1F2937] shadow-[0_6px_0_#1F2937] p-6 flex flex-col gap-5"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[19px] font-extrabold text-[#1F2937] m-0">
              Profil Usaha
            </h2>
            <span
              className={`px-3 py-1 rounded-full text-[12px] font-extrabold border-2 border-[#1F2937] ${
                profile
                  ? `${successTheme.badgeBgClass} ${successTheme.badgeTextClass}`
                  : 'bg-[#FEF3C7] text-[#92400E]'
              }`}
            >
              {profile ? 'Sudah Terdaftar' : 'Belum Dibuat'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] font-extrabold text-[#1F2937] mb-1.5">
                Nama Usaha *
              </label>
              <input
                type="text"
                required
                value={msmeName}
                onChange={(e) => setMsmeName(e.target.value)}
                placeholder="Contoh: Kopi Sore Jogja"
                className="w-full min-h-[44px] px-4 rounded-xl bg-white text-[14px] font-medium text-[#1F2937] border-2 border-[#1F2937] focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
              />
            </div>

            <div>
              <label className="block text-[13px] font-extrabold text-[#1F2937] mb-1.5">
                Kategori *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as MsmeCategory)}
                className="w-full min-h-[44px] px-4 rounded-xl bg-white text-[14px] font-bold text-[#1F2937] border-2 border-[#1F2937] focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
              >
                {MSME_CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[13px] font-extrabold text-[#1F2937] mb-1.5">
                Kota / Kabupaten
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Contoh: Bantul"
                className="w-full min-h-[44px] px-4 rounded-xl bg-white text-[14px] font-medium text-[#1F2937] border-2 border-[#1F2937] focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
              />
            </div>

            <div>
              <label className="block text-[13px] font-extrabold text-[#1F2937] mb-1.5">
                Provinsi
              </label>
              <input
                type="text"
                value={province}
                onChange={(e) => setProvince(e.target.value)}
                placeholder="Contoh: DI Yogyakarta"
                className="w-full min-h-[44px] px-4 rounded-xl bg-white text-[14px] font-medium text-[#1F2937] border-2 border-[#1F2937] focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[13px] font-extrabold text-[#1F2937] mb-1.5">
              Deskripsi Usaha
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tuliskan deskripsi singkat usaha dan produk unggulanmu..."
              className="w-full p-3.5 rounded-2xl bg-white text-[14px] font-medium text-[#1F2937] border-2 border-[#1F2937] focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSavingProfile}
              className="min-h-[44px] px-6 rounded-full bg-[#F97316] text-[#1F2937] text-[14px] font-extrabold border-2 border-[#1F2937] shadow-[0_3px_0_#1F2937] hover:bg-[#FB923C] disabled:opacity-50 cursor-pointer transition-colors"
            >
              {isSavingProfile
                ? 'Menyimpan...'
                : profile
                  ? 'Simpan Perubahan'
                  : 'Simpan Profil Usaha'}
            </button>
          </div>
        </form>

        {/* Panel Produk Usaha */}
        <section className="rounded-[24px] bg-white border-2 border-[#1F2937] shadow-[0_6px_0_#1F2937] p-6 flex flex-col gap-4">
          <div>
            <h2 className="text-[19px] font-extrabold text-[#1F2937] m-0">
              Produk Usaha
            </h2>
            <p className="text-[13px] text-[#6B7280] mt-1 mb-0">
              Tambahkan produk apa saja yang kamu siapkan saat pendaftaran
              event.
            </p>
          </div>

          <form
            onSubmit={(e) => void handleAddProduct(e)}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={newProductName}
              onChange={(e) => setNewProductName(e.target.value)}
              disabled={!profile?.id || isAddingProduct}
              placeholder={
                profile?.id ? 'Nama produk...' : 'Simpan profil dulu...'
              }
              className="flex-1 min-w-0 min-h-[42px] px-3.5 rounded-xl bg-white text-[13px] font-medium text-[#1F2937] border-2 border-[#1F2937] focus:outline-none focus:ring-2 focus:ring-[#0F766E] disabled:bg-[#F3F4F6]"
            />
            <button
              type="submit"
              disabled={
                !profile?.id || isAddingProduct || !newProductName.trim()
              }
              className="min-h-[42px] px-4 rounded-xl bg-[#0F766E] text-white text-[13px] font-extrabold border-2 border-[#1F2937] hover:bg-[#115E59] disabled:opacity-50 cursor-pointer transition-colors"
            >
              {isAddingProduct ? '...' : '+ Tambah'}
            </button>
          </form>

          {!profile?.id ? (
            <div className="rounded-2xl bg-[#FFFBF2] border-2 border-dashed border-[#1F2937] p-4 text-[13px] text-[#4B5563]">
              Buat dan simpan <strong>Profil Usaha</strong> terlebih dahulu
              sebelum menambahkan daftar produk.
            </div>
          ) : profile.products.length === 0 ? (
            <div className="rounded-2xl bg-[#FFFBF2] border-2 border-dashed border-[#D1D5DB] p-4 text-center text-[13px] text-[#6B7280]">
              Belum ada produk yang ditambahkan.
            </div>
          ) : (
            <ul className="flex flex-col gap-2 list-none p-0 m-0">
              {profile.products.map((prod) => (
                <li
                  key={prod.id}
                  className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#FFFBF2] border-2 border-[#1F2937]"
                >
                  <span className="text-[13px] font-bold text-[#1F2937] truncate">
                    {prod.product_name}
                  </span>
                  <button
                    type="button"
                    disabled={deletingProductId === prod.id}
                    onClick={() => void handleRemoveProduct(prod.id)}
                    aria-label={`Hapus ${prod.product_name}`}
                    className={`w-7 h-7 shrink-0 rounded-full bg-white text-[13px] font-extrabold border-2 ${errorTheme.borderClass} ${errorTheme.badgeTextClass} hover:bg-[#FEE2E2] disabled:opacity-50 cursor-pointer flex items-center justify-center`}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}