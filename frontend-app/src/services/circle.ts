import axios from 'axios';

interface DeviceTokenResponse {
  deviceToken: string;
  deviceEncryptionKey: string;
  otpToken?: string;
}

interface VerifyOtpResponse {
  userToken: string;
  refreshToken: string;
  encryptionKey: string;
}

interface CreateWalletResponse {
  walletId: string;
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8787';
const CIRCLE_API_KEY = import.meta.env.VITE_CIRCLE_API_KEY;

if (!CIRCLE_API_KEY) {
  console.error('Missing Circle API key in environment variables');
}

const circleApi = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'x-circle-api-key': CIRCLE_API_KEY,
  },
});

// Email login flow
export const createEmailLoginToken = async (deviceId: string, email: string): Promise<DeviceTokenResponse> => {
  try {
    const response = await circleApi.post('/api/circle/email-login', { deviceId, email });
    return response.data;
  } catch (error) {
    console.error('Error creating email login token:', error);
    throw error;
  }
};

// Verify OTP
export const verifyEmailOtp = async (otpToken: string, otp: string): Promise<VerifyOtpResponse> => {
  try {
    const response = await circleApi.post('/api/circle/verify-otp', { otpToken, otp });
    return response.data.data;
  } catch (error) {
    console.error('Error verifying OTP:', error);
    throw error;
  }
};

// Social login flow
export const createSocialLoginToken = async (deviceId: string): Promise<DeviceTokenResponse> => {
  try {
    const response = await circleApi.post('/api/circle/social-login', { deviceId });
    return response.data.data;
  } catch (error) {
    console.error('Error creating social login token:', error);
    throw error;
  }
};

// Create wallet
export const createWallet = async (userToken: string, blockchains: string[] = ['ETH']): Promise<CreateWalletResponse> => {
  try {
    const response = await circleApi.post('/api/circle/create-wallet', { userToken, blockchains });
    return response.data.data;
  } catch (error) {
    console.error('Error creating wallet:', error);
    throw error;
  }
};

export default {
  createEmailLoginToken,
  verifyEmailOtp,
  createSocialLoginToken,
  createWallet,
};