'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { LockOutlineIcon } from '@/components/ui/WorkspaceIcons';
import {
  PROFILE_PAGE_COPY,
  PROFILE_VALIDATION_RULES,
  ROLE_DISPLAY_META,
} from '@/constants/profile';
import { APP_ROUTES } from '@/constants/routes';
import { useAlert } from '@/context/AlertContext';
import { useProfile } from '@/hooks/useProfile';
import { ProfileFormErrors } from '@/types/profile';

export function EditProfileForm() {
  const router = useRouter();
  const alert = useAlert();
  const { profile, isLoading, isSaving, error, reloadProfile, saveProfileChanges } =
    useProfile();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [fieldErrors, setFieldErrors] = useState<ProfileFormErrors>({});

  useEffect(() => {
    if (!profile) return;
    setName(profile.name ?? '');
    setPhone(profile.phone ?? '');
  }, [profile]);

  const hasUnsavedChanges = useMemo(() => {
    if (!profile) return false;
    const savedName = (profile.name ?? '').trim();
    const savedPhone = (profile.phone ?? '').trim();
    return name.trim() !== savedName || phone.trim() !== savedPhone;
  }, [profile, name, phone]);

  function validateForm(): boolean {
    const errors: ProfileFormErrors = {};
    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();

    if (!trimmedName) {
      errors.name = PROFILE_PAGE_COPY.validation.nameRequired;
    } else if (trimmedName.length < PROFILE_VALIDATION_RULES.MIN_NAME_LENGTH) {
      errors.name = PROFILE_PAGE_COPY.validation.nameMinLength;
    } else if (trimmedName.length > PROFILE_VALIDATION_RULES.MAX_NAME_LENGTH) {
      errors.name = PROFILE_PAGE_COPY.validation.nameMaxLength;
    }

    if (
      trimmedPhone &&
      !PROFILE_VALIDATION_RULES.PHONE_REGEX.test(trimmedPhone)
    ) {
      errors.phone = PROFILE_PAGE_COPY.validation.phoneInvalid;
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validateForm()) return;

    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();

    try {
      await saveProfileChanges({
        name: trimmedName,
        phone: trimmedPhone ? trimmedPhone : null,
      });

      alert.success(PROFILE_PAGE_COPY.edit.saveSuccessMessage);
      router.push(APP_ROUTES.PROFILE);
    } catch (err) {
      alert.error(
        err instanceof Error
          ? err.message
          : PROFILE_PAGE_COPY.validation.genericError
      );
    }
  }

  const roleBadgeLabel = profile
    ? ROLE_DISPLAY_META[profile.role]?.badgeLabel ?? profile.role.toUpperCase()
    : ROLE_DISPLAY_META.msme.badgeLabel;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-start gap-2">
        <Link
          href={APP_ROUTES.PROFILE}
          className="inline-flex items-center gap-1.5 text-[14px] font-extrabold text-[#0F766E] hover:underline no-underline"
        >
          <svg
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-4 h-4"
            aria-hidden="true"
          >
            <polyline points="12 15 7 10 12 5" />
          </svg>
          <span>{PROFILE_PAGE_COPY.edit.backLinkLabel}</span>
        </Link>

        <h1 className="text-[36px] md:text-[42px] font-extrabold tracking-tight text-[#1F2937] m-0 leading-tight">
          {PROFILE_PAGE_COPY.edit.titleLeading}{' '}
          <span className="text-[#0F766E]">
            {PROFILE_PAGE_COPY.edit.titleHighlight}
          </span>
        </h1>

        <p className="text-[16px] text-[#4B5563] m-0">
          {PROFILE_PAGE_COPY.edit.subtitle}
        </p>
      </div>

      {isLoading ? (
        <div className="w-full h-[420px] rounded-[24px] bg-white border-2 border-[#1F2937] animate-pulse" />
      ) : error || !profile ? (
        <div className="w-full rounded-[24px] bg-white border-2 border-[#1F2937] p-8 flex flex-col items-start gap-4">
          <h2 className="text-[20px] font-extrabold text-[#991B1B] m-0">
            {PROFILE_PAGE_COPY.view.loadErrorTitle}
          </h2>
          <p className="text-[14px] text-[#4B5563] m-0">{error}</p>
          <button
            type="button"
            onClick={() => void reloadProfile()}
            className="min-h-[44px] px-6 rounded-full bg-[#F97316] text-[#1F2937] text-[14px] font-extrabold border-2 border-[#1F2937] hover:bg-[#FB923C] cursor-pointer"
          >
            {PROFILE_PAGE_COPY.view.retryButtonLabel}
          </button>
        </div>
      ) : (
        <form
          onSubmit={(e) => void handleSubmit(e)}
          noValidate
          className="w-full rounded-[24px] bg-white border-2 border-[#1F2937] shadow-[0_6px_0_#1F2937] p-6 md:p-8 flex flex-col gap-5"
        >
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <h2 className="text-[20px] font-extrabold text-[#1F2937] m-0">
              {PROFILE_PAGE_COPY.edit.cardTitle}
            </h2>

            {hasUnsavedChanges && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-[12px] font-extrabold bg-[#FFEDD5] text-[#C2410C]">
                {PROFILE_PAGE_COPY.edit.unsavedBadgeLabel}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="profile-full-name"
              className="text-[14px] font-extrabold text-[#1F2937]"
            >
              {PROFILE_PAGE_COPY.edit.fullNameLabel}
            </label>

            <input
              id="profile-full-name"
              type="text"
              autoComplete="name"
              value={name}
              disabled={isSaving}
              placeholder={PROFILE_PAGE_COPY.edit.fullNamePlaceholder}
              onChange={(e) => {
                setName(e.target.value);
                if (fieldErrors.name) {
                  setFieldErrors((prev) => ({ ...prev, name: undefined }));
                }
              }}
              className={`w-full min-h-[48px] px-4 rounded-xl bg-white border-2 text-[15px] font-medium text-[#1F2937] focus:outline-none transition-colors ${
                fieldErrors.name
                  ? 'border-[#DC2626]'
                  : 'border-[#1F2937] focus:border-[#0F766E]'
              }`}
            />

            {fieldErrors.name ? (
              <p className="text-[13px] font-semibold text-[#DC2626] m-0">
                {fieldErrors.name}
              </p>
            ) : (
              <p className="text-[13px] text-[#6B7280] m-0">
                {PROFILE_PAGE_COPY.edit.fullNameHelper}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="profile-phone-number"
              className="text-[14px] font-extrabold text-[#1F2937]"
            >
              {PROFILE_PAGE_COPY.edit.phoneLabel}{' '}
              <span className="font-normal text-[#6B7280]">
                {PROFILE_PAGE_COPY.edit.phoneOptionalTag}
              </span>
            </label>

            <input
              id="profile-phone-number"
              type="tel"
              autoComplete="tel"
              value={phone}
              disabled={isSaving}
              placeholder={PROFILE_PAGE_COPY.edit.phonePlaceholder}
              onChange={(e) => {
                setPhone(e.target.value);
                if (fieldErrors.phone) {
                  setFieldErrors((prev) => ({ ...prev, phone: undefined }));
                }
              }}
              className={`w-full min-h-[48px] px-4 rounded-xl bg-white border-2 text-[15px] font-medium text-[#1F2937] focus:outline-none transition-colors ${
                fieldErrors.phone
                  ? 'border-[#DC2626]'
                  : 'border-[#1F2937] focus:border-[#0F766E]'
              }`}
            />

            {fieldErrors.phone ? (
              <p className="text-[13px] font-semibold text-[#DC2626] m-0">
                {fieldErrors.phone}
              </p>
            ) : (
              <p className="text-[13px] text-[#6B7280] m-0">
                {PROFILE_PAGE_COPY.edit.phoneHelper}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-[14px] font-extrabold text-[#1F2937]">
              {PROFILE_PAGE_COPY.edit.roleLabel}
            </span>

            <div
              aria-label={PROFILE_PAGE_COPY.edit.roleLockedAriaLabel}
              className="w-full min-h-[48px] px-4 rounded-xl bg-[#F3F4F6] border-2 border-[#D1D5DB] flex items-center justify-between"
            >
              <span className="inline-flex items-center px-3 py-1 rounded-full text-[12px] font-extrabold uppercase bg-[#FFEDD5] text-[#C2410C]">
                {roleBadgeLabel}
              </span>

              <LockOutlineIcon className="w-4 h-4 text-[#6B7280]" />
            </div>

            <p className="text-[13px] text-[#6B7280] m-0">
              {PROFILE_PAGE_COPY.edit.roleHelper}
            </p>
          </div>

          <div className="flex items-center gap-3 pt-2 flex-wrap">
            <button
              type="submit"
              disabled={isSaving || !hasUnsavedChanges}
              className="min-h-[46px] px-7 rounded-full bg-[#F97316] text-[#1F2937] text-[15px] font-extrabold border-2 border-[#1F2937] hover:bg-[#FB923C] transition-colors cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed"
            >
              {isSaving
                ? PROFILE_PAGE_COPY.edit.savingButtonLabel
                : PROFILE_PAGE_COPY.edit.saveButtonLabel}
            </button>

            <Link
              href={APP_ROUTES.PROFILE}
              className="inline-flex items-center justify-center min-h-[46px] px-7 rounded-full bg-white text-[#1F2937] text-[15px] font-extrabold border-2 border-[#0F766E] hover:bg-[#F0FDFA] no-underline transition-colors"
            >
              {PROFILE_PAGE_COPY.edit.cancelButtonLabel}
            </Link>
          </div>
        </form>
      )}
    </div>
  );
}