import axios from 'axios';

interface CreateSessionResponse {
  session_id: string;
  session_url: string;
  session_token: string;
}

interface RetrieveSessionResponse {
  verification_status: 'pending' | 'approved' | 'rejected';
  id_check?: {
    status: string;
    details?: any;
  };
  liveness?: {
    status: string;
    details?: any;
  };
  face_match?: {
    status: string;
    details?: any;
  };
  ip_analysis?: {
    status: string;
    details?: any;
  };
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8787';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const createVerificationSession = async (walletAddress: string): Promise<CreateSessionResponse> => {
  try {
    const response = await api.post('/api/create-session', { wallet_address: walletAddress });
    return response.data;
  } catch (error) {
    console.error('Error creating verification session:', error);
    throw error;
  }
};

export const retrieveVerificationSession = async (sessionId: string): Promise<RetrieveSessionResponse> => {
  try {
    const response = await api.post('/api/retrieve-session', { session_id: sessionId });
    return response.data;
  } catch (error) {
    console.error('Error retrieving verification session:', error);
    throw error;
  }
};

export const getDiditResponses = async (userToken: string): Promise<any[]> => {
  try {
    const response = await api.post('/api/get-didit-responses', { userToken });
    return response.data;
  } catch (error) {
    console.error('Error getting DiDiT responses:', error);
    throw error;
  }
};

export default api;
