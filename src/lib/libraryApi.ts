import {
  BookResponse,
  BookCreate,
  BookRequestResponse,
  BookRequestCreate,
  RequestActionPayload,
  ActiveLoanResponse,
  UserCreate,
  UserResponse,
  OwnerInfo,
  BookDeleteResponse,
  AdminStatsResponse,
  AdminBookResponse,
  AdminBookUpdate,
  AdminLoanResponse,
  AdminForceReturnPayload,
  AdminUserResponse,
  AdminTrustScoreUpdate,
  AdminUserStatusUpdate,
  AdminBookRequestResponse,
  AdminCancelRequestPayload,
} from '@/src/types/library';

const FRIENDLY_ERROR_RULES: Array<[RegExp, string]> = [
  [/not authenticated|missing required|session has expired|signature|malformed credentials|token/i, 'Your session has expired. Please log in again to continue.'],
  [/account has been deactivated/i, 'Your library account is currently deactivated. Please contact an admin.'],
  [/cannot request to borrow an? book copy that you already own/i, 'You already own this book — you cannot borrow your own copy.'],
  [/already have an active pending request/i, 'You already sent a borrow request for this book. Please wait for the owner to reply.'],
  [/currently unavailable.*lended out|already been lended out/i, 'This book is currently with another reader. Please check back later!'],
  [/does not exist or has been permanently removed|removed from circulation|book not found/i, 'This book is no longer available in the library.'],
  [/not the borrower for this request/i, 'Only the borrower who requested this book can mark it as returned.'],
  [/only the registered owner can confirm the return/i, 'Only the book owner can confirm that the book was returned.'],
  [/not the registered owner|only update covers for books you own/i, 'You can only manage books that you shared.'],
  [/cannot return a book with status/i, 'This book cannot be marked as returned right now. Please refresh to see its latest status.'],
  [/borrower must initiate the return first/i, 'Please ask the borrower to click "Mark as Returned" first, or refresh the page.'],
  [/already been finalized/i, 'This request has already been processed. Refreshing will show the latest status.'],
  [/target borrow request record could not be found/i, 'We could not find that borrow request. Please refresh the page.'],
  [/cannot delete this book while.*lended out|active unreturned loan exists/i, 'You cannot remove this book while a member is still borrowing it.'],
  [/user already registered/i, 'Your library profile is already set up.'],
  [/timed out or is temporarily unavailable/i, 'The library service is taking too long to respond. Please try again in a moment.'],
];

function extractRawDetail(detail: unknown): string {
  if (typeof detail === 'string') return detail.trim();
  if (Array.isArray(detail) && detail.length > 0) {
    const first = detail[0] as { msg?: string; loc?: unknown[] };
    if (first?.msg) {
      const field = Array.isArray(first.loc) ? first.loc[first.loc.length - 1] : null;
      return field && typeof field === 'string' && field !== 'body'
        ? `Invalid ${field.replace(/_/g, ' ')}: ${first.msg}`
        : first.msg;
    }
  }
  return '';
}

export function toFriendlyLibraryError(status: number, rawDetail?: string): string {
  const cleaned = (rawDetail || '').trim();

  for (const [pattern, friendly] of FRIENDLY_ERROR_RULES) {
    if (pattern.test(cleaned)) return friendly;
  }

  if (status === 401) return 'Please log in to use this library feature.';
  if (status === 403) return cleaned || 'You do not have permission to perform this action.';
  if (status === 404) return cleaned || 'The requested book or record could not be found.';
  if (status === 422) return cleaned || 'Please check the details you entered and try again.';
  if (status === 502 || status === 503 || status === 504) {
    return 'The library service is temporarily unavailable. Please try again in a moment.';
  }
  if (status >= 500) {
    return 'Something went wrong on the library server. Please try again in a moment.';
  }

  return cleaned || 'Something went wrong. Please try again.';
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let rawDetail = '';
    try {
      const errorJson = await res.json();
      if (typeof errorJson.message === 'string') rawDetail = errorJson.message;
      else if (errorJson.detail !== undefined) rawDetail = extractRawDetail(errorJson.detail);
    } catch {
      // ignore json parse error (e.g. plain-text 500 Internal Server Error)
    }
    throw new Error(toFriendlyLibraryError(res.status, rawDetail));
  }
  return res.json();
}

export async function checkLibraryHealth(): Promise<{ status?: string }> {
  const res = await fetch('/api/library/health', { cache: 'no-store' });
  return handleResponse(res);
}

