import { SUPABASE_ANON_KEY, SUPABASE_URL } from '@/config/env';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import 'react-native-url-polyfill/auto';

// Create Supabase client with AsyncStorage for session persistence (default for native platforms)
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Storage bucket names
export const STORAGE_BUCKETS = {
  AVATARS: 'avatars',
  PROPERTY_PHOTOS: 'property-photos',
  JOB_PHOTOS: 'job-photos',
  DOCUMENTS: 'documents',
  EQUIPMENT: 'equipment-photos',
  INVENTORY: 'inventory-photos',
  LOGOS: 'organization-logos',
} as const;

// Helper function to get public URL for a file
export const getPublicUrl = (bucket: string, path: string): string => {
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
};


// Helper function to upload a file
export const uploadFile = async (
  bucket: string,
  path: string,
  file: Blob | File,
  options?: { contentType?: string; upsert?: boolean }
): Promise<{ path: string; publicUrl: string } | null> => {
  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(path, file, {
      contentType: options?.contentType,
      upsert: options?.upsert ?? false,
    });

  if (error) {
    console.error('Upload error:', error);
    return null;
  }

  return {
    path: data.path,
    publicUrl: getPublicUrl(bucket, data.path),
  };
};

// Helper function to delete a file
export const deleteFile = async (bucket: string, path: string): Promise<boolean> => {
  const { error } = await supabase.storage.from(bucket).remove([path]);
  if (error) {
    console.error('Delete error:', error);
    return false;
  }
  return true;
};

export default supabase;
