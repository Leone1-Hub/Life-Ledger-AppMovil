import { cacheKeys, getJSON, removeKey, setJSON } from './storageService';

const getProfilePhotoKey = (userId) => cacheKeys.profilePhoto(userId);

export const getProfilePhoto = async (userId) => {
  if (!userId) return null;
  const data = await getJSON(getProfilePhotoKey(userId), null);
  return data?.uri || null;
};

export const saveProfilePhoto = async (userId, uri) => {
  if (!userId || !uri) return false;
  return setJSON(getProfilePhotoKey(userId), {
    uri,
    updatedAt: new Date().toISOString(),
  });
};

export const removeProfilePhoto = async (userId) => {
  if (!userId) return false;
  return removeKey(getProfilePhotoKey(userId));
};

export default { getProfilePhoto, saveProfilePhoto, removeProfilePhoto };
