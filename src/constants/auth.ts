import {
  AuthDictionary,
  AuthWatermarkItem,
  SelectableRegisterRole,
  UserRole,
} from '@/types/auth';

export const AUTH_API_ENDPOINTS = {
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  GOOGLE_URL: '/auth/google',
  GOOGLE_CALLBACK: '/auth/google/callback',
  FORGOT_PASSWORD: '/auth/forgot-password',
  VERIFY_RECOVERY: '/auth/verify-recovery',
  RESET_PASSWORD: '/auth/reset-password',
  ME: '/api/auth/me',
} as const;

export const AUTH_STORAGE_KEYS = {
  USER: 'temulapak_user',
  ACCESS_TOKEN: 'temulapak_access_token',
  REFRESH_TOKEN: 'temulapak_refresh_token',
} as const;

export const AUTH_URL_PARAMS = {
  ROLE: 'role',
  REDIRECT: 'redirect',
  TOKEN_HASH: 'token_hash',
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  TYPE: 'type',
  ERROR_DESCRIPTION: 'error_description',
} as const;

export const AUTH_VALIDATION_RULES = {
  MIN_PASSWORD_LENGTH: 8,
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
} as const;

export const DEFAULT_REGISTER_ROLE: SelectableRegisterRole = 'msme';

export const VALID_USER_ROLES: readonly UserRole[] = [
  'admin',
  'msme',
  'eo',
] as const;

export const AUTH_WATERMARKS: readonly AuthWatermarkItem[] = [
  { id: 'auth-wm-1', top: '8%', left: '4%', sizePx: 88, rotateDeg: -16 },
  { id: 'auth-wm-2', top: '14%', right: '5%', sizePx: 110, rotateDeg: 20 },
  { id: 'auth-wm-3', bottom: '10%', left: '6%', sizePx: 96, rotateDeg: 18 },
  { id: 'auth-wm-4', bottom: '8%', right: '5%', sizePx: 82, rotateDeg: -22 },
];

export const DEFAULT_AUTH_DICTIONARY: AuthDictionary = {
  shared: {
    emailLabel: 'Email address',
    emailPlaceholder: 'vendor@temulapak.id',
    passwordLabel: 'Password',
    passwordPlaceholder: 'At least 8 characters',
    showPasswordLabel: 'Show password',
    hidePasswordLabel: 'Hide password',
    processingLabel: 'Processing...',
    backToHomeLabel: 'Back to home',
    orDividerLabel: 'or continue with',
  },
  login: {
    badge: 'Welcome Back',
    titleHighlight: 'Sign In',
    titleMain: 'to Your Booth',
    subtitle:
      'Manage bazaar booth applications, track event schedules, and handle secure transactions in one place.',
    forgotPasswordLink: 'Forgot password?',
    submitButton: 'Sign In',
    googleButton: 'Sign in with Google',
    googleRedirectingLabel: 'Connecting to Google...',
    noAccountPrompt: "Don't have a TemuLapak account yet?",
    registerLink: 'Sign up for free',
  },
  register: {
    badge: 'Start Your Bazaar Journey',
    titleHighlight: 'Create',
    titleMain: 'a New Account',
    subtitle:
      'Choose your role and connect with a curated bazaar community.',
    roleSectionLabel: 'Sign up as',
    roles: [
      {
        value: 'msme',
        badge: 'MSME / Vendor',
        title: 'Business Owner',
        description: 'Find bazaar events and apply to rent a booth for your products.',
      },
      {
        value: 'eo',
        badge: 'Event Organizer',
        title: 'Event Organizer',
        description: 'Publish bazaar events and manage vendor applications.',
      },
    ],
    nameLabel: 'Full name / Brand name',
    namePlaceholder: 'e.g. Maya’s Coffee',
    phoneLabel: 'WhatsApp number',
    phoneOptionalHint: 'Optional',
    phonePlaceholder: '+62 812 3456 7890',
    confirmPasswordLabel: 'Confirm password',
    confirmPasswordPlaceholder: 'Re-enter your password',
    passwordHint: 'Use at least 8 characters, including letters and numbers.',
    submitButton: 'Create TemuLapak Account',
    googleButton: 'Sign up with Google',
    googleRedirectingLabel: 'Connecting to Google...',
    hasAccountPrompt: 'Already have an account?',
    loginLink: 'Sign in here',
    successMessage: 'Account created successfully! Redirecting to the home page...',
  },
  forgotPassword: {
    badge: 'Account Recovery',
    titleHighlight: 'Forgot',
    titleMain: 'Your Password?',
    subtitle:
      'Enter the email address linked to your account. We will send you a confirmation link to reset your password.',
    submitButton: 'Send Recovery Link',
    backToLoginLink: 'Back to sign in',
    successTitle: 'Confirmation Email Sent!',
    successDescription:
      'Check your inbox or spam folder and click the confirmation button to continue resetting your password.',
  },
  resetPassword: {
    badge: 'New Password',
    titleHighlight: 'Reset',
    titleMain: 'Your Password',
    subtitle:
      'Your email confirmation link has been verified. Create a new password for your TemuLapak account.',
    verifyingLabel: 'Verifying your email confirmation link...',
    newPasswordLabel: 'New password',
    newPasswordPlaceholder: 'At least 8 characters',
    confirmPasswordLabel: 'Confirm new password',
    confirmPasswordPlaceholder: 'Re-enter your new password',
    passwordHint: 'Use at least 8 characters, including letters and numbers.',
    submitButton: 'Save New Password',
    successMessage:
      'Password updated successfully! Sign in with your new password.',
    invalidTokenTitle: 'Invalid or Expired Link',
    invalidTokenDescription:
      'This password recovery link has expired. Request a new password reset link.',
    requestNewLinkLabel: 'Request a New Link',
  },
  googleCallback: {
    badge: 'Google Authentication',
    titleHighlight: 'Syncing',
    titleMain: 'Your Google Account',
    subtitle: 'Please wait while we prepare your account session.',
    verifyingMessage: 'Verifying your Google session with TemuLapak...',
    successMessage: 'Signed in with Google successfully!',
    missingTokenError: 'The Google authentication token was not found in the callback URL.',
    backToLoginLabel: 'Back to sign in',
  },
  validation: {
    emailRequired: 'Email address is required.',
    emailInvalid: 'Please enter a valid email address.',
    passwordRequired: 'Password is required.',
    passwordMinLength: 'Password must be at least 8 characters.',
    nameRequired: 'Full name is required.',
    confirmPasswordMismatch: 'Passwords do not match.',
    genericError: 'Something went wrong while contacting the server. Please try again.',
  },
};