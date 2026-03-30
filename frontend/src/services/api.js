import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

export const api = axios.create({
  baseURL: API_BASE_URL,
});

// Upload video to backend
export const uploadVideo = async (videoBlob) => {
  const formData = new FormData();
  formData.append('file', videoBlob, 'interview.webm');

  try {
    const response = await api.post('/upload-video', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error uploading video:', error);
    throw error;
  }
};

// Test API connection
export const testConnection = async () => {
  try {
    const response = await api.get('/health');
    return response.data;
  } catch (error) {
    console.error('API connection failed:', error);
    throw error;
  }
};