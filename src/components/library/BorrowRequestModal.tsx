"use client";

import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/src/components/ui/dialog';
import { Button } from '@/src/components/ui/button';
import { BookOpen, Send, ShieldCheck, Loader2, User, Mail } from 'lucide-react';
import { BookResponse, OwnerInfo } from '@/src/types/library';
import { requestBookBorrow } from '@/src/lib/libraryApi';
import { toast } from 'sonner';

interface BorrowRequestModalProps {
  isOpen: boolean;
  book: BookResponse | null;
  ownerInfo?: OwnerInfo;
  onClose: () => void;
  onRequestSubmitted: () => void;
}

export const BorrowRequestModal: React.FC<BorrowRequestModalProps> = ({
  isOpen,
  book,
  ownerInfo,
  onClose,
  onRequestSubmitted,
}) => {
  const [loading, setLoading] = useState(false);

  if (!book) return null;

  const ownerName = book.owner_name || ownerInfo?.name || book.owner_id;
  const ownerEmail = book.owner_email || ownerInfo?.email || '';

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await requestBookBorrow({ book_id: book.id });
      toast.success(`Borrow request sent for "${book.title}"! The owner will review and coordinate pickup with you.`);
      onRequestSubmitted();
      onClose();
    } catch (err: unknown) {
      toast.error((err instanceof Error && err.message) || 'Failed to submit borrow request. Please make sure you are logged in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(val) => !val && onClose()}>
      <DialogContent className="sm:max-w-md rounded-xl border border-border bg-card">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-saffron/15 text-saffron-deep dark:text-saffron-light">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="font-display text-xl font-bold text-charcoal dark:text-white">
                Borrow This Book <span className="font-hindi text-base font-normal text-saffron">| पुस्तक अनुरोध</span>
              </DialogTitle>
              <DialogDescription className="font-body text-xs text-charcoal-muted dark:text-white/60">
                Send a borrow request to your fellow club member.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="rounded-xl border border-saffron/20 bg-saffron/5 p-4">
            <h4 className="font-display text-base font-bold text-charcoal dark:text-white">
              {book.title}
            </h4>
            {book.author && (
              <p className="text-xs text-saffron-deep dark:text-saffron-light italic font-body mt-0.5">
                by {book.author}
              </p>
            )}
            <div className="mt-2 text-xs text-charcoal-muted dark:text-white/70 space-y-1">
              <div className="flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-saffron" />
                <span>Shared by: <strong className="text-charcoal dark:text-white">{ownerName}</strong></span>
              </div>
              {ownerEmail && (
                <div className="flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-saffron" />
                  <span>Contact: <strong className="font-mono text-charcoal dark:text-white">{ownerEmail}</strong></span>
                </div>
              )}
            </div>
          </div>

          <div className="rounded-xl bg-parchment/60 dark:bg-white/5 border border-charcoal/10 p-3 text-xs text-charcoal dark:text-white/80 space-y-1.5">
            <div className="font-semibold flex items-center gap-1.5 text-saffron-deep dark:text-saffron-light">
              <ShieldCheck className="h-4 w-4" /> HLAD Book Club Etiquette:
            </div>
            <ul className="list-disc list-inside text-[11px] text-charcoal-muted dark:text-white/70 space-y-1">
              <li>Handle physical copies with utmost care and love for books.</li>
              <li>Coordinate a convenient meetup spot on campus to collect the book.</li>
              <li>Return the book promptly on or before the due date so others can read it.</li>
            </ul>
          </div>
        </div>

        <DialogFooter className="pt-2">
          <Button type="button" variant="outline" onClick={onClose} disabled={loading} className="rounded-xl">
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={loading}
            className="rounded-xl bg-primary hover:bg-saffron-dark text-white font-semibold"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Sending Request...
              </>
            ) : (
              <>
                <Send className="mr-1.5 h-4 w-4" />
                Send Borrow Request
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
