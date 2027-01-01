"use client";

import React, { useState, useMemo, useRef } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  BookOpen,
  CheckCircle,
  Clock,
  Send,
  User,
  Camera,
  Loader2,
  ImagePlus,
  Trash2,
  Sparkles,
  X,
} from 'lucide-react';
import { Input } from '@/src/components/ui/input';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';
import { Card, CardContent, CardFooter } from '@/src/components/ui/card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/src/components/ui/alert-dialog';
import { toast } from 'sonner';
import { BookResponse, OwnerInfo } from '@/src/types/library';
import { updateBookCover, deleteBook } from '@/src/lib/libraryApi';

// Safe cover image renderer with automatic fallback to default cover
const DEFAULT_COVER = '/default-book-cover.svg';
const BookCoverImage: React.FC<{ src: string | null | undefined; alt: string }> = ({ src, alt }) => {
  // Remember which URL failed to load; a new `src` gets a fresh try without needing an effect.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imgSrc = src && src !== failedSrc ? src : DEFAULT_COVER;

  return (
    <Image
      src={imgSrc}
      alt={alt}
      fill
      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
      className="object-cover transition-transform duration-500 group-hover:scale-105"
      onError={() => setFailedSrc(src ?? null)}
      unoptimized
    />
  );
};

interface BookCatalogProps {
  books: BookResponse[];
  ownersMap?: Record<string, OwnerInfo>;
  currentUserId?: string;
  onRequestBorrow: (book: BookResponse) => void;
  /** Omit when logged out: hides "Share a Book" buttons. */
  onOpenAddBook?: () => void;
  onUpdateBookCover?: (bookId: string, coverUrl: string) => Promise<void> | void;
  onDeleteBook?: (bookId: string) => Promise<void> | void;
  isLoading?: boolean;
}

