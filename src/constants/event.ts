import { EventFilterTab, EventTheme } from '@/types/event';

export const EVENT_API_ENDPOINTS = {
  LIST: '/events',
  MINE: '/events/mine',
  UPLOAD_BANNER: '/events/upload-banner',
  RECOMMENDATIONS: '/recommendations',
  BY_ID: (id: string) => `/events/${encodeURIComponent(id)}`,
  MSME_BY_PROFILE: (profileId: string) =>
    `/msmes/by-profile/${encodeURIComponent(profileId)}`,
  REGISTRATIONS_BY_MSME: (msmeId: string) =>
    `/registrations/msme/${encodeURIComponent(msmeId)}`,
  REGISTRATIONS: '/registrations',
} as const;

export const EVENT_AUTH_STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  USER: 'user',
} as const;

export const EVENT_STORAGE_CONFIG = {
  BUCKET_NAME: 'event-image',
  MAX_FILE_SIZE_BYTES: 5 * 1024 * 1024,
  MAX_FILE_SIZE_MB: 5,
  ACCEPTED_MIME_TYPES: [
    'image/png',
    'image/jpeg',
    'image/jpg',
    'image/webp',
  ] as const,
  ACCEPT_ATTRIBUTE: 'image/png,image/jpeg,image/webp',
} as const;

export const EVENT_THEME_OPTIONS: readonly {
  value: EventTheme;
  label: string;
}[] = [
  { value: 'culinary', label: 'Food' },
  { value: 'fashion', label: 'Fashion' },
  { value: 'craft', label: 'Craft' },
  { value: 'technology', label: 'Technology' },
  { value: 'agriculture', label: 'Agriculture' },
  { value: 'creative_economy', label: 'Creative Economy' },
  { value: 'business', label: 'Business' },
  { value: 'general', label: 'General' },
] as const;

export const EVENT_THEME_LABELS: Record<EventTheme, string> = {
  culinary: 'Food',
  fashion: 'Fashion',
  craft: 'Craft',
  technology: 'Technology',
  agriculture: 'Agriculture',
  creative_economy: 'Creative Economy',
  business: 'Business',
  general: 'General',
};

export const MY_EVENTS_FILTER_TABS: readonly {
  id: EventFilterTab;
  label: string;
}[] = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'past', label: 'Past' },
] as const;

