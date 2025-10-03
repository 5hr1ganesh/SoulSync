export interface User {
  id: string;
  wallet_address: string;
  verification_status: 'pending' | 'approved' | 'rejected';
  metadata_cid?: string;
  credential_minted: boolean;
  referral_code?: string;
  created_at: string;
  updated_at: string;
}

export interface VerificationSession {
  id: string;
  user_id: string;
  session_id: string;
  session_url: string;
  session_token: string;
  status: 'pending' | 'completed';
  created_at: string;
  updated_at: string;
}

export interface Credential {
  id: string;
  user_id: string;
  credential_id: number;
  metadata_cid: string;
  expiry_timestamp: number;
  revoked: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateSessionResponse {
  session_id: string;
  session_url: string;
  session_token: string;
}

export interface RetrieveSessionResponse {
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