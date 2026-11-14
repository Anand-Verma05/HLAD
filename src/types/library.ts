export type RequestStatus =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'canceled'
  | 'expired'
  | 'return_pending'
  | 'returned';

export type HandshakeAction = 'approve' | 'reject';

export interface OwnerInfo {
  id: string;
  name: string;
  email: string;
}

export interface BookResponse {
  id: string; // UUID
  title: string;
  owner_id: string;
  is_available: boolean;
  author?: string | null;
  cover_url?: string | null;
  owner_name?: string;
  owner_email?: string;
}

export interface BookCreate {
  title: string;
  author?: string | null;
  cover_url?: string | null;
}

export interface BookDeleteResponse {
  message: string;
  book_id: string;
}

export interface BookRequestResponse {
  id: number;
  receiver_id: string;
  book_id: string;
  status: RequestStatus;
  owner_notes?: string | null;
  created_at: string;
}

export interface BookRequestCreate {
  book_id: string;
}

export interface RequestActionPayload {
  action: HandshakeAction;
  owner_notes?: string | null;
}

export interface ActiveLoanResponse {
  ledger_id: number;
  book_id: string;
  book_title: string;
  borrowed_at: string;
  due_date: string;
  contact_email: string;
}

export interface UserCreate {
  id: string; // 24-hex string
  email: string;
}

export interface UserResponse {
  id: string;
  trust_score: number;
}

export interface LibraryUser {
  id?: string;
  email?: string;
  name?: string;
  trust_score?: number;
}
