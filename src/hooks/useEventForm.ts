'use client';

import { useEffect, useState } from 'react';
import {
  EVENT_PAGE_COPY,
  EVENT_STORAGE_CONFIG,
} from '@/constants/event';
import {
  createEvent,
  mapEventToFormValues,
  toIsoEndOfDay,
  toIsoStartOfDay,
  updateEvent,
  uploadEventBannerFile,
} from '@/services/event/eventService';
import {
  EventFormErrors,
  EventFormFieldKey,
  EventFormValues,
  EventItem,
  EventTheme,
  UpsertEventPayload,
} from '@/types/event';

interface UseEventFormOptions {
  mode: 'create' | 'edit';
  initialEvent?: EventItem | null;
  onSuccess: (savedEvent: EventItem) => void;
  onError: (message: string) => void;
}

export function useEventForm({
  mode,
  initialEvent,
  onSuccess,
  onError,
}: UseEventFormOptions) {
  const [values, setValues] = useState<EventFormValues>(() =>
    mapEventToFormValues(initialEvent)
  );
  const [errors, setErrors] = useState<EventFormErrors>({});
  const [selectedBannerFile, setSelectedBannerFile] = useState<File | null>(
    null
  );
  const [bannerPreviewUrl, setBannerPreviewUrl] = useState<string>(
    initialEvent?.banner || ''
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const registeredCount = Number(initialEvent?.registered_count || 0);

  useEffect(() => {
    if (!initialEvent) return;
    setValues(mapEventToFormValues(initialEvent));
    setBannerPreviewUrl(initialEvent.banner || '');
    setSelectedBannerFile(null);
  }, [initialEvent]);

  useEffect(() => {
    return () => {
      if (bannerPreviewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(bannerPreviewUrl);
      }
    };
  }, [bannerPreviewUrl]);

  function updateField<K extends EventFormFieldKey>(
    field: K,
    value: EventFormValues[K]
  ) {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  function handleSelectBannerFile(file: File | null) {
    if (!file) return;

    const allowedTypes =
      EVENT_STORAGE_CONFIG.ACCEPTED_MIME_TYPES as readonly string[];
    if (!allowedTypes.includes(file.type)) {
      setErrors((prev) => ({
        ...prev,
        banner: EVENT_PAGE_COPY.form.validation.bannerInvalidType,
      }));
      return;
    }

    if (file.size > EVENT_STORAGE_CONFIG.MAX_FILE_SIZE_BYTES) {
      setErrors((prev) => ({
        ...prev,
        banner: EVENT_PAGE_COPY.form.validation.bannerTooLarge,
      }));
      return;
    }

    if (bannerPreviewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(bannerPreviewUrl);
    }

    const objectUrl = URL.createObjectURL(file);
    setSelectedBannerFile(file);
    setBannerPreviewUrl(objectUrl);
    setErrors((prev) => ({ ...prev, banner: undefined }));
  }

  function handleRemoveBanner() {
    if (bannerPreviewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(bannerPreviewUrl);
    }
    setSelectedBannerFile(null);
    setBannerPreviewUrl('');
    setValues((prev) => ({ ...prev, banner: '' }));
  }

  function validateForm(): boolean {
    const nextErrors: EventFormErrors = {};
    const v = EVENT_PAGE_COPY.form.validation;

    if (!values.event_name.trim()) {
      nextErrors.event_name = v.eventNameRequired;
    }

    if (!values.theme) {
      nextErrors.theme = v.themeRequired;
    }

    if (!values.location.trim()) {
      nextErrors.location = v.locationRequired;
    }

    if (!values.city.trim()) {
      nextErrors.city = v.cityRequired;
    }

    if (!values.province.trim()) {
      nextErrors.province = v.provinceRequired;
    }

    if (!values.start_date) {
      nextErrors.start_date = v.startDateRequired;
    }

    if (!values.end_date) {
      nextErrors.end_date = v.endDateRequired;
    } else if (values.start_date && values.end_date < values.start_date) {
      nextErrors.end_date = v.endDateBeforeStart;
    }

    if (!values.registration_start) {
      nextErrors.registration_start = v.registrationStartRequired;
    }

    if (!values.registration_end) {
      nextErrors.registration_end = v.registrationEndRequired;
    } else {
      if (
        values.registration_start &&
        values.registration_end < values.registration_start
      ) {
        nextErrors.registration_end = v.registrationEndBeforeStart;
      } else if (
        values.start_date &&
        values.registration_end > values.start_date
      ) {
        nextErrors.registration_end = v.registrationAfterEventStart;
      }
    }

    const parsedPrice =
      values.booth_price.trim() === '' ? 0 : Number(values.booth_price);
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      nextErrors.booth_price = v.boothPriceInvalid;
    }

    const parsedQuota = Number(values.booth_quota);
    if (!values.booth_quota.trim()) {
      nextErrors.booth_quota = v.boothQuotaRequired;
    } else if (Number.isNaN(parsedQuota) || parsedQuota < 1) {
      nextErrors.booth_quota = v.boothQuotaMin;
    } else if (mode === 'edit' && parsedQuota < registeredCount) {
      nextErrors.booth_quota = v.boothQuotaBelowRegistered.replace(
        '{count}',
        String(registeredCount)
      );
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function submitForm(): Promise<void> {
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      let resolvedBannerUrl: string | null = values.banner.trim() || null;

      if (selectedBannerFile) {
        resolvedBannerUrl = await uploadEventBannerFile(selectedBannerFile);
      }

      const payload: UpsertEventPayload = {
        event_name: values.event_name.trim(),
        theme: (values.theme || 'general') as EventTheme,
        description: values.description.trim() || null,
        location: values.location.trim(),
        city: values.city.trim(),
        province: values.province.trim(),
        start_date: toIsoStartOfDay(values.start_date),
        end_date: toIsoEndOfDay(values.end_date),
        registration_start: toIsoStartOfDay(values.registration_start),
        registration_end: toIsoEndOfDay(values.registration_end),
        booth_price:
          values.booth_price.trim() === '' ? 0 : Number(values.booth_price),
        booth_quota: Number(values.booth_quota),
        banner: resolvedBannerUrl,
      };

      const saved =
        mode === 'edit' && initialEvent
          ? await updateEvent(initialEvent.id, payload)
          : await createEvent(payload);

      onSuccess(saved);
    } catch (err) {
      onError(
        err instanceof Error
          ? err.message
          : EVENT_PAGE_COPY.form.feedback.genericError
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    values,
    errors,
    bannerPreviewUrl,
    registeredCount,
    isSubmitting,
    updateField,
    handleSelectBannerFile,
    handleRemoveBanner,
    submitForm,
  };
}