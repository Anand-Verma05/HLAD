"use client";

import React, { useState, useRef } from 'react';
import Image from 'next/image';
import { CldUploadWidget } from 'next-cloudinary';
import { BookOpen, Plus, Loader2, ImagePlus, X, CheckCircle, Camera, UploadCloud, FolderOpen } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { toast } from 'sonner';
import { BookResponse } from '@/src/types/library';

interface AddBookFormProps {
  onSuccess?: (newBook: BookResponse) => void;
  onCancel?: () => void;
}

export const AddBookForm: React.FC<AddBookFormProps> = ({ onSuccess, onCancel }) => {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [coverUrl, setCoverUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'djvy5ah5w';

  const uploadFileToCloudinary = async (file: File) => {
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file (PNG, JPG, or WEBP).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size exceeds 5MB limit.');
      return;
    }

    setUploadingCover(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', 'hlad_book_covers');

    try {
      const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        const errorMsg = data.error?.message || `Upload failed with status ${res.status}`;
        throw new Error(errorMsg);
      }

      if (data.secure_url) {
        setCoverUrl(data.secure_url);
        toast.success('Book cover uploaded successfully!');
      } else {
        throw new Error('No secure URL returned from Cloudinary.');
      }
    } catch (err: any) {
      console.error('Cloudinary direct upload error:', err);
      toast.error(err.message || 'Failed to upload cover. Please verify your Cloudinary upload preset is unsigned.');
    } finally {
      setUploadingCover(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
      if (cameraInputRef.current) cameraInputRef.current.value = '';
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      uploadFileToCloudinary(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      uploadFileToCloudinary(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const cleanAuthor = author.trim();

    if (!cleanTitle) {
      toast.error('Please enter a valid book title.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/library/books/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: cleanTitle,
          author: cleanAuthor || null,
          cover_url: coverUrl || null,
        }),
      });

      if (!res.ok) {
        let errorMsg = `Request failed with status ${res.status}`;
        try {
          const errData = await res.json();
          errorMsg = errData.message || (typeof errData.detail === 'string' ? errData.detail : JSON.stringify(errData.detail)) || errorMsg;
        } catch {}
        throw new Error(errorMsg);
      }

      const newBook: BookResponse = await res.json();
      
      const bookWithCover: BookResponse = {
        ...newBook,
        cover_url: coverUrl || newBook.cover_url || null,
      };

      // Persist cover in localStorage so it persists even if backend microservice has not migrated DB schema
      if (bookWithCover.cover_url) {
        try {
          const cached = JSON.parse(localStorage.getItem('hlad_book_covers') || '{}');
          if (bookWithCover.id) cached[bookWithCover.id] = bookWithCover.cover_url;
          if (bookWithCover.title) cached[bookWithCover.title.trim().toLowerCase()] = bookWithCover.cover_url;
          localStorage.setItem('hlad_book_covers', JSON.stringify(cached));
        } catch {}
      }

      toast.success(`"${bookWithCover.title}" added to the community bookshelf!`);
      setTitle('');
      setAuthor('');
      setCoverUrl(null);
      if (onSuccess) onSuccess(bookWithCover);
    } catch (err: any) {
      toast.error(err.message || 'Failed to add book. Please make sure you are logged in.');
    } finally {
      setLoading(false);
    }
  };

  const handleWidgetSuccess = (result: any) => {
    const url = result?.info?.secure_url || (result?.event === 'success' && result?.info?.secure_url);
    if (url) {
      setCoverUrl(url);
      toast.success('Book cover uploaded successfully!');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 py-2 bg-card text-foreground">
      {/* Hidden standard file & camera inputs for direct device access */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/jpg,image/webp"
        className="hidden"
        onChange={handleFileChange}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Book Title Input */}
      <div className="space-y-2">
        <Label htmlFor="book-title" className="font-body text-xs font-semibold text-foreground">
          Book Title <span className="text-red-500">*</span>
        </Label>
        <Input
          id="book-title"
          placeholder="e.g. गोदान (Godan)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={loading || uploadingCover}
          maxLength={255}
          className="rounded-xl border-border bg-card text-foreground focus:border-primary focus:ring-primary"
          autoFocus
        />
      </div>

      {/* Book Author Input */}
      <div className="space-y-2">
        <Label htmlFor="book-author" className="font-body text-xs font-semibold text-foreground">
          Author (Optional)
        </Label>
        <Input
          id="book-author"
          placeholder="e.g. मुंशी प्रेमचंद (Munshi Premchand)"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          disabled={loading || uploadingCover}
          maxLength={255}
          className="rounded-xl border-border bg-card text-foreground focus:border-primary focus:ring-primary"
        />
      </div>

      {/* Book Cover Upload Section */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="font-body text-xs font-semibold text-foreground">
            Book Cover (Optional)
          </Label>
          <span className="text-[11px] text-muted-foreground">PNG, JPG, WEBP up to 5MB</span>
        </div>

        {coverUrl ? (
          <div className="relative rounded-xl border border-border p-3 bg-muted/40 flex items-center gap-4">
            <div className="relative h-24 w-16 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
              <Image
                src={coverUrl}
                alt="Book cover preview"
                fill
                sizes="64px"
                className="object-cover"
                unoptimized
              />
            </div>
            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                <CheckCircle className="h-4 w-4" /> Cover uploaded
              </div>
              <p className="text-[11px] text-muted-foreground truncate" title={coverUrl}>
                {coverUrl}
              </p>
              <div className="flex items-center gap-2 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  className="h-7 px-2.5 text-xs border-border text-foreground hover:bg-muted rounded-lg"
                >
                  <FolderOpen className="mr-1 h-3 w-3" /> Change Image
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setCoverUrl(null)}
                  className="h-7 px-2 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive rounded-lg"
                >
                  <X className="mr-1 h-3.5 w-3.5" /> Remove
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            {/* Primary Dropzone: Direct device browser (Click or Drag-and-Drop) */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => !uploadingCover && fileInputRef.current?.click()}
              className={`w-full flex flex-col items-center justify-center gap-2 p-5 rounded-xl border-2 border-dashed transition-all text-center cursor-pointer ${
                isDragging
                  ? 'border-primary bg-primary/10'
                  : 'border-border bg-muted/30 hover:bg-muted/60 hover:border-primary/50'
              } ${uploadingCover ? 'opacity-70 pointer-events-none' : ''}`}
            >
              {uploadingCover ? (
                <div className="py-2 flex flex-col items-center gap-2 text-primary">
                  <Loader2 className="h-8 w-8 animate-spin" />
                  <p className="text-xs font-semibold">Uploading cover to Cloudinary...</p>
                </div>
              ) : (
                <>
                  <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-105 transition-transform">
                    <ImagePlus className="h-5 w-5" />
                  </div>
                  <div className="space-y-0.5">
                    <p className="font-body text-xs font-semibold text-foreground">
                      Click to Browse from this laptop / device
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      or drag and drop your book cover image here
                    </p>
                  </div>
                </>
              )}
            </div>

            {/* Quick action buttons: Camera capture & Cloudinary widget option */}
            <div className="flex items-center gap-2 flex-wrap">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => cameraInputRef.current?.click()}
                disabled={uploadingCover}
                className="flex-1 rounded-xl text-xs border-border text-foreground hover:bg-muted h-8"
              >
                <Camera className="mr-1.5 h-3.5 w-3.5 text-primary" />
                Use Camera
              </Button>

              <CldUploadWidget
                uploadPreset="hlad_book_covers"
                onSuccess={handleWidgetSuccess}
                options={{
                  maxFiles: 1,
                  resourceType: 'image',
                  clientAllowedFormats: ['png', 'jpeg', 'jpg', 'webp'],
                  maxFileSize: 5000000,
                  sources: ['local', 'camera', 'url'],
                }}
              >
                {({ open }) => (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => open()}
                    disabled={uploadingCover}
                    className="flex-1 rounded-xl text-xs border-border text-foreground hover:bg-muted h-8"
                  >
                    <UploadCloud className="mr-1.5 h-3.5 w-3.5 text-primary" />
                    Cloudinary Widget
                  </Button>
                )}
              </CldUploadWidget>
            </div>
          </div>
        )}
      </div>

      {/* Form Action Buttons */}
      <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={loading || uploadingCover}
            className="rounded-xl border-border text-foreground hover:bg-muted"
          >
            Cancel
          </Button>
        )}
        <Button
          type="submit"
          disabled={loading || uploadingCover || !title.trim()}
          className="rounded-xl bg-primary hover:bg-saffron-dark text-white font-semibold"
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Adding Book...
            </>
          ) : (
            <>
              <Plus className="mr-1.5 h-4 w-4" />
              Share Book
            </>
          )}
        </Button>
      </div>
    </form>
  );
};
