"use client";

import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Clock,
  User,
  Mail,
  Calendar,
  Loader2,
  Inbox,
  BookOpen,
} from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/src/components/ui/card';
import { BookRequestResponse, ActiveLoanResponse, HandshakeAction, OwnerInfo } from '@/src/types/library';
import { confirmReturn, actOnRequest } from '@/src/lib/libraryApi';
import { ActionNoteModal } from './ActionNoteModal';
import { toast } from 'sonner';

interface OwnerDashboardProps {
  incomingRequests: BookRequestResponse[];
  lentLoans: ActiveLoanResponse[];
  booksMap?: Record<string, string>;
  ownersMap?: Record<string, OwnerInfo>;
  onRefresh: () => void;
  isLoading?: boolean;
}

export const OwnerDashboard: React.FC<OwnerDashboardProps> = ({
  incomingRequests,
  lentLoans,
  booksMap = {},
  ownersMap = {},
  onRefresh,
}) => {
  const [selectedRequest, setSelectedRequest] = useState<{
    request: BookRequestResponse;
    action: HandshakeAction;
  } | null>(null);

  const [confirmingId, setConfirmingId] = useState<number | null>(null);

  const handleActionSubmit = async (
    requestId: number,
    action: HandshakeAction,
    ownerNotes?: string
  ) => {
    try {
      await actOnRequest(requestId, { action, owner_notes: ownerNotes });
      toast.success(
        action === 'approve'
          ? `Request #${requestId} approved! The borrower has been notified.`
          : `Request #${requestId} declined.`
      );
      onRefresh();
    } catch (err: unknown) {
      toast.error((err instanceof Error && err.message) || 'Failed to update request status.');
      throw err;
    }
  };

  const handleConfirmReturn = async (requestId: number, bookTitle: string) => {
    setConfirmingId(requestId);
    try {
      await confirmReturn(requestId);
      toast.success(`Confirmed return of "${bookTitle}". The book is now back on your shelf!`);
      onRefresh();
    } catch (err: unknown) {
      toast.error((err instanceof Error && err.message) || 'Failed to confirm return.');
    } finally {
      setConfirmingId(null);
    }
  };

  const pendingRequests = incomingRequests.filter((r) => r.status === 'pending');

  return (
    <div className="space-y-8">
      {/* 1. Incoming Borrow Requests Section */}
      <Card className="rounded-xl border-border bg-card overflow-hidden">
        <CardHeader className="bg-muted/50 p-6 border-b border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-saffron-deep text-white">
                <Inbox className="h-5 w-5" />
              </div>
              <div>
                <CardTitle className="font-display text-xl font-bold text-charcoal dark:text-white">
                  Borrow Requests for Your Books <span className="font-hindi text-base font-normal text-saffron">| प्राप्त अनुरोध</span>
                </CardTitle>
                <CardDescription className="font-body text-xs text-charcoal-muted dark:text-white/60">
                  Fellow members requesting to read books from your collection. Review and coordinate handovers.
                </CardDescription>
              </div>
            </div>
            <Badge variant="outline" className="border-saffron/40 text-saffron-deep dark:text-saffron-light">
              {pendingRequests.length} Waiting for Review
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="p-6">
          {pendingRequests.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center text-charcoal-muted dark:text-white/60">
              <Inbox className="h-10 w-10 text-saffron/40 mb-2" />
              <p className="font-body text-sm">No pending borrow requests for your books right now.</p>
              <p className="text-xs text-charcoal-muted/70 mt-0.5">When other members request your books, they will appear here!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {pendingRequests.map((req) => {
                const bookTitle = booksMap[req.book_id] || `Book Request #${req.id}`;
                const borrower = ownersMap[req.receiver_id];
                const borrowerName = borrower?.name || 'HLAD Member';
                const borrowerEmail = borrower?.email || '';

                return (
                  <div
                    key={req.id}
                    className="flex flex-col justify-between rounded-xl border border-saffron/20 bg-saffron/5 p-5 transition-all"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-saffron-deep dark:text-saffron-light">
                          Request #{req.id}
                        </span>
                        <Badge className="bg-amber-500 text-white text-[10px]">
                          <Clock className="mr-1 h-3 w-3" /> New Request
                        </Badge>
                      </div>

                      <div className="space-y-1 text-xs text-charcoal-muted dark:text-white/70">
                        <div className="flex items-center gap-2">
                          <BookOpen className="h-3.5 w-3.5 text-saffron" />
                          <span>Book: <strong className="font-display font-bold text-charcoal dark:text-white">{bookTitle}</strong></span>
                        </div>
                        <div className="flex items-center gap-2">
                          <User className="h-3.5 w-3.5 text-saffron" />
                          <span>Requested by: <strong className="text-charcoal dark:text-white">{borrowerName}</strong></span>
                        </div>
                        {borrowerEmail && (
                          <div className="flex items-center gap-2">
                            <Mail className="h-3.5 w-3.5 text-primary" />
                            <span>Contact: <strong className="font-mono text-foreground">{borrowerEmail}</strong></span>
                          </div>
                        )}
                        <div className="flex items-center gap-2">
                          <Calendar className="h-3.5 w-3.5 text-primary" />
                          <span>Requested On: {new Date(req.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>

                  <div className="mt-3 flex gap-2 border-t border-border pt-4">
                    <Button
                      onClick={() => setSelectedRequest({ request: req, action: 'approve' })}
                      className="flex-1 rounded-full bg-emerald-600 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                      Accept Request
                    </Button>
                    <Button
                      onClick={() => setSelectedRequest({ request: req, action: 'reject' })}
                      variant="outline"
                      className="flex-1 rounded-full border-red-500/30 text-xs font-semibold text-red-600 hover:bg-red-500/10"
                    >
                      <XCircle className="mr-1.5 h-3.5 w-3.5" />
                      Decline
                    </Button>
                  </div>
                </div>
              );
            })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 2. My Shared Books Section */}
      <Card className="rounded-xl border-border bg-card overflow-hidden">
        <CardHeader className="p-6 border-b border-border">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="font-display text-xl font-bold text-charcoal dark:text-white">
                Your Books Currently with Members <span className="font-hindi text-base font-normal text-saffron">| साझा की गई पुस्तकें</span>
              </CardTitle>
              <CardDescription className="font-body text-xs text-charcoal-muted dark:text-white/60">
                Books you&apos;ve shared that are currently with readers. Confirm when you receive the book back.
              </CardDescription>
            </div>
            <Badge variant="outline">{lentLoans.length} with Readers</Badge>
          </div>
        </CardHeader>

        <CardContent className="p-6">
          {lentLoans.length === 0 ? (
            <div className="py-8 text-center text-charcoal-muted dark:text-white/60 text-sm">
              All your shared books are currently in your shelf and available for borrowing.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {lentLoans.map((loan) => {
                const requestId = loan.request_id ?? null;
                const isConfirming = requestId !== null && confirmingId === requestId;

                return (
                <div
                  key={loan.ledger_id}
                  className="flex flex-col justify-between rounded-xl border border-border bg-muted/40 p-5"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-display text-lg font-bold text-charcoal dark:text-white line-clamp-2">
                        {loan.book_title}
                      </h4>
                      {loan.request_status === 'return_pending' ? (
                        <Badge className="bg-blue-600 text-white shrink-0">Return Pending</Badge>
                      ) : (
                        <Badge className="bg-amber-600 text-white shrink-0">With a Reader</Badge>
                      )}
                    </div>

                    <div className="space-y-1 text-xs text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <Mail className="h-3.5 w-3.5 text-primary" />
                        <span>Borrower Contact: <strong className="text-foreground">{loan.contact_email}</strong></span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5 text-primary" />
                        <span>Borrowed On: {new Date(loan.borrowed_at).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5 text-primary" />
                        <span>Return Due: {new Date(loan.due_date).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 border-t border-border pt-4">
                    <Button
                      onClick={() => {
                        if (requestId === null) {
                          toast.error('Missing borrow request ID for this loan.');
                          return;
                        }
                        handleConfirmReturn(requestId, loan.book_title);
                      }}
                      disabled={requestId === null || isConfirming}
                      className="w-full rounded-full bg-emerald-600 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      {isConfirming ? (
                        <>
                          <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                          Confirming Return...
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                          Confirm Book Received Back
                        </>
                      )}
                    </Button>
                  </div>
                </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Action Modal */}
      {selectedRequest && (
        <ActionNoteModal
          isOpen={Boolean(selectedRequest)}
          request={selectedRequest.request}
          action={selectedRequest.action}
          bookTitle={booksMap[selectedRequest.request.book_id]}
          onClose={() => setSelectedRequest(null)}
          onSubmitAction={handleActionSubmit}
        />
      )}
    </div>
  );
};
