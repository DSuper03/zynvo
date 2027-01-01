'use client';

import axios from 'axios';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Loader2, Upload } from 'lucide-react';
import ClubLogo from '@/components/ClubLogo';
import { compressImageToUnder2MB, toBase64, uploadImageToImageKit } from '@/lib/imgkit';

const MAX_BYTES = 2 * 1024 * 1024;

interface Props {
  clubId: string;
  clubName: string;
  token: string;
  currentLogo: string | null | undefined;
  /** Called with the new URL after a successful save. */
  onUpdated?: (url: string) => void;
}

/**
 * "Club Logo" on the admin page. Uploads to ImageKit (same flow as club
 * creation), then saves via PUT /api/v2/admin/updateClubLogo/:clubId, which
 * the server allows for the club head and core members.
 */
export default function ClubLogoEditor({ clubId, clubName, token, currentLogo, onUpdated }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const pick = (f: File | undefined) => {
    if (!f) return;
    if (!f.type.startsWith('image/')) {
      toast.error('Please choose an image file');
      return;
    }
    setFile(f);
  };

  const reset = () => {
    setFile(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  const save = async () => {
    if (!file) return;
    setSaving(true);
    try {
      let toUpload = file;
      if (toUpload.size > MAX_BYTES) {
        toUpload = await compressImageToUnder2MB(toUpload);
        if (toUpload.size > MAX_BYTES) {
          toast.error('Could not compress the image under 2 MB. Try a smaller image.');
          return;
        }
      }
      const url = await uploadImageToImageKit(await toBase64(toUpload), toUpload.name, '/clubs');
      await axios.put(
        `/api/v2/admin/updateClubLogo/${clubId}`,
        { logo: url },
        { headers: { authorization: `Bearer ${token}` } }
      );
      toast.success('Club logo updated');
      onUpdated?.(url);
      reset();
    } catch (err: any) {
      const status = err?.response?.status;
      if (status === 403) toast.error('Only the club head and core members can change the logo');
      else if (status === 404) toast.error('Logo editing is not available yet');
      else toast.error(err?.response?.data?.msg ?? 'Could not update the logo');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-app-border bg-app-bg">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="New logo preview" className="h-full w-full object-cover" />
        ) : (
          <ClubLogo src={currentLogo} name={clubName} fill className="object-cover" />
        )}
      </div>
      <div className="min-w-0 space-y-2">
        <input
          ref={inputRef}
          id="club-logo-input"
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => pick(e.target.files?.[0])}
        />
        {!file ? (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="app-btn-secondary h-9 px-3.5 text-xs"
          >
            <Upload className="h-3.5 w-3.5 text-yellow-400" />
            Change logo
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={save}
              disabled={saving}
              className="app-btn-primary h-9 px-3.5 text-xs"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {saving ? 'Saving…' : 'Save logo'}
            </button>
            <button
              type="button"
              onClick={reset}
              disabled={saving}
              className="app-btn-ghost h-9 px-3 text-xs"
            >
              Cancel
            </button>
          </div>
        )}
        <p className="text-xs text-zinc-500">
          Square images look best. Files over 2 MB are compressed automatically.
        </p>
      </div>
    </div>
  );
}
