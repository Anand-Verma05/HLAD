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
import { Textarea } from '@/src/components/ui/textarea';
import { Label } from '@/src/components/ui/label';
import { Button } from '@/src/components/ui/button';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { BookRequestResponse, HandshakeAction } from '@/src/types/library';

interface ActionNoteModalProps {
  isOpen: boolean;
  request: BookRequestResponse | null;
  action: HandshakeAction;
  bookTitle?: string;
  onClose: () => void;
  onSubmitAction: (requestId: number, action: HandshakeAction, ownerNotes?: string) => Promise<void>;
}

export const ActionNoteModal: React.FC<ActionNoteModalProps> = ({
  isOpen,
  request,
  action,
  bookTitle,
  onClose,
  onSubmitAction,
}) => {
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  if (!request) return null;

  const isApprove = action === 'approve';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmitAction(request.id, action, notes.trim() || undefined);
      setNotes('');
      onClose();
    } catch {
      // Error handled in parent
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(val) => !val && onClose()}>
      <DialogContent className="sm:max-w-md rounded-xl border border-border bg-card">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                isApprove
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                  : 'bg-red-500/15 text-red-600 dark:text-red-400'
              }`}
            >
              {isApprove ? <CheckCircle className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
            </div>
            <div>
              <DialogTitle className="font-display text-xl font-bold text-charcoal dark:text-white">
                {isApprove ? 'Accept Borrow Request' : 'Decline Borrow Request'}
              </DialogTitle>
              <DialogDescription className="font-body text-xs text-charcoal-muted dark:text-white/60">
                Request #{request.id}{bookTitle ? ` for "${bookTitle}"` : ''}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="owner-notes" className="font-body text-xs font-semibold text-charcoal dark:text-white">
              {isApprove ? 'Message to Borrower (e.g. Meetup / Handover details)' : 'Note for the Member (Optional)'}
            </Label>
            <Textarea
              id="owner-notes"
              placeholder={
                isApprove
                  ? 'e.g. Happy to share! Let us meet at the college library reading room around 4 PM.'
                  : 'e.g. Sorry, I am currently referencing this book for an upcoming paper.'
              }
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              disabled={loading}
              maxLength={255}
              className="rounded-xl border-charcoal/15 dark:border-white/15 focus:border-saffron focus:ring-saffron text-xs"
              rows={3}
            />
          </div>

          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={loading} className="rounded-xl">
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className={`rounded-xl font-semibold text-white ${
                isApprove ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-red-600 hover:bg-red-700'
              }`}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : isApprove ? (
                'Accept Request'
              ) : (
                'Decline Request'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
