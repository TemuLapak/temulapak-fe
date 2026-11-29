import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ResetPasswordForm } from '@/components/auth/ResetPasswordForm';
import { DEFAULT_AUTH_DICTIONARY } from '@/constants/auth';

export const metadata: Metadata = {
  title: `${DEFAULT_AUTH_DICTIONARY.resetPassword.titleHighlight} ${DEFAULT_AUTH_DICTIONARY.resetPassword.titleMain} | TemuLapak`,
  description: DEFAULT_AUTH_DICTIONARY.resetPassword.subtitle,
};

function ResetPasswordFallback() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="flex flex-col items-center gap-3 text-center">
        <div
          aria-hidden="true"
          className="w-10 h-10 rounded-full border-4 border-[#FFEDD5] border-t-[#F97316] animate-spin"
        />
        <p className="text-[14px] font-semibold text-[#374151] m-0">
          {DEFAULT_AUTH_DICTIONARY.resetPassword.verifyingLabel}
        </p>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<ResetPasswordFallback />}>
      <ResetPasswordForm />
    </Suspense>
  );
}