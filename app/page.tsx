"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AudioLines, ArrowRight, BookOpen, Check, ChevronDown, CircleHelp, Clock3, Disc3, FileImage, Film, ImagePlus, Link2, Menu, Music2, Send, Settings2, ShieldCheck, Sparkles, UploadCloud, X, Waves, Zap, Crop, RotateCcw, Move, FileText, Bot, House, Images, Play, Search, Youtube, Instagram, Download, MessageCircle, Radio, ExternalLink } from "lucide-react";

type Tab = "home" | "studio" | "audio" | "drop" | "panduan" | "catatan" | "sewa";
type Style = "pas" | "crop" | "blur" | "disc" | "pulse" | "wave";
const motionOnlyStyles = (items: typeof styles) => items.filter(s=>s.id==="pas"||s.id==="crop");
type AudioSource = "upload" | "youtube" | "link";
const styles: {id:Style;name:string;desc:string}[] = [
  {id:"pas",name:"Pas",desc:"Visual utuh dengan ruang transparan"},
  {id:"crop",name:"Potong kotak",desc:"Penuhi bidang dengan crop tengah"},
  {id:"blur",name:"Latar blur",desc:"Visual utuh dengan latar buram"},
  {id:"disc",name:"Piringan hitam",desc:"Cover bergaya vinyl"},
  {id:"pulse",name:"Denyut",desc:"Gerakan lembut mengikuti audio"},
  {id:"wave",name:"Gelombang",desc:"Visualisasi gelombang suara"}
];

