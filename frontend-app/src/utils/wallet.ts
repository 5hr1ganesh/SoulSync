// This is a simplified wallet connection utility
// In a production app, you would use a proper wallet adapter library

export interface WalletInfo {
  address: string;
  isConnected: boolean;
}

export const connectWallet = async (): Promise<WalletInfo> => {
  // Check if Petra wallet is available
  if (window.aptos) {
    try {
      const response = await window.aptos.connect();
      const account = await window.aptos.account();
      
      return {
        address: account.address,
        isConnected: true,
      };
    } catch (error) {
      console.error('Error connecting to wallet:', error);
      throw new Error('Failed to connect to wallet');
    }
  } else {
    throw new Error('Aptos wallet not found. Please install Petra wallet extension.');
  }
};

export const disconnectWallet = async (): Promise<void> => {
  if (window.aptos) {
    try {
      await window.aptos.disconnect();
    } catch (error) {
      console.error('Error disconnecting wallet:', error);
    }
  }
};

export const getWalletAddress = async (): Promise<string | null> => {
  if (window.aptos) {
    try {
      const account = await window.aptos.account();
      return account.address;
    } catch (error) {
      console.error('Error getting wallet address:', error);
      return null;
    }
  }
  return null;
};

// Add this to global Window interface
declare global {
  interface Window {
    aptos?: {
      connect: () => Promise<{ address: string }>;
      disconnect: () => Promise<void>;
      account: () => Promise<{ address: string }>;
      isConnected: () => Promise<boolean>;
      signAndSubmitTransaction: (transaction: any) => Promise<any>;
    };
  }
}