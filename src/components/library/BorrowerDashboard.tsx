"use client";

import React, { useState } from 'react';
import {
  BookOpen,
  Calendar,
  Clock,
  RotateCcw,
  CheckCircle,
  AlertCircle,
  Mail,
  Loader2,
} from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/src/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/src/components/ui/table';
import { ActiveLoanResponse, BookRequestResponse, RequestStatus } from '@/src/types/library';
import { initiateReturn } from '@/src/lib/libraryApi';
import { toast } from 'sonner';

interface BorrowerDashboardProps {
  activeLoans: ActiveLoanResponse[];
  submittedRequests: BookRequestResponse[];
  booksMap?: Record<string, string>;
  onRefresh: () => void;
  isLoading?: boolean;
}

export const BorrowerDashboard: React.FC<BorrowerDashboardProps> = ({
  activeLoans,
  submittedRequests,
  booksMap = {},
  onRefresh,
}) => {
  const [returningId, setReturningId] = useState<number | null>(null);

  const handleInitiateReturn = async (requestId: number, bookTitle: string) => {
    setReturningId(requestId);
    try {
      await initiateReturn(requestId);
      toast.success(`Marked "${bookTitle}" as returned. Please hand over the physical copy to the owner.`);
      onRefresh();
    } catch (err: unknown) {
      toast.error((err instanceof Error && err.message) || 'Failed to update return status.');
    } finally {
      setReturningId(null);
    }
  };

  const renderStatusBadge = (status: RequestStatus) => {
    switch (status) {
      case 'pending':
        return <Badge className="bg-amber-500 text-white"><Clock className="mr-1 h-3 w-3" /> Awaiting Owner&apos;s Reply</Badge>;
      case 'approved':
        return <Badge className="bg-emerald-600 text-white"><CheckCircle className="mr-1 h-3 w-3" /> Approved — Reading</Badge>;
      case 'rejected':
        return <Badge className="bg-red-600 text-white"><AlertCircle className="mr-1 h-3 w-3" /> Request Declined</Badge>;
      case 'return_pending':
        return <Badge className="bg-blue-600 text-white"><RotateCcw className="mr-1 h-3 w-3 animate-spin-slow" /> Returned — Awaiting Confirmation</Badge>;
      case 'returned':
        return <Badge className="bg-slate-600 text-white"><CheckCircle className="mr-1 h-3 w-3" /> Returned & Completed</Badge>;
      case 'canceled':
        return <Badge variant="outline" className="text-gray-500">Canceled</Badge>;
      case 'expired':
        return <Badge variant="outline" className="text-red-500">Expired</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-8">
      {/* 1. Active Reading Section */}
      <Card className="rounded-xl border-border bg-card overflow-hidden">
        <CardHeader className="bg-muted/50 p-6 border-b border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-saffron text-white">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <CardTitle className="font-display text-xl font-bold text-charcoal dark:text-white">
                  Books You Are Currently Reading <span className="font-hindi text-base font-normal text-saffron">| पढ़ रहा हूँ</span>
                </CardTitle>
                <CardDescription className="font-body text-xs text-charcoal-muted dark:text-white/60">
                  Books you&apos;ve borrowed from club members. Please coordinate return on or before the due date.
                </CardDescription>
              </div>
            </div>
            <Badge variant="outline" className="border-saffron/40 text-saffron-deep dark:text-saffron-light">
              {activeLoans.length} with You
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="p-6">
          {activeLoans.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center text-charcoal-muted dark:text-white/60">
              <BookOpen className="h-10 w-10 text-saffron/40 mb-2" />
              <p className="font-body text-sm">You are not currently reading any borrowed books.</p>
              <p className="text-xs text-charcoal-muted/70 mt-0.5">Explore the library catalog to borrow a book from a fellow member!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {activeLoans.map((loan) => {
                const dueDate = new Date(loan.due_date);
                const isOverdue = dueDate < new Date();
                const requestId = loan.request_id ?? null;
                const isReturnPending = loan.request_status === 'return_pending';
                const isSubmitting = requestId !== null && returningId === requestId;

                return (
                  <div
                    key={loan.ledger_id}
                    className="flex flex-col justify-between rounded-xl border border-border bg-muted/40 p-5 transition-all"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-display text-lg font-bold text-charcoal dark:text-white line-clamp-2">
                          {loan.book_title}
                        </h4>
                        {isOverdue ? (
                          <Badge className="bg-red-600 text-white shrink-0">Past Due Date</Badge>
                        ) : (
                          <Badge variant="outline" className="border-emerald-500/40 text-emerald-600 dark:text-emerald-400 shrink-0">
                            Reading Now
                          </Badge>
                        )}
                      </div>

                      <div className="space-y-1 text-xs text-charcoal-muted dark:text-white/70 pt-1">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-3.5 w-3.5 text-saffron" />
                          <span>Borrowed On: {new Date(loan.borrowed_at).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className={`h-3.5 w-3.5 ${isOverdue ? 'text-red-500' : 'text-saffron'}`} />
                          <span className={isOverdue ? 'font-bold text-red-600 dark:text-red-400' : ''}>
                            Return By: {dueDate.toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Mail className="h-3.5 w-3.5 text-primary" />
                          <span>Owner Contact: <strong className="text-foreground">{loan.contact_email}</strong></span>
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
                          handleInitiateReturn(requestId, loan.book_title);
                        }}
                        disabled={requestId === null || isReturnPending || isSubmitting}
                        className="w-full rounded-full bg-primary text-xs font-semibold text-primary-foreground hover:bg-saffron-dark"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                            Updating...
                          </>
                        ) : isReturnPending ? (
                          <>
                            <Clock className="mr-1.5 h-3.5 w-3.5" />
                            Return Pending Owner Confirmation
                          </>
                        ) : (
                          <>
                            <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                            Mark as Returned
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

      {/* 2. Submitted Borrow Requests Queue */}
      <Card className="rounded-xl border-border bg-card overflow-hidden">
        <CardHeader className="p-6 border-b border-border">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="font-display text-xl font-bold text-charcoal dark:text-white">
                My Borrow Requests <span className="font-hindi text-base font-normal text-saffron">| अनुरोध इतिहास</span>
              </CardTitle>
              <CardDescription className="font-body text-xs text-charcoal-muted dark:text-white/60">
                Track status of books you&apos;ve requested to borrow from club members.
              </CardDescription>
            </div>
            <Badge variant="outline">{submittedRequests.length} Total</Badge>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {submittedRequests.length === 0 ? (
            <div className="py-8 text-center text-charcoal-muted dark:text-white/60 text-sm">
              No borrow requests submitted yet. Find a book in the library and request it!
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border">
                    <TableHead className="w-[80px]">Req #</TableHead>
                    <TableHead>Book Title</TableHead>
                    <TableHead>Requested Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Owner Note / Meetup Info</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {submittedRequests.map((req) => (
                    <TableRow key={req.id} className="border-border">
                      <TableCell className="font-bold">#{req.id}</TableCell>
                      <TableCell className="font-display font-semibold text-xs text-charcoal dark:text-white">
                        {booksMap[req.book_id] || `Book Request #${req.id}`}
                      </TableCell>
                      <TableCell className="text-xs text-charcoal-muted dark:text-white/70">
                        {new Date(req.created_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell>{renderStatusBadge(req.status)}</TableCell>
                      <TableCell className="text-xs italic text-charcoal-muted dark:text-white/70">
                        {req.owner_notes || '—'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