export async function fetchBooks(offset = 0, limit = 100): Promise<BookResponse[]> {
  const res = await fetch(`/api/library/books?offset=${offset}&limit=${limit}`, { cache: 'no-store' });
  return handleResponse<BookResponse[]>(res);
}

export async function fetchAllBooks(offset = 0, limit = 100): Promise<BookResponse[]> {
  const res = await fetch(`/api/library/books/all?offset=${offset}&limit=${limit}`, { cache: 'no-store' });
  return handleResponse<BookResponse[]>(res);
}

/**
 * The whole catalogue: keeps asking for the next page until a short page comes back
 * (capped at 2,000 books). `fetchPage` is fetchAllBooks or fetchBooks.
 */
export async function fetchEveryBook(
  fetchPage: (offset: number, limit: number) => Promise<BookResponse[]> = fetchAllBooks,
  pageSize = 100,
  maxBooks = 2000,
): Promise<BookResponse[]> {
  const books: BookResponse[] = [];
  for (let offset = 0; offset < maxBooks; offset += pageSize) {
    const page = await fetchPage(offset, pageSize);
    books.push(...page);
    if (page.length < pageSize) break;
  }
  return books;
}

export async function createBook(data: BookCreate): Promise<BookResponse> {
  const res = await fetch('/api/library/books', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleResponse<BookResponse>(res);
}

export async function updateBookCover(bookId: string, coverUrl: string): Promise<BookResponse> {
  const res = await fetch(`/api/library/books/${bookId}/cover`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cover_url: coverUrl }),
  });
  return handleResponse<BookResponse>(res);
}

export async function deleteBook(bookId: string): Promise<BookDeleteResponse> {
  const res = await fetch(`/api/library/books/${bookId}`, {
    method: 'DELETE',
  });
  return handleResponse<BookDeleteResponse>(res);
}

export async function registerUser(data: UserCreate): Promise<UserResponse> {
  // No trailing slash: Next.js would redirect it first; the proxy adds the slash FastAPI needs.
  const res = await fetch('/api/library/user', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleResponse<UserResponse>(res);
}

export async function requestBookBorrow(data: BookRequestCreate): Promise<BookRequestResponse> {
  const res = await fetch('/api/library/request', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleResponse<BookRequestResponse>(res);
}

export async function fetchMySubmittedRequests(): Promise<BookRequestResponse[]> {
  const res = await fetch('/api/library/request/borrower', { cache: 'no-store' });
  return handleResponse<BookRequestResponse[]>(res);
}

export async function fetchMyOwnerRequests(): Promise<BookRequestResponse[]> {
  const res = await fetch('/api/library/request/owner', { cache: 'no-store' });
  return handleResponse<BookRequestResponse[]>(res);
}

export async function actOnRequest(
  requestId: number,
  payload: RequestActionPayload
): Promise<BookRequestResponse> {
  const res = await fetch(`/api/library/request/${requestId}/act`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleResponse<BookRequestResponse>(res);
}

export async function initiateReturn(requestId: number): Promise<BookRequestResponse> {
  const res = await fetch(`/api/library/request/${requestId}/return`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });
  return handleResponse<BookRequestResponse>(res);
}

export async function confirmReturn(requestId: number): Promise<BookRequestResponse> {
  const res = await fetch(`/api/library/request/${requestId}/confirm-return`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });
  return handleResponse<BookRequestResponse>(res);
}

export async function fetchActiveBorrowedBooks(): Promise<ActiveLoanResponse[]> {
  const res = await fetch('/api/library/ledger/borrowing', { cache: 'no-store' });
  return handleResponse<ActiveLoanResponse[]>(res);
}

export async function fetchActiveLentBooks(): Promise<ActiveLoanResponse[]> {
  const res = await fetch('/api/library/ledger/lending', { cache: 'no-store' });
  return handleResponse<ActiveLoanResponse[]>(res);
}

/** Names of the people with these ids; an email only for those who asked to borrow the caller's books. */
export async function fetchUserLookup(ids: string[]): Promise<Record<string, OwnerInfo>> {
  try {
    const res = await fetch('/api/users/lookup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids: [...new Set(ids)] }),
    });
    if (!res.ok) return {};
    const data = await res.json();
    return data.users || {};
  } catch {
    return {};
  }
}

// -------------------------------------------------------------
// Admin API Methods
// -------------------------------------------------------------

export async function fetchAdminStats(): Promise<AdminStatsResponse> {
  const res = await fetch('/api/library/admin/stats', { cache: 'no-store' });
  return handleResponse<AdminStatsResponse>(res);
}

