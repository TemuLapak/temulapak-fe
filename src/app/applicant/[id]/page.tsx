import { MsmeApplicantDetailView } from '@/components/eo/MsmeApplicantDetailView';

interface ApplicantDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function ApplicantDetailPage({
  params,
}: ApplicantDetailPageProps) {
  const { id } = await params;

  return (
    <div className="min-h-screen flex bg-[#FFFBF2] text-[#1F2937]">
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        <MsmeApplicantDetailView registrationId={id} />
      </main>
    </div>
  );
}