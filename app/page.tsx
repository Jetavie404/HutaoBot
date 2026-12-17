"use client";
import { useMemo, useRef, useState } from "react";
import { AudioLines, ArrowUpRight, BookOpen, Check, ChevronDown, CircleHelp, Clock3, Disc3, FileImage, Film, ImagePlus, LockKeyhole, Menu, Music2, Send, Settings2, ShieldCheck, Sparkles, UploadCloud, X, Waves, Zap, Crop, RotateCcw, Move, FileText, Bot } from "lucide-react";

type Tab = "buat" | "audio" | "drop" | "panduan" | "catatan" | "sewa";
type Mode = "image" | "video" | "audio";
type Style = "pas" | "crop" | "blur" | "disc" | "pulse" | "wave";
const styles: {id:Style;name:string;desc:string;icon:string}[] = [
  {id:"pas",name:"Pas",desc:"Gambar utuh, sisi kosong transparan",icon:"▣"},
  {id:"crop",name:"Potong kotak",desc:"Penuhi satu kotak, tengah gambar",icon:"▧"},
  {id:"blur",name:"Latar blur",desc:"Gambar utuh di atas latar buram",icon:"◉"},
  {id:"disc",name:"Piringan hitam",desc:"Cover berputar seperti piringan",icon:"◉"},
  {id:"pulse",name:"Denyut",desc:"Zoom halus mengikuti ritme",icon:"∿"},
  {id:"wave",name:"Gelombang",desc:"Bar suara dari lagumu",icon:"▥"}
];
export default function Home() {
  const [tab,setTab]=useState<Tab>("buat");
  const [mode,setMode]=useState<Mode>("audio");
  const [audio,setAudio]=useState<File|null>(null);
  const [visual,setVisual]=useState<File|null>(null);
  const [style,setStyle]=useState<Style>("wave");
  const [ratio,setRatio]=useState<"square"|"free">("square");
  const [zoom,setZoom]=useState(100);
  const [volume,setVolume]=useState(100);
  const [fade,setFade]=useState(0);
  const [quality,setQuality]=useState("Standar");
  const [fps,setFps]=useState("15");
  const [duration,setDuration]=useState("30");
  const [packageName,setPackageName]=useState("HutaoBot");
  const [author,setAuthor]=useState("HutaoBot Studio");
  const [openSettings,setOpenSettings]=useState("audio");
  const [mobileMenu,setMobileMenu]=useState(false);
  const [notice,setNotice]=useState("");
  const audioRef=useRef<HTMLInputElement>(null);
  const visualRef=useRef<HTMLInputElement>(null);
  const acceptAudio="audio/*";
  const acceptVisual="image/*,video/mp4,video/webm";
  const selectAudio=(f?:File)=>{if(f){if(f.size>30*1024*1024){setNotice("Ukuran audio maksimal 30 MB untuk tahap awal.");return;}setAudio(f);setNotice("");}};
  const selectVisual=(f?:File)=>{if(f){if(f.size>20*1024*1024){setNotice("Ukuran media tampilan maksimal 20 MB.");return;}setVisual(f);setNotice("");}};
  const previewUrl=useMemo(()=>visual&&visual.type.startsWith("image/")?URL.createObjectURL(visual):null,[visual]);
  const go=(t:Tab)=>{setTab(t);setMobileMenu(false);window.scrollTo({top:0,behavior:"smooth"});};
  const nav=[{id:"buat" as Tab,label:"Buat",icon:Sparkles},{id:"audio" as Tab,label:"StcAudio",icon:Music2},{id:"drop" as Tab,label:"Drop",icon:Send},{id:"panduan" as Tab,label:"Panduan",icon:BookOpen},{id:"catatan" as Tab,label:"Catatan",icon:FileText},{id:"sewa" as Tab,label:"Sewa",icon:Bot}];
  const uploadBox=(kind:"audio"|"visual")=>kind==="audio"?<div className="upload-row"><div className="upload-symbol"><Music2/></div><div className="upload-info"><strong>{audio?audio.name:"Belum ada lagu"}</strong><small>{audio?(audio.size/1024/1024).toFixed(1)+" MB · Audio dipilih":"Upload lagu untuk membuat audio sticker"}</small></div>{audio?<button className="small-btn" onClick={()=>setAudio(null)}><X size={15}/></button>:<button className="small-btn" onClick={()=>audioRef.current?.click()}>Pilih</button>}</div>:<div className="upload-row"><div className="upload-symbol"><ImagePlus/></div><div className="upload-info"><strong>{visual?visual.name:"Belum ada gambar"}</strong><small>{visual?"Media tampilan dipilih":"Boleh dikosongkan"}</small></div>{visual?<button className="small-btn" onClick={()=>setVisual(null)}><X size={15}/></button>:<button className="small-btn" onClick={()=>visualRef.current?.click()}>Pilih</button>}</div>;
  return <main className="app-shell">
    <header className="app-header wrap"><button className="brand" onClick={()=>go("buat")}><span className="brand-mark"><Sparkles size={18}/></span><span>hutao<span className="brand-light">bot</span></span></button><div className="header-status"><span className="status-dot"/> STICKER STUDIO <span className="version">BETA</span></div><button className="header-help" onClick={()=>go("panduan")}><CircleHelp size={17}/></button></header>
    <section className="app-content wrap">
      {tab==="buat"||tab==="audio"?<>
        <div className="welcome-row"><div><div className="eyebrow">HUTAO CREATIVE STUDIO</div><h1>{tab==="audio"?"StcAudio Studio":"Buat sticker"}<span>.</span></h1><p>Ubah media favoritmu menjadi sticker WhatsApp.</p></div><div className="free-badge"><Sparkles size={14}/> FREE ACCESS</div></div>
        <section className="step-card">
          <div className="step-title"><span className="step-no">1</span><div><h2>Pilih lagu</h2><p>Upload lagu, lalu atur bagian audio yang ingin dipakai. Audio dari video dapat ditambahkan di tahap berikutnya.</p></div></div>
          <input ref={audioRef} type="file" accept={acceptAudio} hidden onChange={e=>selectAudio(e.target.files?.[0])}/>
          <button className="audio-drop" onClick={()=>audioRef.current?.click()}><UploadCloud size={25}/><strong>{audio?"Ganti audio":"StcAudio Drop"}</strong><span>{audio?audio.name:"Kirim sticker audio buatanmu ke saluran. Pilih file audio dari perangkat."}</span><small>MP3 · M4A · OGG · WAV</small></button>
        </section>
        <section className="step-card">
          <div className="step-title"><span className="step-no">2</span><div><h2>Pilih tampilan <em>opsional</em></h2><p>Pilih gambar, GIF, atau video sebagai visual sticker. Tanpa file, visual dibuat dari gelombang suara.</p></div></div>
          <input ref={visualRef} type="file" accept={acceptVisual} hidden onChange={e=>selectVisual(e.target.files?.[0])}/>
          {uploadBox("visual")}
          <div className="subheading">GAYA STIKER</div>
          <div className="style-grid">{styles.map(s=><button key={s.id} className={"style-card "+(style===s.id?"style-selected":"")} onClick={()=>setStyle(s.id)}><div className={"style-preview style-"+s.id}>{previewUrl&&s.id!=="wave"?<img src={previewUrl} alt="Preview media"/>:s.id==="wave"?<div className="wave-bars">{Array.from({length:25},(_,i)=><i key={i} style={{height:(14+(i*17)%55)+"%"}}/>)}</div>:s.id==="disc"?<div className="disc-art"><Disc3 size={62}/></div>:<div className="visual-placeholder"><Music2 size={38}/></div>}</div><strong>{s.name}</strong><p>{s.desc}</p></button>)}</div>
          {visual&&<div className="crop-tools"><div className="crop-heading"><span><Crop size={15}/> BAGIAN YANG DIPAKAI</span><span>{ratio==="square"?"Kotak 1:1":"Bebas"}</span></div>{previewUrl?<div className="crop-preview"><img src={previewUrl} alt="Crop preview" style={{transform:"scale("+zoom/100+")"}}/></div>:<div className="crop-preview crop-placeholder"><Film/>Preview crop tersedia untuk gambar.</div>}<div className="segmented"><button className={ratio==="square"?"chosen":""} onClick={()=>setRatio("square")}>Kotak 1:1</button><button className={ratio==="free"?"chosen":""} onClick={()=>setRatio("free")}>Bebas</button></div><label className="range-label">Zoom <input type="range" min="50" max="200" value={zoom} onChange={e=>setZoom(+e.target.value)}/><span>{zoom}%</span></label><div className="tool-actions"><button className="small-btn" onClick={()=>setZoom(100)}><RotateCcw size={14}/> Reset</button><button className="small-btn" onClick={()=>setZoom(100)}><Move size={14}/> Tengah</button></div></div>}
        </section>
        <section className="step-card settings-card">
          <div className="step-title"><span className="step-no">3</span><div><h2>Pengaturan <em>opsional</em></h2><p>Nilai bawaan sudah aman. Ubah hanya jika perlu.</p></div></div>
          <div className="safe-note">WhatsApp membatasi ukuran sticker. Hasil animasi nantinya akan dikompres otomatis agar sesuai batas format.</div>
          {[{id:"audio",title:"Audio",desc:"Fade, volume, kualitas"},{id:"sticker",title:"Stiker",desc:"Kualitas, FPS, durasi putaran"},{id:"metadata",title:"Metadata (EXIF)",desc:"Nama paket dan pembuat"}].map(group=><div className="setting-group" key={group.id}><button className="setting-toggle" onClick={()=>setOpenSettings(openSettings===group.id?"":group.id)}><span><strong>{group.title}</strong><small>{group.desc}</small></span><ChevronDown className={openSettings===group.id?"rotated":""}/></button>{openSettings===group.id&&<div className="setting-fields">{group.id==="audio"?<><label>Volume <b>{volume}%</b><input type="range" min="0" max="150" value={volume} onChange={e=>setVolume(+e.target.value)}/></label><label>Fade <b>{fade} dtk</b><input type="range" min="0" max="5" value={fade} onChange={e=>setFade(+e.target.value)}/></label><label>Kualitas<select value={quality} onChange={e=>setQuality(e.target.value)}><option>Standar</option><option>Tinggi</option><option>Hemat ukuran</option></select></label></>:group.id==="sticker"?<><label>FPS<select value={fps} onChange={e=>setFps(e.target.value)}><option>10</option><option>15</option><option>20</option><option>24</option></select></label><label>Durasi maksimal<select value={duration} onChange={e=>setDuration(e.target.value)}><option value="10">10 detik</option><option value="15">15 detik</option><option value="30">30 detik</option></select></label></>:<><label>Nama paket<input value={packageName} maxLength={40} onChange={e=>setPackageName(e.target.value)}/></label><label>Pembuat<input value={author} maxLength={40} onChange={e=>setAuthor(e.target.value)}/></label></>}</div>}</div>)}
        </section>
        <div className="generate-card"><div><span className="eyebrow">READY WHEN YOU ARE</span><h2>Siap membuat sticker?</h2><p>Periksa pilihanmu sebelum memulai proses.</p></div><button className="button button-disabled" disabled onClick={()=>setNotice("Backend pemrosesan sedang disiapkan. Fitur generate belum aktif.")}>Generate <ArrowUpRight size={16}/></button><small>Preview dan proses generate akan aktif setelah backend terhubung.</small></div>
        {notice&&<div className="notice" role="status">{notice}<button onClick={()=>setNotice("")}><X size={14}/></button></div>}
      </>:tab==="drop"?<section className="info-page"><div className="eyebrow">QUICK SHARE</div><h1>Drop<span>.</span></h1><p>Area berbagi hasil sticker akan tersedia di sini. Nantinya kamu bisa mengirim hasil ke channel WhatsApp yang terhubung.</p><div className="info-panel"><Send/><h2>Drop ke WhatsApp</h2><p>Integrasi channel akan diaktifkan setelah worker WhatsApp terhubung.</p><span className="coming">COMING SOON</span></div></section>:tab==="panduan"?<section className="info-page"><div className="eyebrow">GETTING STARTED</div><h1>Panduan<span>.</span></h1><p>Ikuti langkah sederhana untuk menyiapkan sticker.</p>{["Pilih atau upload lagu pada bagian StcAudio.","Tambahkan gambar, GIF, atau video jika ingin memakai visual.","Pilih gaya sticker dan sesuaikan pengaturan.","Periksa ringkasan, lalu generate setelah layanan aktif."].map((x,i)=><div className="guide-row" key={x}><b>0{i+1}</b><span>{x}</span></div>)}</section>:tab==="catatan"?<section className="info-page"><div className="eyebrow">IMPORTANT NOTES</div><h1>Catatan<span>.</span></h1><p>Informasi format, batasan, dan privasi penggunaan HutaoBot.</p>{[{t:"Format media",d:"Gunakan file audio umum seperti MP3, M4A, OGG, atau WAV. Visual menerima gambar dan video yang didukung browser."},{t:"Batas ukuran",d:"Batas upload awal: audio 30 MB dan media visual 20 MB. Batas final dapat berubah sesuai kapasitas backend."},{t:"Privasi",d:"File hanya akan dikirim ke server saat kamu memulai proses. Hindari mengunggah materi pribadi atau sensitif."},{t:"Status layanan",d:"Fitur pemrosesan, pengiriman WhatsApp, dan penyimpanan hasil masih dalam tahap integrasi."}].map(x=><details className="note-row" key={x.t}><summary>{x.t}<ChevronDown size={16}/></summary><p>{x.d}</p></details>)}</section>:<section className="info-page"><div className="eyebrow">SUPPORT THE PROJECT</div><h1>Sewa<span>.</span></h1><p>Paket penggunaan dan fitur tambahan HutaoBot akan diumumkan di sini.</p><div className="plan-card"><div className="plan-top"><Sparkles/><span>HUTAO PLUS</span></div><h2>More creative space.</h2><p>Kuota lebih besar, antrean prioritas, dan fitur tambahan saat paket tersedia.</p><span className="coming">COMING SOON</span></div></section>}
    </section>
    <footer className="app-footer wrap"><span>© 2026 HutaoBot Studio</span><span><ShieldCheck size={13}/> Built with care</span></footer>
    <nav className="bottom-nav" aria-label="Navigasi utama">{nav.map(n=>{const Icon=n.icon;return <button key={n.id} className={tab===n.id?"bottom-item active-bottom":"bottom-item"} onClick={()=>go(n.id)}><span><Icon size={19}/></span><small>{n.label}</small></button>})}</nav>
  </main>;
}