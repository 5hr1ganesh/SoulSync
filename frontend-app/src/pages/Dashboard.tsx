import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { getWalletAddress } from '../utils/wallet';
import { getUserByWalletAddress, getCredentialsByUserId } from '../services/supabase';
import { retrieveVerificationSession } from '../services/api';

interface User {
  id: string;
  wallet_address: string;
  verification_status: 'pending' | 'approved' | 'rejected';
  metadata_cid?: string;
  credential_minted: boolean;
  referral_code?: string;
  created_at: string;
  updated_at: string;
}

interface Credential {
  id: string;
  user_id: string;
  credential_id: number;
  metadata_cid: string;
  expiry_timestamp: number;
  revoked: boolean;
  created_at: string;
  updated_at: string;
}

const Dashboard: React.FC = () => {
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const checkWalletConnection = async () => {
      const address = await getWalletAddress();
      setWalletAddress(address);
      return address;
    };

    const loadUserData = async () => {
      try {
        setIsLoading(true);
        
        const address = await checkWalletConnection();
        if (!address) {
          setIsLoading(false);
          return;
        }
        
        try {
          // Check if user exists in Supabase
          const userData = await getUserByWalletAddress(address);
          setUser(userData);
          
          if (userData) {
            // Load user credentials
            const userCredentials = await getCredentialsByUserId(userData.id);
            setCredentials(userCredentials);
            
            // Check for pending verification
            const sessionId = localStorage.getItem('verification_session_id');
            if (sessionId && userData.verification_status === 'pending') {
              try {
                const result = await retrieveVerificationSession(sessionId);
                if (result.verification_status !== 'pending') {
                  // Refresh user data if verification status has changed
                  const updatedUserData = await getUserByWalletAddress(address);
                  setUser(updatedUserData);
                }
              } catch (err) {
                console.error('Error checking verification status:', err);
              }
            }
          }
        } catch (supabaseErr) {
          console.error('Error connecting to Supabase:', supabaseErr);
          // Continue with the app even if Supabase data can't be fetched
        }
      } catch (err) {
        console.error('Error loading user data:', err);
        setError('Failed to load user data. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    loadUserData();
  }, []);

  const handleStartVerification = () => {
    navigate('/verify');
  };

  const renderVerificationStatus = () => {
    if (!user) return null;
    
    switch (user.verification_status) {
      case 'approved':
        return (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
            Your identity has been verified successfully!
          </div>
        );
      case 'rejected':
        return (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            Your verification was not successful. Please try again.
          </div>
        );
      case 'pending':
        return (
          <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded mb-4">
            Your verification is in progress. This may take a few minutes.
          </div>
        );
      default:
        return null;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatExpiryDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleDateString();
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
        Your Dashboard
      </h1>
      
      {isLoading ? (
        <div className="flex justify-center items-center py-12">
          <svg className="animate-spin h-8 w-8 text-primary-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </div>
      ) : !walletAddress ? (
        <Card>
          <div className="text-center py-8">
            <h2 className="text-xl font-semibold mb-4">Connect Your Wallet</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Please connect your Aptos wallet using the button in the header to view your dashboard.
            </p>
          </div>
        </Card>
      ) : !user ? (
        <Card>
          <div className="text-center py-8">
            <h2 className="text-xl font-semibold mb-4">Get Verified</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              You haven't completed the verification process yet. Verify your identity to receive your zkNFT credential.
            </p>
            <Button onClick={handleStartVerification}>
              Start Verification
            </Button>
          </div>
        </Card>
      ) : (
        <>
          <Card className="mb-8">
            <h2 className="text-xl font-semibold mb-4">Verification Status</h2>
            {renderVerificationStatus()}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Wallet Address</p>
                <p className="font-mono text-sm">{walletAddress}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Verification Date</p>
                <p>{user.updated_at ? formatDate(user.updated_at) : 'N/A'}</p>
              </div>
            </div>
            
            {user.verification_status === 'approved' && !user.credential_minted && (
              <div className="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded mb-4">
                Your credential is being minted. This process may take a few minutes.
              </div>
            )}
            
            {user.verification_status !== 'approved' && (
              <Button 
                onClick={handleStartVerification}
                variant={user.verification_status === 'rejected' ? 'primary' : 'secondary'}
              >
                {user.verification_status === 'rejected' ? 'Try Again' : 'View Verification Status'}
              </Button>
            )}
          </Card>
          
          {user.verification_status === 'approved' && (
            <Card>
              <h2 className="text-xl font-semibold mb-4">Your Credentials</h2>
              
              {credentials.length === 0 ? (
                <div className="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded">
                  No credentials found. Your credential may still be in the minting process.
                </div>
              ) : (
                <div className="space-y-4">
                  {credentials.map((credential) => (
                    <div key={credential.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-gray-500 dark:text-gray-400">Credential ID</p>
                          <p className="font-medium">{credential.credential_id}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500 dark:text-gray-400">Issue Date</p>
                          <p>{formatDate(credential.created_at)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500 dark:text-gray-400">Expiry Date</p>
                          <p>{formatExpiryDate(credential.expiry_timestamp)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500 dark:text-gray-400">Status</p>
                          <p className={`font-medium ${credential.revoked ? 'text-red-600' : 'text-green-600'}`}>
                            {credential.revoked ? 'Revoked' : 'Active'}
                          </p>
                        </div>
                      </div>
                      
                      {credential.metadata_cid && (
                        <div className="mt-4">
                          <p className="text-sm text-gray-500 dark:text-gray-400">Metadata CID</p>
                          <p className="font-mono text-sm break-all">{credential.metadata_cid}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}
        </>
      )}
    </div>
  );
};

export default Dashboard;