export default function Home() {
  const [tab,setTab]=useState<Tab>("home");
  const [audioSource,setAudioSource]=useState<AudioSource>("upload");
  const [audio,setAudio]=useState<File|null>(null);
  const [visual,setVisual]=useState<File|null>(null);
  const [style,setStyle]=useState<Style>("wave");
  const [ratio,setRatio]=useState<"square"|"free">("square");
  const [zoom,setZoom]=useState(100);
  const [volume,setVolume]=useState(100);
  const [fade,setFade]=useState(0);
  const [quality,setQuality]=useState("Standar");
  const [fps,setFps]=useState("15");
  const [duration,setDuration]=useState("25");
  const [packageName,setPackageName]=useState("HutaoBot");
  const [author,setAuthor]=useState("HutaoBot Studio");
  const [openSettings,setOpenSettings]=useState("audio");
  const [audioUrl,setAudioUrl]=useState("");
  const [searching,setSearching]=useState(false);
  const [notice,setNotice]=useState("");
  const [cropOpen,setCropOpen]=useState(false);
  const [dragging,setDragging]=useState(false);
  const [generating,setGenerating]=useState(false);
  const [jobId,setJobId]=useState("");
  const [jobStatus,setJobStatus]=useState<any>(null);
  const audioRef=useRef<HTMLInputElement>(null);
  const visualRef=useRef<HTMLInputElement>(null);

  const previewUrl=useMemo(()=>visual?URL.createObjectURL(visual):null,[visual]);
  useEffect(()=>()=>{if(previewUrl)URL.revokeObjectURL(previewUrl)},[previewUrl]);
  const go=(t:Tab)=>{setTab(t);setNotice("");window.scrollTo({top:0,behavior:"smooth"});};
  const selectAudio=(f?:File)=>{if(!f)return;if(f.size>30*1024*1024){setNotice("Ukuran audio maksimal 30 MB.");return;}setAudio(f);setNotice("");};
  const selectVisual=(f?:File)=>{if(!f)return;const valid=f.type.startsWith("image/")||f.type.startsWith("video/")||/\.(gif|png|jpe?g|webp|mp4|webm|mov|m4v|ogv)$/i.test(f.name);if(!valid){setNotice("Format visual tidak didukung. Gunakan gambar, GIF, atau video.");return;}if(f.size>20*1024*1024){setNotice("Ukuran media visual maksimal 20 MB.");return;}setVisual(f);if(f.type==="image/gif"||f.type.startsWith("video/")||/\.(gif|mp4|webm|mov|m4v|ogv)$/i.test(f.name))setStyle("pas");setNotice("");};
  const isMotionVisual=!!visual&&(visual.type==="image/gif"||visual.type.startsWith("video/"));
  const visibleStyles=isMotionVisual?motionOnlyStyles(styles):styles;
  const nav=[{id:"home" as Tab,label:"Beranda",icon:House},{id:"audio" as Tab,label:"StcAudio",icon:Music2},{id:"drop" as Tab,label:"Drop",icon:Send},{id:"panduan" as Tab,label:"Panduan",icon:BookOpen},{id:"catatan" as Tab,label:"Catatan",icon:FileText},{id:"sewa" as Tab,label:"Sewa",icon:Bot}];
  const onDrop=(e:React.DragEvent<HTMLDivElement>)=>{e.preventDefault();setDragging(false);const f=e.dataTransfer.files?.[0];if(f?.type.startsWith("audio/"))selectAudio(f);else if(f)selectVisual(f)};
  const runSearch=()=>{setNotice("Sumber YouTube dan tautan akan diaktifkan setelah worker audio siap. Untuk sekarang gunakan upload file.");};
  const generateAudioSticker=async()=>{
    if(!audio){setNotice("Pilih file audio terlebih dahulu.");return;}
    if(!visual){setNotice("Pilih foto, GIF, atau video sebagai tampilan sticker.");return;}
    if(audioSource!=="upload"){setNotice("Untuk sementara gunakan sumber Upload file.");return;}
    setGenerating(true);setJobStatus(null);setJobId("");
    try{
      const body=new FormData();
      body.append("audio",audio);
      body.append("visual",visual);
      body.append("style",style);
      body.append("packname",packageName.trim()||"HutaoBot");
      body.append("author",author.trim()||"HutaoBot Studio");
      body.append("duration",String(Math.min(25,Math.max(1,Number(duration)||25))));
      body.append("fps",fps);
      body.append("quality",quality);
      body.append("volume",String(volume));
      body.append("fade",String(fade));
      body.append("static",String(false));
      const ticketResponse=await fetch("/api/generate",{method:"POST",headers:{"content-type":"application/json"},body:"{}"});
      const ticket=await ticketResponse.json().catch(()=>({}));
      if(!ticketResponse.ok)throw new Error(ticket.error||"Gagal membuat tiket upload.");
      const response=await fetch(ticket.uploadUrl,{method:"POST",headers:{Authorization:`Bearer ${ticket.uploadToken}`},body});
      const data=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(data.error||data.message||"Upload ke Worker gagal.");
      const id=String(data.jobId||data.id||data.job?.id||"");
      if(!id)throw new Error("Backend tidak mengembalikan ID pekerjaan.");
      setJobId(id);setJobStatus(data.job||data);setNotice("Pekerjaan masuk antrean. Menunggu proses...");
    }catch(error){setNotice(error instanceof Error?error.message:"Terjadi kesalahan saat mengirim file.");setGenerating(false);}
  };
  useEffect(()=>{
    if(!jobId)return;
    let active=true;
    const poll=async()=>{
      try{
        const response=await fetch("/api/jobs/"+encodeURIComponent(jobId),{cache:"no-store"});
        const data=await response.json();
        if(!response.ok)throw new Error(data.error||"Gagal membaca status pekerjaan.");
        const job=data.job||data;
        if(!active)return;
        setJobStatus(job);
        const status=String(job.status||"").toLowerCase();
        if(["completed","complete","success","sent","failed","error","cancelled"].includes(status)){
          setGenerating(false);setJobId("");
          if(["completed","complete","success","sent"].includes(status))setNotice("Audio Sticker berhasil diproses dan dikirim ke WhatsApp Channel.");
          else setNotice(job.error||job.message||"Pekerjaan gagal diproses.");
        }
      }catch(error){if(active){setGenerating(false);setJobId("");setNotice(error instanceof Error?error.message:"Status pekerjaan tidak dapat diperiksa.");}}
    };
    poll();
    const timer=window.setInterval(poll,2500);
    return()=>{active=false;window.clearInterval(timer)};
  },[jobId]);
  const uploadVisual=<div className="upload-row"><div className="upload-symbol"><ImagePlus/></div><div className="upload-info"><strong>{visual?visual.name:"Belum ada visual"}</strong><small>{visual?"Media tampilan dipilih":"Gambar, GIF, atau video · Wajib"}</small></div>{visual?<button className="small-btn" onClick={()=>setVisual(null)}><X size={15}/></button>:<button className="small-btn" onClick={()=>visualRef.current?.click()}>Pilih file</button>}</div>;
  return <main className="app-shell">
    <header className="app-header wrap"><button className="brand" onClick={()=>go("home")}><span className="brand-mark"><Sparkles size={18}/></span><span>hutao<span className="brand-light">bot</span></span></button><div className="header-status"><span className="status-dot"/> CREATIVE STUDIO <span className="version">BETA</span></div><button className="header-help" aria-label="Panduan" onClick={()=>go("panduan")}><CircleHelp size={17}/></button></header>
    <section className="app-content wrap">
      {tab==="home"&&<section className="home-page">
        <div className="home-hero"><div className="eyebrow"><span className="status-dot"/> WHATSAPP STICKER CREATOR</div><h1>Hasilkan sticker<br/>dengan <span>caramu.</span></h1><p>Ubah gambar, video, GIF, dan audio menjadi sticker WhatsApp. Cepat, praktis, dan langsung dari browser.</p><div className="home-actions"><button className="button button-primary" onClick={()=>go("studio")}>Mulai buat sticker <ArrowRight size={16}/></button><button className="button button-ghost" onClick={()=>go("audio")}>Coba StcAudio <Music2 size={15}/></button></div><div className="home-trust"><span><ShieldCheck size={14}/> Tanpa login</span><i/><span><Zap size={14}/> Simple workflow</span><i/><span><Clock3 size={14}/> 24/7 access</span></div></div>
        <div className="home-visual"><div className="visual-orbit orbit-a"/><div className="visual-orbit orbit-b"/><div className="floating-sticker sticker-back"><Disc3 size={78}/><small>HUTAO STUDIO</small></div><div className="floating-sticker sticker-front"><Waves size={65}/><b>STICKER<br/>MAKER</b><small>CREATIVE LAB</small></div><div className="float-label label-one"><Sparkles size={13}/> MAKE IT YOURS</div><div className="float-label label-two"><AudioLines size={14}/> AUDIO + VISUAL</div></div>
        <div className="ad-slot"><span>ADVERTISEMENT</span><div>Area iklan HutaoBot</div><small>Iklan membantu menjaga layanan tetap tersedia.</small></div>
        <div className="home-section-head"><div><div className="eyebrow">WHAT YOU CAN DO</div><h2>Jelajahi fitur</h2></div><span className="feature-count">01 — 04</span></div>
        <div className="home-feature-grid">
          <button className="home-feature" onClick={()=>go("studio")}><span className="feature-icon"><Images/></span><b>Sticker Maker</b><p>Buat sticker dari foto, GIF, dan video dengan pilihan gaya.</p><ArrowRight size={16}/></button>
          <button className="home-feature" onClick={()=>go("audio")}><span className="feature-icon"><AudioLines/></span><b>StcAudio</b><p>Gabungkan lagu dengan visual dan gaya animasi pilihan.</p><ArrowRight size={16}/></button>
          <button className="home-feature" onClick={()=>go("drop")}><span className="feature-icon"><Send/></span><b>Drop</b><p>Tempat berbagi dan mengirim hasil sticker.</p><ArrowRight size={16}/></button>
          <button className="home-feature" onClick={()=>go("panduan")}><span className="feature-icon"><BookOpen/></span><b>Panduan</b><p>Pelajari langkah penggunaan dan format media.</p><ArrowRight size={16}/></button>
        </div>
        <div className="home-cta"><div><div className="eyebrow">READY TO CREATE?</div><h2>Mulai dari satu file.</h2><p>Pilih media favoritmu dan buat sesuatu yang unik.</p></div><button className="button button-primary" onClick={()=>go("studio")}>Buka Studio <ArrowRight size={15}/></button></div>
      </section>}
      {tab==="studio"&&<><div className="page-heading"><div><div className="eyebrow">HUTAO CREATIVE STUDIO</div><h1>Sticker Maker<span>.</span></h1><p>Ubah gambar, GIF, atau video menjadi sticker WhatsApp.</p></div><span className="free-badge"><Sparkles size={13}/> FREE ACCESS</span></div>
        <section className="step-card"><div className="step-title"><span className="step-no">1</span><div><h2>Pilih media</h2><p>Upload gambar, GIF, atau video dari perangkatmu.</p></div></div><input ref={visualRef} type="file" accept="image/*,video/*" hidden onChange={e=>selectVisual(e.target.files?.[0])}/><div className={"media-drop "+(dragging?"is-dragging":"")} onDragOver={e=>{e.preventDefault();setDragging(true)}} onDragLeave={()=>setDragging(false)} onDrop={onDrop}><UploadCloud size={27}/><strong>{visual?visual.name:"Tarik file ke sini"}</strong><span>atau pilih dari perangkat · JPG, PNG, WEBP, GIF, MP4</span><button className="small-btn" onClick={()=>visualRef.current?.click()}>Pilih media</button><small>Maksimal 20 MB untuk tahap awal</small></div>{visual&&<div className="crop-tools"><div className="crop-heading"><span><Crop size={15}/> PREVIEW & CROP</span><button className="small-btn" onClick={()=>setCropOpen(true)}>Buka editor</button></div>{previewUrl?<div className="crop-preview">{visual?.type.startsWith("video/")?<video src={previewUrl} autoPlay muted loop playsInline style={{transform:"scale("+zoom/100+")"}}/>:<img src={previewUrl} alt="Preview media" style={{transform:"scale("+zoom/100+")"}}/>}</div>:<div className="crop-preview crop-placeholder"><Film/>Preview media</div>}<div className="segmented"><button className={ratio==="square"?"chosen":""} onClick={()=>setRatio("square")}>Kotak 1:1</button><button className={ratio==="free"?"chosen":""} onClick={()=>setRatio("free")}>Bebas</button></div><label className="range-label">Zoom <input type="range" min="50" max="200" value={zoom} onChange={e=>setZoom(+e.target.value)}/><span>{zoom}%</span></label><div className="tool-actions"><button className="small-btn" onClick={()=>setZoom(100)}><RotateCcw size={14}/> Reset</button><button className="small-btn" onClick={()=>setZoom(100)}><Move size={14}/> Tengah</button></div></div>}</section>
        <section className="step-card"><div className="step-title"><span className="step-no">2</span><div><h2>Pilih gaya sticker</h2><p>Tentukan tampilan akhir yang kamu inginkan.</p></div></div><div className="style-grid">{visibleStyles.map(s=><button key={s.id} className={"style-card "+(style===s.id?"style-selected":"")} onClick={()=>setStyle(s.id)}><div className={"style-preview style-"+s.id}>{s.id==="disc"?<div className="vinyl-preview"><div className="vinyl-disc">{previewUrl?(visual?.type.startsWith("video/")?<video src={previewUrl} autoPlay muted loop playsInline/>:<img src={previewUrl} alt="Cover piringan hitam"/>):<div className="vinyl-fallback"><Disc3 size={58}/></div>}<span className="vinyl-grooves"/><span className="vinyl-center"><i/></span></div></div>:s.id==="pulse"?<div className="pulse-preview">{previewUrl?(visual?.type.startsWith("video/")?<video src={previewUrl} autoPlay muted loop playsInline/>:<img src={previewUrl} alt="Visual denyut"/>):<div className="visual-placeholder"><Music2 size={38}/></div>}</div>:s.id==="wave"?<div className="wave-bars">{Array.from({length:25},(_,i)=><i key={i} style={{height:(14+(i*17)%55)+"%"}}/>)}</div>:previewUrl?(visual?.type.startsWith("video/")?<video src={previewUrl} autoPlay muted loop playsInline/>:<img src={previewUrl} alt="Preview"/>):<div className="visual-placeholder"><Music2 size={38}/></div>}</div><strong>{s.name}</strong><p>{s.desc}</p></button>)}</div></section>
        <SettingsPanel openSettings={openSettings} setOpenSettings={setOpenSettings} volume={volume} setVolume={setVolume} fade={fade} setFade={setFade} quality={quality} setQuality={setQuality} fps={fps} setFps={setFps} duration={duration} setDuration={setDuration} packageName={packageName} setPackageName={setPackageName} author={author} setAuthor={setAuthor}/>
        <div className="generate-card"><div><span className="eyebrow">READY WHEN YOU ARE</span><h2>Siap membuat sticker?</h2><p>Pilih audio, visual, gaya, packname, dan author sebelum memulai.</p></div><button className="button button-disabled" disabled onClick={()=>setNotice("Backend konversi sedang disiapkan.")}>Generate <ArrowRight size={16}/></button><small>Proses konversi belum aktif sampai backend terhubung.</small></div>
      </>}
      {tab==="audio"&&<section className="audio-page"><div className="page-heading"><div><div className="eyebrow">AUDIO + VISUAL CREATOR</div><h1>StcAudio<span>.</span></h1><p>Cari atau upload lagu, lalu buat sticker audio dengan visual pilihan.</p></div><span className="free-badge"><AudioLines size={13}/> AUDIO LAB</span></div>
        <div className="step-card"><div className="step-title"><span className="step-no">1</span><div><h2>Pilih sumber lagu</h2><p>Ambil file dari perangkat atau masukkan tautan audio.</p></div></div><div className="source-tabs"><button className={audioSource==="upload"?"source-active":""} onClick={()=>setAudioSource("upload")}><UploadCloud size={15}/> Upload file</button><button className={audioSource==="youtube"?"source-active":""} onClick={()=>setAudioSource("youtube")}><Youtube size={15}/> YouTube</button><button className={audioSource==="link"?"source-active":""} onClick={()=>setAudioSource("link")}><Link2 size={15}/> Link audio</button></div>
          {audioSource==="upload"?<><input ref={audioRef} type="file" accept="audio/*" hidden onChange={e=>selectAudio(e.target.files?.[0])}/><div className="audio-drop" onClick={()=>audioRef.current?.click()}><UploadCloud size={26}/><strong>{audio?audio.name:"Pilih file audio"}</strong><span>{audio?"File audio siap dipilih":"MP3 · M4A · OGG · WAV, maksimal 30 MB"}</span><small>Ketuk untuk memilih file</small></div></>:<div className="url-search"><label>{audioSource==="youtube"?"Tautan video YouTube":"Tautan file audio"}</label><div><input value={audioUrl} onChange={e=>setAudioUrl(e.target.value)} placeholder={audioSource==="youtube"?"https://youtube.com/watch?v=...":"https://example.com/audio.mp3"}/><button className="small-btn" onClick={runSearch} disabled={searching}>{searching?"Memeriksa...":<><Search size={14}/> Cari</>}</button></div><small>{audioSource==="youtube"?"Pengambilan audio YouTube belum diaktifkan.":"Gunakan tautan langsung ke file audio yang dapat diakses publik."}</small></div>}
          {audio&&<div className="upload-row audio-selected"><div className="upload-symbol"><Music2/></div><div className="upload-info"><strong>{audio.name}</strong><small>{(audio.size/1024/1024).toFixed(1)} MB · Siap digunakan</small></div><button className="small-btn" onClick={()=>setAudio(null)}><X size={15}/></button></div>}
        </div>
        <div className="step-card"><div className="step-title"><span className="step-no">2</span><div><h2>Pilih tampilan</h2><p>Pilih gambar, GIF, atau video sebagai visual sticker.</p></div></div><input ref={visualRef} type="file" accept="image/*,video/*" hidden onChange={e=>selectVisual(e.target.files?.[0])}/>{uploadVisual}<div className="subheading">GAYA AUDIO STICKER</div><div className="style-grid">{visibleStyles.map(s=><button key={s.id} className={"style-card "+(style===s.id?"style-selected":"")} onClick={()=>setStyle(s.id)}><div className={"style-preview style-"+s.id}>{s.id==="disc"?<div className="vinyl-preview"><div className="vinyl-disc">{previewUrl?(visual?.type.startsWith("video/")?<video src={previewUrl} autoPlay muted loop playsInline preload="metadata"/>:<img src={previewUrl} alt="Cover piringan hitam"/>):<div className="vinyl-fallback"><Disc3 size={58}/></div>}<span className="vinyl-grooves"/><span className="vinyl-center"><i/></span></div></div>:s.id==="pulse"?<div className="pulse-preview">{previewUrl?(visual?.type.startsWith("video/")?<video src={previewUrl} autoPlay muted loop playsInline preload="metadata"/>:<img src={previewUrl} alt="Visual denyut"/>):<div className="visual-placeholder"><Music2 size={38}/></div>}</div>:s.id==="wave"?<div className="wave-bars">{Array.from({length:25},(_,i)=><i key={i} style={{height:(14+(i*17)%55)+"%"}}/>)}</div>:previewUrl?(visual?.type.startsWith("video/")?<video src={previewUrl} autoPlay muted loop playsInline preload="metadata"/>:<img src={previewUrl} alt="Preview"/>):<div className="visual-placeholder"><Music2 size={38}/></div>}</div><strong>{s.name}</strong><p>{s.desc}</p></button>)}</div></div>
        <SettingsPanel openSettings={openSettings} setOpenSettings={setOpenSettings} volume={volume} setVolume={setVolume} fade={fade} setFade={setFade} quality={quality} setQuality={setQuality} fps={fps} setFps={setFps} duration={duration} setDuration={setDuration} packageName={packageName} setPackageName={setPackageName} author={author} setAuthor={setAuthor}/>
        <div className="generate-card"><div><span className="eyebrow">STCAUDIO READY</span><h2>Generate audio sticker</h2><p>Hasil akan dikirim otomatis ke WhatsApp Channel milik pengelola.</p></div><button className="button button-primary" disabled={generating} onClick={generateAudioSticker}>{generating?"Memproses...":"Generate"} <ArrowRight size={16}/></button><small>Durasi maksimal 25 detik. File diproses di server dan dihapus setelah selesai.</small>{jobStatus&&<div className="job-progress"><div className="job-progress-top"><b>{String(jobStatus.status||"queued").replace(/_/g," ").toUpperCase()}</b><span>{Number(jobStatus.progress||0)}%</span></div><div className="job-progress-track"><i style={{width:Math.max(0,Math.min(100,Number(jobStatus.progress||0)))+"%"}}/></div><p>{jobStatus.message||jobStatus.stage||"Pekerjaan sedang diproses."}</p>{jobStatus.resultUrl&&<a className="small-btn" href={jobStatus.resultUrl} target="_blank" rel="noreferrer">Lihat hasil</a>}</div>}</div>
      </section>}
      {tab==="drop"&&<section className="info-page"><div className="eyebrow">SHARE YOUR CREATION</div><h1>Drop<span>.</span></h1><p>Tempat mengirim dan berbagi sticker hasil kreasi HutaoBot.</p><div className="info-panel"><Send/><h2>WhatsApp Channel</h2><p>Hasil sticker nantinya dapat dikirim ke channel WhatsApp yang dikonfigurasi oleh pengelola.</p><span className="coming">WORKER BELUM TERHUBUNG</span></div><div className="info-panel"><Images/><h2>Galeri komunitas</h2><p>Galeri hasil publik akan tersedia setelah sistem penyimpanan dan moderasi selesai.</p><span className="coming">COMING SOON</span></div></section>}
      {tab==="panduan"&&<section className="info-page"><div className="eyebrow">HOW TO USE HUTAOBOT</div><h1>Panduan<span>.</span></h1><p>Ikuti langkah berikut untuk membuat sticker.</p>{[{t:"Buka Sticker Maker",d:"Pilih menu Beranda lalu tekan Mulai buat sticker."},{t:"Pilih media",d:"Upload foto, GIF, atau video dari perangkat. Pastikan formatnya didukung."},{t:"Atur tampilan",d:"Gunakan crop, zoom, dan pilih salah satu gaya visual yang tersedia."},{t:"Gunakan StcAudio",d:"Pilih file lagu atau sumber tautan. Tambahkan gambar jika ingin visual khusus."},{t:"Generate dan simpan",d:"Setelah backend aktif, mulai proses dan unduh hasil sticker."}].map((x,i)=><div className="guide-row" key={x.t}><b>0{i+1}</b><span><strong>{x.t}</strong><small>{x.d}</small></span></div>)}</section>}
      {tab==="catatan"&&<section className="info-page"><div className="eyebrow">SERVICE NOTES</div><h1>Catatan<span>.</span></h1><p>Informasi format media, batasan, dan privasi penggunaan.</p>{[{t:"Format media",d:"Sticker Maker menerima gambar, GIF, dan video. StcAudio menerima MP3, M4A, OGG, dan WAV."},{t:"Batas ukuran awal",d:"Audio maksimal 30 MB dan media visual maksimal 20 MB. Batas final akan disesuaikan kapasitas backend."},{t:"Tautan eksternal",d:"Fitur pengambilan audio dari YouTube atau tautan eksternal belum aktif. Jangan masukkan tautan pribadi."},{t:"Privasi file",d:"File lokal tidak dikirim ke server sampai proses upload benar-benar dijalankan."},{t:"Status layanan",d:"Antrean proses, generator FFmpeg, penyimpanan galeri, dan pengiriman WhatsApp masih dalam tahap integrasi."}].map(x=><details className="note-row" key={x.t}><summary>{x.t}<ChevronDown size={16}/></summary><p>{x.d}</p></details>)}</section>}
      {tab==="sewa"&&<section className="info-page"><div className="eyebrow">SUPPORT THE PROJECT</div><h1>Sewa<span>.</span></h1><p>Paket penggunaan dan dukungan untuk pengembangan HutaoBot.</p><div className="plan-card"><div className="plan-top"><Sparkles/><span>HUTAO PLUS</span></div><h2>More room to create.</h2><p>Kuota lebih besar, antrean prioritas, dan fitur tambahan saat paket resmi tersedia.</p><span className="coming">COMING SOON</span></div><div className="ad-slot"><span>ADVERTISEMENT</span><div>Area iklan HutaoBot</div></div></section>}
      {notice&&<div className="notice" role="status">{notice}<button onClick={()=>setNotice("")}><X size={14}/></button></div>}
    </section>
    <footer className="app-footer wrap"><span>© 2026 HutaoBot Studio</span><span><ShieldCheck size={13}/> Built with care</span></footer>
    <nav className="bottom-nav" aria-label="Navigasi utama">{nav.map(n=>{const Icon=n.icon;return <button key={n.id} className={tab===n.id||(tab==="studio"&&n.id==="home")?"bottom-item active-bottom":"bottom-item"} onClick={()=>go(n.id)}><span><Icon size={19}/></span><small>{n.label}</small></button>})}</nav>
    {cropOpen&&<div className="modal-backdrop" onClick={()=>setCropOpen(false)}><div className="crop-modal" onClick={e=>e.stopPropagation()}><div className="modal-head"><strong>Editor media</strong><button className="small-btn" onClick={()=>setCropOpen(false)}><X size={15}/></button></div><div className="modal-tabs"><button className="source-active">Foto</button><button onClick={()=>setNotice("Mode kolase akan tersedia pada pembaruan berikutnya.")}>Kolase</button></div>{previewUrl?<div className="modal-image">{visual?.type.startsWith("video/")?<video src={previewUrl} autoPlay muted loop playsInline controls style={{transform:"scale("+zoom/100+")"}}/>:<img src={previewUrl} alt="Media crop" style={{transform:"scale("+zoom/100+")"}}/>}</div>:<div className="modal-image"><Film/></div>}<label className="range-label">Zoom <input type="range" min="50" max="200" value={zoom} onChange={e=>setZoom(+e.target.value)}/><span>{zoom}%</span></label><div className="tool-actions"><button className="small-btn" onClick={()=>setZoom(100)}><RotateCcw size={14}/> Reset</button><button className="small-btn" onClick={()=>setZoom(100)}><Move size={14}/> Tengah</button><button className="small-btn" onClick={()=>setCropOpen(false)}><Check size={14}/> Selesai</button></div></div></div>}
  </main>;
}


