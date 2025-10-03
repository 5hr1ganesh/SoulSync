import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import { createEmailLoginToken, verifyEmailOtp, createSocialLoginToken, createWallet } from '../services/circle';

// Add this declaration to fix missing types for uuid module
declare module 'uuid';

const DEVICE_ID_KEY = 'circleDeviceId';
const USER_TOKEN_KEY = 'circleUserToken';
const ENCRYPTION_KEY = 'circleEncryptionKey';
const WALLET_ID_KEY = 'circleWalletId';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [deviceId, setDeviceId] = useState<string>('');
  // Removed unused state variables
  const [walletId, setWalletId] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState<string>('');
  const [otpToken, setOtpToken] = useState<string>('');
  const [otp, setOtp] = useState<string>('');
  const [showOtpInput, setShowOtpInput] = useState(false);

  useEffect(() => {
    // Generate or retrieve device ID
    const storedDeviceId = localStorage.getItem(DEVICE_ID_KEY);
    if (storedDeviceId) {
      setDeviceId(storedDeviceId);
    } else {
      const newDeviceId = uuidv4();
      setDeviceId(newDeviceId);
      localStorage.setItem(DEVICE_ID_KEY, newDeviceId);
    }

    // Check for existing user token and wallet ID
    const storedUserToken = localStorage.getItem(USER_TOKEN_KEY);
    const storedEncryptionKey = localStorage.getItem(ENCRYPTION_KEY);
    const storedWalletId = localStorage.getItem(WALLET_ID_KEY);

    if (storedUserToken && storedEncryptionKey && storedWalletId) {
      setWalletId(storedWalletId);
    }
  }, []);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      if (!email) {
        setError('Email is required');
        setIsLoading(false);
        return;
      }

      // Create a device token for email login using backend service
      const response = await createEmailLoginToken(deviceId, email);

      if (!response) {
        throw new Error('Failed to get device token for email login');
      }

      const { deviceToken, deviceEncryptionKey, otpToken } = response;

      if (!otpToken || !deviceEncryptionKey) {
        throw new Error('Invalid response from device token creation');
      }

      // Store the OTP token for verification and set encryption key
      setOtpToken(otpToken);
      localStorage.setItem(ENCRYPTION_KEY, deviceEncryptionKey);
      setShowOtpInput(true);
      // At this point, an OTP has been sent to the user's email
      console.log('OTP sent to email. Please check your inbox.');
    } catch (err: any) {
      console.error('Error during email login:', err);
      setError(err.message || 'Failed to send OTP');
    } finally {
      setIsLoading(false);
    }
  };

  const verifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpToken) {
      setError('OTP session expired. Please try again.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      if (!otp) {
        setError('OTP is required');
        setIsLoading(false);
        return;
      }

      // Verify the OTP using our backend service
      const response = await verifyEmailOtp(otpToken, otp);

      if (!response) {
        throw new Error('Failed to verify OTP');
      }

      // Store the user token and encryption key
      localStorage.setItem(USER_TOKEN_KEY, response.userToken);

      if (response.encryptionKey) {
        localStorage.setItem(ENCRYPTION_KEY, response.encryptionKey);
      }

      // Create an Ethereum wallet using our backend service
      const walletResponse = await createWallet(response.userToken);

      if (!walletResponse) {
        throw new Error('Failed to create wallet');
      }

      setWalletId(walletResponse.walletId);
      localStorage.setItem(WALLET_ID_KEY, walletResponse.walletId);

      // Reset OTP related states
      setShowOtpInput(false);
      setOtpToken('');
      setOtp('');

      // Navigate to verification after successful login
      navigate('/verify');
    } catch (err: any) {
      console.error('Error verifying OTP:', err);
      setError(err.message || 'Failed to verify OTP');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialLogin = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      // Create a device token for social login using backend service
      const response = await createSocialLoginToken(deviceId);

      if (!response) {
        throw new Error('Failed to get device token for social login');
      }

      const { deviceToken, deviceEncryptionKey } = response;

      if (!deviceToken || !deviceEncryptionKey) {
        throw new Error('Invalid response from device token creation');
      }

      // Set user token and encryption key
      localStorage.setItem(USER_TOKEN_KEY, deviceToken);
      localStorage.setItem(ENCRYPTION_KEY, deviceEncryptionKey);

      // Create wallet for user using our backend service
      const walletResponse = await createWallet(deviceToken);

      if (!walletResponse) {
        throw new Error('Failed to create wallet');
      }

      const newWalletId = walletResponse.walletId;

      // Save walletId
      localStorage.setItem(WALLET_ID_KEY, newWalletId);
      setWalletId(newWalletId);

      // Navigate to verification after successful login
      navigate('/verify');
    } catch (err: any) {
      console.error('Error during social login:', err);
      setError(err.message || 'Failed to login with Google');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 px-4">
      <div className="w-full max-w-md">
        {/* Logo/Brand Section */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-full mb-4 shadow-lg">
            <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-2 tracking-tight">SoulSync</h1>
          <p className="text-gray-600 dark:text-gray-300 text-lg font-medium">Secure Identity Verification</p>
        </div>

        {walletId ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 text-center">
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Login Successful!</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">Your Circle Wallet ID:</p>
            <code className="block bg-gray-100 dark:bg-gray-700 px-3 py-2 rounded text-xs break-all mb-4">
              {walletId}
            </code>
            <button
              onClick={() => navigate('/verify')}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition duration-200"
            >
              Continue to Verification
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Email Login Card */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
              <div className="flex items-center mb-4">
                <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center mr-3">
                  <svg className="w-4 h-4 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Email Login</h2>
              </div>

              {showOtpInput ? (
                <form onSubmit={verifyOtp} className="space-y-4">
                  <div>
                    <label htmlFor="otp" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Enter the 6-digit code sent to your email
                    </label>
                    <input
                      id="otp"
                      type="text"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      placeholder="000000"
                      maxLength={6}
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium py-3 px-4 rounded-lg transition duration-200 flex items-center justify-center"
                  >
                    {isLoading && (
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                    )}
                    {isLoading ? 'Verifying...' : 'Verify Code'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowOtpInput(false);
                      setOtpToken('');
                      setOtp('');
                    }}
                    className="w-full text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
                  >
                    ← Back to email
                  </button>
                </form>
              ) : (
                <form onSubmit={handleEmailLogin} className="space-y-4">
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Email Address
                    </label>
                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      placeholder="Enter your email address"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium py-3 px-4 rounded-lg transition duration-200 flex items-center justify-center"
                  >
                    {isLoading && (
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                    )}
                    {isLoading ? 'Sending Code...' : 'Send Verification Code'}
                  </button>
                </form>
              )}
            </div>

            {/* Divider */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300 dark:border-gray-600"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 text-gray-500 dark:text-gray-400">
                  or continue with
                </span>
              </div>
            </div>

            {/* Social Login Card */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <button
              onClick={handleSocialLogin}
              disabled={isLoading}
              aria-label="Login with Google"
              title="Login with Google"
              className="w-full bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 font-semibold py-3 px-4 rounded-lg transition duration-200 flex items-center justify-center disabled:opacity-50"
            >
              <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continue with Google
            </button>
            </div>

            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                <div className="flex">
                  <svg className="w-5 h-5 text-red-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Login;
