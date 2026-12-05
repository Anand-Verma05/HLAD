"use client";

import React, { useEffect, useState, useCallback } from 'react';
import { LibraryHeader } from '@/src/components/library/LibraryHeader';
import { BookCatalog } from '@/src/components/library/BookCatalog';
import { BorrowerDashboard } from '@/src/components/library/BorrowerDashboard';
import { OwnerDashboard } from '@/src/components/library/OwnerDashboard';
import { AddBookModal } from '@/src/components/library/AddBookModal';
import { BorrowRequestModal } from '@/src/components/library/BorrowRequestModal';
import {
  LibraryOnboardingModal,
  useLibraryOnboarding,
} from '@/src/components/library/LibraryOnboardingModal';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/src/components/ui/tabs';
import { Alert, AlertTitle, AlertDescription } from '@/src/components/ui/alert';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';
import {
  BookOpen,
  Inbox,
  UserCheck,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import {
  fetchBooks,
  fetchAllBooks,
  fetchActiveBorrowedBooks,
  fetchActiveLentBooks,
  fetchMySubmittedRequests,
  fetchMyOwnerRequests,
  fetchUserLookup,
  registerUser,
  updateBookCover,
  deleteBook,
} from '@/src/lib/libraryApi';
import { toast } from 'sonner';
import { useAuth, useRequireLogin } from '@/src/context/AuthContext';
import { loginUrl } from '@/src/lib/next-path';
import {
  BookResponse,
  ActiveLoanResponse,
  BookRequestResponse,
  UserResponse,
  OwnerInfo,
} from '@/src/types/library';
import { libraryPage } from '@/src/content/library';

const { tabs, offline } = libraryPage;

// The page's headings, tabs and notices live in src/content/library.ts.
export default function LibraryPage() {
  const { user: authUser } = useAuth();
  // Browsing the catalog is public; borrowing/sharing and personal dashboards need a login.
  const loggedIn = Boolean(authUser);
  const requireLogin = useRequireLogin();

  // Current user auth state
  const [user, setUser] = useState<{ id?: string; name?: string; email?: string } | null>(null);
  const [trustScore, setTrustScore] = useState<number | null>(null);

  // Microservice data state
  const [books, setBooks] = useState<BookResponse[]>([]);
  const [ownersMap, setOwnersMap] = useState<Record<string, OwnerInfo>>({});
  const [activeLoans, setActiveLoans] = useState<ActiveLoanResponse[]>([]);
  const [lentLoans, setLentLoans] = useState<ActiveLoanResponse[]>([]);
  const [submittedRequests, setSubmittedRequests] = useState<BookRequestResponse[]>([]);
  const [ownerRequests, setOwnerRequests] = useState<BookRequestResponse[]>([]);

  // Loading & error states
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [serviceOffline, setServiceOffline] = useState(false);

  // Modals state
  const [isAddBookOpen, setIsAddBookOpen] = useState(false);
  const [selectedBorrowBook, setSelectedBorrowBook] = useState<BookResponse | null>(null);
  const { isOpen: isGuideOpen, setIsOpen: setIsGuideOpen } = useLibraryOnboarding();

  // Sync current user from AuthContext/API and auto-register with library microservice
  useEffect(() => {
    if (authUser?.id && authUser?.email) {
      const u = {
        id: authUser.id,
        name: authUser.name,
        email: authUser.email,
      };
      setUser(u);
      registerUser({ id: u.id, email: u.email })
        .then((resUser: UserResponse) => setTrustScore(resUser.trust_score))
        .catch(() => {});
      return;
    }

    async function loadUserProfile() {
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const data = await res.json();
          if (data?.user) {
            const u = {
              id: data.user.id || data.user._id,
              name: data.user.name,
              email: data.user.email,
            };
            setUser(u);

            if (u.id && u.email) {
              registerUser({ id: u.id, email: u.email })
                .then((resUser: UserResponse) => setTrustScore(resUser.trust_score))
                .catch(() => {});
            }
          }
        }
      } catch {
        // user not logged in
      }
    }
    loadUserProfile();
  }, [authUser]);

  // Fetch library data from FastAPI microservice via Next.js proxy
  const loadLibraryData = useCallback(async () => {
    setIsRefreshing(true);
    setServiceOffline(false);

    try {
      // 1. Fetch complete public book catalog (all books) and user lookup map concurrently
      const fetchBooksWithRetry = async () => {
        try {
          return await fetchAllBooks(0, 100);
        } catch {
          await new Promise((r) => setTimeout(r, 600));
          try {
            return await fetchAllBooks(0, 100);
          } catch {
            return await fetchBooks(0, 100);
          }
        }
      };

      const [booksData, lookupData] = await Promise.all([
        fetchBooksWithRetry(),
        fetchUserLookup().catch(() => ({})),
      ]);

      // Retrieve cached cover images by book ID and title
      let cachedCovers: Record<string, string> = {};
      try {
        cachedCovers = JSON.parse(localStorage.getItem('hlad_book_covers') || '{}');
      } catch {}

      const enhancedBooks = booksData.map((b) => ({
        ...b,
        cover_url: b.cover_url || cachedCovers[b.id] || cachedCovers[b.title.trim().toLowerCase()] || null,
      }));

      setBooks((prev) => {
        const fetchedIds = new Set(enhancedBooks.map((b) => b.id));
        const pendingLocal = prev.filter((b) => !fetchedIds.has(b.id));
        return [...pendingLocal, ...enhancedBooks];
      });

      setOwnersMap(lookupData);
      setServiceOffline(false);

      // 2. Fetch user-specific endpoints if logged in
      if (!loggedIn) {
        setActiveLoans([]); setLentLoans([]); setSubmittedRequests([]); setOwnerRequests([]);
      } else try {
        const [borrowed, lent, borrowerReqs, ownerReqs] = await Promise.all([
          fetchActiveBorrowedBooks().catch(() => []),
          fetchActiveLentBooks().catch(() => []),
          fetchMySubmittedRequests().catch(() => []),
          fetchMyOwnerRequests().catch(() => []),
        ]);

        setActiveLoans(borrowed);
        setLentLoans(lent);
        setSubmittedRequests(borrowerReqs);
        setOwnerRequests(ownerReqs);
      } catch {
        // User might not have token cookie set
      }
    } catch (err: any) {
      console.error('Library data load error:', err);
      setServiceOffline(true);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, [loggedIn]);

  useEffect(() => {
    loadLibraryData();
  }, [loadLibraryData]);

  const handleUpdateBookCover = useCallback(async (bookId: string, coverUrl: string) => {
    setBooks((prev) =>
      prev.map((b) => (b.id === bookId ? { ...b, cover_url: coverUrl } : b))
    );

    try {
      await updateBookCover(bookId, coverUrl);
    } catch (err) {
      console.error('Failed to sync updated cover to database:', err);
    }
  }, []);

  const handleDeleteBook = useCallback(async (bookId: string) => {
    try {
      const res = await deleteBook(bookId);
      setBooks((prev) => prev.filter((b) => b.id !== bookId));
      try {
        const cached = JSON.parse(localStorage.getItem('hlad_book_covers') || '{}');
        delete cached[bookId];
        localStorage.setItem('hlad_book_covers', JSON.stringify(cached));
      } catch {}
      toast.success(res.message || 'Book removed from circulation.');
      loadLibraryData();
    } catch (err: any) {
      toast.error(err.message || 'Failed to remove book from library.');
      throw err;
    }
  }, [loadLibraryData]);

  const availableBooksCount = books.filter((b) => b.is_available).length;
  const pendingOwnerReqCount = ownerRequests.filter((r) => r.status === 'pending').length;

  const booksMap = React.useMemo(() => {
    const map: Record<string, string> = {};
    books.forEach((b) => {
      map[b.id] = b.title;
    });
    return map;
  }, [books]);

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground selection:bg-saffron selection:text-white">

      {/* Main Content Area */}
      <main className="flex-1 px-6 pt-32 pb-24 md:px-12 md:pt-40 max-w-7xl mx-auto w-full space-y-12">

        {/* Offline / Microservice Unavailable Alert */}
        {serviceOffline && (
          <Alert variant="destructive" className="rounded-xl border-red-500/30 bg-red-500/10 dark:bg-red-950/40 text-red-700 dark:text-red-300">
            <ShieldAlert className="h-5 w-5" />
            <AlertTitle className="font-display font-bold">{offline.title}</AlertTitle>
            <AlertDescription className="flex items-center justify-between text-xs mt-1">
              <span>
                {offline.text}
              </span>
              <Button
                size="sm"
                variant="outline"
                onClick={loadLibraryData}
                disabled={isRefreshing}
                className="ml-4 rounded-xl text-xs border-red-500/30 hover:bg-red-500/20"
              >
                <RefreshCw className={`mr-1.5 h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                {offline.retry}
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {/* Hero Banner Header */}
        <LibraryHeader
          totalBooks={books.length}
          availableBooks={availableBooksCount}
          activeBorrowedCount={activeLoans.length}
          activeLentCount={lentLoans.length}
          userTrustScore={trustScore}
          onOpenAddBook={loggedIn ? () => setIsAddBookOpen(true) : undefined}
          onOpenGuide={() => setIsGuideOpen(true)}
          showPersonal={loggedIn}
          loginHref={loginUrl("/library")}
          onRefreshAll={loadLibraryData}
          isRefreshing={isRefreshing}
        />

        {/* Main Library Tabs Navigation */}
        <Tabs key={loggedIn ? "in" : "out"} defaultValue="catalog" className="w-full space-y-6">
          <div className="flex flex-col gap-3 border-b border-border sm:flex-row sm:items-end sm:justify-between">
            <TabsList className="-mb-px h-auto w-full justify-start gap-6 overflow-x-auto rounded-none bg-transparent p-0 sm:w-fit">
              <TabsTrigger
                value="catalog"
                className="relative h-auto flex-none rounded-none border-0 border-b-2 border-transparent bg-transparent px-1 py-3 font-body text-sm font-semibold text-muted-foreground shadow-none data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-foreground data-[state=active]:shadow-none dark:text-muted-foreground dark:data-[state=active]:border-primary dark:data-[state=active]:bg-transparent"
              >
                <BookOpen className="mr-2 h-4 w-4" />
                {tabs.catalog.label} <span lang="hi" className="ml-1.5 font-hindi text-[11px] opacity-75">| {tabs.catalog.hi}</span>
              </TabsTrigger>

              {loggedIn && (<>
              <TabsTrigger
                value="borrowed"
                className="relative h-auto flex-none rounded-none border-0 border-b-2 border-transparent bg-transparent px-1 py-3 font-body text-sm font-semibold text-muted-foreground shadow-none data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-foreground data-[state=active]:shadow-none dark:text-muted-foreground dark:data-[state=active]:border-primary dark:data-[state=active]:bg-transparent"
              >
                <UserCheck className="mr-2 h-4 w-4" />
                {tabs.borrowed.label} <span lang="hi" className="ml-1.5 font-hindi text-[11px] opacity-75">| {tabs.borrowed.hi}</span>
                {activeLoans.length > 0 && (
                  <Badge className="ml-2 bg-saffron text-white text-[10px] px-1.5 py-0 h-4">
                    {activeLoans.length}
                  </Badge>
                )}
              </TabsTrigger>

              <TabsTrigger
                value="owner"
                className="relative h-auto flex-none rounded-none border-0 border-b-2 border-transparent bg-transparent px-1 py-3 font-body text-sm font-semibold text-muted-foreground shadow-none data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-foreground data-[state=active]:shadow-none dark:text-muted-foreground dark:data-[state=active]:border-primary dark:data-[state=active]:bg-transparent"
              >
                <Inbox className="mr-2 h-4 w-4" />
                {tabs.owner.label} <span lang="hi" className="ml-1.5 font-hindi text-[11px] opacity-75">| {tabs.owner.hi}</span>
                {pendingOwnerReqCount > 0 && (
                  <Badge className="ml-2 bg-amber-600 text-white text-[10px] px-1.5 py-0 h-4 animate-pulse">
                    {pendingOwnerReqCount}
                  </Badge>
                )}
              </TabsTrigger>
              </>)}
            </TabsList>

            <p className="pb-3 font-body text-xs text-muted-foreground">{tabs.note}</p>
          </div>

          {/* Tab 1: Book Catalog */}
          <TabsContent value="catalog" className="focus-visible:outline-none">
            <BookCatalog
              books={books}
              ownersMap={ownersMap}
              currentUserId={user?.id}
              onRequestBorrow={(book) => requireLogin(libraryPage.loginToBorrow) && setSelectedBorrowBook(book)}
              onOpenAddBook={loggedIn ? () => setIsAddBookOpen(true) : undefined}
              onUpdateBookCover={handleUpdateBookCover}
              onDeleteBook={handleDeleteBook}
              isLoading={loading}
            />
          </TabsContent>

          {loggedIn && (<>
          {/* Tab 2: My Borrowed Books & Requests */}
          <TabsContent value="borrowed" className="focus-visible:outline-none">
            <BorrowerDashboard
              activeLoans={activeLoans}
              submittedRequests={submittedRequests}
              booksMap={booksMap}
              onRefresh={loadLibraryData}
              isLoading={loading}
            />
          </TabsContent>

          {/* Tab 3: Owner Dashboard */}
          <TabsContent value="owner" className="focus-visible:outline-none">
            <OwnerDashboard
              incomingRequests={ownerRequests}
              lentLoans={lentLoans}
              booksMap={booksMap}
              ownersMap={ownersMap}
              onRefresh={loadLibraryData}
              isLoading={loading}
            />
          </TabsContent>
          </>)}
        </Tabs>
      </main>

      {/* Global Modals */}
      <AddBookModal
        isOpen={isAddBookOpen}
        onClose={() => setIsAddBookOpen(false)}
        onBookAdded={(newBook) => {
          setBooks((prev) => [newBook, ...prev]);
          loadLibraryData();
        }}
      />

      <BorrowRequestModal
        isOpen={Boolean(selectedBorrowBook)}
        book={selectedBorrowBook}
        ownerInfo={selectedBorrowBook ? ownersMap[selectedBorrowBook.owner_id] : undefined}
        onClose={() => setSelectedBorrowBook(null)}
        onRequestSubmitted={loadLibraryData}
      />

      <LibraryOnboardingModal
        open={isGuideOpen}
        onOpenChange={setIsGuideOpen}
      />

    </div>
  );
}
