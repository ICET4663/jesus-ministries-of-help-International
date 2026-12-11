"use client";

import { ImagePlus, X } from "lucide-react";
import { useRef, useState } from "react";
import { submitTestimony } from "@/app/actions";
import { extensionFor, resizeImage } from "@/lib/image-resize";
import { browserClient } from "@/lib/supabase/browser";
import { Field, FormMessage, SpamGuard, SubmitButton } from "./form-parts";
import { useForm } from "./use-form";

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

export function TestimonyForm() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const { state, pending, formProps } = useForm(submitTestimony, {
    async beforeSubmit(fd) {
      setUploadError(null);
      const original = fileRef.current?.files?.[0];
      if (!original) return true;
      const db = browserClient();
      if (!db) return true; // the server action will explain the site is not connected
      setUploading(true);
      try {
        const file = await resizeImage(original, 1600);
        if (!TYPES.includes(file.type)) {
          setUploadError("Please choose a JPG, PNG or WebP photo.");
          return false;
        }
        if (file.size > MAX_BYTES) {
          setUploadError("That photo is too large. Please choose one under 5 MB.");
          return false;
        }
        const path = `testimonies/${crypto.randomUUID()}.${extensionFor(file)}`;
        const { error } = await db.storage.from("submissions").upload(path, file, { contentType: file.type });
        if (error) {
          setUploadError("We could not upload your photo. You can remove it and send your testimony without it.");
          return false;
        }
        fd.set("image_path", path);
        return true;
      } finally {
        setUploading(false);
      }
    },
  });

  const e = state.errors ?? {};
  const clearFile = () => {
    if (fileRef.current) fileRef.current.value = "";
    setFileName(null);
  };

  return (
    <form
      {...formProps}
      onReset={clearFile}
      className="relative space-y-5"
    >
      <SpamGuard />
      <Field label="Your name" name="name" optional autoComplete="name" maxLength={120} hint="Leave blank to share anonymously." error={e.name} />
      <Field label="Testimony title" name="title" required maxLength={200} placeholder="e.g. God healed my daughter" error={e.title} />
      <Field
        as="textarea"
        label="Your testimony"
        name="body"
        required
        rows={8}
        maxLength={5000}
        placeholder="Tell us what God has done…"
        error={e.body}
      />
      <div>
        <span className="field-label">
          Photo <span className="ml-1.5 text-sm font-normal text-ink-500">(optional)</span>
        </span>
        <div className="flex flex-wrap items-center gap-3">
          <label className="btn-outline cursor-pointer">
            <ImagePlus className="size-5" aria-hidden />
            {fileName ? "Change photo" : "Add a photo"}
            <input
              ref={fileRef}
              type="file"
              accept={TYPES.join(",")}
              className="sr-only"
              onChange={(ev) => setFileName(ev.target.files?.[0]?.name ?? null)}
            />
          </label>
          {fileName && (
            <span className="inline-flex items-center gap-2 text-base text-ink-700">
              {fileName}
              <button type="button" onClick={clearFile} className="rounded-full p-1 hover:bg-wine-100" aria-label="Remove photo">
                <X className="size-4" />
              </button>
            </span>
          )}
        </div>
        {(uploadError || e.image_path) && (
          <p className="mt-1.5 text-sm font-medium text-wine-600" role="alert">
            {uploadError ?? e.image_path}
          </p>
        )}
      </div>
      <p className="text-base text-ink-500">
        Testimonies are reviewed by the church before they appear on the website.
      </p>
      <FormMessage state={state} />
      <SubmitButton pending={pending || uploading} pendingText={uploading ? "Uploading photo…" : "Sending…"}>
        Share my testimony
      </SubmitButton>
    </form>
  );
}
