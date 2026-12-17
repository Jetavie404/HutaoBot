"use client";
import { useRef, useState } from "react";
import { AudioLines, ArrowUpRight, Check, ChevronDown, CircleHelp, Clock3, FileImage, Film, ImagePlus, Layers3, LockKeyhole, Menu, ShieldCheck, Sparkles, UploadCloud, X } from "lucide-react";

type Mode = "image" | "video" | "audio";
export default function Home() {
  const [mode, setMode] = useState<Mode>("image");
  const [file, setFile] = useState<File | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const accept = mode === "image" ? "image/png,image/jpeg,image/webp" : mode === "video" ? "video/mp4,video/webm" : "audio/mpeg,audio/mp3,audio/ogg,audio/wav,audio/mp4";
  const choose = (f?: File) => {
    if (!f) return;
    setFile(f);
  };
  const changeMode = (m: Mode) => { setMode(m); setFile(null); };
  return <main>
    <div className="noise" />
    <header className="topbar wrap">
      <a className="brand" href="#"><span className="brand-mark"><Sparkles size={18}/></span><span>hutao<span className="brand-light">bot</span></span></a>
      <nav className={mobileOpen ? "nav nav-open" : "nav"}>
        <a className="active" href="#create" onClick={() => setMobileOpen(false)}>Studio</a>
        <a href="#features" onClick={() => setMobileOpen(false)}>Fitur</a>
        <a href="#how" onClick={() => setMobileOpen(false)}>Panduan</a>
      </nav>
      <a className="top-cta" href="#create">Mulai buat <ArrowUpRight size={15}/></a>
      <button className="mobile-menu" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">{mobileOpen ? <X/> : <Menu/>}</button>
    </header>

    <section className="hero wrap">
      <div className="hero-copy">
        <div className="eyebrow"><span className="live-dot"/> YOUR CREATIVE STICKER STUDIO</div>
        <h1>Ekspresikan<br/>dirimu, <span>lebih hidup.</span></h1>
        <p className="hero-desc">Ubah gambar, video, GIF, dan audio menjadi sticker WhatsApp. Praktis, cepat, dan langsung dari browser.</p>
        <div className="hero-actions"><a className="button button-primary" href="#create">Buat sticker <ArrowUpRight size={17}/></a><a className="text-link" href="#features">Jelajahi fitur <span>↗</span></a></div>
        <div className="trust-row"><span><ShieldCheck size={15}/> Proses aman</span><i/><span><LockKeyhole size={14}/> Tanpa login</span><i/><span>✦ Gratis digunakan</span></div>
      </div>
      <div className="hero-art" aria-label="Sticker preview">
        <div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/>
        <div className="art-card card-back"><span>HUTAO</span><small>STICKER LAB</small></div>
        <div className="art-card card-main"><div className="art-spark">✳</div><div className="art-face">☺</div><div className="art-caption">GOOD<br/>VIBES ONLY</div><div className="art-tag">01 / 04</div></div>
        <div className="float-chip chip-top"><Sparkles size={14}/> Creative mode</div><div className="float-chip chip-bottom"><Check size={14}/> Ready to create</div>
      </div>
    </section>

    <section id="create" className="studio-section wrap">
      <div className="section-heading"><div><div className="eyebrow">THE STUDIO</div><h2>Mulai dari sini<span>.</span></h2><p>Pilih jenis media, lalu unggah file yang ingin kamu ubah.</p></div><div className="step-pill"><span>01</span> SELECT MEDIA</div></div>
      <div className="studio-panel">
        <div className="mode-tabs">
          <button className={mode === "image" ? "mode-tab selected" : "mode-tab"} onClick={() => changeMode("image")}><FileImage size={17}/> Gambar <span>PNG / JPG</span></button>
          <button className={mode === "video" ? "mode-tab selected" : "mode-tab"} onClick={() => changeMode("video")}><Film size={17}/> Video / GIF <span>MP4 / GIF</span></button>
          <button className={mode === "audio" ? "mode-tab selected" : "mode-tab"} onClick={() => changeMode("audio")}><AudioLines size={17}/> Audio <span>MP3 / OGG</span></button>
        </div>
        <div className="dropzone" onDragOver={e => e.preventDefault()} onDrop={e => {e.preventDefault(); choose(e.dataTransfer.files?.[0]);}}>
          <input ref={inputRef} type="file" accept={accept} hidden onChange={e => choose(e.target.files?.[0])}/>
          <div className="upload-icon">{mode === "audio" ? <AudioLines size={25}/> : mode === "video" ? <Film size={25}/> : <ImagePlus size={25}/>}</div>
          {file ? <><h3>{file.name}</h3><p>{(file.size / 1024 / 1024).toFixed(2)} MB · File dipilih</p><button className="remove-file" onClick={() => setFile(null)}><X size={14}/> Hapus file</button></> : <><h3>Taruh file kamu di sini</h3><p>atau pilih dari perangkat kamu</p><button className="button button-primary browse-btn" onClick={() => inputRef.current?.click()}><UploadCloud size={17}/> Pilih file</button><small>Format yang didukung: {mode === "image" ? "PNG, JPG, WEBP" : mode === "video" ? "MP4, WEBM" : "MP3, OGG, WAV, M4A"}</small></>}
        </div>
        <div className="studio-footer"><span><LockKeyhole size={14}/> File hanya diproses setelah layanan backend aktif.</span><button className="button button-disabled" disabled={!file}>Lanjutkan <ArrowUpRight size={16}/></button></div>
      </div>
      <p className="setup-note">Studio sedang dalam tahap integrasi layanan pemrosesan. Tombol lanjut akan diaktifkan setelah backend terhubung.</p>
    </section>

    <section id="features" className="features wrap">
      <div className="section-heading"><div><div className="eyebrow">MADE FOR YOUR MOMENTS</div><h2>Satu studio, banyak cara<span>.</span></h2><p>Semua kebutuhan sticker dalam satu tempat.</p></div></div>
      <div className="feature-grid">
        <article className="feature-card"><div className="feature-icon"><FileImage/></div><div className="feature-number">01</div><h3>Image to Sticker</h3><p>Ubah gambar favorit menjadi sticker yang siap digunakan.</p><span className="feature-label">IMAGE PROCESSING</span></article>
        <article className="feature-card"><div className="feature-icon"><Film/></div><div className="feature-number">02</div><h3>Video & GIF</h3><p>Jadikan momen bergerak sebagai sticker animasi.</p><span className="feature-label">ANIMATED STICKER</span></article>
        <article className="feature-card"><div className="feature-icon"><AudioLines/></div><div className="feature-number">03</div><h3>Audio Sticker</h3><p>Konversi audio melalui alur pemrosesan khusus.</p><span className="feature-label">AUDIO CONVERSION</span></article>
      </div>
    </section>

    <section id="how" className="how-section wrap"><div className="how-card"><div><div className="eyebrow">SIMPLE WORKFLOW</div><h2>Dari file ke sticker.<br/><span>Sesimpel itu.</span></h2></div><div className="steps"><div><b>01</b><span><strong>Pilih media</strong><small>Tentukan gambar, video, atau audio.</small></span></div><div><b>02</b><span><strong>Atur hasil</strong><small>Sesuaikan media dengan kebutuhan.</small></span></div><div><b>03</b><span><strong>Jadikan sticker</strong><small>Proses dan gunakan hasilnya.</small></span></div></div></div></section>

    <footer className="footer wrap"><a className="brand" href="#"><span className="brand-mark"><Sparkles size={16}/></span><span>hutao<span className="brand-light">bot</span></span></a><span>© 2026 HutaoBot Studio. Made for your creativity.</span><a href="#create">Back to studio ↑</a></footer>
  </main>;
}