function StyledSelect({value,onChange,options,suffix=""}:{value:string;onChange:(v:string)=>void;options:string[];suffix?:string}){
 const [open,setOpen]=useState(false);
 const ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{const close=(e:MouseEvent)=>{if(ref.current&&!ref.current.contains(e.target as Node))setOpen(false)};document.addEventListener("mousedown",close);return()=>document.removeEventListener("mousedown",close)},[]);
 return <div className="styled-select" ref={ref}>
  <button type="button" className={"styled-select-trigger"+(open?" is-open":"")} aria-haspopup="listbox" aria-expanded={open} onClick={()=>setOpen(v=>!v)}><span>{value}{suffix}</span><ChevronDown size={16}/></button>
  {open&&<div className="styled-select-menu" role="listbox">{options.map(v=><button type="button" role="option" aria-selected={value===v} key={v} className={value===v?"selected":""} onClick={()=>{onChange(v);setOpen(false)}}>{v}{suffix}{value===v&&<Check size={15}/>}</button>)}</div>}
 </div>;
}

function SettingsPanel(props:any){
  const {openSettings,setOpenSettings,volume,setVolume,fade,setFade,quality,setQuality,fps,setFps,duration,setDuration,packageName,setPackageName,author,setAuthor}=props;
  return <section className="step-card settings-card"><div className="step-title"><span className="step-no">3</span><div><h2>Pengaturan <em>opsional</em></h2><p>Atur detail hasil sesuai kebutuhan.</p></div></div><div className="safe-note">Pengaturan ini akan diterapkan oleh backend saat proses konversi sudah aktif.</div>{[{id:"audio",title:"Audio",desc:"Fade, volume, dan kualitas"},{id:"sticker",title:"Sticker",desc:"Kualitas, FPS, durasi"},{id:"metadata",title:"Packname & Author",desc:"Nama paket dan nama pembuat sticker"}].map(g=><div className="setting-group" key={g.id}><button className="setting-toggle" onClick={()=>setOpenSettings(openSettings===g.id?"":g.id)}><span><strong>{g.title}</strong><small>{g.desc}</small></span><ChevronDown className={openSettings===g.id?"rotated":""}/></button>{openSettings===g.id&&<div className="setting-fields">{g.id==="audio"?<><label>Volume <b>{volume}%</b><input type="range" min="0" max="150" value={volume} onChange={e=>setVolume(+e.target.value)}/></label><label>Fade <b>{fade} dtk</b><input type="range" min="0" max="5" value={fade} onChange={e=>setFade(+e.target.value)}/></label><label>Kualitas<StyledSelect value={quality} onChange={setQuality} options={["Standar","Tinggi","Hemat ukuran"]}/></label></>:g.id==="sticker"?<><label>FPS<StyledSelect value={fps} onChange={setFps} options={["10","15","20","24"]}/></label><label>Durasi maksimal<StyledSelect value={duration} onChange={setDuration} options={["10","15","25"]} suffix=" detik"/></label></>:<><label>Packname<input value={packageName} maxLength={40} onChange={e=>setPackageName(e.target.value)}/></label><label>Author name<input value={author} maxLength={40} onChange={e=>setAuthor(e.target.value)}/></label></>}</div>}</div>)}</section>;
}
