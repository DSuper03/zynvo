'use client';

import { useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { getSafeErrorMessage } from '@/lib/safe-error';

const MAX_SIDE = 1600;

/** Shrinks the photo in the browser, so only a small JPEG is uploaded. */
async function toSmallJpeg(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Could not read that photo.'))),
      'image/jpeg',
      0.85
    )
  );
}

/** Shown when changing a college needs a student ID card. */
export default function CollegeIdCheck({
  collegeName,
  token,
  onVerified,
  onCancel,
}: {
  collegeName: string;
  token: string;
  onVerified: (collegeName: string) => void;
  onCancel: () => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    if (!file || !agreed || busy) return;
    setBusy(true);
    setError('');
    try {
      const form = new FormData();
      form.set('collegeName', collegeName);
      form.set('image', await toSmallJpeg(file), 'college-id.jpg');
      await axios.post('/api/v1/user/verifyCollegeId', form, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success('College verified and updated');
      onVerified(collegeName);
    } catch (err) {
      setError(getSafeErrorMessage(err, 'We could not check your card. Please try again.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3 rounded-lg border border-yellow-400/40 bg-app-bg/60 p-4 sm:col-span-2">
      <div>
        <p className="text-sm font-semibold text-zinc-200">Verify your college ID</p>
        <p className="mt-1 text-xs text-zinc-400">
          To change to <span className="text-zinc-200">{collegeName}</span>, upload a clear photo of
          your student ID card. The name must match your profile name.
        </p>
      </div>
      <input
        type="file"
        accept="image/jpeg,image/png"
        aria-label="College ID card photo"
        disabled={busy}
        onChange={(e) => {
          setFile(e.target.files?.[0] ?? null);
          setError('');
        }}
        className="block w-full text-xs text-zinc-400 file:mr-3 file:rounded-lg file:border-0 file:bg-zinc-800 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-zinc-200"
      />
      <label className="flex items-start gap-2 text-xs text-zinc-400">
        <input
          type="checkbox"
          checked={agreed}
          onChange={(e) => setAgreed(e.target.checked)}
          className="mt-0.5 accent-yellow-400"
        />
        <span>
          Zynvo does not save this photo. It is read automatically by AI on Cloudflare, which does
          not keep it either. Do not upload Aadhaar or any government ID.
        </span>
      </label>
      {error && (
        <p role="alert" className="text-xs text-red-400">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <Button
          type="button"
          onClick={submit}
          disabled={!file || !agreed || busy}
          className="flex-1 rounded-lg bg-yellow-400 px-3 text-sm font-semibold text-black hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy ? 'Checking card...' : 'Verify and change'}
        </Button>
        <Button
          type="button"
          onClick={onCancel}
          disabled={busy}
          className="rounded-lg bg-zinc-800 px-3 text-sm text-zinc-200 hover:bg-zinc-700"
        >
          Cancel
        </Button>
      </div>
    </div>
  );
}
