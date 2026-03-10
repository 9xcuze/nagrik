import api from './api';

export const submitComplaint = async ({
  userId,
  description,
  latitude,
  longitude,
  address,
  imageUri,
  audioUris,
}: {
  userId: string;
  description: string;
  latitude: number;
  longitude: number;
  address: string;
  imageUri?: string | null;
  audioUris?: string[];
}) => {
  const formData = new FormData();

  formData.append('userId', userId);
  formData.append('description', description);
  formData.append('latitude', String(latitude));
  formData.append('longitude', String(longitude));
  formData.append('address', address);

  if (imageUri) {
    const filename = imageUri.split('/').pop() || 'image.jpg';
    formData.append('image', { uri: imageUri, name: filename, type: 'image/jpeg' } as any);
  }

  // Send all audio segments
  if (audioUris && audioUris.length > 0) {
    audioUris.forEach((uri, index) => {
      const filename = uri.split('/').pop() || `audio${index}.m4a`;
      formData.append('audio', { uri, name: filename, type: 'audio/m4a' } as any);
    });
  }

  const response = await api.post('/api/complaints', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

  return response.data;
};

export const getMyComplaints = async (userId: string) => {
  const response = await api.get('/api/complaints');
  return response.data;
};