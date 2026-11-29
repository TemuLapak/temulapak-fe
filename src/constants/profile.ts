import { UserRole } from '@/types/profile';

export const PROFILE_API_ENDPOINTS = {
  ME: '/api/profiles/me',
  BY_ID: (id: string) => `/api/profiles/${encodeURIComponent(id)}`,
} as const;

export const PROFILE_VALIDATION_RULES = {
  MIN_NAME_LENGTH: 2,
  MAX_NAME_LENGTH: 100,
  MAX_PHONE_LENGTH: 25,
  PHONE_REGEX: /^[+]?[\d\s()-]{8,25}$/,
} as const;

export const ROLE_DISPLAY_META: Record<
  UserRole,
  {
    badgeLabel: string;
    description: string;
    stallSuffix: string;
  }
> = {
  msme: {
    badgeLabel: 'MSME',
    description: 'You can apply for booths at events as an MSME.',
    stallSuffix: "'s stall on TemuLapak",
  },
  eo: {
    badgeLabel: 'Event Organizer',
    description:
      'You can publish bazaar events and curate tenant applications as an organizer.',
    stallSuffix: "'s organizer desk on TemuLapak",
  },
  admin: {
    badgeLabel: 'Admin',
    description:
      'You manage platform verification, events, and marketplace operations.',
    stallSuffix: "'s workspace on TemuLapak",
  },
};

export const PROFILE_PAGE_COPY = {
  view: {
    titleLeading: 'Your',
    titleHighlight: 'profile',
    subtitle: 'This is how you appear to organizers on TemuLapak.',
    editButtonLabel: 'Edit profile',
    moreActionsAriaLabel: 'More profile actions',
    copyIdActionLabel: 'Copy user ID',
    copiedIdSuccessMessage: 'User ID copied to clipboard.',
    missingPhoneLabel: 'No phone number added yet',
    loadErrorTitle: 'Unable to load your profile',
    retryButtonLabel: 'Try again',
  },
  businessCta: {
    title: 'Set up your business profile',
    description:
      'Add your business name, category, and products so we can match you with the right events.',
    actionLabel: 'Set up business profile',
  },
  edit: {
    backLinkLabel: 'Back to profile',
    titleLeading: 'Edit',
    titleHighlight: 'profile',
    subtitle: 'Changes apply to your registrations and what organizers see.',
    cardTitle: 'Personal details',
    unsavedBadgeLabel: 'Unsaved changes',
    fullNameLabel: 'Full name',
    fullNamePlaceholder: 'Enter your full name',
    fullNameHelper: 'Shown on your registrations and to event organizers.',
    phoneLabel: 'Phone number',
    phoneOptionalTag: '(optional)',
    phonePlaceholder: '+62 812 3456 7890',
    phoneHelper: 'Organizers may call this number about your booth.',
    roleLabel: 'Role',
    roleLockedAriaLabel: 'Role cannot be edited',
    roleHelper: 'Chosen at sign-up. Contact an admin if you need to change it.',
    saveButtonLabel: 'Save changes',
    savingButtonLabel: 'Saving changes...',
    cancelButtonLabel: 'Cancel',
    saveSuccessMessage: 'Your profile has been updated.',
  },
  validation: {
    nameRequired: 'Full name is required.',
    nameMinLength: `Full name must be at least ${PROFILE_VALIDATION_RULES.MIN_NAME_LENGTH} characters.`,
    nameMaxLength: `Full name must be at most ${PROFILE_VALIDATION_RULES.MAX_NAME_LENGTH} characters.`,
    phoneInvalid: 'Please enter a valid phone number.',
    genericError: 'Something went wrong while saving your profile.',
    unauthenticatedError: 'Your session has expired. Please sign in again.',
  },
} as const;