"use client";

import { ImagePlus, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { addGalleryPhotos } from "@/app/admin/actions";
import { FormMessage } from "@/components/forms/form-parts";
import { extensionFor, resizeImage } from "@/lib/image-resize";
import { browserClient } from "@/lib/supabase/browser";
import { GALLERY_CATEGORIES, initialFormState, type FormState } from "@/lib/types";

/** Upload many photos at once into one album. */
export function GalleryUploader() {
  const router = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [category, setCategory] = useState("services");
  const [takenOn, setTakenOn] = useState("");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [state, setState] = useState<FormState>(initialFormState);

  async function upload() {
    const db = browserClient();
    if (!db) {
      setState({ ok: false, message: "Uploads need the Supabase connection to be configured." });
      return;
    }
    setBusy(true);
    setState(initialFormState);
    const urls: string[] = [];
    const failed: string[] = [];
    for (const [i, original] of files.entries()) {
      setProgress(`Uploading ${i + 1} of ${files.length}…`);
      const file = await resizeImage(original);
      const path = `gallery/${new Date().getFullYear()}/${crypto.randomUUID()}.${extensionFor(file)}`;
      const { error } = await db.storage.from("media").upload(path, file, { contentType: file.type, cacheControl: "31536000" });
      if (error) failed.push(original.name);
      else urls.push(db.storage.from("media").getPublicUrl(path).data.publicUrl);
    }
    setProgress("Saving…");
    const result = urls.length
      ? await addGalleryPhotos(urls, category, takenOn || null)
      : { ok: false, message: "No photos were uploaded." };
    setState({
      ok: result.ok && failed.length === 0,
      message: failed.length ? `${result.message} These could not be uploaded: ${failed.join(", ")}` : result.message,
    });
    setBusy(false);
    setProgress("");
    if (result.ok) {
      setFiles([]);
      router.refresh();
    }
  }

  return (
    <section id="upload" className="mb-8 scroll-mt-20 rounded-2xl border border-wine-900/10 bg-white p-6 shadow-sm">
      <h2 className="mb-1 text-2xl font-semibold">Upload photos</h2>
      <p className="mb-5 text-base text-ink-500">Choose several photos at once. They are resized automatically for fast loading.</p>
      <div className="grid gap-4 md:grid-cols-3">
        <label className="btn-outline cursor-pointer md:col-span-1">
          <ImagePlus className="size-5" aria-hidden />
          {files.length ? `${files.length} photo${files.length === 1 ? "" : "s"} selected` : "Choose photos"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="sr-only"
            disabled={busy}
            onChange={(e) => setFiles(Array.from(e.target.files ?? []).slice(0, 100))}
          />
        </label>
        <div>
          <label htmlFor="bulk-category" className="sr-only">
            Album
          </label>
          <select id="bulk-category" value={category} onChange={(e) => setCategory(e.target.value)} className="field" disabled={busy}>
            {Object.entries(GALLERY_CATEGORIES).map(([k, v]) => (
              <option key={k} value={k}>
                Album: {v}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="bulk-date" className="sr-only">
            Date taken
          </label>
          <input id="bulk-date" type="date" value={takenOn} onChange={(e) => setTakenOn(e.target.value)} className="field" disabled={busy} />
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <button type="button" onClick={upload} disabled={busy || files.length === 0} className="btn-wine">
          {busy && <Loader2 className="size-5 animate-spin" aria-hidden />}
          {busy ? progress : "Upload to gallery"}
        </button>
      </div>
      {state.message && (
        <div className="mt-4">
          <FormMessage state={state} />
        </div>
      )}
    </section>
  );
}