export async function fetchAdminBooks(params?: {
  offset?: number;
  limit?: number;
  include_deleted?: boolean;
  is_available?: boolean;
  search?: string;
}): Promise<AdminBookResponse[]> {
  const q = new URLSearchParams();
  if (params?.offset !== undefined) q.set('offset', String(params.offset));
  if (params?.limit !== undefined) q.set('limit', String(params.limit));
  if (params?.include_deleted !== undefined) q.set('include_deleted', String(params.include_deleted));
  if (params?.is_available !== undefined) q.set('is_available', String(params.is_available));
  if (params?.search) q.set('search', params.search);

  const res = await fetch(`/api/library/admin/books?${q.toString()}`, { cache: 'no-store' });
  return handleResponse<AdminBookResponse[]>(res);
}

export async function updateBookAdmin(bookId: string, payload: AdminBookUpdate): Promise<AdminBookResponse> {
  const res = await fetch(`/api/library/admin/books/${bookId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleResponse<AdminBookResponse>(res);
}

export async function forceDeleteBookAdmin(bookId: string): Promise<BookDeleteResponse> {
  const res = await fetch(`/api/library/admin/books/${bookId}`, {
    method: 'DELETE',
  });
  return handleResponse<BookDeleteResponse>(res);
}

export async function fetchAdminLoans(params?: {
  statusFilter?: 'active' | 'overdue' | 'returned' | 'all';
  offset?: number;
  limit?: number;
}): Promise<AdminLoanResponse[]> {
  const q = new URLSearchParams();
  if (params?.statusFilter) q.set('status_filter', params.statusFilter);
  if (params?.offset !== undefined) q.set('offset', String(params.offset));
  if (params?.limit !== undefined) q.set('limit', String(params.limit));

  const res = await fetch(`/api/library/admin/loans?${q.toString()}`, { cache: 'no-store' });
  return handleResponse<AdminLoanResponse[]>(res);
}

export async function forceReturnLoanAdmin(
  ledgerId: number,
  payload: AdminForceReturnPayload
): Promise<AdminLoanResponse> {
  const res = await fetch(`/api/library/admin/loans/${ledgerId}/force-return`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleResponse<AdminLoanResponse>(res);
}

export async function fetchAdminUsers(params?: {
  offset?: number;
  limit?: number;
  search?: string;
}): Promise<AdminUserResponse[]> {
  const q = new URLSearchParams();
  if (params?.offset !== undefined) q.set('offset', String(params.offset));
  if (params?.limit !== undefined) q.set('limit', String(params.limit));
  if (params?.search) q.set('search', params.search);

  const res = await fetch(`/api/library/admin/users?${q.toString()}`, { cache: 'no-store' });
  return handleResponse<AdminUserResponse[]>(res);
}

export async function adjustUserTrustScore(
  userId: string,
  payload: AdminTrustScoreUpdate
): Promise<AdminUserResponse> {
  const res = await fetch(`/api/library/admin/users/${userId}/trust-score`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleResponse<AdminUserResponse>(res);
}

export async function updateUserStatus(
  userId: string,
  payload: AdminUserStatusUpdate
): Promise<AdminUserResponse> {
  const res = await fetch(`/api/library/admin/users/${userId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleResponse<AdminUserResponse>(res);
}

export async function fetchAdminRequests(params?: {
  statusFilter?: 'all' | 'pending' | 'approved' | 'rejected' | 'canceled' | 'expired' | 'return_pending' | 'returned';
  bookId?: string;
  search?: string;
  offset?: number;
  limit?: number;
}): Promise<AdminBookRequestResponse[]> {
  const q = new URLSearchParams();
  if (params?.statusFilter) q.set('status_filter', params.statusFilter);
  if (params?.bookId) q.set('book_id', params.bookId);
  if (params?.search) q.set('search', params.search);
  if (params?.offset !== undefined) q.set('offset', String(params.offset));
  if (params?.limit !== undefined) q.set('limit', String(params.limit));

  const res = await fetch(`/api/library/admin/requests?${q.toString()}`, { cache: 'no-store' });
  return handleResponse<AdminBookRequestResponse[]>(res);
}

export async function cancelRequestAdmin(
  requestId: number,
  payload: AdminCancelRequestPayload
): Promise<AdminBookRequestResponse> {
  const res = await fetch(`/api/library/admin/requests/${requestId}/cancel`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleResponse<AdminBookRequestResponse>(res);
}
