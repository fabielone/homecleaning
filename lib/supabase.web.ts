import { SUPABASE_ANON_KEY, SUPABASE_URL } from '@/config/env';
import { createClient } from '@supabase/supabase-js';

// Create Supabase client with localStorage for session persistence on web platforms
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    // Web platforms will use default localStorage
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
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

// Helper function to upload file to storage
export const uploadFile = async (
  bucket: string,
  path: string,
  file: Blob | File,
  options?: {
    cacheControl?: string;
    contentType?: string;
    upsert?: boolean;
  }
) => {
  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(path, file, options);
  
  if (error) {
    throw error;
  }
  
  return data;
};

// Helper function to download file from storage
export const downloadFile = async (bucket: string, path: string) => {
  const { data, error } = await supabase.storage
    .from(bucket)
    .download(path);
  
  if (error) {
    throw error;
  }
  
  return data;
};

// Helper function to delete file from storage
export const deleteFile = async (bucket: string, paths: string[]) => {
  const { error } = await supabase.storage
    .from(bucket)
    .remove(paths);
  
  if (error) {
    throw error;
  }
};

export default supabase;