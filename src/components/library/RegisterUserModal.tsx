"use client";

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/src/components/ui/dialog';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { Button } from '@/src/components/ui/button';
import { ShieldCheck, Loader2, Award, Info } from 'lucide-react';
import { toast } from 'sonner';
import { registerUser } from '@/src/lib/libraryApi';
import { UserResponse } from '@/src/types/library';

interface RegisterUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultId?: string;
  defaultEmail?: string;
  currentTrustScore?: number | null;
  onUserRegistered: (user: UserResponse) => void;
}

export const RegisterUserModal: React.FC<RegisterUserModalProps> = ({
  isOpen,
  onClose,
  defaultId = '',
  defaultEmail = '',
  currentTrustScore,
  onUserRegistered,
}) => {
  const [profileId, setProfileId] = useState(defaultId);
  const [email, setEmail] = useState(defaultEmail);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (defaultId) setProfileId(defaultId);
    if (defaultEmail) setEmail(defaultEmail);
  }, [defaultId, defaultEmail]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = profileId.trim();
    const cleanEmail = email.trim();

    if (!cleanId || cleanId.length !== 24) {
      toast.error('Library profile ID must be a 24-character hexadecimal string.');
      return;
    }
    if (!cleanEmail || !cleanEmail.includes('@')) {
      toast.error('Please provide a valid email address.');
      return;
    }

    setLoading(true);
    try {
      const res = await registerUser({ id: cleanId, email: cleanEmail });
      toast.success(`Successfully registered library account! Initial Trust Score: ${res.trust_score}`);
      onUserRegistered(res);
      onClose();
    } catch (err: any) {
      toast.error(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(val) => !val && onClose()}>
      <DialogContent className="sm:max-w-md rounded-xl border border-border bg-card">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="font-display text-xl font-bold text-charcoal dark:text-white">
                Library Profile & Trust <span className="font-hindi text-base font-normal text-saffron">| सदस्यता पंजीकरण</span>
              </DialogTitle>
              <DialogDescription className="font-body text-xs text-charcoal-muted dark:text-white/60">
                Register or verify your profile for borrowing and lending books.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {currentTrustScore !== null && currentTrustScore !== undefined && (
          <div className="flex items-center gap-3 rounded-xl border border-saffron/20 bg-saffron/5 p-3.5 my-1">
            <Award className="h-6 w-6 text-saffron-deep dark:text-saffron-light shrink-0" />
            <div>
              <div className="text-xs font-semibold text-charcoal dark:text-white">Your Current Trust Score</div>
              <div className="text-lg font-bold text-saffron-deep dark:text-saffron-light">{currentTrustScore} / 100 🌟</div>
              <p className="text-[11px] text-charcoal-muted dark:text-white/60">
                High trust scores allow instant book approvals and priority queue placement.
              </p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="profile-id" className="font-body text-xs font-semibold text-charcoal dark:text-white">
              24-Hex Profile ID <span className="text-red-500">*</span>
            </Label>
            <Input
              id="profile-id"
              placeholder="e.g. 64b8f1a2c9d3e4f5a6b7c8d9"
              value={profileId}
              onChange={(e) => setProfileId(e.target.value)}
              disabled={loading}
              maxLength={24}
              className="font-mono text-xs rounded-xl border-charcoal/15 dark:border-white/15 focus:border-saffron focus:ring-saffron"
            />
            <p className="text-[11px] text-charcoal-muted dark:text-white/50">
              Must be exactly 24 hexadecimal characters.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="profile-email" className="font-body text-xs font-semibold text-charcoal dark:text-white">
              Library Contact Email <span className="text-red-500">*</span>
            </Label>
            <Input
              id="profile-email"
              type="email"
              placeholder="your.email@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              className="rounded-xl border-charcoal/15 dark:border-white/15 focus:border-saffron focus:ring-saffron"
            />
            <p className="text-[11px] text-charcoal-muted dark:text-white/50">
              Used to contact you when borrowing or returning physical books.
            </p>
          </div>

          <div className="rounded-xl bg-blue-500/5 border border-blue-500/15 p-3 flex gap-2 text-xs text-blue-700 dark:text-blue-300">
            <Info className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              Registering establishes your peer-to-peer trust score in the HLAD library network.
            </span>
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={loading}
              className="rounded-xl"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-primary hover:bg-saffron-dark text-white font-semibold"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Registering...
                </>
              ) : (
                'Save & Register'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
