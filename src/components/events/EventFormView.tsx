'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChangeEvent, DragEvent, FormEvent, useRef, useState } from 'react';
import { EventPreviewCard } from '@/components/events/EventPreviewCard';
import {
  EVENT_PAGE_COPY,
  EVENT_STORAGE_CONFIG,
  EVENT_THEME_OPTIONS,
} from '@/constants/event';
import { APP_ROUTES } from '@/constants/routes';
import { useAlert } from '@/context/AlertContext';
import { useEventForm } from '@/hooks/useEventForm';
import { EventItem, EventTheme } from '@/types/event';

interface EventFormViewProps {
  mode: 'create' | 'edit';
  initialEvent?: EventItem | null;
}

export function EventFormView({ mode, initialEvent }: EventFormViewProps) {
  const router = useRouter();
  const alert = useAlert();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const {
    values,
    errors,
    bannerPreviewUrl,
    registeredCount,
    isSubmitting,
    updateField,
    handleSelectBannerFile,
    handleRemoveBanner,
    submitForm,
  } = useEventForm({
    mode,
    initialEvent,
    onSuccess: (saved) => {
      alert.success(
        mode === 'edit'
          ? EVENT_PAGE_COPY.form.feedback.updateSuccess
          : EVENT_PAGE_COPY.form.feedback.createSuccess
      );
      router.push(APP_ROUTES.EVENT_DETAIL(saved.id));
    },
    onError: (message) => {
      alert.error(message);
    },
  });

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    handleSelectBannerFile(file);
    event.target.value = '';
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDraggingOver(false);
    const file = event.dataTransfer.files?.[0] ?? null;
    handleSelectBannerFile(file);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitForm();
  }

  const inputBaseClass =
    'w-full min-h-[44px] px-4 rounded-xl bg-white border-2 border-[#1F2937] text-[14px] text-[#1F2937] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#0F766E] disabled:opacity-60';

  const quotaWarningMessage =
    EVENT_PAGE_COPY.form.quotaFloorWarningTemplate.replace(
      /\{count\}/g,
      String(registeredCount)
    );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href={APP_ROUTES.EVENTS}
          className="inline-flex items-center gap-1.5 text-[13px] font-extrabold text-[#0F766E] hover:underline no-underline mb-2"
        >
          <span aria-hidden="true">&lsaquo;</span>
          <span>{EVENT_PAGE_COPY.form.backLinkLabel}</span>
        </Link>

        <h1 className="text-[28px] md:text-[34px] font-extrabold text-[#1F2937] m-0 leading-tight">
          {mode === 'edit' ? (
            <>
              {EVENT_PAGE_COPY.form.editTitleLeading}{' '}
              <span className="text-[#0F766E]">
                {EVENT_PAGE_COPY.form.editTitleHighlight}
              </span>
            </>
          ) : (
            <>
              {EVENT_PAGE_COPY.form.createTitleLeading}{' '}
              <span className="text-[#0F766E]">
                {EVENT_PAGE_COPY.form.createTitleHighlight}
              </span>
            </>
          )}
        </h1>

        <p className="text-[14px] text-[#6B7280] mt-1 mb-0">
          {mode === 'edit' && initialEvent
            ? `${EVENT_PAGE_COPY.form.editSubtitlePrefix} ${initialEvent.event_name}.`
            : EVENT_PAGE_COPY.form.createSubtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="lg:col-span-8 rounded-[24px] bg-white border-2 border-[#1F2937] shadow-[0_6px_0_#1F2937] p-6 md:p-8 flex flex-col gap-7"
        >
          {mode === 'edit' && registeredCount > 0 && (
            <div className="rounded-2xl bg-[#FFFBEB] border border-[#F59E0B] px-4 py-3 flex items-start gap-3">
              <span
                aria-hidden="true"
                className="text-[#B45309] font-extrabold text-[15px] leading-snug"
              >
                &#9888;
              </span>
              <p className="text-[13px] font-bold text-[#78350F] m-0 leading-snug">
                {quotaWarningMessage}
              </p>
            </div>
          )}

          <section className="flex flex-col gap-4">
            <h2 className="text-[16px] font-extrabold text-[#1F2937] m-0">
              {EVENT_PAGE_COPY.form.sections.basics}
            </h2>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="event-name"
                className="text-[13px] font-extrabold text-[#1F2937]"
              >
                {EVENT_PAGE_COPY.form.fields.eventNameLabel}
              </label>
              <input
                id="event-name"
                type="text"
                value={values.event_name}
                disabled={isSubmitting}
                placeholder={EVENT_PAGE_COPY.form.fields.eventNamePlaceholder}
                onChange={(e) => updateField('event_name', e.target.value)}
                className={inputBaseClass}
              />
              {errors.event_name && (
                <p className="text-[12px] font-bold text-[#DC2626] m-0">
                  {errors.event_name}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="event-theme"
                className="text-[13px] font-extrabold text-[#1F2937]"
              >
                {EVENT_PAGE_COPY.form.fields.themeLabel}
              </label>
              <select
                id="event-theme"
                value={values.theme}
                disabled={isSubmitting}
                onChange={(e) =>
                  updateField('theme', e.target.value as EventTheme | '')
                }
                className={inputBaseClass}
              >
                <option value="">
                  {EVENT_PAGE_COPY.form.fields.themePlaceholder}
                </option>
                {EVENT_THEME_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {errors.theme && (
                <p className="text-[12px] font-bold text-[#DC2626] m-0">
                  {errors.theme}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="event-description"
                className="text-[13px] font-extrabold text-[#1F2937]"
              >
                {EVENT_PAGE_COPY.form.fields.descriptionLabel}
              </label>
              <textarea
                id="event-description"
                rows={4}
                value={values.description}
                disabled={isSubmitting}
                placeholder={EVENT_PAGE_COPY.form.fields.descriptionPlaceholder}
                onChange={(e) => updateField('description', e.target.value)}
                className="w-full p-4 rounded-xl bg-white border-2 border-[#1F2937] text-[14px] text-[#1F2937] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#0F766E] disabled:opacity-60 resize-y"
              />
              <p className="text-[12px] text-[#6B7280] m-0">
                {EVENT_PAGE_COPY.form.fields.descriptionHelper}
              </p>
            </div>
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="text-[16px] font-extrabold text-[#1F2937] m-0">
              {EVENT_PAGE_COPY.form.sections.location}
            </h2>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="event-location"
                className="text-[13px] font-extrabold text-[#1F2937]"
              >
                {EVENT_PAGE_COPY.form.fields.locationLabel}
              </label>
              <input
                id="event-location"
                type="text"
                value={values.location}
                disabled={isSubmitting}
                placeholder={EVENT_PAGE_COPY.form.fields.locationPlaceholder}
                onChange={(e) => updateField('location', e.target.value)}
                className={inputBaseClass}
              />
              {errors.location && (
                <p className="text-[12px] font-bold text-[#DC2626] m-0">
                  {errors.location}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="event-city"
                  className="text-[13px] font-extrabold text-[#1F2937]"
                >
                  {EVENT_PAGE_COPY.form.fields.cityLabel}
                </label>
                <input
                  id="event-city"
                  type="text"
                  value={values.city}
                  disabled={isSubmitting}
                  placeholder={EVENT_PAGE_COPY.form.fields.cityPlaceholder}
                  onChange={(e) => updateField('city', e.target.value)}
                  className={inputBaseClass}
                />
                {errors.city && (
                  <p className="text-[12px] font-bold text-[#DC2626] m-0">
                    {errors.city}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="event-province"
                  className="text-[13px] font-extrabold text-[#1F2937]"
                >
                  {EVENT_PAGE_COPY.form.fields.provinceLabel}
                </label>
                <input
                  id="event-province"
                  type="text"
                  value={values.province}
                  disabled={isSubmitting}
                  placeholder={EVENT_PAGE_COPY.form.fields.provincePlaceholder}
                  onChange={(e) => updateField('province', e.target.value)}
                  className={inputBaseClass}
                />
                {errors.province && (
                  <p className="text-[12px] font-bold text-[#DC2626] m-0">
                    {errors.province}
                  </p>
                )}
              </div>
            </div>
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="text-[16px] font-extrabold text-[#1F2937] m-0">
              {EVENT_PAGE_COPY.form.sections.schedule}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="event-start-date"
                  className="text-[13px] font-extrabold text-[#1F2937]"
                >
                  {EVENT_PAGE_COPY.form.fields.startDateLabel}
                </label>
                <input
                  id="event-start-date"
                  type="date"
                  value={values.start_date}
                  disabled={isSubmitting}
                  onChange={(e) => updateField('start_date', e.target.value)}
                  className={inputBaseClass}
                />
                {errors.start_date && (
                  <p className="text-[12px] font-bold text-[#DC2626] m-0">
                    {errors.start_date}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="event-end-date"
                  className="text-[13px] font-extrabold text-[#1F2937]"
                >
                  {EVENT_PAGE_COPY.form.fields.endDateLabel}
                </label>
                <input
                  id="event-end-date"
                  type="date"
                  value={values.end_date}
                  disabled={isSubmitting}
                  onChange={(e) => updateField('end_date', e.target.value)}
                  className={inputBaseClass}
                />
                {errors.end_date && (
                  <p className="text-[12px] font-bold text-[#DC2626] m-0">
                    {errors.end_date}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="registration-start"
                  className="text-[13px] font-extrabold text-[#1F2937]"
                >
                  {EVENT_PAGE_COPY.form.fields.registrationStartLabel}
                </label>
                <input
                  id="registration-start"
                  type="date"
                  value={values.registration_start}
                  disabled={isSubmitting}
                  onChange={(e) =>
                    updateField('registration_start', e.target.value)
                  }
                  className={inputBaseClass}
                />
                {errors.registration_start && (
                  <p className="text-[12px] font-bold text-[#DC2626] m-0">
                    {errors.registration_start}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="registration-end"
                  className="text-[13px] font-extrabold text-[#1F2937]"
                >
                  {EVENT_PAGE_COPY.form.fields.registrationEndLabel}
                </label>
                <input
                  id="registration-end"
                  type="date"
                  value={values.registration_end}
                  disabled={isSubmitting}
                  onChange={(e) =>
                    updateField('registration_end', e.target.value)
                  }
                  className={inputBaseClass}
                />
                <p className="text-[11px] text-[#6B7280] m-0">
                  {EVENT_PAGE_COPY.form.fields.registrationEndHelper}
                </p>
                {errors.registration_end && (
                  <p className="text-[12px] font-bold text-[#DC2626] m-0">
                    {errors.registration_end}
                  </p>
                )}
              </div>
            </div>
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="text-[16px] font-extrabold text-[#1F2937] m-0">
              {EVENT_PAGE_COPY.form.sections.booths}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="booth-price"
                  className="text-[13px] font-extrabold text-[#1F2937]"
                >
                  {EVENT_PAGE_COPY.form.fields.boothPriceLabel}
                </label>
                <input
                  id="booth-price"
                  type="number"
                  min={0}
                  step={1000}
                  value={values.booth_price}
                  disabled={isSubmitting}
                  placeholder={EVENT_PAGE_COPY.form.fields.boothPricePlaceholder}
                  onChange={(e) => updateField('booth_price', e.target.value)}
                  className={inputBaseClass}
                />
                {errors.booth_price && (
                  <p className="text-[12px] font-bold text-[#DC2626] m-0">
                    {errors.booth_price}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="booth-quota"
                  className="text-[13px] font-extrabold text-[#1F2937]"
                >
                  {EVENT_PAGE_COPY.form.fields.boothQuotaLabel}
                </label>
                <input
                  id="booth-quota"
                  type="number"
                  min={mode === 'edit' && registeredCount > 0 ? registeredCount : 1}
                  value={values.booth_quota}
                  disabled={isSubmitting}
                  placeholder={EVENT_PAGE_COPY.form.fields.boothQuotaPlaceholder}
                  onChange={(e) => updateField('booth_quota', e.target.value)}
                  className={inputBaseClass}
                />
                {errors.booth_quota && (
                  <p className="text-[12px] font-bold text-[#DC2626] m-0">
                    {errors.booth_quota}
                  </p>
                )}
              </div>
            </div>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-[16px] font-extrabold text-[#1F2937] m-0">
              {EVENT_PAGE_COPY.form.sections.banner}
            </h2>

            <input
              ref={fileInputRef}
              type="file"
              accept={EVENT_STORAGE_CONFIG.ACCEPT_ATTRIBUTE}
              onChange={handleFileChange}
              className="hidden"
            />

            {bannerPreviewUrl ? (
              <div className="flex flex-wrap items-center gap-4">
                <div className="w-36 h-20 rounded-xl overflow-hidden border-2 border-[#1F2937] bg-[#F3F4F6]">
                  <img
                    src={bannerPreviewUrl}
                    alt={EVENT_PAGE_COPY.form.bannerUpload.previewAlt}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => fileInputRef.current?.click()}
                    className="min-h-[40px] px-4 rounded-full bg-white text-[#1F2937] text-[13px] font-extrabold border-2 border-[#1F2937] hover:bg-[#FFF7ED] cursor-pointer disabled:opacity-50"
                  >
                    {EVENT_PAGE_COPY.form.bannerUpload.replaceButtonLabel}
                  </button>

                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={handleRemoveBanner}
                    className="min-h-[40px] px-4 rounded-full bg-white text-[#DC2626] text-[13px] font-bold border border-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer disabled:opacity-50"
                  >
                    {EVENT_PAGE_COPY.form.bannerUpload.removeButtonLabel}
                  </button>
                </div>
              </div>
            ) : (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingOver(true);
                }}
                onDragLeave={() => setIsDraggingOver(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                className={`rounded-2xl border-2 border-dashed border-[#1F2937] p-8 flex flex-col items-center justify-center text-center gap-2 cursor-pointer transition-colors ${
                  isDraggingOver ? 'bg-[#FFF7ED]' : 'bg-[#FFFBF2] hover:bg-[#FFF7ED]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="text-[#0F766E] text-[20px] font-extrabold"
                >
                  &uarr;
                </span>
                <p className="text-[13px] font-extrabold text-[#1F2937] m-0">
                  {EVENT_PAGE_COPY.form.bannerUpload.dropPromptLeading}{' '}
                  <span className="text-[#0F766E] underline">
                    {EVENT_PAGE_COPY.form.bannerUpload.browseLinkText}
                  </span>
                </p>
                <p className="text-[11px] text-[#6B7280] m-0">
                  {EVENT_PAGE_COPY.form.bannerUpload.formatHint}
                </p>
              </div>
            )}

            {errors.banner && (
              <p className="text-[12px] font-bold text-[#DC2626] m-0">
                {errors.banner}
              </p>
            )}
          </section>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="min-h-[46px] px-7 rounded-full bg-[#F97316] text-[#1F2937] text-[14px] font-extrabold border-2 border-[#1F2937] shadow-[0_3px_0_#1F2937] hover:bg-[#FB923C] cursor-pointer disabled:opacity-60 transition-colors"
            >
              {isSubmitting
                ? mode === 'edit'
                  ? EVENT_PAGE_COPY.form.actions.savingLabel
                  : EVENT_PAGE_COPY.form.actions.creatingLabel
                : mode === 'edit'
                  ? EVENT_PAGE_COPY.form.actions.editSubmitLabel
                  : EVENT_PAGE_COPY.form.actions.createSubmitLabel}
            </button>

            <Link
              href={APP_ROUTES.EVENTS}
              className="inline-flex items-center justify-center min-h-[46px] px-6 rounded-full bg-white text-[#1F2937] text-[14px] font-extrabold border-2 border-[#1F2937] hover:bg-[#F3F4F6] no-underline transition-colors"
            >
              {EVENT_PAGE_COPY.form.actions.cancelLabel}
            </Link>
          </div>
        </form>

        <div className="lg:col-span-4 lg:sticky lg:top-6">
          <EventPreviewCard
            mode={mode}
            values={values}
            bannerPreviewUrl={bannerPreviewUrl}
            registeredCount={registeredCount}
          />
        </div>
      </div>
    </div>
  );
}