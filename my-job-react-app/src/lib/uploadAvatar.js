import { supabase } from './supabase';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
const MAX_SIZE = 5 * 1024 * 1024; // 5MB
const BUCKET =
  import.meta.env.VITE_SUPABASE_AVATAR_BUCKET || 'my-personal-blog';

export function validateAvatarFile(file) {
  if (!file) {
    return 'Please select an image file.';
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    return 'Please upload a valid image file (JPEG, PNG, GIF, WebP).';
  }

  if (file.size > MAX_SIZE) {
    return 'The file is too large. Please upload an image smaller than 5MB.';
  }

  return '';
}

/**
 * Upload a profile image to Supabase Storage and return its public URL.
 */
export async function uploadAvatarFile(file, userId) {
  const validationError = validateAvatarFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  if (!userId) {
    throw new Error('You must be signed in to upload a profile picture.');
  }

  const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const filePath = `avatars/${userId}/${Date.now()}.${extension}`;

  const { data, error } = await supabase.storage
    .from(BUCKET)
    .upload(filePath, file, {
      contentType: file.type,
      upsert: true,
      cacheControl: '3600',
    });

  if (error) {
    throw new Error(error.message || 'Failed to upload profile picture.');
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from(BUCKET).getPublicUrl(data.path);

  return publicUrl;
}
