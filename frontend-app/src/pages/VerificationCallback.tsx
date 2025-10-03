import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { retrieveVerificationSession } from '../services/api';

const VerificationCallback: React.FC = () => {
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState<string>('');
  const navigate = useNavigate();

  useEffect(() => {
    const checkVerificationStatus = async () => {
      try {
        const sessionId = localStorage.getItem('verification_session_id');
        
        if (!sessionId) {
          setStatus('error');
          setMessage('No verification session found. Please start the verification process again.');
          return;
        }
        
        const result = await retrieveVerificationSession(sessionId);
        
        if (result.verification_status === 'approved') {
          setStatus('success');
          setMessage('Your identity has been verified successfully! Your zkNFT credential will be minted shortly.');
        } else if (result.verification_status === 'rejected') {
          setStatus('error');
          setMessage('Your verification was not successful. Please try again.');
        } else {
          setStatus('loading');
          setMessage('Your verification is still being processed. This may take a few minutes.');
          
          // Poll for status updates every 5 seconds
          setTimeout(checkVerificationStatus, 5000);
        }
      } catch (error) {
        console.error('Error checking verification status:', error);
        setStatus('error');
        setMessage('An error occurred while checking your verification status. Please try again.');
      }
    };

    checkVerificationStatus();
  }, []);

  const handleNavigate = () => {
    navigate('/dashboard');
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card className="text-center py-8">
        {status === 'loading' && (
          <>
            <div className="flex justify-center mb-4">
              <svg className="animate-spin h-12 w-12 text-primary-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            </div>
            <h2 className="text-2xl font-semibold mb-4">Processing Verification</h2>
          </>
        )}
        
        {status === 'success' && (
          <>
            <div className="flex justify-center mb-4">
              <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            </div>
            <h2 className="text-2xl font-semibold mb-4">Verification Successful</h2>
          </>
        )}
        
        {status === 'error' && (
          <>
            <div className="flex justify-center mb-4">
              <div className="h-12 w-12 bg-red-100 rounded-full flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
            </div>
            <h2 className="text-2xl font-semibold mb-4">Verification Failed</h2>
          </>
        )}
        
        <p className="text-gray-600 dark:text-gray-300 mb-6">
          {message}
        </p>
        
        <Button onClick={handleNavigate}>
          Go to Dashboard
        </Button>
      </Card>
    </div>
  );
};

export default VerificationCallback;