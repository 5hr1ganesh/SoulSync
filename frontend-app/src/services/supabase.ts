import { createClient } from '@supabase/supabase-js';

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

interface VerificationSession {
  id: string;
  user_id: string;
  session_id: string;
  session_url: string;
  session_token: string;
  status: 'pending' | 'completed';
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

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!supabaseUrl || !supabaseKey) {
  console.warn('Missing Supabase environment variables - some features may not work');
}

// Create a dummy client if environment variables are missing
const supabase = (supabaseUrl && supabaseKey) 
  ? createClient(supabaseUrl, supabaseKey)
  : null;

export const getUserByWalletAddress = async (walletAddress: string): Promise<User | null> => {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('wallet_address', walletAddress)
    .single();

  if (error) {
    console.error('Error fetching user:', error);
    return null;
  }

  return data as User;
};

export const getVerificationSessionsByUserId = async (userId: string): Promise<VerificationSession[]> => {
  if (!supabase) {
    console.warn('Supabase client not initialized');
    return [];
  }

  const { data, error } = await supabase
    .from('verification_sessions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching verification sessions:', error);
    return [];
  }

  return data as VerificationSession[];
};

export const getCredentialsByUserId = async (userId: string): Promise<Credential[]> => {
  if (!supabase) {
    console.warn('Supabase client not initialized');
    return [];
  }

  const { data, error } = await supabase
    .from('credentials')
    .select('*')
    .eq('user_id', userId)
    .eq('revoked', false)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching credentials:', error);
    return [];
  }

  return data as Credential[];
};

export default supabase;