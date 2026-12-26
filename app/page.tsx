"use client";
import { useEffect, useRef, useState } from "react";
import { render, type Src } from "../lib/render";

/** Procedural lit sphere, shown before a photo is chosen. */
function specimen(): Src {
  const c = document.createElement("canvas"); c.width = 800; c.height = 900;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(290, 300, 20, 400, 450, 350);
  r.addColorStop(0, "#fff1c9"); r.addColorStop(.45, "#ff7a59"); r.addColorStop(1, "#3b1650");
  g.fillStyle = r; g.beginPath(); g.arc(400, 450, 340, 0, 7); g.fill();
  return c;
}

export default function Page() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [photo, setPhoto] = useState<ImageBitmap | null>(null);
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const pick = useRef(0);

  async function load(file?: File) {
    if (!file) return;
    const id = ++pick.current;
    setError("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
      return setError("That file isn’t a JPG, PNG or WebP. Choose one of those.");
    if (file.size > 25 * 1024 * 1024) return setError("That photo is over 25 MB. Choose a smaller one.");
    try {
      let bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
      if (bmp.width * bmp.height > 60e6) { bmp.close(); return setError("That photo is over 60 megapixels. Resize it first."); }
      const k = 1600 / Math.max(bmp.width, bmp.height);
      if (k < 1) {
        const small = await createImageBitmap(bmp, { resizeWidth: Math.max(1, Math.round(bmp.width * k)), resizeHeight: Math.max(1, Math.round(bmp.height * k)), resizeQuality: "high" });
        bmp.close(); bmp = small;
      }
      if (id !== pick.current) return bmp.close();
      setPhoto(bmp); setName(file.name);
    } catch { setError("That image couldn’t be opened. It may be damaged, so try another."); }
  }

  useEffect(() => () => photo?.close(), [photo]);

  useEffect(() => {
    let live = true;
    const t = setTimeout(async () => {
      try {
        await document.fonts.load('700 16px "IBM Plex Mono"').catch(() => {});
        if (!live || !canvas.current) return;
        setBusy(true);
        const done = await render(canvas.current, photo ?? specimen(), text.trim() || "rakshie", () => live);
        if (done && live) setBusy(false);
      } catch { if (live) { setBusy(false); setError("The portrait couldn’t be drawn. Try a smaller photo."); } }
    }, 250);
    return () => { live = false; clearTimeout(t); };
  }, [photo, text]);

  const ready = !!photo && !!text.trim() && !busy;

  function download() {
    canvas.current?.toBlob(b => {
      if (!b) return setError("The PNG couldn’t be saved. Try again.");
      const url = URL.createObjectURL(b);
      const a = document.createElement("a"); a.href = url; a.download = "typed-portrait.png"; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, "image/png");
  }

  return (
    <main className={over ? "over" : ""}
      onDragOver={e => { e.preventDefault(); setOver(true); }}
      onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(false); }}
      onDrop={e => { e.preventDefault(); setOver(false); load(e.dataTransfer.files[0]); }}>
      <section>
        <h1>Typed<br />Portraits</h1>
        <p className="say">
          Take{" "}
          <label className="blank">
            {name || "a photo"}
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => { load(e.target.files?.[0]); e.target.value = ""; }} />
          </label>{" "}
          and write it in{" "}
          <input className="blank" aria-label="Your word or sentence" placeholder="your words" maxLength={500} value={text} onChange={e => setText(e.target.value)} />
        </p>
        <p role="alert">{error}</p>
        {photo && <div className="acts">
          <button disabled={!ready} onClick={download}>Download PNG</button>
          <button className="quiet" onClick={() => { pick.current++; setPhoto(null); setName(""); setText(""); setError(""); }}>Start another</button>
        </div>}
        <p className="note">{photo ? "" : "Drop a JPG, PNG or WebP anywhere. "}Your photo never leaves this device.</p>
      </section>
      <figure aria-busy={busy}><canvas ref={canvas} role="img" aria-label="Portrait made of your text" /></figure>
    </main>
  );
}
