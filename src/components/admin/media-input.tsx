"use client";

import { FileAudio, Loader2, Trash2, Upload } from "lucide-react";
import { useId, useState } from "react";
import { extensionFor, resizeImage } from "@/lib/image-resize";
import { browserClient } from "@/lib/supabase/browser";

const LIMIT = 50 * 1024 * 1024;

/**
 * Upload a file straight to the public "media" bucket (or paste a link).
 * The resulting URL is submitted with the form in a hidden input.
 */
export function MediaInput({
  name,
  label,
  kind,
  defaultValue,
  required,
  hint,
  error,
  folder,
}: {
  name: string;
  label: string;
  kind: "image" | "audio";
  defaultValue?: string | null;
  required?: boolean;
  hint?: string;
  error?: string;
  folder: string;
}) {
  const id = useId();
  const [url, setUrl] = useState(defaultValue ?? "");
  const [busy, setBusy] = useState(false);
  const [progressNote, setProgressNote] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setUploadError(null);
    const db = browserClient();
    if (!db) {
      setUploadError("Uploads need the Supabase connection to be configured.");
      return;
    }
    if (kind === "image" && !file.type.startsWith("image/")) {
      setUploadError("Please choose an image file (JPG, PNG or WebP).");
      return;
    }
    if (kind === "audio" && !file.type.startsWith("audio/")) {
      setUploadError("Please choose an audio file (MP3 or M4A).");
      return;
    }
    setBusy(true);
    try {
      setProgressNote(kind === "image" ? "Optimising image…" : "Uploading… large files can take a few minutes.");
      const prepared = kind === "image" ? await resizeImage(file) : file;
      if (prepared.size > LIMIT) {
        setUploadError("This file is larger than 50 MB. Please compress it first.");
        return;
      }
      setProgressNote("Uploading…");
      const path = `${folder}/${new Date().getFullYear()}/${crypto.randomUUID()}.${extensionFor(prepared)}`;
      const { error } = await db.storage.from("media").upload(path, prepared, {
        contentType: prepared.type,
        cacheControl: "31536000",
      });
      if (error) {
        setUploadError(`Upload failed: ${error.message}`);
        return;
      }
      setUrl(db.storage.from("media").getPublicUrl(path).data.publicUrl);
    } finally {
      setBusy(false);
      setProgressNote(null);
    }
  }

  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
        {required && <span className="text-wine-600"> *</span>}
      </label>
      <div className="rounded-xl border border-dashed border-ink-500/30 bg-cream-50 p-4">
        {url && kind === "image" && (
          // eslint-disable-next-line @next/next/no-img-element -- admin preview of any uploaded URL
          <img src={url} alt="" className="mb-4 max-h-56 rounded-lg object-contain" />
        )}
        {url && kind === "audio" && (
          <div className="mb-4 flex items-center gap-3">
            <FileAudio className="size-6 shrink-0 text-gold-700" aria-hidden />
            <audio controls preload="none" src={url} className="w-full" />
          </div>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <label className="btn-outline min-h-11 cursor-pointer px-4 py-2 text-sm">
            {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Upload className="size-4" aria-hidden />}
            {busy ? "Uploading…" : url ? "Replace file" : "Upload file"}
            <input
              type="file"
              accept={kind === "image" ? "image/jpeg,image/png,image/webp,image/gif" : "audio/*"}
              className="sr-only"
              disabled={busy}
              onChange={(e) => {
                void onFile(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </label>
          {url && !busy && (
            <button type="button" onClick={() => setUrl("")} className="inline-flex items-center gap-1.5 text-sm font-semibold text-wine-700 hover:underline">
              <Trash2 className="size-4" aria-hidden /> Remove
            </button>
          )}
          {progressNote && <span className="text-sm text-ink-500">{progressNote}</span>}
        </div>
        <input
          id={id}
          name={name}
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="…or paste a link (https://…)"
          className="field mt-3 text-sm"
          aria-describedby={hint ? `${id}-hint` : undefined}
        />
      </div>
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-ink-500">
          {hint}
        </p>
      )}
      {(uploadError || error) && <p className="mt-1.5 text-sm font-medium text-wine-600">{uploadError ?? error}</p>}
    </div>
  );
}
