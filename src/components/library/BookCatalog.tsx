"use client";

import React, { useState, useMemo, useRef, useEffect } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import { Search, BookOpen, CheckCircle, Clock, Send, User, Mail, Camera, Loader2, ImagePlus, Trash2 } from 'lucide-react';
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

// Safe cover image renderer with automatic fallback to default vintage leather cover
const BookCoverImage: React.FC<{ src: string | null | undefined; alt: string }> = ({ src, alt }) => {
  const [imgSrc, setImgSrc] = useState(src || '/default-book-cover.svg');

  useEffect(() => {
    setImgSrc(src || '/default-book-cover.svg');
  }, [src]);

  return (
    <Image
      src={imgSrc}
      alt={alt}
      fill
      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
      className="object-cover transition-transform duration-500 group-hover:scale-105"
      onError={() => setImgSrc('/default-book-cover.svg')}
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
  onUpdateBookCover?: (bookId: string, coverUrl: string) => void;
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
  const [filterMode, setFilterMode] = useState<'all' | 'available' | 'on_loan' | 'mine'>('all');
  const [uploadingBookId, setUploadingBookId] = useState<string | null>(null);
  const [bookToDelete, setBookToDelete] = useState<BookResponse | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const activeBookToUploadRef = useRef<BookResponse | null>(null);

  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'djvy5ah5w';

  const triggerUploadCover = (book: BookResponse) => {
    activeBookToUploadRef.current = book;
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleFilePicked = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const book = activeBookToUploadRef.current;
    if (!file || !book) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file (PNG, JPG, or WEBP).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size exceeds 5MB limit.');
      return;
    }

    setUploadingBookId(book.id);
    const toastId = toast.loading(`Uploading cover for "${book.title}"...`);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', 'hlad_book_covers');

      const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        throw new Error(data.error?.message || `Upload failed with status ${res.status}`);
      }

      if (data.secure_url) {
        // Also persist cover to backend DB via PATCH /books/{id}/cover
        try {
          await updateBookCover(book.id, data.secure_url);
        } catch (apiErr) {
          console.warn('Backend cover update error (local cache used):', apiErr);
        }

        // Cache cover locally by both book.id and lowercased title
        try {
          const cached = JSON.parse(localStorage.getItem('hlad_book_covers') || '{}');
          cached[book.id] = data.secure_url;
          if (book.title) {
            cached[book.title.trim().toLowerCase()] = data.secure_url;
          }
          localStorage.setItem('hlad_book_covers', JSON.stringify(cached));
        } catch {}

        if (onUpdateBookCover) {
          onUpdateBookCover(book.id, data.secure_url);
        }

        toast.success(`Book cover updated for "${book.title}"!`, { id: toastId });
      } else {
        throw new Error('No secure image URL returned from Cloudinary.');
      }
    } catch (err: any) {
      console.error('Cover upload error:', err);
      toast.error(err.message || 'Failed to upload book cover.', { id: toastId });
    } finally {
      setUploadingBookId(null);
      activeBookToUploadRef.current = null;
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleConfirmDelete = async () => {
    if (!bookToDelete) return;
    const book = bookToDelete;
    setDeletingId(book.id);

    try {
      if (onDeleteBook) {
        await onDeleteBook(book.id);
      } else {
        await deleteBook(book.id);
        toast.success(`"${book.title}" was removed from the bookshelf.`);
      }
      setBookToDelete(null);
    } catch (err: any) {
      toast.error(err.message || 'Failed to remove book.');
    } finally {
      setDeletingId(null);
    }
  };

  const availableCount = useMemo(() => books.filter((b) => b.is_available).length, [books]);
  const onLoanCount = useMemo(() => books.filter((b) => !b.is_available).length, [books]);
  const myBooksCount = useMemo(
    () => (currentUserId ? books.filter((b) => b.owner_id === currentUserId).length : 0),
    [books, currentUserId]
  );

  const filteredBooks = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return books.filter((b) => {
      const owner = ownersMap[b.owner_id];
      const ownerName = b.owner_name || owner?.name || b.owner_id;
      const ownerEmail = b.owner_email || owner?.email || '';

      const matchesSearch = !q ||
        b.title.toLowerCase().includes(q) ||
        (b.author && b.author.toLowerCase().includes(q)) ||
        ownerName.toLowerCase().includes(q) ||
        ownerEmail.toLowerCase().includes(q);
      
      if (!matchesSearch) return false;

      if (filterMode === 'available') return b.is_available;
      if (filterMode === 'on_loan') return !b.is_available;
      if (filterMode === 'mine') return currentUserId && b.owner_id === currentUserId;
      return true;
    });
  }, [books, ownersMap, searchQuery, filterMode, currentUserId]);

  return (
    <div className="space-y-6">
      {/* Hidden file input for uploading/updating book covers directly on cards */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/jpg"
        onChange={handleFilePicked}
        className="hidden"
      />
      {/* Controls Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-border bg-card p-4">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-muted dark:text-white/50" />
          <Input
            placeholder="Search books by title, author, or club member..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 rounded-xl border-charcoal/15 dark:border-white/15 focus:border-saffron focus:ring-saffron"
          />
        </div>

        {/* Filter Buttons */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <Button
            size="sm"
            variant={filterMode === 'all' ? 'default' : 'outline'}
            onClick={() => setFilterMode('all')}
            className={`rounded-xl text-xs ${
              filterMode === 'all'
                ? 'bg-saffron text-white hover:bg-saffron-dark'
                : 'border-border'
            }`}
          >
            All Books ({books.length})
          </Button>
          <Button
            size="sm"
            variant={filterMode === 'available' ? 'default' : 'outline'}
            onClick={() => setFilterMode('available')}
            className={`rounded-xl text-xs ${
              filterMode === 'available'
                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                : 'border-border'
            }`}
          >
            Available Now ({availableCount})
          </Button>
          <Button
            size="sm"
            variant={filterMode === 'on_loan' ? 'default' : 'outline'}
            onClick={() => setFilterMode('on_loan')}
            className={`rounded-xl text-xs ${
              filterMode === 'on_loan'
                ? 'bg-amber-600 text-white hover:bg-amber-700'
                : 'border-border'
            }`}
          >
            With Readers ({onLoanCount})
          </Button>
          {currentUserId && (
            <Button
              size="sm"
              variant={filterMode === 'mine' ? 'default' : 'outline'}
              onClick={() => setFilterMode('mine')}
              className={`rounded-xl text-xs ${
                filterMode === 'mine'
                  ? 'bg-charcoal text-white dark:bg-white dark:text-charcoal'
                  : 'border-border'
              }`}
            >
              My Books ({myBooksCount})
            </Button>
          )}
        </div>
      </div>

      {/* Grid of Books */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-64 animate-pulse rounded-xl border border-border bg-muted p-4"
            />
          ))}
        </div>
      ) : filteredBooks.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border p-12 text-center bg-muted/40">
          <BookOpen className="h-12 w-12 text-saffron/60 mb-3" />
          <h3 className="font-display text-lg font-bold text-charcoal dark:text-white">
            No Books Found
          </h3>
          <p className="font-body text-xs text-charcoal-muted dark:text-white/60 max-w-sm mt-1 mb-4">
            {searchQuery
              ? `No books matched "${searchQuery}". Try searching with a different title or clearing filters.`
              : filterMode === 'on_loan'
              ? 'All books in the collection are currently available on the shelf!'
              : filterMode === 'available'
              ? 'All books are currently being read by club members.'
              : 'The bookshelf is currently empty. Be the first member to share a book!'}
          </p>
          {onOpenAddBook && (
          <Button
            onClick={onOpenAddBook}
            className="rounded-xl bg-saffron text-white font-semibold hover:bg-saffron-dark"
          >
            + Share a Book
          </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {filteredBooks.map((book, idx) => {
              const isOwner = currentUserId && book.owner_id === currentUserId;
              const owner = ownersMap[book.owner_id];
              const ownerName = book.owner_name || owner?.name || 'HLAD Member';
              const ownerEmail = book.owner_email || owner?.email || '';

              return (
                <motion.div
                  key={book.id}
                  layout
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.25, delay: idx * 0.03 }}
                >
                  <Card className="group relative flex h-full flex-col justify-between gap-0 overflow-hidden rounded-xl border-border bg-card text-foreground transition-all duration-300 hover:-translate-y-1 hover:border-primary/40">
                    {/* Top Book Cover / Banner Graphic */}
                    <div className="relative h-44 w-full overflow-hidden bg-muted p-3">
                      <BookCoverImage
                        src={book.cover_url}
                        alt={book.title}
                      />
                      <div className="relative z-10 flex justify-end">
                        {book.is_available ? (
                          <Badge className="bg-emerald-600 text-white font-semibold text-[10px]">
                            <CheckCircle className="mr-1 h-3 w-3" /> Available now
                          </Badge>
                        ) : (
                          <Badge className="bg-amber-600 text-white font-semibold text-[10px]">
                            <Clock className="mr-1 h-3 w-3" /> With a reader
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="border-t border-border px-4 pt-4 pb-1">
                      <h4 className="font-display line-clamp-2 text-lg leading-snug text-foreground">
                        {book.title}
                      </h4>
                      {book.author && (
                        <p className="mt-0.5 line-clamp-1 font-body text-sm italic text-muted-foreground">
                          by {book.author}
                        </p>
                      )}
                    </div>

                    <CardContent className="space-y-2.5 p-4 flex-1 bg-card text-foreground">
                      <div className="space-y-1.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground flex items-center gap-1 font-medium">
                            <User className="h-3.5 w-3.5 text-primary" /> Shared by:
                          </span>
                          <span className="font-semibold text-foreground text-xs truncate max-w-[140px]" title={ownerName}>
                            {ownerName}
                          </span>
                        </div>

                        {ownerEmail ? (
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-muted-foreground flex items-center gap-1">
                              <Mail className="h-3 w-3 text-primary/70" /> Contact:
                            </span>
                            <span className="font-mono text-muted-foreground truncate max-w-[140px]" title={ownerEmail}>
                              {ownerEmail}
                            </span>
                          </div>
                        ) : null}
                      </div>

                      {isOwner && (
                        <div className="space-y-1.5 pt-1">
                          <Badge variant="outline" className="w-full justify-center border-primary/30 bg-primary/5 text-primary text-xs font-semibold py-0.5">
                            ✨ You shared this book
                          </Badge>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => triggerUploadCover(book)}
                            disabled={uploadingBookId === book.id}
                            className="w-full rounded-xl text-[11px] h-7 border-saffron/40 hover:bg-saffron/10 text-saffron-dark dark:text-saffron font-medium flex items-center justify-center gap-1.5"
                          >
                            {uploadingBookId === book.id ? (
                              <>
                                <Loader2 className="h-3 w-3 animate-spin" /> Uploading Cover...
                              </>
                            ) : (
                              <>
                                <Camera className="h-3 w-3" /> {book.cover_url ? 'Change Cover Photo' : 'Upload Cover Photo'}
                              </>
                            )}
                          </Button>
                        </div>
                      )}
                    </CardContent>

                    <CardFooter className="p-4 pt-0 bg-card">
                      {isOwner ? (
                        <div className="w-full flex items-center gap-2">
                          <Button
                            disabled
                            variant="secondary"
                            className="flex-1 rounded-xl text-xs font-medium cursor-not-allowed opacity-80"
                          >
                            In Shelf ({book.is_available ? 'Available' : 'Lent'})
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={() => setBookToDelete(book)}
                            disabled={!book.is_available || deletingId === book.id}
                            title={
                              !book.is_available
                                ? 'Cannot remove book while it is lent to a reader'
                                : 'Remove book from circulation'
                            }
                            className="rounded-xl h-9 w-9 border-red-500/30 text-red-600 hover:bg-red-500/10 hover:border-red-500/50 shrink-0 transition-colors disabled:opacity-40"
                          >
                            {deletingId === book.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      ) : book.is_available ? (
                        <Button
                          onClick={() => onRequestBorrow(book)}
                          className="w-full rounded-xl bg-primary hover:bg-saffron-dark text-white font-semibold text-xs"
                        >
                          <Send className="mr-1.5 h-3.5 w-3.5" />
                          Borrow Book
                        </Button>
                      ) : (
                        <Button
                          disabled
                          variant="outline"
                          className="w-full rounded-xl border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs cursor-not-allowed bg-amber-500/5"
                        >
                          <Clock className="mr-1.5 h-3.5 w-3.5" />
                          Currently with a Reader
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

      {/* Delete Book Confirmation Alert Dialog */}
      <AlertDialog open={!!bookToDelete} onOpenChange={(open) => !open && setBookToDelete(null)}>
        <AlertDialogContent className="rounded-xl border-border bg-card text-foreground max-w-md">
          <AlertDialogHeader>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-500/10 text-red-600 mb-2">
              <Trash2 className="h-5 w-5" />
            </div>
            <AlertDialogTitle className="font-display text-lg font-bold">
              Remove Book from Circulation?
            </AlertDialogTitle>
            <AlertDialogDescription className="font-body text-xs text-muted-foreground leading-relaxed">
              Are you sure you want to remove <strong className="text-foreground">"{bookToDelete?.title}"</strong> from the community bookshelf?
              <br /><br />
              This will remove the book from active circulation and automatically cancel any pending borrow requests in the queue.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-4 gap-2">
            <AlertDialogCancel
              disabled={!!deletingId}
              className="rounded-xl text-xs font-semibold"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              disabled={!!deletingId}
              className="rounded-xl bg-red-600 text-white font-semibold text-xs hover:bg-red-700"
            >
              {deletingId ? (
                <>
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> Removing...
                </>
              ) : (
                'Yes, Remove Book'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