export const EVENT_PAGE_COPY = {
  common: {
    currencyPrefix: 'IDR',
    perBoothSuffix: 'per booth',
    boothsLeftSuffix: 'left',
    retryButton: 'Try again',
    loadErrorTitle: 'Unable to load events',
    unauthenticatedError: 'Please sign in to continue.',
    defaultOrganizerName: 'TemuLapak Organizer',
    verifiedOrganizerBadge: 'Verified organizer',
  },
  status: {
    registrationOpen: 'Registration open',
    registrationClosed: 'Registration closed',
    registrationFull: 'Booths full',
    opensPrefix: 'Opens',
    draftPreview: 'Draft preview',
  },
  myEvents: {
    titleLeading: 'My',
    titleHighlight: 'events',
    subtitle: 'Manage the events you organize.',
    createButtonLabel: '+ Create event',
    createFirstButtonLabel: '+ Create your first event',
    countSingular: 'event',
    countPlural: 'events',
    tableHeaders: {
      event: 'Event',
      dates: 'Dates',
      boothsFilled: 'Booths filled',
      registration: 'Registration',
      actions: 'Actions',
    },
    boothsOfConnector: 'of',
    viewButtonLabel: 'View',
    editButtonLabel: 'Edit',
    emptyTitle: "You haven't created any events yet",
    emptyDescription:
      'Create your first bazaar event to publish booth slots and start receiving applications from MSMEs.',
    emptyFilteredTitle: 'No events in this category',
    emptyFilteredDescription:
      'There are no events matching the selected filter tab right now.',
  },
  browseEvents: {
    titleLeading: 'Browse',
    titleHighlight: 'events',
    subtitle: 'Discover curated bazaar opportunities and reserve your booth.',
    searchPlaceholder: 'Search by event name, city, or venue...',
    allThemesLabel: 'All themes',
    recommendationsButtonLabel: 'Recommendations Event',
    recommendationsLoadingLabel: 'Finding recommendations...',
    showAllEventsButtonLabel: 'Show all events',
    recommendationsIntro: 'Top event picks based on your business profile.',
    recommendationRankPrefix: 'Recommended #',
    recommendationsEmptyTitle: 'No recommendations available yet',
    recommendationsEmptyDescription:
      'There are no events to recommend right now. Please check back later.',
    recommendationsErrorTitle: 'Unable to load recommendations',
    viewDetailsLabel: 'View details',
    emptyTitle: 'No upcoming events available',
    emptyDescription:
      'Try adjusting your search keywords or theme filter to discover open bazaars.',
  },
  detail: {
    backToEventsLabel: 'Back to events',
    backToMyEventsLabel: 'Back to my events',
    detailsCardTitle: 'Event details',
    locationLabel: 'Location',
    eventDatesLabel: 'Event dates',
    registrationWindowLabel: 'Registration window',
    registrationWindowConnector: 'to',
    themeLabel: 'Theme',
    boothPriceLabel: 'Booth price',
    boothsRemainingTemplate: '{remaining} of {total} booths left',
    closesInDaysTemplate: 'Registration closes in {days} days',
    closesTodayLabel: 'Registration closes today',
    closedNoticeLabel: 'Registration is currently closed',
    opensOnTemplate: 'Registration opens on {date}',
    applyButtonLabel: 'Apply for a booth',
    applyingButtonLabel: 'Submitting application...',
    alreadyAppliedLabel: 'Application submitted',
    approvedApplicationLabel: 'Booth approved',
    rejectedApplicationLabel: 'Application declined',
    editEventButtonLabel: 'Edit event',
    setupBusinessFirstLabel: 'Set up business profile to apply',
    applySuccessMessage:
      'Your booth application has been submitted to the organizer.',
    missingBusinessProfileError:
      'Complete your business profile before applying for a booth.',
    paymentTermsPrefix:
      'You pay only after the organizer approves your application. See the',
    paymentTermsLinkLabel: 'refund and MoU terms.',
    organizedByLabel: 'Organized by',
    viewOrganizerProfileLabel: 'View organizer profile',
    organizerModalTitle: 'Organizer details',
    organizerPhoneLabel: 'Contact number',
    organizerNoPhoneLabel: 'Not provided',
    closeModalLabel: 'Close',
    notFoundTitle: 'Event not found',
    notFoundDescription:
      'The event you are looking for may have been removed or the link is invalid.',
    termsModal: {
      title: 'Refund and MoU terms',
      summary:
        'Submitting a booth application reserves your spot in the organizer review queue without immediate payment.',
      points: [
        'Payment is required only after the Event Organizer approves your booth application.',
        'Approved MSMEs agree to comply with booth operating hours, hygiene standards, and venue regulations stated in the event MoU.',
        'Full refunds apply only if the organizer cancels or reschedules the event prior to opening day.',
      ],
      acknowledgeLabel: 'Got it',
    },
  },
  form: {
    backLinkLabel: 'Back to my events',
    createTitleLeading: 'Create',
    createTitleHighlight: 'event',
    createSubtitle:
      'Tell MSMEs what you are organizing and how many booths are available.',
    editTitleLeading: 'Edit',
    editTitleHighlight: 'event',
    editSubtitlePrefix: 'Update the details MSMEs see for',
    quotaFloorWarningTemplate:
      '{count} MSMEs have already registered. You cannot set the booth quota below {count}.',
    sections: {
      basics: 'Basics',
      location: 'Location',
      schedule: 'Schedule',
      booths: 'Booths',
      banner: 'Banner',
    },
    fields: {
      eventNameLabel: 'Event name',
      eventNamePlaceholder: 'e.g. Sunday Night Market',
      themeLabel: 'Theme',
      themePlaceholder: 'Choose a theme',
      descriptionLabel: 'Description',
      descriptionPlaceholder: 'What makes this event worth joining?',
      descriptionHelper:
        'Shown on the event page. Mention expected visitors and what is provided at each booth.',
      locationLabel: 'Venue or address',
      locationPlaceholder: 'e.g. Sample Venue Hall, Jl. Sample No. 1',
      cityLabel: 'City',
      cityPlaceholder: 'e.g. Yogyakarta',
      provinceLabel: 'Province',
      provincePlaceholder: 'e.g. DI Yogyakarta',
      startDateLabel: 'Event starts',
      endDateLabel: 'Event ends',
      registrationStartLabel: 'Registration opens',
      registrationEndLabel: 'Registration closes',
      registrationEndHelper: 'Must be before the event starts.',
      boothPriceLabel: 'Booth price (IDR)',
      boothPricePlaceholder: 'e.g. 350000',
      boothQuotaLabel: 'Booth quota',
      boothQuotaPlaceholder: 'e.g. 40',
    },
    bannerUpload: {
      dropPromptLeading: 'Drag and drop a banner, or',
      browseLinkText: 'browse files',
      formatHint: 'PNG or JPG. Wide images look best.',
      replaceButtonLabel: 'Replace banner',
      removeButtonLabel: 'Remove',
      previewAlt: 'Uploaded event banner preview',
    },
    preview: {
      heading: 'How it will look',
      placeholderTitle: 'Your event name',
      placeholderLocation: 'City, Province',
      placeholderDates: 'Event dates',
      placeholderTheme: 'Theme',
      caption: 'MSMEs see this card when they browse events.',
    },
    actions: {
      createSubmitLabel: 'Create event',
      creatingLabel: 'Creating event...',
      editSubmitLabel: 'Save changes',
      savingLabel: 'Saving changes...',
      cancelLabel: 'Cancel',
    },
    feedback: {
      createSuccess: 'Event created and published successfully.',
      updateSuccess: 'Event changes saved successfully.',
      genericError: 'Unable to save event. Please review your inputs and try again.',
    },
    validation: {
      eventNameRequired: 'Event name is required.',
      themeRequired: 'Please select an event theme.',
      locationRequired: 'Venue or address is required.',
      cityRequired: 'City is required.',
      provinceRequired: 'Province is required.',
      startDateRequired: 'Event start date is required.',
      endDateRequired: 'Event end date is required.',
      endDateBeforeStart: 'Event end date must be on or after the start date.',
      registrationStartRequired: 'Registration opening date is required.',
      registrationEndRequired: 'Registration closing date is required.',
      registrationEndBeforeStart:
        'Registration closing date must be on or after the opening date.',
      registrationAfterEventStart:
        'Registration closing date must be on or before the event start date.',
      boothPriceInvalid: 'Booth price must be 0 or greater.',
      boothQuotaRequired: 'Booth quota is required.',
      boothQuotaMin: 'Booth quota must be at least 1.',
      boothQuotaBelowRegistered:
        'Booth quota cannot be lower than {count} already registered MSMEs.',
      bannerInvalidType: 'Please upload a PNG, JPG, or WEBP image file.',
      bannerTooLarge: `Banner image size must not exceed ${EVENT_STORAGE_CONFIG.MAX_FILE_SIZE_MB} MB.`,
    },
  },
} as const;