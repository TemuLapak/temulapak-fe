import { EventBannerArtwork } from '@/components/events/EventBannerArtwork';
import { EventStatusPill } from '@/components/events/EventStatusPill';
import { EVENT_PAGE_COPY } from '@/constants/event';
import {
  formatCurrencyIdr,
  formatEventDateRange,
  getRegistrationWindowSummary,
  getThemeDisplayLabel,
} from '@/services/event/eventService';
import { EventFormValues } from '@/types/event';

interface EventPreviewCardProps {
  mode: 'create' | 'edit';
  values: EventFormValues;
  bannerPreviewUrl: string;
  registeredCount?: number;
}

export function EventPreviewCard({
  mode,
  values,
  bannerPreviewUrl,
  registeredCount = 0,
}: EventPreviewCardProps) {
  const titleText =
    values.event_name.trim() || EVENT_PAGE_COPY.form.preview.placeholderTitle;

  const locationParts = [values.city.trim(), values.province.trim()].filter(
    Boolean
  );
  const locationText =
    locationParts.length > 0
      ? locationParts.join(', ')
      : EVENT_PAGE_COPY.form.preview.placeholderLocation;

  const dateRangeText =
    formatEventDateRange(values.start_date, values.end_date) ||
    EVENT_PAGE_COPY.form.preview.placeholderDates;

  const themeLabel = getThemeDisplayLabel(values.theme);

  const quota = Math.max(0, Number(values.booth_quota || 0));
  const remaining = Math.max(0, quota - registeredCount);
  const fillPercentage =
    quota > 0 ? Math.min(100, Math.round((registeredCount / quota) * 100)) : 0;

  const statusSummary =
    mode === 'create'
      ? {
          label: EVENT_PAGE_COPY.status.draftPreview,
          tone: 'neutral' as const,
        }
      : (() => {
          const info = getRegistrationWindowSummary({
            registration_start: values.registration_start,
            registration_end: values.registration_end,
            booth_quota: quota,
            registered_count: registeredCount,
          });
          return {
            label: info.label,
            tone:
              info.state === 'open'
                ? ('teal' as const)
                : info.state === 'upcoming'
                  ? ('neutral' as const)
                  : ('red' as const),
          };
        })();

  return (
    <aside className="flex flex-col gap-3">
      <h2 className="text-[13px] font-extrabold text-[#1F2937] m-0">
        {EVENT_PAGE_COPY.form.preview.heading}
      </h2>

      <div className="rounded-[20px] bg-white border-2 border-[#1F2937] shadow-[0_4px_0_#1F2937] overflow-hidden">
        <div className="border-b-2 border-[#1F2937]">
          <EventBannerArtwork
            bannerUrl={bannerPreviewUrl}
            alt={titleText}
            variant="preview"
            muted={mode === 'create' && !bannerPreviewUrl}
          />
        </div>

        <div className="p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <EventStatusPill label={themeLabel} tone="orange" />
            <EventStatusPill
              label={statusSummary.label}
              tone={statusSummary.tone}
            />
          </div>

          <div>
            <p className="text-[16px] font-extrabold text-[#1F2937] m-0 leading-snug">
              {titleText}
            </p>
            <p className="text-[12px] text-[#6B7280] mt-1 mb-0">
              {locationText}
            </p>
            <p className="text-[12px] text-[#6B7280] mt-0.5 mb-0">
              {dateRangeText}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex-1 h-2 rounded-full bg-[#E5E7EB] overflow-hidden">
              <div
                style={{ width: `${fillPercentage}%` }}
                className="h-full rounded-full bg-[#0F766E] transition-all"
              />
            </div>
            <span className="text-[11px] font-extrabold text-[#1F2937] whitespace-nowrap">
              {remaining} {EVENT_PAGE_COPY.common.boothsLeftSuffix}
            </span>
          </div>

          <div className="pt-2 border-t border-[#F3F4F6] flex items-baseline gap-1.5">
            <span className="text-[14px] font-extrabold text-[#1F2937]">
              {formatCurrencyIdr(values.booth_price || 0)}
            </span>
            <span className="text-[11px] text-[#6B7280]">
              {EVENT_PAGE_COPY.common.perBoothSuffix}
            </span>
          </div>
        </div>
      </div>

      <p className="text-[11px] text-[#6B7280] m-0">
        {EVENT_PAGE_COPY.form.preview.caption}
      </p>
    </aside>
  );
}