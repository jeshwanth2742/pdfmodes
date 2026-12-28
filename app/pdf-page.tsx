"use client";
import React,{useEffect,useRef,useState} from "react";
import type {PDFDocumentProxy,PDFPageProxy,RenderTask} from "pdfjs-dist";
import {colors,pdfEngine,Preferences,textFor,Match} from "./pdf-utils";

type Props={doc:PDFDocumentProxy;num:number;width:number;ratio:number;prefs:Preferences;thumbnail?:boolean;matches?:Match[];active?:Match;onReady?:(n:number,ratio:number)=>void};
export default function PdfPage({doc,num,width,ratio,prefs,thumbnail=false,matches=[],active,onReady}:Props){
 const shell=useRef<HTMLDivElement>(null),canvas=useRef<HTMLCanvasElement>(null),layer=useRef<HTMLDivElement>(null);
 const [visible,setVisible]=useState(false),[page,setPage]=useState<PDFPageProxy|null>(null),[actualRatio,setRatio]=useState(ratio),[error,setError]=useState(""),[ready,setReady]=useState(false),[textReady,setTextReady]=useState(0);
 useEffect(()=>{
  const el=shell.current;if(!el)return;
  const o=new IntersectionObserver(([e])=>setVisible(e.isIntersecting),{rootMargin:thumbnail?"180px 0px":"1100px 0px"});
  o.observe(el);return()=>o.disconnect();
 },[thumbnail]);
 useEffect(()=>{
  if(!visible)return;let alive=true;
  doc.getPage(num).then(p=>{if(!alive)return;const v=p.getViewport({scale:1});setRatio(v.height/v.width);onReady?.(num,v.height/v.width);setPage(p);setError("");}).catch(e=>{if(alive)setError(e.message||"Unable to open page")});
  return()=>{alive=false;setPage(null);setReady(false)};
 },[doc,num,visible]); // onReady is informational only
 useEffect(()=>{
  if(!page||!canvas.current||!visible)return;
  let alive=true,task:RenderTask|undefined;const c=canvas.current;
  setReady(false);setError("");
  const base=page.getViewport({scale:1}), viewport=page.getViewport({scale:width/base.width});
  const dpr=thumbnail?1:Math.min(window.devicePixelRatio||1,2.5,Math.sqrt(10_000_000/(viewport.width*viewport.height)));
  c.width=Math.max(1,Math.round(viewport.width*dpr));c.height=Math.max(1,Math.round(viewport.height*dpr));
  const ctx=c.getContext("2d",{alpha:false});
  if(!ctx){setError("Canvas is unavailable.");return}
  const palette=colors(prefs);
  const original=prefs.theme==="original";
  const params={canvasContext:ctx,canvas:c,viewport,transform:dpr===1?undefined:[dpr,0,0,dpr,0,0],
    background:"#ffffff",recordImages:!original&&prefs.preserve,
  };
  try{
   task=page.render(params);
   task.promise.then(()=>{
    if(!alive)return;
    if(!original){
     const data=ctx.getImageData(0,0,c.width,c.height);
     const hex=(s:string)=>[parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16)];
     const b=hex(palette.background),f=hex(palette.foreground);
     // Restore original embedded image regions after tone mapping. A full-page
     // raster (typical scanned PDF) is tone-mapped so its text remains readable.
     const coords=task?.imageCoordinates as ArrayLike<number>|null;
     const regions:number[][]=[];
     if(prefs.preserve&&coords)for(let i=0;i+5<coords.length;i+=6){
      const x=coords[i]*c.width,y=coords[i+1]*c.height,xx=coords[i+2]*c.width,xy=coords[i+3]*c.height,yx=coords[i+4]*c.width,yy=coords[i+5]*c.height;
      const area=Math.abs((xx-x)*(yy-y)-(xy-y)*(yx-x));
      if(area>4&&area<c.width*c.height*.84)regions.push([x,y,xx,xy,xx+yx-x,xy+yy-y,yx,yy]);
     }
     let copy:HTMLCanvasElement|null=null;
     if(regions.length){copy=document.createElement("canvas");copy.width=c.width;copy.height=c.height;copy.getContext("2d")?.drawImage(c,0,0);}
     for(let i=0;i<data.data.length;i+=4){
      const r=data.data[i],g=data.data[i+1],bb=data.data[i+2];
      const lum=.2126*r+.7152*g+.0722*bb,l=lum/255;
      const saturation=Math.max(r,g,bb)-Math.min(r,g,bb);
      const chroma=prefs.preserve?Math.min(.85,saturation/150):0;
      for(let j=0;j<3;j++){
       const tone=f[j]*(1-l)+b[j]*l;
       data.data[i+j]=Math.round(tone+([r,g,bb][j]-lum)*chroma);
      }
     }
     ctx.putImageData(data,0,0);
     if(copy){
      ctx.save();ctx.beginPath();
      for(const [x,y,x2,y2,x3,y3,x4,y4] of regions){ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.lineTo(x3,y3);ctx.lineTo(x4,y4);ctx.closePath();}
      ctx.clip();ctx.drawImage(copy,0,0);ctx.restore();copy.width=copy.height=0;
     }
    }
    if(alive)setReady(true);
   }).catch(e=>{if(alive&&e.name!=="RenderingCancelledException")setError(e.message||"Page rendering failed")});
  }catch(e){if(alive)setError(e instanceof Error?e.message:"Page rendering failed")}
  return()=>{alive=false;task?.cancel();c.width=0;c.height=0};
 },[page,visible,width,prefs.theme,prefs.bg,prefs.fg,prefs.preserve,thumbnail]);
 useEffect(()=>{
  if(!page||!visible||thumbnail||!layer.current)return;
  let alive=true;let task:{cancel:()=>void}|undefined;const el=layer.current;el.replaceChildren();
  (async()=>{
   const [pdfjs,{content}]=await Promise.all([pdfEngine(),textFor(page)]);
   if(!alive)return;
   const viewport=page.getViewport({scale:width/page.getViewport({scale:1}).width});
   el.style.setProperty("--scale-factor",String(viewport.scale));
   el.style.setProperty("--total-scale-factor",String(viewport.scale));
   const tl=new pdfjs.TextLayer({textContentSource:content,container:el,viewport});task=tl;
   await tl.render();if(alive)setTextReady(v=>v+1);
  })().catch(()=>{});
  return()=>{alive=false;task?.cancel();el.replaceChildren()};
 },[page,visible,width,thumbnail]);
 useEffect(()=>{
  if(!layer.current||thumbnail)return;
  const spans=Array.from(layer.current.querySelectorAll("span")).filter(s=>s.childElementCount===0 && s.textContent);
  let offset=0;for(const span of spans){
   const len=span.textContent?.length||0;
   span.classList.toggle("search-hit",matches.some(m=>m.start<offset+len&&m.end>offset));
   span.classList.toggle("search-active",!!active&&active.page===num&&active.start<offset+len&&active.end>offset);
   offset+=len+1;
  }
 },[matches,active,textReady,num,thumbnail]);
 const palette=colors(prefs);
 return <div ref={shell} className={"pdf-page"+(thumbnail?" thumbnail-page":"")} style={{width,height:width*actualRatio,background:palette.background}} aria-label={thumbnail?undefined:"Page "+num} data-page={thumbnail?undefined:num}>
  {visible&&page&&<><canvas ref={canvas} aria-label={"Rendered PDF page "+num} style={{width:"100%",height:"100%",filter:`brightness(${prefs.brightness}%) contrast(${prefs.contrast}%)`,visibility:ready?"visible":"hidden"}}/>{!thumbnail&&<div ref={layer} className="textLayer" aria-label={"Text of page "+num}/>}</>}
  {!ready&&!error&&<span className="page-loading">{thumbnail?num:"Rendering page "+num+"…"}</span>}
  {error&&<span className="page-loading page-error">{error}</span>}
 </div>
}
