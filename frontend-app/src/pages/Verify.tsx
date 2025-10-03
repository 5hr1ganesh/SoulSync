import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { getWalletAddress } from '../utils/wallet';
import { createVerificationSession } from '../services/api';

const Verify: React.FC = () => {
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const checkWalletConnection = async () => {
      const address = await getWalletAddress();
      setWalletAddress(address);
    };

    checkWalletConnection();
  }, []);

  const handleStartVerification = async () => {
    if (!walletAddress) {
      setError('Please connect your wallet first');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      
      const { session_id, session_url } = await createVerificationSession(walletAddress);
      
      // Store session ID in local storage for later retrieval
      localStorage.setItem('verification_session_id', session_id);
      
      // Redirect to DiDiT verification page
      window.location.href = session_url;
    } catch (err) {
      console.error('Error starting verification:', err);
      setError('Failed to start verification process. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
        Identity Verification
      </h1>
      
      <Card className="mb-8">
        <h2 className="text-xl font-semibold mb-4">How It Works</h2>
        <ol className="list-decimal list-inside space-y-3 text-gray-700 dark:text-gray-300 mb-6">
          <li>Connect your Aptos wallet</li>
          <li>Complete the DiDiT KYC verification process</li>
          <li>Once approved, a zkNFT credential will be minted to your wallet</li>
          <li>Use your credential across compatible dApps without revealing personal data</li>
        </ol>
        
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}
        
        {!walletAddress ? (
          <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded mb-4">
            Please connect your wallet using the button in the header to continue.
          </div>
        ) : (
          <Button 
            onClick={handleStartVerification} 
            isLoading={isLoading}
            fullWidth
          >
            Start Verification Process
          </Button>
        )}
      </Card>
      
      <Card>
        <h2 className="text-xl font-semibold mb-4">Privacy & Security</h2>
        <p className="text-gray-700 dark:text-gray-300 mb-4">
          SoulSync uses zero-knowledge proofs to protect your privacy. Your personal information is never stored on-chain, and your zkNFT credential only proves your verification status without revealing any personal details.
        </p>
        <p className="text-gray-700 dark:text-gray-300">
          All verification is handled by DiDiT, a trusted KYC provider with bank-grade security and compliance with global data protection regulations.
        </p>
      </Card>
    </div>
  );
};

export default Verify;