import type {PDFDocumentProxy, PDFPageProxy} from "pdfjs-dist";
export type Theme = "original"|"dark"|"amoled"|"sepia"|"custom";
export type Preferences = {theme:Theme; brightness:number;contrast:number;bg:string;fg:string;preserve:boolean;fit:boolean;zoom:number};
export const defaults:Preferences={theme:"dark",brightness:100,contrast:100,bg:"#24212b",fg:"#e7d9ff",preserve:true,fit:true,zoom:100};
export const themes:[Theme,string,string,string][]=[
 ["original","Original","#fcfbf7","#292621"],
 ["dark","Dark","#202128","#e3e0e9"],
 ["amoled","AMOLED","#000000","#e8e8e8"],
 ["sepia","Sepia","#f0e2c0","#594330"],
 ["custom","Custom","#24212b","#e7d9ff"]
];
export function colors(p:Preferences) {
 if(p.theme==="custom")return {background:p.bg,foreground:p.fg};
 const t=themes.find(t=>t[0]===p.theme)||themes[1];
 return {background:t[2],foreground:t[3]};
}
export function loadPrefs():Preferences{
 try{
 const p=JSON.parse(localStorage.getItem("pdfmodes-prefs-v1")||"{}");
 const safe={...defaults,...p};
 if(!themes.some(t=>t[0]===safe.theme))safe.theme="dark";
 for(const k of ["brightness","contrast","zoom"] as const)if(!Number.isFinite(safe[k]))safe[k]=defaults[k];
 safe.brightness=Math.min(140,Math.max(45,safe.brightness));safe.contrast=Math.min(150,Math.max(60,safe.contrast));safe.zoom=Math.min(250,Math.max(50,safe.zoom));
 for(const k of ["bg","fg"] as const)if(!/^#[0-9a-f]{6}$/i.test(safe[k]))safe[k]=defaults[k];
 return safe;
 }catch{return defaults;}
}
export function savePrefs(p:Preferences){try{localStorage.setItem("pdfmodes-prefs-v1",JSON.stringify(p));}catch{}}
export function storedPage(id:string){try{return Number(localStorage.getItem("pdfmodes-position:"+id))||1}catch{return 1}}
export function savePage(id:string,page:number){try{localStorage.setItem("pdfmodes-position:"+id,String(page))}catch{}}
let engine: typeof import("pdfjs-dist")|null=null;
export async function pdfEngine(){
 if(!engine){engine=await import("pdfjs-dist");engine.GlobalWorkerOptions.workerSrc="/pdfjs/pdf.worker.min.mjs";}
 return engine;
}
export async function openPDF(bytes:Uint8Array,onPassword:(update:(password:string)=>void,reason:number)=>void){
 const pdfjs=await pdfEngine();
 const task=pdfjs.getDocument({data:bytes,cMapUrl:"/pdfjs/cmaps/",cMapPacked:true,standardFontDataUrl:"/pdfjs/standard_fonts/",wasmUrl:"/pdfjs/wasm/",iccUrl:"/pdfjs/iccs/"});
 task.onPassword=onPassword;
 return task;
}
export type Match={page:number;start:number;end:number};
export async function textFor(page:PDFPageProxy){
 const content=await page.getTextContent();
 return {content,text:content.items.filter((x):x is Extract<typeof x,{str:string}>=>"str" in x).map(x=>x.str).join(" ")};
}
export function findMatches(text:string,query:string,page:number):Match[]{
 const needle=query.trim().toLocaleLowerCase(), hay=text.toLocaleLowerCase();
 if(!needle)return[];
 const result:Match[]=[];
 let i=0;
 while((i=hay.indexOf(needle,i))>=0){result.push({page,start:i,end:i+needle.length});i+=Math.max(1,needle.length);}
 return result;
}
export function fileLabel(bytes:number){return bytes<1024*1024?(bytes/1024).toFixed(0)+" KB":(bytes/1024/1024).toFixed(1)+" MB";}
export function clampPage(num:number,doc:PDFDocumentProxy){return Math.max(1,Math.min(doc.numPages,Math.round(num)||1))}
function escape(s:string){return s.replace(/[\\()]/g,"\\$&");}
// A real, original three-page PDF generated entirely on the device.
export function samplePDF(){
 const pages=[
  {title:"The quiet hours",sub:"A FIELD GUIDE TO FOCUSED READING",body:["Good reading is not just about the words on a page.","It is also about the space around them, the light in the","room, and the freedom to settle into a slower rhythm.","","A thoughtful reading environment reduces distraction.","Use a softer palette at night, keep a comfortable distance","from the screen, and take a brief break when your eyes","feel tired.","","The best reading routine is the one you can return to."]},
  {title:"Make space for attention",sub:"01 / READING COMFORT",body:["Choose a comfortable level of contrast. Bright white","backgrounds can feel harsh in a dim room, while very low","contrast makes individual letters harder to distinguish.","","Try the dark, AMOLED, sepia, or custom reading themes.","Adjust brightness and contrast to match your environment.","You can return to the original colors at any time.","","Search for the word reading to test document search."]},
  {title:"Small details matter",sub:"02 / A PRIVATE WORKSPACE",body:["This sample is a real PDF, created in your browser.","The document is rendered locally, without sending it","to a remote processing service.","","Your reading position and theme settings are remembered","on this device. Open the same file again to resume.","","Experiment with zoom, thumbnails, and fullscreen.","Enjoy a few quiet minutes of reading."]}
 ];
 const objects:string[]=["<< /Type /Catalog /Pages 2 0 R >>","", "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>","<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>"];
 const kids:string[]=[];
 pages.forEach((p,i)=>{
 const commands=[
 "0.12 0.11 0.15 rg","BT /F2 11 Tf 55 735 Td ("+escape(p.sub)+") Tj ET",
 "BT /F2 34 Tf 55 679 Td ("+escape(p.title)+") Tj ET",
 "0.55 0.35 0.85 rg 55 640 90 4 re f",
 "0.8 0.65 0.98 rg 55 508 500 95 re f",
 "0.32 0.22 0.52 rg 82 532 20 43 re f",
 "0.40 0.26 0.64 rg 112 532 20 58 re f",
 "0.48 0.32 0.75 rg 142 532 20 32 re f",
 "0.22 0.15 0.35 rg BT /F2 16 Tf 188 557 Td (A LITTLE MORE SPACE.) Tj ET",
 "0.13 0.12 0.16 rg",...p.body.map((l,j)=>"BT /F1 14 Tf 55 "+(466-j*23)+" Td ("+escape(l)+") Tj ET"),
 "0.55 0.35 0.85 rg 55 65 500 1 re f",
 "0.25 0.22 0.31 rg BT /F1 10 Tf 55 43 Td (PDFMODES  /  READING NOTES) Tj ET",
 "BT /F2 11 Tf 535 43 Td ("+(i+1)+") Tj ET"
 ].join("\n");
 const num=objects.length+1;kids.push(num+" 0 R");
 objects.push("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 610 790] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents "+(num+1)+" 0 R >>","<< /Length "+commands.length+" >>\nstream\n"+commands+"\nendstream");
 });
 objects[1]="<< /Type /Pages /Count "+pages.length+" /Kids ["+kids.join(" ")+"] >>";
 let pdf="%PDF-1.4\n", offsets=[0];
 objects.forEach((x,i)=>{offsets.push(pdf.length);pdf+=(i+1)+" 0 obj\n"+x+"\nendobj\n"});
 const start=pdf.length;
 pdf+="xref\n0 "+offsets.length+"\n0000000000 65535 f \n"+offsets.slice(1).map(x=>String(x).padStart(10,"0")+" 00000 n \n").join("")+"trailer\n<< /Size "+offsets.length+" /Root 1 0 R >>\nstartxref\n"+start+"\n%%EOF\n";
 return new Uint8Array(new TextEncoder().encode(pdf));
}