export const BookCatalog: React.FC<BookCatalogProps> = ({
  books,
  ownersMap = {},
  currentUserId,
  onRequestBorrow,
  onOpenAddBook,
  onUpdateBookCover,
  onDeleteBook,
  isLoading = false,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'available' | 'lent' | 'mine'>('all');
  const [uploadingBookId, setUploadingBookId] = useState<string | null>(null);
  const [bookToDelete, setBookToDelete] = useState<BookResponse | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const activeBookForUploadRef = useRef<BookResponse | null>(null);

  const resolveOwner = (book: BookResponse) => {
    const info = ownersMap[book.owner_id];
    return {
      name: book.owner_name || info?.name || 'HLAD साथी',
      email: book.owner_email || info?.email || '',
    };
  };

  const featuredBooks = useMemo(() => {
    const available = books.filter((b) => b.is_available && b.owner_id !== currentUserId);
    if (available.length >= 2) return available.slice(0, 2);
    return books.slice(0, 2);
  }, [books, currentUserId]);

  const filteredBooks = useMemo(() => {
    return books.filter((book) => {
      if (filterMode === 'available' && !book.is_available) return false;
      if (filterMode === 'lent' && book.is_available) return false;
      if (filterMode === 'mine' && book.owner_id !== currentUserId) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const owner = resolveOwner(book);
        const matchesTitle = book.title.toLowerCase().includes(q);
        const matchesAuthor = (book.author || '').toLowerCase().includes(q);
        const matchesOwner = owner.name.toLowerCase().includes(q);
        return matchesTitle || matchesAuthor || matchesOwner;
      }

      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [books, searchQuery, filterMode, currentUserId, ownersMap]);

  const availableCount = books.filter((b) => b.is_available).length;
  const onLoanCount = books.filter((b) => !b.is_available).length;
  const myBooksCount = currentUserId
    ? books.filter((b) => b.owner_id === currentUserId).length
    : 0;

  const triggerUploadForBook = (book: BookResponse) => {
    activeBookForUploadRef.current = book;
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const book = activeBookForUploadRef.current;
    if (!file || !book) return;

    if (!file.type.startsWith('image/')) {
      toast.error('कृपया PNG, JPG या WEBP फ़ोटो चुनें।');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('फ़ोटो 5MB से छोटी होनी चाहिए।');
      return;
    }

    setUploadingBookId(book.id);
    const toastId = toast.loading(`"${book.title}" का कवर अपलोड हो रहा है...`);

    try {
      const signRes = await fetch('/api/upload/sign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ folder: 'library' }),
      });

      if (!signRes.ok) {
        const signErr = await signRes.json().catch(() => ({}));
        throw new Error(signErr.message || 'कवर अपलोड शुरू नहीं हो सका।');
      }

      const { signature, timestamp, cloudName, apiKey, folder, allowed_formats } = await signRes.json();

      const formData = new FormData();
      formData.append('file', file);
      formData.append('signature', signature);
      formData.append('timestamp', String(timestamp));
      formData.append('api_key', apiKey);
      formData.append('folder', folder);
      formData.append('allowed_formats', allowed_formats);

      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        { method: 'POST', body: formData }
      );

      if (!uploadRes.ok) {
        throw new Error('फ़ोटो अपलोड नहीं हो पाई।');
      }

      const uploadData = await uploadRes.json();
      const secureUrl = uploadData.secure_url;

      if (secureUrl) {
        if (onUpdateBookCover) {
          await onUpdateBookCover(book.id, secureUrl);
        } else {
          await updateBookCover(book.id, secureUrl);
        }
        toast.success(`"${book.title}" का कवर बदल गया!`, { id: toastId });
      }
    } catch (err: unknown) {
      console.error('Cover upload error:', err);
      const message = err instanceof Error ? err.message : 'कवर बदलने में दिक्कत आई।';
      toast.error(message, { id: toastId });
    } finally {
      setUploadingBookId(null);
      activeBookForUploadRef.current = null;
    }
  };

  const confirmDeleteBook = async () => {
    if (!bookToDelete) return;
    setIsDeleting(true);
    try {
      await deleteBook(bookToDelete.id);
      toast.success(`"${bookToDelete.title}" को शेल्फ़ से हटा दिया गया।`);
      if (onDeleteBook) {
        await onDeleteBook(bookToDelete.id);
      }
      setBookToDelete(null);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'किताब हटाने में दिक्कत आई।';
      toast.error(message);
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((n) => (
          <div
            key={n}
            className="h-96 animate-pulse rounded-2xl border border-border bg-muted/40"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-12">
      {/* Hidden input for owner cover uploads */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png, image/jpeg, image/webp"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* ── 1. SPOTLIGHT SHELF (खास किताबें) ── */}
      {featuredBooks.length > 0 && !searchQuery && filterMode === 'all' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
            <div className="flex items-center gap-2.5">
              <Sparkles className="h-4 w-4 text-primary" />
              <h2 className="font-hindi text-xl text-foreground">
                खास किताबें
              </h2>
              <span className="font-body text-xs uppercase tracking-[0.14em] text-muted-foreground">
                · Featured Reads
              </span>
            </div>
            <p className="font-hindi text-xs text-muted-foreground">
              दोस्तों की पसंदीदा किताबें
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {featuredBooks.map((book) => {
              const owner = resolveOwner(book);
              const isOwnBook = currentUserId === book.owner_id;
              return (
                <div
                  key={`featured-${book.id}`}
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:border-primary/40 sm:flex-row"
                >
                  <div className="relative h-56 w-full shrink-0 overflow-hidden bg-muted sm:h-auto sm:w-40">
                    <BookCoverImage src={book.cover_url} alt={book.title} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent sm:bg-gradient-to-r" />
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 font-hindi text-[11px] font-medium text-saffron-deep dark:text-primary">
                          खास पसंद
                        </span>
                        <span className="font-body text-[11px] text-emerald-700 dark:text-emerald-400">
                          {book.is_available ? 'उपलब्ध है' : 'पढ़ी जा रही है'}
                        </span>
                      </div>

                      <h3 className="font-display text-lg font-semibold leading-snug text-foreground line-clamp-2">
                        {book.title}
                      </h3>
                      {book.author && (
                        <p className="mt-1 font-body text-xs italic text-muted-foreground">
                          — {book.author}
                        </p>
                      )}
                      <p className="mt-2 font-hindi text-xs leading-relaxed text-muted-foreground">
                        पढ़ने वालों के बीच लोकप्रिय किताब।
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                      <div className="font-hindi text-xs text-muted-foreground">
                        किसकी किताब: <strong className="font-medium text-foreground">{owner.name}</strong>
                      </div>
                      {isOwnBook ? (
                        <span className="font-hindi text-xs font-medium text-primary">आपकी किताब</span>
                      ) : book.is_available ? (
                        <Button
                          size="sm"
                          onClick={() => onRequestBorrow(book)}
                          className="h-8 rounded-full bg-primary px-4 font-hindi text-xs font-medium text-primary-foreground hover:bg-saffron-dark"
                        >
                          <Send className="mr-1.5 h-3 w-3" />
                          <span>माँगें</span>
                        </Button>
                      ) : null}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ── 2. BOOKSHELF SEARCH & FILTER BAR ── */}
      <div className="flex flex-col justify-between gap-4 border-y border-border py-4 md:flex-row md:items-center">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder="किताब, लेखक या दोस्त का नाम लिखें..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="rounded-full border-border bg-background pl-10 pr-9 font-body text-sm text-foreground placeholder:text-muted-foreground/70 focus-visible:ring-primary"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              title="खोज हटाएँ"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 font-hindi text-xs">
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className={`rounded-full px-3.5 py-1.5 transition-colors ${
              filterMode === 'all'
                ? 'bg-primary text-primary-foreground font-medium'
                : 'border border-border text-muted-foreground hover:border-primary/40 hover:text-foreground'
            }`}
          >
            सभी ({books.length})
          </button>

          <button
            type="button"
            onClick={() => setFilterMode('available')}
            className={`rounded-full px-3.5 py-1.5 transition-colors ${
              filterMode === 'available'
                ? 'bg-emerald-600 text-white font-medium'
                : 'border border-border text-muted-foreground hover:border-emerald-500/40 hover:text-foreground'
            }`}
          >
            उपलब्ध ({availableCount})
          </button>

          <button
            type="button"
            onClick={() => setFilterMode('lent')}
            className={`rounded-full px-3.5 py-1.5 transition-colors ${
              filterMode === 'lent'
                ? 'bg-amber-600 text-white font-medium'
                : 'border border-border text-muted-foreground hover:border-amber-500/40 hover:text-foreground'
            }`}
          >
            दोस्तों के पास ({onLoanCount})
          </button>

          {currentUserId && (
            <button
              type="button"
              onClick={() => setFilterMode('mine')}
              className={`rounded-full px-3.5 py-1.5 transition-colors ${
                filterMode === 'mine'
                  ? 'bg-primary text-primary-foreground font-medium'
                  : 'border border-border text-muted-foreground hover:border-primary/40 hover:text-foreground'
              }`}
            >
              मेरी किताबें ({myBooksCount})
            </button>
          )}
        </div>
      </div>

      {/* ── 3. BOOK GRID ── */}
      {filteredBooks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/50 px-6 py-16 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-primary/30 bg-primary/10 text-primary">
            <BookOpen className="h-7 w-7" />
          </div>
          <h3 className="font-hindi text-xl text-foreground">
            कोई किताब नहीं मिली
          </h3>
          <p className="mx-auto mt-2 max-w-md font-hindi text-sm text-muted-foreground">
            {searchQuery
              ? `"${searchQuery}" नाम से कोई किताब नहीं मिली। कोई और नाम लिखकर देखें।`
              : 'अभी यहाँ कोई किताब नहीं है। आप अपनी पहली किताब जोड़ सकते हैं!'}
          </p>
          {onOpenAddBook && (
            <Button
              onClick={onOpenAddBook}
              className="mt-6 rounded-full bg-primary px-6 font-hindi text-sm text-primary-foreground hover:bg-saffron-dark"
            >
              अपनी किताब जोड़ें
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {filteredBooks.map((book) => {
              const isOwnBook = currentUserId === book.owner_id;
              const owner = resolveOwner(book);
              const isUploadingThis = uploadingBookId === book.id;

              return (
                <motion.div
                  layout
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.2 }}
                  key={book.id}
                >
                  <Card className="group relative flex h-full flex-col overflow-hidden rounded-2xl border-border bg-card transition-all duration-300 hover:border-primary/40">
                    {/* Book Cover Thumbnail */}
                    <div className="relative h-64 w-full shrink-0 overflow-hidden bg-muted">
                      <BookCoverImage src={book.cover_url} alt={book.title} />

                      {/* Subtle dark gradient at bottom for badge contrast */}
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />

                      {/* Status Badge */}
                      <div className="absolute left-3 top-3">
                        {book.is_available ? (
                          <Badge className="rounded-full border border-emerald-400/40 bg-emerald-600/90 px-2.5 py-0.5 font-hindi text-[11px] font-medium text-white backdrop-blur-sm">
                            <CheckCircle className="mr-1 h-3 w-3" />
                            उपलब्ध
                          </Badge>
                        ) : (
                          <Badge className="rounded-full border border-amber-400/40 bg-amber-600/90 px-2.5 py-0.5 font-hindi text-[11px] font-medium text-white backdrop-blur-sm">
                            <Clock className="mr-1 h-3 w-3" />
                            पढ़ी जा रही है
                          </Badge>
                        )}
                      </div>

                      {isOwnBook && (
                        <div className="absolute right-3 top-3 flex items-center gap-1.5">
                          <Badge className="rounded-full border border-white/25 bg-black/60 px-2.5 py-0.5 font-hindi text-[11px] font-medium text-white backdrop-blur-sm">
                            आपकी किताब
                          </Badge>
                        </div>
                      )}

                      {/* Owner Cover Upload Overlay */}
                      {isOwnBook && (
                        <div className="absolute bottom-3 right-3 z-10">
                          {isUploadingThis ? (
                            <span className="flex items-center gap-1 rounded-full bg-black/75 px-3 py-1.5 font-hindi text-[11px] text-white backdrop-blur-md">
                              <Loader2 className="h-3 w-3 animate-spin" /> बदल रहा है...
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => triggerUploadForBook(book)}
                              className="flex items-center gap-1 rounded-full border border-white/25 bg-black/65 px-3 py-1.5 font-hindi text-[11px] text-white opacity-95 backdrop-blur-md transition-all hover:bg-primary hover:border-primary sm:opacity-0 sm:group-hover:opacity-100"
                              title="कवर फ़ोटो बदलें"
                            >
                              {book.cover_url ? (
                                <>
                                  <Camera className="h-3 w-3" /> कवर बदलें
                                </>
                              ) : (
                                <>
                                  <ImagePlus className="h-3 w-3" /> कवर जोड़ें
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Book Title, Author & Owner */}
                    <CardContent className="flex-1 p-5 pb-3">
                      <h3 className="font-display text-lg font-semibold leading-snug text-foreground line-clamp-2 transition-colors group-hover:text-primary">
                        {book.title}
                      </h3>

                      {book.author && (
                        <p className="mt-1 font-body text-xs italic text-muted-foreground line-clamp-1">
                          — {book.author}
                        </p>
                      )}

                      <div className="mt-3.5 border-t border-border pt-3 font-body text-xs text-muted-foreground">
                        <div className="flex items-center gap-1.5">
                          <User className="h-3.5 w-3.5 shrink-0 text-primary/80" />
                          <span className="truncate">
                            <span className="font-hindi">किसकी किताब: </span>
                            <strong className="font-medium text-foreground">{owner.name}</strong>
                          </span>
                        </div>
                      </div>
                    </CardContent>

                    {/* Action Footer */}
                    <CardFooter className="border-t border-border p-5 pt-3.5">
                      {isOwnBook ? (
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="font-hindi text-xs text-muted-foreground">
                            {book.is_available ? 'शेल्फ़ पर उपलब्ध' : 'दोस्त पढ़ रहे हैं'}
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setBookToDelete(book)}
                            className="h-8 rounded-full px-3 text-destructive hover:bg-destructive/10 hover:text-destructive"
                            title="किताब हटाएँ"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      ) : book.is_available ? (
                        <Button
                          onClick={() => onRequestBorrow(book)}
                          className="w-full rounded-full bg-primary font-hindi text-sm font-medium text-primary-foreground transition-colors hover:bg-saffron-dark"
                        >
                          <Send className="mr-2 h-3.5 w-3.5" />
                          <span>पढ़ने के लिए माँगें</span>
                        </Button>
                      ) : (
                        <Button
                          disabled
                          variant="outline"
                          className="w-full cursor-not-allowed rounded-full border-border font-hindi text-xs text-muted-foreground"
                        >
                          अभी उपलब्ध नहीं है
                        </Button>
                      )}
                    </CardFooter>
                  </Card>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* ── Delete Confirmation Dialog ── */}
      <AlertDialog
        open={Boolean(bookToDelete)}
        onOpenChange={(open) => !open && !isDeleting && setBookToDelete(null)}
      >
        <AlertDialogContent className="border-border bg-card text-foreground">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-hindi text-xl font-normal text-foreground">
              शेल्फ़ से किताब हटाएँ?
            </AlertDialogTitle>
            <AlertDialogDescription className="font-hindi text-sm leading-relaxed text-muted-foreground">
              क्या आप <strong className="font-semibold text-foreground">&ldquo;{bookToDelete?.title}&rdquo;</strong> को अपनी शेल्फ़ से हटाना चाहते हैं?
              <br />
              <span className="mt-2 block text-xs">
                हटाने के बाद यह किताब सूची में नहीं दिखेगी और इस पर आए हुए अनुरोध भी रद्द हो जाएँगे।
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={isDeleting}
              className="rounded-full border-border font-hindi text-xs"
            >
              रहने दें
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                confirmDeleteBook();
              }}
              disabled={isDeleting}
              className="rounded-full bg-destructive font-hindi text-xs text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                  हटा रहे हैं...
                </>
              ) : (
                'हाँ, हटा दें'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
