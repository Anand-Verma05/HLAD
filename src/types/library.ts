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
  request_id?: number | null;
  request_status?: RequestStatus | null;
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

// -------------------------------------------------------------
// Admin Microservice Types
// -------------------------------------------------------------

export interface AdminStatsResponse {
  total_books: number;
  available_books: number;
  borrowed_books: number;
  deleted_books: number;
  active_loans: number;
  overdue_loans: number;
  total_users: number;
  active_users: number;
  pending_requests: number;
}

export interface AdminBookResponse {
  id: string; // UUID
  title: string;
  author?: string | null;
  cover_url?: string | null;
  owner_id: string;
  owner_email?: string | null;
  is_available: boolean;
  is_deleted: boolean;
  current_borrower_id?: string | null;
  current_borrower_email?: string | null;
  current_loan_due_date?: string | null;
}

export interface AdminBookUpdate {
  title?: string;
  author?: string | null;
  cover_url?: string | null;
  is_available?: boolean;
  is_deleted?: boolean;
}

export interface AdminLoanResponse {
  ledger_id: number;
  book_id: string; // UUID
  book_title: string;
  borrower_id: string;
  borrower_email: string;
  owner_id: string;
  owner_email: string;
  borrowed_at: string;
  due_date: string;
  returned_at?: string | null;
  is_overdue: boolean;
}

export interface AdminForceReturnPayload {
  reason: string;
}

export interface AdminUserResponse {
  id: string;
  email: string;
  trust_score: number;
  is_active: boolean;
  books_owned_count: number;
  active_borrowed_count: number;
}

export interface AdminTrustScoreUpdate {
  delta?: number;
  score?: number;
  reason: string;
}

export interface AdminUserStatusUpdate {
  is_active: boolean;
  reason: string;
}

export interface AdminBookRequestResponse {
  id: number;
  book_id: string; // UUID
  book_title: string;
  requester_id: string;
  requester_email: string;
  owner_id: string;
  owner_email: string;
  status: RequestStatus;
  owner_notes?: string | null;
  created_at: string;
}

export interface AdminCancelRequestPayload {
  reason: string;
}
