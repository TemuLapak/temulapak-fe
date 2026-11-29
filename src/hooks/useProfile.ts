'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { APP_ROUTES } from '@/constants/routes';
import { useAuth } from '@/context/AuthContext';
import {
  fetchMyProfile,
  updateProfileById,
  upsertMyProfile,
} from '@/services/profile/profileService';
import { UpdateProfilePayload, UserProfile } from '@/types/profile';

interface UseProfileResult {
  profile: UserProfile | null;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
  reloadProfile: () => Promise<void>;
  saveProfileChanges: (payload: UpdateProfilePayload) => Promise<UserProfile>;
}

export function useProfile(): UseProfileResult {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isLoading: isAuthLoading } = useAuth();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await fetchMyProfile();
      setProfile(data);
    } catch (err) {
      if (user) {
        setProfile({
          id: user.id,
          name: user.name,
          phone: user.phone ?? null,
          role: user.role ?? 'msme',
        });
      } else {
        setError(
          err instanceof Error ? err.message : 'Failed to load profile.'
        );
      }
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (isAuthLoading) return;

    if (!user) {
      router.replace(
        `${APP_ROUTES.LOGIN}?redirect=${encodeURIComponent(pathname || APP_ROUTES.PROFILE)}`
      );
      return;
    }

    void loadProfile();
  }, [isAuthLoading, user, pathname, router, loadProfile]);

  const saveProfileChanges = useCallback(
    async (payload: UpdateProfilePayload): Promise<UserProfile> => {
      const targetId = profile?.id || user?.id;
      if (!targetId) {
        throw new Error('User profile identifier is unavailable.');
      }

      setIsSaving(true);
      try {
        let updated: UserProfile;
        if (profile?.id) {
          updated = await updateProfileById(targetId, payload);
        } else {
          updated = await upsertMyProfile({
            id: targetId,
            name: payload.name ?? user?.name ?? '',
            phone: payload.phone ?? null,
            role: user?.role ?? 'msme',
          });
        }
        setProfile(updated);
        return updated;
      } finally {
        setIsSaving(false);
      }
    },
    [profile?.id, user]
  );

  return {
    profile,
    isLoading: isAuthLoading || isLoading,
    isSaving,
    error,
    reloadProfile: loadProfile,
    saveProfileChanges,
  };
}