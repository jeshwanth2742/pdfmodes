import {mkdirSync,cpSync,copyFileSync,existsSync} from "node:fs";
import {join} from "node:path";
const source = "node_modules/pdfjs-dist", target = "public/pdfjs";
if (existsSync(source)) {
 mkdirSync(target,{recursive:true});
 copyFileSync(join(source,"build/pdf.worker.min.mjs"),join(target,"pdf.worker.min.mjs"));
 for(const name of ["cmaps","standard_fonts","wasm","iccs"]){
  if(existsSync(join(source,name))) cpSync(join(source,name),join(target,name),{recursive:true});
 }
}
