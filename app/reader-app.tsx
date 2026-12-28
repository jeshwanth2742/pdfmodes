"use client";
import React,{useCallback,useEffect,useRef,useState,useMemo} from "react";
import type {PDFDocumentProxy,PDFDocumentLoadingTask} from "pdfjs-dist";
import {ArrowRight,ArrowUpRight,BookOpen,Check,ChevronLeft,ChevronRight,ChevronsUpDown,Contrast,FileText,FolderOpen,Image as ImageIcon,Lock,Maximize,Minimize,Minus,Moon,PanelLeft,Plus,ScanLine,Search,ShieldCheck,SlidersHorizontal,Sun,Upload, X, Zap, LoaderCircle, Sparkles, Menu, Palette, RotateCcw, CircleHelp} from "lucide-react";
import PdfPage from "./pdf-page";
import {clampPage,colors,defaults,fileLabel,findMatches,loadPrefs,Match,openPDF,Preferences,samplePDF,savePage,savePrefs,storedPage,textFor,themes,Theme} from "./pdf-utils";

const Brand=({onClick}:{onClick?:()=>void})=><button className="brand" onClick={onClick} aria-label="PDFModes home"><span className="brand-mark"><BookOpen size={21} strokeWidth={2.2}/><Moon size={10} fill="currentColor"/></span><span>PDF<span className="brand-accent">Modes</span></span></button>;
function IconButton({label,onClick,children,active=false,disabled=false}:{label:string;onClick:()=>void;children:React.ReactNode;active?:boolean;disabled?:boolean}){
 return <button type="button" className={"icon-btn"+(active?" active":"")} title={label} aria-label={label} aria-pressed={active||undefined} disabled={disabled} onClick={onClick}>{children}</button>;
}
function PreviewDoc({dark=false}:{dark?:boolean}){
 return <div className={"preview-paper "+(dark?"preview-dark":"preview-light")}>
  <div className="paper-top"><span>FIELD NOTES</span><span>VOL. 01</span></div>
  <div className="paper-line"/>
  <span className="paper-small">THE ART OF SLOWING DOWN</span>
  <strong>The quiet<br/>hours.</strong>
  <div className="paper-copy">A better way to read is not about reading faster. It is about making room for the words.</div>
  <div className="paper-image"><div className="paper-sun"/><div className="mountain m1"/><div className="mountain m2"/><div className="mountain m3"/></div>
  <div className="paper-lines"><i/><i/><i/><i/><i/></div>
  <div className="paper-foot">PDFMODES <span>01 / 03</span></div>
 </div>;
}
function Landing({choose,tryDemo,dragging,error,busy}:{choose:()=>void;tryDemo:()=>void;dragging:boolean;error:string;busy:boolean}){
 const [compare,setCompare]=useState(54);
 return <div className="landing">
  <header className="landing-nav"><Brand/><nav><a href="#how">How it works</a><a href="#privacy">Privacy</a><button className="nav-open" onClick={choose}>Open PDF <ArrowUpRight size={14}/></button></nav></header>
  <main className="landing-main">
   <section className="hero">
    <div className="hero-content">
     <div className="pill"><span className="live-dot"/> A quieter way to read</div>
     <h1>Read PDFs in<br/><span>Dark Mode.</span></h1>
     <p className="subtitle">Easy on your eyes. Private by design. Free forever.</p>
     <p className="hero-copy">Transform any PDF into a comfortable reading space. Your documents never leave your device.</p>
     <div className={"dropzone"+(dragging?" dragging":"")} onClick={choose} role="button" tabIndex={0} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();choose()}}} aria-label="Drop a PDF or choose a file">
      <div className="drop-icon"><Upload size={23}/></div><div className="drop-text"><strong>{dragging?"Drop to start reading":"Drop your PDF here"}</strong><span>or browse your files · PDF only</span></div><ArrowRight className="drop-arrow" size={19}/>
     </div>
     <div className="hero-actions"><button className="primary" onClick={choose} disabled={busy}><FolderOpen size={17}/> Upload PDF <ArrowRight size={16}/></button><button className="secondary" onClick={tryDemo} disabled={busy}><BookOpen size={16}/> Try a sample</button></div>
     {busy&&<p className="loading-line"><LoaderCircle className="spin" size={15}/> Opening PDF locally…</p>}
     {error&&<p className="error-banner" role="alert">{error}</p>}
     <p className="privacy-note"><Lock size={13}/> No account. No uploads to a server.</p>
    </div>
    <div className="hero-visual">
     <div className="visual-chrome"><div className="window-dots"><i/><i/><i/></div><span><FileText size={13}/> Reading notes.pdf</span><span className="window-tag"><Moon size={12}/> Reader</span></div>
     <div className="comparison" aria-label="Interactive light and dark reading comparison" style={{"--compare":compare+"%"} as React.CSSProperties}>
      <div className="comparison-page"><PreviewDoc dark/><div className="comparison-light" style={{clipPath:`inset(0 ${100-compare}% 0 0)`}}><PreviewDoc/></div><div className="compare-divider" style={{left:compare+"%"}}><span><ChevronsUpDown size={18}/></span></div></div>
      <span className="compare-badge light-tag"><Sun size={12}/> LIGHT</span><span className="compare-badge dark-tag"><Moon size={12}/> DARK</span>
      <input className="compare-range" aria-label="Compare light and dark" type="range" min="3" max="97" value={compare} onChange={e=>setCompare(Number(e.target.value))}/>
     </div>
     <div className="visual-footer"><span><span className="live-dot"/> Drag to compare</span><div><i className="mini-swatch warm"/><i className="mini-swatch violet"/><i className="mini-swatch black"/></div><span>01 / 03</span></div>
    </div>
   </section>
   <section className="trust-grid" id="privacy">
    <div><ShieldCheck size={23}/><span><strong>Private by design</strong><small>Every page is processed on your device.</small></span></div>
    <div><Zap size={23}/><span><strong>Instantly comfortable</strong><small>Switch palettes without changing your PDF.</small></span></div>
    <div><SlidersHorizontal size={23}/><span><strong>Your reading, your rules</strong><small>Find the contrast and zoom that suit you.</small></span></div>
   </section>
   <section className="how" id="how"><div className="section-index">THE EXPERIENCE / 01</div><h2>Less glare. More focus.</h2><div className="how-grid">{[["01","Open a PDF","Drop a file from your device. No registration required."],["02","Choose your light","Dark, AMOLED, sepia, original or make your own palette."],["03","Get lost in the pages","Search, zoom, navigate and return to your reading position."]].map(([n,t,d])=><article key={n}><span>{n}</span><h3>{t}</h3><p>{d}</p></article>)}</div></section>
  </main><footer className="landing-footer"><Brand/><span>Built for the quiet hours.</span><a href="#privacy">Privacy first <ShieldCheck size={14}/></a></footer>
 </div>;
}
type Opened={generation:number;doc:PDFDocumentProxy;name:string;size:number;id:string;ratio:number;start:number};
function Appearance({prefs,setPrefs,close}:{prefs:Preferences;setPrefs:(p:Preferences)=>void;close:()=>void}){
 function patch(p:Partial<Preferences>){setPrefs({...prefs,...p})}
 return <section className="appearance" aria-label="Reading appearance"><div className="popover-head"><div><h3>Reading appearance</h3><small>Make the page feel right.</small></div><IconButton label="Close appearance" onClick={close}><X size={17}/></IconButton></div>
  <div className="theme-options">{themes.map(([id,name,bg,fg])=><button key={id} className={"theme-option"+(prefs.theme===id?" selected":"")} onClick={()=>patch({theme:id})} aria-pressed={prefs.theme===id}><span style={{background:id==="custom"?prefs.bg:bg,color:id==="custom"?prefs.fg:fg}}>Aa</span><small>{name}</small>{prefs.theme===id&&<Check size={12}/>}</button>)}</div>
  {prefs.theme==="custom"&&<div className="custom-colors"><label>Paper <input type="color" value={prefs.bg} onChange={e=>patch({bg:e.target.value})}/></label><label>Text <input type="color" value={prefs.fg} onChange={e=>patch({fg:e.target.value})}/></label></div>}
  <div className="range-row"><label htmlFor="brightness"><Sun size={15}/> Brightness <output>{prefs.brightness}%</output></label><input id="brightness" type="range" min="45" max="140" value={prefs.brightness} onChange={e=>patch({brightness:Number(e.target.value)})}/></div>
  <div className="range-row"><label htmlFor="contrast"><Contrast size={15}/> Contrast <output>{prefs.contrast}%</output></label><input id="contrast" type="range" min="60" max="150" value={prefs.contrast} onChange={e=>patch({contrast:Number(e.target.value)})}/></div>
  <label className="toggle-line"><span><ImageIcon size={16}/><span><strong>Preserve images</strong><small>Keep embedded photo colors where possible.</small></span></span><input type="checkbox" checked={prefs.preserve} onChange={e=>patch({preserve:e.target.checked})}/><span className="switch"/></label>
  <button className="reset" onClick={()=>setPrefs({...defaults,zoom:prefs.zoom,fit:prefs.fit})}><RotateCcw size={14}/> Reset appearance</button>
 </section>
}
function Reader({opened,prefs,setPrefs,choose,close,dragging,error,busy}:{opened:Opened;prefs:Preferences;setPrefs:(p:Preferences)=>void;choose:()=>void;close:()=>void;dragging:boolean;error:string;busy:boolean}){
 const {doc,name,size,id,ratio,start}=opened;
 const [sidebar,setSidebar]=useState(true),[appearance,setAppearance]=useState(false),[searchOpen,setSearchOpen]=useState(false),[current,setCurrent]=useState(start),[pageInput,setPageInput]=useState(String(start)),[width,setWidth]=useState(0),[full,setFull]=useState(false),[fullscreenError,setFullscreenError]=useState("");
 const [query,setQuery]=useState(""),[matches,setMatches]=useState<Match[]>([]),[selected,setSelected]=useState(-1),[progress,setProgress]=useState<number|null>(null),[indexedText,setIndexedText]=useState(0);
 const [ratios,setRatios]=useState<Record<number,number>>({});
 const scroll=useRef<HTMLDivElement>(null),slots=useRef(new Map<number,HTMLDivElement>()),thumbs=useRef(new Map<number,HTMLButtonElement>()),cache=useRef(new Map<number,string>()),frame=useRef(0),initial=useRef(false),searchInput=useRef<HTMLInputElement>(null);
 const pageNums=useMemo(()=>Array.from({length:doc.numPages},(_,i)=>i+1),[doc.numPages]);
 const actualWidth=Math.max(180,prefs.fit?Math.min((width||800)-38,1040):612*prefs.zoom/100);
 const effectiveZoom=Math.round(actualWidth/612*100);
 const palette=colors(prefs);
 function patch(p:Partial<Preferences>){setPrefs({...prefs,...p})}
 const goto=useCallback((n:number,smooth=false)=>{
  const page=clampPage(n,doc);const panel=scroll.current,el=slots.current.get(page);
  if(panel&&el){const top=el.getBoundingClientRect().top-panel.getBoundingClientRect().top+panel.scrollTop-(innerWidth<=560?90:78);panel.scrollTo({top,behavior:smooth?"smooth":"auto"});}
  setCurrent(page);setPageInput(String(page));savePage(id,page);thumbs.current.get(page)?.scrollIntoView({block:"nearest"});
 },[doc,id]);
 useEffect(()=>{if(window.innerWidth<850)setSidebar(false)},[]);
 useEffect(()=>{
  const el=scroll.current;if(!el)return;
  const ro=new ResizeObserver(()=>setWidth(el.clientWidth));ro.observe(el);setWidth(el.clientWidth);return()=>ro.disconnect();
 },[]);
 useEffect(()=>{
  if(initial.current||!width)return;initial.current=true;
  const f=requestAnimationFrame(()=>goto(start));return()=>cancelAnimationFrame(f);
 },[goto,start,width]);
 useEffect(()=>{setPageInput(String(current));savePage(id,current)},[current,id]);
 useEffect(()=>{function change(){setFull(!!document.fullscreenElement)}document.addEventListener("fullscreenchange",change);return()=>document.removeEventListener("fullscreenchange",change)},[]);
 useEffect(()=>{if(searchOpen)searchInput.current?.focus()},[searchOpen]);
 const onScroll=()=>{cancelAnimationFrame(frame.current);frame.current=requestAnimationFrame(()=>{
  const root=scroll.current;if(!root)return;const y=root.getBoundingClientRect().top+root.clientHeight*.32;
  let l=1,r=doc.numPages;while(l<r){const m=(l+r)>>1;const b=slots.current.get(m)?.getBoundingClientRect().bottom??Infinity;if(b<y)l=m+1;else r=m;}
  setCurrent(l);
 })};
 useEffect(()=>()=>cancelAnimationFrame(frame.current),[]);
 const knownRatio=useCallback((n:number,val:number)=>setRatios(p=>p[n]===val?p:{...p,[n]:val}),[]);
 const changeZoom=(delta:number)=>{const next=Math.max(50,Math.min(250,Math.round((prefs.fit?effectiveZoom:prefs.zoom)/10)*10+delta));patch({zoom:next,fit:false});requestAnimationFrame(()=>goto(current))};
 const fitWidth=()=>{patch({fit:true});requestAnimationFrame(()=>goto(current))};
 const toggleFull=async()=>{try{setFullscreenError("");if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else setFullscreenError("Fullscreen is unavailable in this browser.");}catch{setFullscreenError("Fullscreen is unavailable in this browser.")}};
 useEffect(()=>{
  const q=query.trim();setMatches([]);setSelected(-1);setProgress(null);setIndexedText(0);
  if(!q||!searchOpen)return;
  let cancelled=false;const timer=setTimeout(async()=>{
   const found:Match[]=[];let textPages=0;
   for(let n=1;n<=doc.numPages;n++){
    if(cancelled)return;
    try{let text=cache.current.get(n);if(text===undefined){const p=await doc.getPage(n);text=(await textFor(p)).text;cache.current.set(n,text);}if(text.trim())textPages++;found.push(...findMatches(text,q,n));}catch{}
    if(cancelled)return;
    if(n%8===0||n===doc.numPages){setProgress(Math.round(n/doc.numPages*100));setMatches([...found]);setIndexedText(textPages);}
   }
   if(!cancelled){setProgress(null);setMatches(found);if(found.length){setSelected(0);goto(found[0].page);}}
  },250);
  return()=>{cancelled=true;clearTimeout(timer)};
 },[query,searchOpen,doc,goto]);
 const stepMatch=(direction:number)=>{if(!matches.length)return;const pos=(selected+direction+matches.length)%matches.length;setSelected(pos);goto(matches[pos].page)};
 const matchesByPage=useMemo(()=>{const map=new Map<number,Match[]>();for(const m of matches){const p=map.get(m.page)||[];p.push(m);map.set(m.page,p)}return map;},[matches]);
 useEffect(()=>{
  const handler=(e:KeyboardEvent)=>{
   if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="f"){e.preventDefault();setSearchOpen(true);searchInput.current?.focus();}
   if(e.key==="Escape"){setAppearance(false);setSearchOpen(false);}
   if(e.target instanceof HTMLInputElement||e.target instanceof HTMLTextAreaElement)return;
   if(e.key==="ArrowLeft"||e.key==="PageUp"){e.preventDefault();goto(current-1)}
   if(e.key==="ArrowRight"||e.key==="PageDown"){e.preventDefault();goto(current+1)}
  };window.addEventListener("keydown",handler);return()=>window.removeEventListener("keydown",handler);
 },[current,goto]);
 return <div className="reader" style={{"--paper":palette.background} as React.CSSProperties}>
  <header className="reader-header"><div className="reader-left"><Brand onClick={close}/><span className="header-sep"/><div className="document-info"><FileText size={18}/><div><strong title={name}>{name}</strong><small>{doc.numPages} pages · {fileLabel(size)} · On device</small></div></div></div><div className="reader-right"><span className="private-tag"><Lock size={13}/> Local only</span><button className="secondary small-button" onClick={choose} disabled={busy}><Upload size={16}/><span>Open PDF</span></button><IconButton label="Close document" onClick={close}><X size={20}/></IconButton></div></header>
  <div className="reader-body">
   {sidebar&&<aside className="sidebar"><div className="sidebar-title"><span>Pages <small>{doc.numPages}</small></span><IconButton label="Hide thumbnails" onClick={()=>setSidebar(false)}><X size={17}/></IconButton></div><div className="thumb-list">{pageNums.map(n=><button type="button" ref={el=>{if(el)thumbs.current.set(n,el);else thumbs.current.delete(n)}} key={n} className={"thumb"+(n===current?" current":"")} onClick={()=>{goto(n);if(innerWidth<850)setSidebar(false)}} aria-label={"Go to page "+n} aria-current={n===current?"page":undefined}><PdfPage doc={doc} num={n} width={110} ratio={ratios[n]||ratio} prefs={prefs} thumbnail/><small>{n}</small></button>)}</div></aside>}
   <main className="reader-main">
    <div className="reader-toolbar" role="toolbar" aria-label="PDF reader controls">
     <div className="tool-group"><IconButton label="Toggle page thumbnails" onClick={()=>setSidebar(!sidebar)} active={sidebar}><PanelLeft size={18}/></IconButton><IconButton label="Search document" onClick={()=>setSearchOpen(!searchOpen)} active={searchOpen}><Search size={18}/></IconButton></div>
     <span className="tool-sep"/>
     <form className="tool-group pager" onSubmit={e=>{e.preventDefault();goto(Number(pageInput))}}><IconButton label="Previous page" disabled={current===1} onClick={()=>goto(current-1)}><ChevronLeft size={19}/></IconButton><input aria-label="Page number" inputMode="numeric" value={pageInput} onChange={e=>setPageInput(e.target.value)} onBlur={()=>setPageInput(String(current))}/><span>/ {doc.numPages}</span><IconButton label="Next page" disabled={current===doc.numPages} onClick={()=>goto(current+1)}><ChevronRight size={19}/></IconButton></form>
     <span className="tool-sep"/>
     <div className="tool-group"><IconButton label="Zoom out" onClick={()=>changeZoom(-10)}><Minus size={18}/></IconButton><button className="zoom-value" title="Fit to width" onClick={fitWidth}>{effectiveZoom}%</button><IconButton label="Zoom in" onClick={()=>changeZoom(10)}><Plus size={18}/></IconButton><IconButton label="Fit to width" onClick={fitWidth} active={prefs.fit}><ScanLine size={19}/></IconButton></div>
     <span className="tool-sep"/>
     <div className="tool-group"><button className={"theme-button"+(appearance?" active":"")} onClick={()=>setAppearance(!appearance)} aria-expanded={appearance} aria-label="Reading themes"><span className="theme-preview" style={{background:palette.background,color:palette.foreground}}>Aa</span><span>{themes.find(t=>t[0]===prefs.theme)?.[1]}</span><SlidersHorizontal size={15}/></button><IconButton label={full?"Exit fullscreen":"Fullscreen"} onClick={toggleFull}>{full?<Minimize size={18}/>:<Maximize size={18}/>}</IconButton></div>
    </div>
    {appearance&&<Appearance prefs={prefs} setPrefs={setPrefs} close={()=>setAppearance(false)}/>}
    {searchOpen&&<div className="search-bar"><Search size={17}/><input ref={searchInput} placeholder="Find text in document…" aria-label="Search PDF text" value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")stepMatch(e.shiftKey?-1:1)}}/><span className="results-count" aria-live="polite">{progress!==null?`Scanning ${progress}%`:!query?"":matches.length?(selected+1)+"/"+matches.length:indexedText?"No matches":"No searchable text"}</span><IconButton label="Previous match" disabled={!matches.length} onClick={()=>stepMatch(-1)}><ChevronLeft size={18}/></IconButton><IconButton label="Next match" disabled={!matches.length} onClick={()=>stepMatch(1)}><ChevronRight size={18}/></IconButton><IconButton label="Close search" onClick={()=>setSearchOpen(false)}><X size={17}/></IconButton></div>}
    {(error||fullscreenError)&&<div className="reader-error" role="alert">{error||fullscreenError}</div>}
    <div ref={scroll} className="reader-scroll" onScroll={onScroll}><div className="page-stack">{pageNums.map(n=><div className="page-slot" key={n} ref={el=>{if(el)slots.current.set(n,el);else slots.current.delete(n)}}><PdfPage doc={doc} num={n} width={actualWidth} ratio={ratios[n]||ratio} prefs={prefs} onReady={knownRatio} matches={matchesByPage.get(n)} active={matches[selected]}/><span className="page-caption">PAGE {String(n).padStart(2,"0")} / {String(doc.numPages).padStart(2,"0")}</span></div>)}</div></div>
    <footer className="reader-footer"><span><span className="live-dot"/> Private reading session</span><span>Page {current} of {doc.numPages}</span><span><Lock size={12}/> No document upload</span></footer>
   </main>
  </div>
  {dragging&&<div className="drop-overlay"><Upload size={44}/><h2>Drop to open a new PDF</h2><p>Everything stays on your device.</p></div>}
  {busy&&<div className="busy-overlay"><LoaderCircle className="spin" size={28}/> Opening document…</div>}
 </div>
}
export default function ReaderApp(){
 const [prefs,setPrefs]=useState<Preferences>(defaults),[opened,setOpened]=useState<Opened|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(""),[dragging,setDragging]=useState(false),[password,setPassword]=useState<{submit:(p:string)=>void;reason:number}|null>(null),[passwordValue,setPasswordValue]=useState("");
 const input=useRef<HTMLInputElement>(null),loading=useRef<PDFDocumentLoadingTask|null>(null),seq=useRef(0),dragCount=useRef(0),documentRef=useRef<PDFDocumentLoadingTask|null>(null);
 useEffect(()=>{setPrefs(loadPrefs())},[]);
 const updatePrefs=(p:Preferences)=>{setPrefs(p);savePrefs(p)};
 const choose=()=>input.current?.click();
 const close=()=>{seq.current++;loading.current?.destroy().catch(()=>{});loading.current=null;documentRef.current?.destroy().catch(()=>{});documentRef.current=null;setOpened(null);setBusy(false);setError("");setPassword(null)};
 const read=async(bytes:Uint8Array,name:string)=>{
  const serial=++seq.current;const size=bytes.length;
  loading.current?.destroy().catch(()=>{});loading.current=null;setError("");setBusy(true);setPassword(null);
  try{
   const task=await openPDF(bytes,(submit,reason)=>{if(serial===seq.current){setPasswordValue("");setPassword({submit,reason})}});
   if(serial!==seq.current){await task.destroy();return}loading.current=task;
   const pdf=await task.promise;
   if(serial!==seq.current){await task.destroy();return}
   const first=await pdf.getPage(1),v=first.getViewport({scale:1});
   if(serial!==seq.current){await task.destroy();return}
   const id=pdf.fingerprints[0]||name+":"+size;
   documentRef.current?.destroy().catch(()=>{});documentRef.current=task;loading.current=null;
   setOpened({generation:serial,doc:pdf,name,size,id,ratio:v.height/v.width,start:clampPage(storedPage(id),pdf)});setPassword(null);
  }catch(e){if(serial===seq.current){setError(e instanceof Error?(e.name==="InvalidPDFException"?"That file does not appear to be a valid PDF.":e.message):"Could not open this PDF.");setPassword(null);}}
  finally{if(serial===seq.current)setBusy(false)}
 };
 const openFile=async(file?:File)=>{if(!file)return;if(!(file.type==="application/pdf"||file.name.toLowerCase().endsWith(".pdf"))){setError("Please choose a PDF document.");return}try{await read(new Uint8Array(await file.arrayBuffer()),file.name)}catch{setError("The file could not be read. Please try another PDF.")}};
 const demo=()=>read(samplePDF(),"The quiet hours.pdf");
 useEffect(()=>{
  const dragIn=(e:DragEvent)=>{if(e.dataTransfer?.types.includes("Files")){e.preventDefault();dragCount.current++;setDragging(true)}};
  const dragOver=(e:DragEvent)=>{if(e.dataTransfer?.types.includes("Files")){e.preventDefault();e.dataTransfer.dropEffect="copy"}};
  const dragOut=(e:DragEvent)=>{e.preventDefault();dragCount.current=Math.max(0,dragCount.current-1);if(!dragCount.current)setDragging(false)};
  const drop=(e:DragEvent)=>{if(!e.dataTransfer?.files.length)return;e.preventDefault();dragCount.current=0;setDragging(false);void openFile(e.dataTransfer.files[0])};
  window.addEventListener("dragenter",dragIn);window.addEventListener("dragover",dragOver);window.addEventListener("dragleave",dragOut);window.addEventListener("drop",drop);
  return()=>{window.removeEventListener("dragenter",dragIn);window.removeEventListener("dragover",dragOver);window.removeEventListener("dragleave",dragOut);window.removeEventListener("drop",drop)};
 },[]);
 return <><input type="file" ref={input} accept=".pdf,application/pdf" className="visually-hidden" aria-label="Choose PDF file" onChange={e=>{const f=e.target.files?.[0];e.target.value="";void openFile(f)}}/>
  {opened?<Reader key={opened.id+":"+opened.generation} opened={opened} prefs={prefs} setPrefs={updatePrefs} choose={choose} close={close} dragging={dragging} busy={busy} error={error}/>:<Landing choose={choose} tryDemo={demo} dragging={dragging} busy={busy} error={error}/>}
  {password&&<div className="modal-bg"><form className="password-modal" onSubmit={e=>{e.preventDefault();const submit=password.submit;setPassword(null);submit(passwordValue)}}><Lock size={29}/><h2>{password.reason===2?"Incorrect password":"Password-protected PDF"}</h2><p>Enter the document password to open it locally.</p><label>Password<input autoFocus type="password" value={passwordValue} onChange={e=>setPasswordValue(e.target.value)} required/></label><div><button className="secondary" type="button" onClick={()=>{seq.current++;loading.current?.destroy().catch(()=>{});loading.current=null;setBusy(false);setPassword(null)}}>Cancel</button><button className="primary" type="submit">Unlock PDF</button></div></form></div>}
 </>
}
