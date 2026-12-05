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
} from '@/src/types/library';

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let errorMsg = `Request failed with status ${res.status}`;
    try {
      const errorJson = await res.json();
      if (errorJson.message) errorMsg = errorJson.message;
      else if (errorJson.detail) {
        errorMsg = typeof errorJson.detail === 'string'
          ? errorJson.detail
          : JSON.stringify(errorJson.detail);
      }
    } catch {
      // ignore json parse error
    }
    throw new Error(errorMsg);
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

export async function fetchUserLookup(): Promise<Record<string, OwnerInfo>> {
  try {
    const res = await fetch('/api/users/lookup', { cache: 'no-store' });
    if (!res.ok) return {};
    const data = await res.json();
    return data.users || {};
  } catch {
    return {};
  }
}
