"use client";

import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/src/components/ui/dialog';
import { BookOpen } from 'lucide-react';
import { BookResponse } from '@/src/types/library';
import { AddBookForm } from './AddBookForm';

interface AddBookModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBookAdded: (newBook: BookResponse) => void;
}

export const AddBookModal: React.FC<AddBookModalProps> = ({
  isOpen,
  onClose,
  onBookAdded,
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={(val) => !val && onClose()} modal={false}>
      <DialogContent
        onOpenAutoFocus={(e) => e.preventDefault()}
        onPointerDownOutside={(e) => {
          const target = e.target as HTMLElement;
          if (target?.closest?.('.cloudinary-widget') || target?.closest?.('iframe')) {
            e.preventDefault();
          }
        }}
        onInteractOutside={(e) => {
          const target = e.target as HTMLElement;
          if (target?.closest?.('.cloudinary-widget') || target?.closest?.('iframe')) {
            e.preventDefault();
          }
        }}
        className="sm:max-w-md rounded-xl border border-border bg-card text-foreground"
      >
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-saffron/15 text-saffron-deep dark:text-saffron-light">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="font-display text-xl font-bold text-foreground">
                Share a Book <span className="font-hindi text-base font-normal text-saffron">| पुस्तक साझा करें</span>
              </DialogTitle>
              <DialogDescription className="font-body text-xs text-muted-foreground">
                Add a book from your collection to share with fellow HLAD club members.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <AddBookForm
          onSuccess={(book) => {
            onBookAdded(book);
            onClose();
          }}
          onCancel={onClose}
        />
      </DialogContent>
    </Dialog>
  );
};
