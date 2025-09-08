'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

interface ProfileData {
  id: string;
  username: string;
  email: string;
  nickname?: string;
  bio?: string;
  location?: string;
  interests?: string;
  status?: string;
  avatar?: string;
  updatedAt?: string;
}

var fetchProfile = (userId: string, initialData?: { username?: string; email?: string }): Promise<ProfileData> => {
  return new Promise((resolve) => {
    console.log('fetchProfile called with:', { userId, initialData });
    var saved = localStorage.getItem(`profile_${userId}`);
    console.log('Saved profile data:', saved);
    
    var defaultProfile = {
      id: userId,
      username: initialData?.username || '',
      email: initialData?.email || '',
    };
    
    saved ? (() => {
      try {
        var parsed = JSON.parse(saved);
        var result = {
          ...defaultProfile,
          ...parsed
        };
        console.log('Profile resolved with saved data:', result);
        resolve(result);
      } catch {
        console.log('Profile resolved with default data (parse error):', defaultProfile);
        resolve(defaultProfile);
      }
    })() : (() => {
      console.log('Profile resolved with default data (no saved):', defaultProfile);
      resolve(defaultProfile);
    })();
  });
};

var updateProfile = (userId: string, profileData: Partial<ProfileData>): Promise<ProfileData> => {
  return new Promise((resolve) => {
    var updatedProfile = {
      ...profileData,
      id: userId,
      updatedAt: new Date().toISOString()
    };
    
    localStorage.setItem(`profile_${userId}`, JSON.stringify(updatedProfile));
    resolve(updatedProfile as ProfileData);
  });
};

export var useProfile = (userId: string | undefined, initialData?: { username?: string; email?: string }) => {
  return useQuery<ProfileData>({
    queryKey: ['profile', userId],
    queryFn: () => userId ? fetchProfile(userId, initialData) : Promise.reject('No user ID'),
    enabled: !!userId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};

export var useUpdateProfile = () => {
  var queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ userId, profileData }: { userId: string; profileData: Partial<ProfileData> }) =>
      updateProfile(userId, profileData),
    onSuccess: (data, { userId }) => {
      queryClient.setQueryData(['profile', userId], data);
      queryClient.invalidateQueries({ queryKey: ['profile', userId] });
    },
  });
};

export var useDisplayName = (user: { id: string; username?: string; email?: string } | null | undefined) => {
  var { data: profile, isLoading } = useProfile(user?.id, { username: user?.username, email: user?.email });
  
  // Если загружается, показываем данные пользователя
  return isLoading 
    ? user?.username || user?.email || 'Пользователь'
    : profile?.nickname || profile?.username || profile?.email || user?.username || user?.email || 'Пользователь';
};