import { initiateUserControlledWalletsClient } from '@circle-fin/user-controlled-wallets';
import { v4 as uuidv4 } from 'uuid';
import * as crypto from 'crypto';

// Initialize the client with your API key
const client = initiateUserControlledWalletsClient({
  apiKey: 'YOUR_API_KEY', // Replace with your actual API key
});

/**
 * Complete flow from user signup/login to user challenge in Circle's User-Controlled Wallets
 */
async function demonstrateUserControlledWalletsFlow() {
  console.log('Starting User-Controlled Wallets flow demonstration...');

  // Step 1: Generate a device ID (typically stored persistently in your app)
  const deviceId = uuidv4();
  console.log(`Generated device ID: ${deviceId}`);

  // Step 2A: Email Authentication Flow
  console.log('--- Email Authentication Flow ---');
  const userEmail = 'user@example.com'; // Replace with actual user email
  
  try {
    // Get device token for email login
    const deviceTokenResponse = await client.createDeviceTokenForEmailLogin({
      deviceId,
      email: userEmail,
    });
    
    if (!deviceTokenResponse.data) {
      throw new Error('Failed to get device token for email login');
    }
    
    const { deviceEncryptionKey } = deviceTokenResponse.data;
    console.log('Device token obtained for email login');
    console.log(`Device encryption key: ${deviceEncryptionKey}`);
    
    // At this point, an OTP would be sent to the user's email
    console.log('OTP sent to user email. User needs to verify the OTP.');
    
    // Normally you would wait for user to enter OTP here
    const userEnteredOTP = '123456'; // This would come from user input
    
    // Verify OTP and complete login (this is a placeholder - actual implementation would use Circle's API)
    console.log(`User entered OTP: ${userEnteredOTP}`);
    console.log('OTP verification would happen here using Circle API');
    
    // After successful verification, you'd receive userToken, refreshToken, and encryptionKey
    const mockUserToken = 'mock-user-token';
    const mockRefreshToken = 'mock-refresh-token';
    const mockEncryptionKey = 'mock-encryption-key';
    
    console.log('User successfully authenticated via email');
    console.log(`User token: ${mockUserToken}`);
    console.log(`Refresh token: ${mockRefreshToken}`);
    console.log(`Encryption key: ${mockEncryptionKey}`);
  } catch (error) {
    console.error('Error in email authentication flow:', error);
  }

  // Step 2B: Social Login Flow (alternative to email)
  console.log('--- Social Login Flow ---');
  try {
    // Get device token for social login
    const socialDeviceTokenResponse = await client.createDeviceTokenForSocialLogin({
      deviceId,
    });
    
    if (!socialDeviceTokenResponse.data) {
      throw new Error('Failed to get device token for social login');
    }
    
    const { deviceEncryptionKey } = socialDeviceTokenResponse.data;
    console.log('Device token obtained for social login');
    console.log(`Device encryption key: ${deviceEncryptionKey}`);
    
    // At this point, you would redirect user to social login provider
    console.log('User would be redirected to social login provider');
    
    // After successful social login, you'd receive userToken, refreshToken, and encryptionKey
    const mockUserToken = 'mock-social-user-token';
    const mockRefreshToken = 'mock-social-refresh-token';
    const mockEncryptionKey = 'mock-social-encryption-key';
    
    console.log('User successfully authenticated via social login');
    console.log(`User token: ${mockUserToken}`);
    console.log(`Refresh token: ${mockRefreshToken}`);
    console.log(`Encryption key: ${mockEncryptionKey}`);
  } catch (error) {
    console.error('Error in social login flow:', error);
  }

  // For the rest of the flow, we'll assume we have these tokens from either auth method
  const userToken = 'user-token-from-authentication';
  const refreshToken = 'refresh-token-from-authentication';
  let encryptionKey = 'encryption-key-from-authentication';

  // Step 3: Token Refresh (when user token expires)
  console.log('--- Token Refresh Flow ---');
  try {
    const refreshResponse = await client.refreshUserToken({
      userToken,
      refreshToken,
      deviceId,
    });
    
    if (!refreshResponse.data) {
      throw new Error('Failed to refresh user token');
    }
    
    const { userToken: newUserToken, refreshToken: newRefreshToken, encryptionKey: newEncryptionKey } = refreshResponse.data;
    console.log('User token refreshed successfully');
    console.log(`New user token: ${newUserToken}`);
    console.log(`New refresh token: ${newRefreshToken}`);
    
    // IMPORTANT: This is where the user obtains a new encryptionKey
    if (newEncryptionKey) {
      encryptionKey = newEncryptionKey;
      console.log(`New encryption key: ${encryptionKey}`);
    }
  } catch (error) {
    console.error('Error refreshing token:', error);
  }

  // Step 4: PIN Setup
  console.log('--- PIN Setup Flow ---');
  try {
    // Create a challenge for PIN setup
    const pinSetupResponse = await client.createUserPin({
      userToken,
    });
    
    if (!pinSetupResponse.data) {
      throw new Error('Failed to create PIN setup challenge');
    }
    
    const { challengeId } = pinSetupResponse.data;
    console.log(`PIN setup challenge created with ID: ${challengeId}`);
    
    // At this point, you would use the encryptionKey to encrypt the PIN
    // and send it to Circle's API to complete the challenge
    console.log('User would enter PIN and app would encrypt it with encryptionKey');
    
    // Mock PIN encryption (in a real app, you'd use proper encryption with the encryptionKey)
    const userPin = '123456'; // This would come from user input
    const mockEncryptedPin = crypto.createHash('sha256').update(userPin + encryptionKey).digest('hex');
    console.log(`Encrypted PIN: ${mockEncryptedPin}`);
    
    // Check challenge status
    const challengeResponse = await client.getUserChallenge({
      userToken,
      challengeId,
    });
    
    if (challengeResponse.data?.challenge) {
      console.log('PIN setup challenge status:', challengeResponse.data.challenge);
    }
  } catch (error) {
    console.error('Error in PIN setup flow:', error);
  }

  // Step 5: Create Wallet with PIN
  console.log('--- Create Wallet with PIN Flow ---');
  try {
    // Create a challenge for PIN setup and wallet creation in one step
    const createWalletWithPinResponse = await client.createUserPinWithWallets({
      userToken,
      blockchains: ['ETH'], // Create an Ethereum wallet
    });
    
    if (!createWalletWithPinResponse.data) {
      throw new Error('Failed to create wallet with PIN challenge');
    }
    
    const { challengeId } = createWalletWithPinResponse.data;
    console.log(`Wallet creation with PIN challenge created with ID: ${challengeId}`);
    
    // At this point, you would use the encryptionKey to encrypt the PIN
    // and send it to Circle's API to complete the challenge
    console.log('User would enter PIN and app would encrypt it with encryptionKey');
    
    // Check challenge status
    const challengeResponse = await client.getUserChallenge({
      userToken,
      challengeId,
    });
    
    if (challengeResponse.data?.challenge) {
      console.log('Wallet creation challenge status:', challengeResponse.data.challenge);
    }
  } catch (error) {
    console.error('Error in create wallet with PIN flow:', error);
  }

  // Step 6: Create a Transaction (requires an existing wallet)
  console.log('--- Create Transaction Flow ---');
  try {
    // Assuming we have a wallet ID from a previous step or from listing wallets
    const walletId = 'existing-wallet-id';
    
    // Create a transaction challenge
    const createTransactionResponse = await client.createTransaction({
      userToken,
      walletId,
      tokenId: 'ETH-token-id', // Replace with actual token ID
      amounts: ['0.01'],
      destinationAddress: '0x1234567890abcdef1234567890abcdef12345678', // Replace with actual address
      fee: {
        type: 'level',
        config: {
          feeLevel: 'MEDIUM',
        },
      },
    });
    
    if (!createTransactionResponse.data) {
      throw new Error('Failed to create transaction challenge');
    }
    
    const { challengeId } = createTransactionResponse.data;
    console.log(`Transaction challenge created with ID: ${challengeId}`);
    
    // At this point, you would use the encryptionKey to encrypt the PIN
    // and send it to Circle's API to complete the challenge
    console.log('User would enter PIN and app would encrypt it with encryptionKey');
    
    // Check challenge status
    const challengeResponse = await client.getUserChallenge({
      userToken,
      challengeId,
    });
    
    if (challengeResponse.data?.challenge) {
      console.log('Transaction challenge status:', challengeResponse.data.challenge);
    }
  } catch (error) {
    console.error('Error in create transaction flow:', error);
  }

  // Step 7: Contract Execution (advanced use case)
  console.log('--- Contract Execution Flow ---');
  try {
    // Assuming we have a wallet ID from a previous step or from listing wallets
    const walletId = 'existing-wallet-id';
    
    // Create a contract execution challenge
    const contractExecutionResponse = await client.createUserTransactionContractExecutionChallenge({
      userToken,
      walletId,
      contractAddress: '0xabcdef1234567890abcdef1234567890abcdef12', // Replace with actual contract address
      abiFunctionSignature: 'transfer(address,uint256)',
      abiParameters: [
        '0x1234567890abcdef1234567890abcdef12345678', // recipient address
        '1000000000000000000' // 1 token in wei
      ],
      fee: {
        type: 'level',
        config: {
          feeLevel: 'MEDIUM',
        },
      },
    });
    
    if (!contractExecutionResponse.data) {
      throw new Error('Failed to create contract execution challenge');
    }
    
    const { challengeId } = contractExecutionResponse.data;
    console.log(`Contract execution challenge created with ID: ${challengeId}`);
    
    // At this point, you would use the encryptionKey to encrypt the PIN
    // and send it to Circle's API to complete the challenge
    console.log('User would enter PIN and app would encrypt it with encryptionKey');
    
    // Check challenge status
    const challengeResponse = await client.getUserChallenge({
      userToken,
      challengeId,
    });
    
    if (challengeResponse.data?.challenge) {
      console.log('Contract execution challenge status:', challengeResponse.data.challenge);
    }
  } catch (error) {
    console.error('Error in contract execution flow:', error);
  }

  // Step 8: List all user challenges
  console.log('--- List User Challenges ---');
  try {
    const challengesResponse = await client.listUserChallenges({
      userToken,
    });
    
    if (challengesResponse.data?.challenges) {
      console.log('User challenges:', challengesResponse.data.challenges);
    }
  } catch (error) {
    console.error('Error listing user challenges:', error);
  }
}

// Run the demonstration
demonstrateUserControlledWalletsFlow().catch(error => {
  console.error('Error in User-Controlled Wallets flow demonstration:', error);
});
