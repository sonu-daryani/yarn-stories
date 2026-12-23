"use client";

import { useRef, useState } from "react";

type Props = {
  name: string;
  value: string; // one link, or one per line when multiple
  multiple?: boolean;
  accept: "image" | "video";
  required?: boolean;
};

const TYPES = { image: "image/jpeg,image/png,image/webp,image/gif", video: "video/mp4,video/webm,video/quicktime" };
const MAX = 8;

// Sends the file straight to the bucket with a signed link, then keeps the public link
// in a hidden field so the form posts the same value it always did.
function sendFile(file: File, kind: "image" | "video", onProgress: (pct: number) => void): Promise<string> {
  return fetch("/api/uploads/sign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind, contentType: file.type, size: file.size }),
  }).then(async (res) => {
    const data = (await res.json().catch(() => ({}))) as { uploadUrl?: string; publicUrl?: string; error?: string };
    if (!res.ok || !data.uploadUrl || !data.publicUrl) throw new Error(data.error ?? "Could not start the upload.");
    await new Promise<void>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("PUT", data.uploadUrl!);
      xhr.setRequestHeader("Content-Type", file.type);
      xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
      xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error("The upload was refused. Check the bucket settings.")));
      xhr.onerror = () => reject(new Error("The upload failed. Check your connection and the bucket's CORS settings."));
      xhr.send(file);
    });
    return data.publicUrl;
  });
}

export function MediaInput({ name, value, multiple = false, accept, required }: Props) {
  const [urls, setUrls] = useState<string[]>(() => value.split(/\r?\n/).map((s) => s.trim()).filter(Boolean));
  const [busy, setBusy] = useState<{ name: string; pct: number } | null>(null);
  const [error, setError] = useState("");
  const [pasting, setPasting] = useState(false);
  const [draft, setDraft] = useState("");
  const pick = useRef<HTMLInputElement>(null);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setError("");
    const list = Array.from(files).slice(0, multiple ? MAX - urls.length : 1);
    try {
      const added: string[] = [];
      for (const file of list) {
        setBusy({ name: file.name, pct: 0 });
        added.push(await sendFile(file, accept, (pct) => setBusy({ name: file.name, pct })));
      }
      setUrls((prev) => (multiple ? [...prev, ...added] : added));
    } catch (e) {
      setError(e instanceof Error ? e.message : "The upload failed.");
    } finally {
      setBusy(null);
      if (pick.current) pick.current.value = "";
    }
  }

  function addLink() {
    const v = draft.trim();
    if (!/^https:\/\/\S+$/.test(v)) return setError("Paste a full https link.");
    setError("");
    setUrls((prev) => (multiple ? [...prev, v] : [v]));
    setDraft("");
    setPasting(false);
  }

  const full = multiple && urls.length >= MAX;
  return (
    <div className="media-input">
      <input type="hidden" name={name} value={urls.join("\n")} required={required && urls.length === 0} />
      {urls.length > 0 && (
        <ul className={`media-list ${accept}`}>
          {urls.map((u, i) => (
            <li key={u}>
              {accept === "video" ? <video src={`${u}#t=0.1`} muted playsInline preload="metadata" /> : /* eslint-disable-next-line @next/next/no-img-element */ <img src={u} alt="" />}
              {multiple && i === 0 && <em>Main</em>}
              <div className="media-tools">
                {multiple && i > 0 && <button type="button" onClick={() => setUrls((p) => [u, ...p.filter((x) => x !== u)])}>Make main</button>}
                <button type="button" onClick={() => setUrls((p) => p.filter((x) => x !== u))}>Remove</button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {busy && (
        <div className="media-progress" role="status">
          <span>Uploading {busy.name}… {busy.pct}%</span>
          <i style={{ width: `${busy.pct}%` }} />
        </div>
      )}
      <div className="media-actions">
        <input ref={pick} type="file" hidden accept={TYPES[accept]} multiple={multiple} onChange={(e) => onFiles(e.target.files)} />
        <button type="button" className="small-button outline" disabled={!!busy || full} onClick={() => pick.current?.click()}>
          {urls.length && !multiple ? `Replace ${accept}` : multiple ? "Upload photos" : `Upload ${accept}`}
        </button>
        <button type="button" className="link-button" onClick={() => setPasting((v) => !v)}>or use a link</button>
      </div>
      {pasting && (
        <div className="media-paste">
          <input type="url" value={draft} placeholder="https://…" onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addLink())} />
          <button type="button" className="small-button" onClick={addLink}>Add</button>
        </div>
      )}
      {error && <p className="media-error" role="alert">{error}</p>}
    </div>
  );
}
