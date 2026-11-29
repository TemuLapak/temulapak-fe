import type { Metadata } from 'next';
import { ProfileViewSection } from '@/components/profile/ProfileViewSection';

export const metadata: Metadata = {
  title: 'Your Profile',
};

export default function ProfilePage() {
  return <ProfileViewSection />;
}