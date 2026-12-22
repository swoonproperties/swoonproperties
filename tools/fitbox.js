// Sets a tight viewBox on a logo SVG (e.g. output of tools/make_house_logo.py) using the browser's real geometry
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const f=process.argv[2];const b=await chromium.launch();const p=await b.newPage();
await p.setContent(fs.readFileSync(f,'utf8'));
const bb=await p.evaluate(()=>{const s=document.querySelector('svg');let x1=1e9,y1=1e9,x2=-1e9,y2=-1e9;
 s.querySelectorAll('mask path,mask circle[fill="#fff"],g path').forEach(e=>{const r=e.getBBox();x1=Math.min(x1,r.x);y1=Math.min(y1,r.y);x2=Math.max(x2,r.x+r.width);y2=Math.max(y2,r.y+r.height);});return [x1,y1,x2-x1,y2-y1]});
await b.close();const pad=8;const vb=[bb[0]-pad,bb[1]-pad,bb[2]+2*pad,bb[3]+2*pad].map(v=>Math.round(v));
let s=fs.readFileSync(f,'utf8').replace(/viewBox="[^"]*"/,`viewBox="${vb.join(' ')}"`);fs.writeFileSync(f,s);console.log(vb.join(' '));})();
