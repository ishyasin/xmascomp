/* Dispensary Dash - The Pharmacy Christmas Competition 2026.
   Prescriptions ride the dispensing belt: put each one in the right storage before the queue backs up.
   Cold Store (left arrow), Ambient (down arrow) or CD Cupboard (right arrow). Wrong storage is counted as an error
   (it breaks your streak and scores nothing) but never ends the game; the game ends when the belt backs up.
   Arrow keys only; Esc or Exit leaves. */
(function(){
if(window.XmasGrotto)return;
const W=640,H=420;
let cv,ctx,root,raf=0,closed=true,dpr=1;
const $=s=>root.querySelector(s);
const FN="'Barlow Condensed','Arial Narrow',sans-serif",FB="'Barlow','Segoe UI',Arial,sans-serif",FX="'Mountains of Christmas',Georgia,serif";
const BINS=[{n:"Cold Store",k:"\u2190",x:120,s:"COLD STORE"},{n:"Ambient",k:"\u2193",x:320,s:"AMBIENT"},{n:"CD Cupboard",k:"\u2192",x:520,s:"CD CUPBOARD"}];
const KEY={ArrowLeft:0,ArrowDown:1,ArrowRight:2};
// bin: 0 cold store, 1 ambient, 2 CD cupboard
const BUILTIN=[["Adalimumab Injection",0],["Denosumab Injection",0],["Epoetin Alfa Injection",0],["Insulin Aspart (NovoRapid)",0],["Insulin Glargine (Lantus)",0],["Oxytocin 10 IU/mL Injection",0],["Semaglutide Injection Pen",0],["Tirzepatide Injection Pen",0],["Latanoprost 0.005% Multidose Eye Drops",0],["Co-amoxiclav 400 mg/57 mg per 5 mL Oral Suspension (After Mixing)",0],["Alfentanil Injection",2],["Buprenorphine Patch",2],["Dexamfetamine Tablets",2],["Diamorphine Injection",2],["Fentanyl Patch",2],["Ketamine Injection",2],["Lisdexamfetamine Capsules",2],["Methadone Oral Solution",2],["Methylphenidate Tablets",2],["Morphine Injection",2],["Oxycodone Capsules",2],["Pethidine Injection",2],["Tapentadol Tablets",2],["Temazepam Tablets",2],["Aciclovir Tablets",1],["Allopurinol Tablets",1],["Amlodipine Tablets",1],["Amoxicillin Capsules",1],["Apixaban Tablets",1],["Aspirin Dispersible Tablets",1],["Atenolol Tablets",1],["Atorvastatin Tablets",1],["Azathioprine Tablets",1],["Azithromycin Tablets",1],["Baclofen Tablets",1],["Bendroflumethiazide Tablets",1],["Bisacodyl Gastro-resistant Tablets",1],["Bisoprolol Tablets",1],["Candesartan Tablets",1],["Carbamazepine Tablets",1],["Carbimazole Tablets",1],["Carvedilol Tablets",1],["Cefalexin Capsules",1],["Cetirizine Tablets",1],["Chlorphenamine Tablets",1],["Citalopram Tablets",1],["Clarithromycin Tablets",1],["Clopidogrel Tablets",1],["Clozapine Tablets",1],["Colchicine Tablets",1],["Cyclizine Tablets",1],["Dapagliflozin Tablets",1],["Dexamethasone Tablets",1],["Digoxin Tablets",1],["Doxycycline Capsules",1],["Empagliflozin Tablets",1],["Ezetimibe Tablets",1],["Ferrous Sulfate Tablets",1],["Flucloxacillin Capsules",1],["Fluconazole Capsules",1],["Folic Acid Tablets",1],["Furosemide Tablets",1],["Glyceryl Trinitrate Sublingual Tablets",1],["Hydrocortisone Tablets",1],["Hydroxychloroquine Tablets",1],["Ibuprofen Tablets",1],["Indapamide Tablets",1],["Isosorbide Mononitrate Tablets",1],["Lamotrigine Tablets",1],["Lansoprazole Gastro-resistant Capsules",1],["Levetiracetam Tablets",1],["Levothyroxine Tablets",1],["Loperamide Capsules",1],["Loratadine Tablets",1],["Losartan Tablets",1],["Metformin Tablets",1],["Metoclopramide Tablets",1],["Metronidazole Tablets",1],["Mirtazapine Tablets",1],["Montelukast Tablets",1],["Naproxen Tablets",1],["Nitrofurantoin Capsules",1],["Olanzapine Tablets",1],["Omeprazole Gastro-resistant Capsules",1],["Ondansetron Tablets",1],["Paracetamol Tablets",1],["Penicillamine Tablets",1],["Phenoxymethylpenicillin Tablets",1],["Prednisolone Tablets",1],["Prochlorperazine Tablets",1],["Propranolol Tablets",1],["Quetiapine Tablets",1],["Ramipril Capsules",1],["Rivaroxaban Tablets",1],["Senna Tablets",1],["Sertraline Tablets",1],["Spironolactone Tablets",1],["Tamsulosin Modified-release Capsules",1],["Trimethoprim Tablets",1],["Warfarin Tablets",1],["Insulin Aspart (Fiasp)",0],["Insulin Degludec (Tresiba)",0],["Insulin Glulisine (Apidra)",0],["Insulin Lispro (Humalog)",0],["Insulin Lispro (Lyumjev)",0],["Isophane Insulin (Humulin I)",0],["Soluble Human Insulin (Humulin S)",0],["Biphasic Human Insulin (Humulin M3)",0],["Biphasic Insulin Aspart (NovoMix 30)",0],["Darbepoetin Alfa Injection",0],["Etanercept Injection",0],["Filgrastim Injection",0],["Esketamine Injection",2],["Hydromorphone Capsules",2],["Remifentanil Injection",2],["Acetazolamide Tablets",1],["Alendronic Acid Tablets",1],["Alfuzosin Tablets",1],["Amitriptyline Tablets",1],["Aripiprazole Tablets",1],["Atomoxetine Capsules",1],["Benzydamine Mouthwash",1],["Betahistine Tablets",1],["Bicalutamide Tablets",1],["Brimonidine Eye Drops",1],["Bumetanide Tablets",1],["Calcitriol Capsules",1],["Cefuroxime Tablets",1],["Celecoxib Capsules",1],["Chlorpromazine Tablets",1],["Ciprofloxacin Tablets",1],["Clindamycin Capsules",1],["Clomipramine Capsules",1],["Codeine Tablets",1],["Cyanocobalamin Tablets",1],["Dabigatran Capsules",1],["Dantrolene Capsules",1],["Desloratadine Tablets",1],["Diclofenac Gastro-resistant Tablets",1],["Dihydrocodeine Tablets",1],["Diltiazem Tablets",1],["Dipyridamole Modified-release Capsules",1],["Domperidone Tablets",1],["Donepezil Tablets",1],["Dorzolamide Eye Drops",1],["Doxazosin Tablets",1],["Duloxetine Capsules",1],["Dutasteride Capsules",1],["Edoxaban Tablets",1],["Enalapril Tablets",1],["Eplerenone Tablets",1],["Erythromycin Tablets",1],["Escitalopram Tablets",1],["Esomeprazole Gastro-resistant Tablets",1],["Ethambutol Tablets",1],["Etoricoxib Tablets",1],["Famotidine Tablets",1],["Febuxostat Tablets",1],["Felodipine MR",1],["Fenofibrate Capsules",1],["Fexofenadine Tablets",1],["Finasteride Tablets",1],["Fluoxetine Capsules",1],["Fluticasone Nasal Spray",1],["Salbutamol Inhaler",1],["Gliclazide Tablets",1],["Haloperidol Tablets",1],["Hydroxycarbamide Capsules",1],["Ibandronic Acid Tablets",1],["Irbesartan Tablets",1],["Isoniazid Tablets",1],["Ivabradine Tablets",1],["Ketoconazole Shampoo",1],["Labetalol Tablets",1],["Lacosamide Tablets",1],["Letrozole Tablets",1],["Levofloxacin Tablets",1],["Linagliptin Tablets",1],["Lisinopril Tablets",1],["Lithium Carbonate MR",1],["Lymecycline Capsules",1],["Mebeverine Tablets",1],["Melatonin MR",1],["Meloxicam Tablets",1],["Memantine Tablets",1],["Mesalazine Gastro-resistant Tablets",1],["Methotrexate Tablets",1],["Mycophenolate Mofetil Capsules",1],["Nebivolol Tablets",1],["Nicorandil Tablets",1],["Nifedipine MR",1],["Nystatin Oral Suspension",1],["Orlistat Capsules",1],["Pantoprazole Gastro-resistant Tablets",1],["Pioglitazone Tablets",1],["Pravastatin Tablets",1],["Promethazine Tablets",1],["Pyridostigmine Tablets",1],["Rosuvastatin Tablets",1],["Sitagliptin Tablets",1]];
let DRUGS=BUILTIN,BYBIN=[0,1,2].map(b=>DRUGS.filter(d=>d[1]===b));
// look-alike, sound-alike names that live in different places (from level 3)
const LASA0=[["Oxycodone Capsules","Oxytocin 10 IU/mL Injection"],["Hydromorphone Capsules","Hydroxychloroquine Tablets"],["Methylphenidate Tablets","Methotrexate Tablets"],["Dexamfetamine Tablets","Dexamethasone Tablets"],
  ["Esketamine Injection","Escitalopram Tablets"],["Lisdexamfetamine Capsules","Lisinopril Tablets"],["Darbepoetin Alfa Injection","Dabigatran Capsules"],["Etanercept Injection","Ethambutol Tablets"],
  ["Ketamine Injection","Ketoconazole Shampoo"],["Alfentanil Injection","Alfuzosin Tablets"],["Semaglutide Injection Pen","Sitagliptin Tablets"],["Temazepam Tablets","Tamsulosin Modified-release Capsules"],
  ["Tapentadol Tablets","Tamsulosin Modified-release Capsules"],["Pethidine Injection","Penicillamine Tablets"],["Latanoprost 0.005% Multidose Eye Drops","Brimonidine Eye Drops"],["Insulin Lispro (Humalog)","Lisinopril Tablets"],
  ["Co-amoxiclav 400 mg/57 mg per 5 mL Oral Suspension (After Mixing)","Amoxicillin Capsules"],["Remifentanil Injection","Rivaroxaban Tablets"],["Fentanyl Patch","Felodipine MR"],["Morphine Injection","Mirtazapine Tablets"]]
  ;
const lasaFrom=pairs=>pairs.map(p=>p.map(n=>DRUGS.find(d=>d[0].toLowerCase()===String(n).toLowerCase())).filter(Boolean)).filter(p=>p.length===2&&p[0][1]!==p[1][1]);
let LASA=lasaFrom(LASA0);
// The admin's uploaded list ([{name,storage,lookalike}]) replaces the built-in one; anything unusable falls back to the built-in list
function useDrugs(list){
  const ok=Array.isArray(list)&&list.length&&[0,1,2].every(b=>list.filter(d=>+d.storage===b).length>=2);
  DRUGS=ok?list.map(d=>[String(d.name),+d.storage]):BUILTIN;BYBIN=[0,1,2].map(b=>DRUGS.filter(d=>d[1]===b));
  LASA=ok?lasaFrom(list.filter(d=>d.lookalike).map(d=>[d.name,d.lookalike])):lasaFrom(LASA0);
}
const LEVELS=["","","Faster belt","Look-alike names","Look-alike names, faster","Christmas Eve rush"];
const SW=116,SH=64,STOP=492,BY=118,BH=76;
const S={mood:"idle",moodT:0,mode:"menu",t:0,slips:[],fx:[],lvl:1,done:0,ok:0,bad:0,strikes:0,score:0,combo:0,best:0,spawn:0,banner:0,flash:[0,0,0],flashC:["","",""],shake:0,seq:0,over:""};
try{S.best=+localStorage.getItem("gdBest")||0}catch(e){}
const rnd=(a)=>a[Math.floor(Math.random()*a.length)];
function speed(){return 70+S.lvl*16+Math.min(S.lvl,8)*2}
function gap(){return Math.max(.85,2.9-S.lvl*.28)}
function pick(){
  if(S.lvl>=3&&LASA.length&&Math.random()<Math.min(.7,.35+S.lvl*.08)){const p=rnd(LASA);return rnd(p)}
  return rnd(BYBIN[Math.floor(Math.random()*3)])
}
function newSlip(){const it=pick();S.slips.push({n:it[0],b:it[1],x:-SW-4-260,y:BY+(BH-SH)/2,id:++S.seq,qty:[14,28,56,7,30,1][Math.floor(Math.random()*6)]})}
function reset(){AU.tempo(1);Object.assign(S,{mood:"idle",moodT:0,mode:"play",t:0,slips:[],fx:[],lvl:1,done:0,ok:0,bad:0,strikes:0,score:0,combo:0,spawn:.4,banner:2,shake:0,over:""});newSlip()}
function front(){let f=null;for(const s of S.slips)if(!f||s.x>f.x)f=s;return f}
// a prescription can be sorted the moment any of it is on screen (3D: as the camera sees it)
function onScreen(s){return G3?G3.seen(s.x):s.x>-SW}
function sort(bin){
  const s=front();if(!s||!onScreen(s))return;     // nothing on screen yet
  S.slips.splice(S.slips.indexOf(s),1);
  const good=s.b===bin;
  S.fx.push({s,from:{x:s.x,y:s.y},to:BINS[bin].x,t:0,good});
  S.flash[bin]=.5;S.flashC[bin]=good?"#27c26a":"#ff3b4d";
  if(good){S.ok++;S.mood="happy";S.moodT=.55;S.combo++;S.score+=10*Math.min(5,1+Math.floor(S.combo/5));S.done++;AU.ok(S.combo);
    if(S.done%10===0){S.lvl++;AU.tempo(S.lvl);S.banner=2.2;S.mood="happy";S.moodT=1.3;AU.level()}}
  else{S.bad++;S.strikes++;S.combo=0;S.mood="oops";S.moodT=.9;S.shake=.35;AU.bad()}
}
function end(t,p){S.mode="over";AU.over();
  const acc=S.ok+S.bad?Math.round(S.ok/(S.ok+S.bad)*100):0;const nb=S.score>S.best;if(nb){S.best=S.score;try{localStorage.setItem("gdBest",S.best)}catch(e){}}
  $("#eT").textContent=t;$("#eP").textContent=p;$("#eS").textContent=S.score.toLocaleString("en-GB")+" points";
  $("#eB").textContent=(nb&&S.score>0?"New best. ":"Best "+S.best.toLocaleString("en-GB")+". ")+"Level "+S.lvl+" \u00b7 "+S.ok+" right, "+S.bad+(S.bad===1?" error":" errors")+" \u00b7 "+acc+"% accuracy.";
  $("#ovEnd").hidden=false;board($("#eBoard"));sendScore();try{window.__xmasGameEnded&&window.__xmasGameEnded("grotto")}catch(e){}}
function update(dt){
  S.t+=dt;S.banner=Math.max(0,S.banner-dt);S.moodT=Math.max(0,S.moodT-dt);S.shake=Math.max(0,S.shake-dt);for(let i=0;i<3;i++)S.flash[i]=Math.max(0,S.flash[i]-dt);
  const v=speed();
  // belt: slips queue up behind the one at the end
  const order=S.slips.slice().sort((a,b)=>b.x-a.x);
  let prev=null;order.forEach((s,i)=>{let lim=STOP-i*(SW+6);if(prev)lim=Math.min(lim,prev.x-SW-6);s.x=Math.min(s.x+v*dt*(s.x<-SW-4?4:1),lim);prev=s});   // out of sight on the belt, a prescription hurries in
  S.spawn-=dt;
  if(S.spawn<=0){
    if(S.slips.length>=5){end("The queue backed up","The dispensing belt is full and nothing else can come through.")}
    else if(!S.slips.some(q=>q.x<2)){newSlip();S.spawn=gap()}
  }
  S.fx.forEach(f=>f.t+=dt/.26);S.fx=S.fx.filter(f=>f.t<1);
}
/* ---------- drawing ---------- */
function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
function text(t,x,y,font,col,al){ctx.font=font;ctx.fillStyle=col;ctx.textAlign=al||"left";ctx.fillText(t,x,y)}
// split "Drug Name Form/strength" into the drug and the rest, for a two-line label
const FORM=/^(\d|Injection|Tablets?|Capsules?|Patch|Pen|Eye|Oral|Multidose|Gastro|Modified|Sublingual|Dispersible|Mouthwash|Nasal|Inhaler|Shampoo|MR\b)/;
function parts(n){const w=n.split(" ");let i=w.findIndex((x,k)=>k>0&&FORM.test(x));if(i<0)i=w.length;return[w.slice(0,i).join(" "),w.slice(i).join(" ")]}
function fitLines(t,maxW,big,small,font,lines){ // returns {fs, lines[]}
  for(let fs=big;fs>=small;fs--){ctx.font=font.replace("%",fs);const w=t.split(" "),out=[];let cur="";
    for(const x of w){const tr=cur?cur+" "+x:x;if(ctx.measureText(tr).width<=maxW)cur=tr;else{if(cur)out.push(cur);cur=x}}if(cur)out.push(cur);
    if(out.length<=lines&&out.every(l=>ctx.measureText(l).width<=maxW))return{fs,lines:out}}
  ctx.font=font.replace("%",small);return{fs:small,lines:[t]}}
function room(){
  let g=ctx.createLinearGradient(0,0,0,240);g.addColorStop(0,"#eaf2f6");g.addColorStop(1,"#d3e2ea");ctx.fillStyle=g;ctx.fillRect(0,0,W,240);
  // dispensary shelving: medicine boxes, tinsel along each shelf
  for(let r=0;r<2;r++){const y=58+r*30;ctx.fillStyle="#b9c9d3";ctx.fillRect(14,y+22,470,5);
    for(let k=0;k<22;k++){const x=18+k*21+((r*7)%9),w=16+((k*5+r)%4),hh=12+((k*3+r*2)%9);ctx.fillStyle=["#ffffff","#e3f0ff","#fff4e0","#e9fbe9"][(k+r)%4];ctx.fillRect(x,y+22-hh,w,hh);ctx.fillStyle=["#2a7fd7","#c8102e","#1f9a5a","#7a4ad7","#ff8a1f"][(k*3+r)%5];ctx.fillRect(x,y+22-hh+3,w,3)}
    ctx.strokeStyle=["#c8102e","#1f9a5a"][r];ctx.lineWidth=4;ctx.setLineDash([2,2]);ctx.beginPath();for(let x=14;x<=484;x+=4)ctx.lineTo(x,y+25+Math.abs(Math.sin(x/40))*7);ctx.stroke();ctx.setLineDash([])}
  // sign and holly clock
  ctx.fillStyle="#0f5c55";rr(500,52,126,44,8);ctx.fill();text("Dispensary",563,75,"700 19px "+FX,"#fff","center");text("CHRISTMAS RUSH",563,89,"700 9px "+FB,"#9ff0e2","center");
  ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(563,140,26,0,7);ctx.fill();ctx.strokeStyle="#c8102e";ctx.lineWidth=5;ctx.stroke();
  ctx.strokeStyle="#13233f";ctx.lineWidth=3;const a1=S.t*.6,a2=S.t*6;ctx.beginPath();ctx.moveTo(563,140);ctx.lineTo(563+Math.sin(a1)*13,140-Math.cos(a1)*13);ctx.stroke();ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(563,140);ctx.lineTo(563+Math.sin(a2)*19,140-Math.cos(a2)*19);ctx.stroke();
  ctx.fillStyle="#1f9a5a";ctx.beginPath();ctx.ellipse(551,116,8,3.5,-.5,0,7);ctx.ellipse(575,116,8,3.5,.5,0,7);ctx.fill();ctx.fillStyle="#c8102e";ctx.beginPath();ctx.arc(563,117,3.5,0,7);ctx.fill();
  // fairy lights across the top
  for(let i=0;i<26;i++){const x=12+i*24.5,y=50+Math.sin(x/45)*4,on=((Math.floor(S.t*3)+i)%4)!==0;ctx.fillStyle=on?["#ff4d6d","#ffd34d","#2a9df4","#25c26e"][i%4]:"#9aa8b2";ctx.beginPath();ctx.ellipse(x,y,3.2,4.6,0,0,7);ctx.fill()}
  // the floor in front of the bench
  g=ctx.createLinearGradient(0,236,0,H);g.addColorStop(0,"#c9d6de");g.addColorStop(1,"#a9bac6");ctx.fillStyle=g;ctx.fillRect(0,236,W,H-236);
  ctx.fillStyle="#8fa3b1";ctx.fillRect(0,234,W,4);
  for(let x=0;x<W;x+=40)for(let y=240;y<H;y+=40){ctx.fillStyle=((x+y)/40)%2?"rgba(255,255,255,.12)":"rgba(0,0,0,.03)";ctx.fillRect(x,y,40,40)}
}
function belt(){
  ctx.fillStyle="#5b6b78";rr(8,BY-8,W-16,BH+16,10);ctx.fill();
  ctx.fillStyle="#2c3640";rr(14,BY-2,W-28,BH+4,6);ctx.fill();
  const off=(S.t*speed())%30;ctx.save();rr(14,BY-2,W-28,BH+4,6);ctx.clip();ctx.fillStyle="rgba(255,255,255,.07)";for(let x=-30;x<W+30;x+=30)ctx.fillRect(x+off,BY,3,BH);ctx.restore();
  for(let x=14,i=0;x<W-14;x+=12,i++){ctx.fillStyle=i%2?"#fff":"#c8102e";ctx.fillRect(x,BY-8,12,4)}   // candy-stripe edge
}
function slip(s,x,y,sc,a,front){
  ctx.save();ctx.translate(x+SW/2,y+SH/2);ctx.scale(sc,sc);ctx.globalAlpha=a;ctx.translate(-SW/2,-SH/2);
  ctx.fillStyle="rgba(0,0,0,.3)";rr(3,4,SW,SH,4);ctx.fill();
  ctx.fillStyle="#fff";rr(0,0,SW,SH,4);ctx.fill();
  ctx.fillStyle="#0f5c55";ctx.fillRect(0,0,SW,12);text("℞ PRESCRIPTION",5,9,"700 8px "+FB,"#fff");text("Qty "+s.qty,SW-5,9,"700 8px "+FB,"#bfeee6","right");
  if(front){ctx.strokeStyle="#ff8a1f";ctx.lineWidth=3;rr(-1,-1,SW+2,SH+2,5);ctx.stroke()}
  const [dn,fm]=parts(s.n),A=fitLines(dn,SW-10,17,10,"700 %px "+FN,2);
  let y0=A.lines.length>1?26:33;A.lines.forEach((l,i)=>text(l,5,y0+i*(A.fs+1),"700 "+A.fs+"px "+FN,"#13233f"));
  if(fm){const B=fitLines(fm,SW-10,10,7,"500 %px "+FB,2),yy=SH-4-(B.lines.length-1)*(B.fs+1);B.lines.forEach((l,i)=>text(l,5,yy+i*(B.fs+1),"500 "+B.fs+"px "+FB,"#5b6b78"))}
  ctx.restore();
}
function bin(i){
  const b=BINS[i],cx=b.x,top=244,w=132,h=96,x=cx-w/2;
  ctx.save();if(S.shake>0&&S.flashC[i]==="#ff3b4d"&&S.flash[i]>0)ctx.translate((Math.random()-.5)*4,0);
  ctx.fillStyle="rgba(0,0,0,.18)";ctx.beginPath();ctx.ellipse(cx,top+h+4,70,8,0,0,7);ctx.fill();
  if(i===0){ // the cold store: a pharmacy fridge with a frosted glass door
    ctx.fillStyle="#e9eef3";rr(x,top,w,h,8);ctx.fill();ctx.strokeStyle="#9fb3c2";ctx.lineWidth=2;rr(x,top,w,h,8);ctx.stroke();
    const g=ctx.createLinearGradient(x,top,x+w,top+h);g.addColorStop(0,"#cfe9ff");g.addColorStop(1,"#8cc4f0");ctx.fillStyle=g;rr(x+8,top+8,w-16,h-30,5);ctx.fill();
    ctx.strokeStyle="rgba(255,255,255,.8)";ctx.lineWidth=2;for(let k=0;k<6;k++){const a=k*Math.PI/3;ctx.beginPath();ctx.moveTo(cx+42,top+33);ctx.lineTo(cx+42+Math.cos(a)*10,top+33+Math.sin(a)*10);ctx.stroke()}
    ctx.fillStyle="#2a7fd7";rr(x+8,top+h-18,w-16,12,3);ctx.fill();text("2–8°C",x+w-12,top+h-9,"700 9px "+FB,"#fff","right");ctx.fillStyle="#7dff8a";ctx.beginPath();ctx.arc(x+16,top+h-12,2.5,0,7);ctx.fill();
    ctx.fillStyle="#fff";rr(cx-44,top+22,64,22,4);ctx.fill();text("COLD STORE",cx-12,top+38,"700 13px "+FN,"#1b5aa0","center");
  }else if(i===1){ // ambient: a green dispensary tote on the shelf
    ctx.fillStyle="#126b3d";ctx.beginPath();ctx.moveTo(x,top+8);ctx.lineTo(x+w,top+8);ctx.lineTo(x+w-8,top+h);ctx.lineTo(x+8,top+h);ctx.closePath();ctx.fill();
    ctx.fillStyle="#1f9a5a";ctx.beginPath();ctx.moveTo(x+4,top+14);ctx.lineTo(x+w-4,top+14);ctx.lineTo(x+w-11,top+h-4);ctx.lineTo(x+11,top+h-4);ctx.closePath();ctx.fill();
    ctx.fillStyle="rgba(0,0,0,.18)";for(let k=0;k<4;k++)ctx.fillRect(x+14,top+30+k*14,w-28,2);
    ctx.fillStyle="#fff";for(let k=0;k<3;k++){rr(cx-34+k*24,top-6+(k%2)*5,20,18,3);ctx.fill();ctx.fillStyle="#0f5c55";ctx.fillRect(cx-34+k*24,top-6+(k%2)*5,20,4);ctx.fillStyle="#fff"}
    ctx.strokeStyle="#d9a42b";ctx.lineWidth=4;ctx.setLineDash([2,2]);ctx.beginPath();ctx.moveTo(x,top+10);ctx.lineTo(x+w,top+10);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle="#fff";rr(cx-38,top+40,76,24,4);ctx.fill();text("AMBIENT",cx,top+58,"700 16px "+FN,"#126b3d","center");
  }else{ // the CD cupboard: a locked steel cabinet
    const g=ctx.createLinearGradient(x,0,x+w,0);g.addColorStop(0,"#8d99a6");g.addColorStop(.5,"#c3ccd5");g.addColorStop(1,"#7d8996");ctx.fillStyle=g;rr(x,top,w,h,6);ctx.fill();
    ctx.strokeStyle="#5b6672";ctx.lineWidth=2;rr(x,top,w,h,6);ctx.stroke();ctx.beginPath();ctx.moveTo(cx,top+4);ctx.lineTo(cx,top+h-4);ctx.stroke();
    ctx.fillStyle="#3c4650";[cx-8,cx+5].forEach(hx=>ctx.fillRect(hx,top+38,3,20));
    ctx.fillStyle="#d9a42b";rr(cx-9,top+62,18,14,3);ctx.fill();ctx.strokeStyle="#d9a42b";ctx.lineWidth=3;ctx.beginPath();ctx.arc(cx,top+62,6,Math.PI,0);ctx.stroke();ctx.fillStyle="#5a3d00";ctx.fillRect(cx-1,top+67,2,5);
    ctx.fillStyle="#c8102e";rr(cx-46,top+10,92,22,4);ctx.fill();text("CD CUPBOARD",cx,top+26,"700 14px "+FN,"#fff","center");
    ctx.strokeStyle="#1f9a5a";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x+6,top+h-8);for(let k=0;k<=8;k++)ctx.lineTo(x+6+k*15,top+h-8-(k%2)*5);ctx.stroke();   // a bit of tinsel
  }
  if(S.flash[i]>0){ctx.globalAlpha=Math.min(.55,S.flash[i]);ctx.fillStyle=S.flashC[i];rr(x-4,top-8,w+8,h+14,10);ctx.fill();ctx.globalAlpha=1}
  ctx.restore();
  const ky=top+h+14;ctx.fillStyle="#fff";rr(cx-16,ky,32,28,6);ctx.fill();ctx.strokeStyle="#8fa3b1";ctx.lineWidth=2;rr(cx-16,ky,32,28,6);ctx.stroke();
  text(b.k,cx,ky+21,"700 19px "+FB,"#13233f","center");text(b.n,cx,ky+46,"700 14px "+FB,"#2c3d4a","center");
}
function hud(){
  ctx.fillStyle="rgba(15,92,85,.95)";ctx.fillRect(0,0,W,42);
  text("LEVEL "+S.lvl,16,17,"600 11px "+FB,"#bfeee6");text(S.lvl>=3?(LEVELS[Math.min(S.lvl,5)]):S.lvl===2?"Faster belt":"Easy start",16,36,"700 17px "+FN,"#fff");
  text("SCORE",W/2-60,17,"600 11px "+FB,"#bfeee6","center");text(S.score.toLocaleString("en-GB"),W/2-60,37,"700 22px "+FN,"#fff","center");
  if(S.combo>=5){text("x"+Math.min(5,1+Math.floor(S.combo/5)),W/2+10,37,"700 20px "+FN,"#ffd66b","left")}
  text("ERRORS",W-130,17,"600 11px "+FB,"#bfeee6","center");text(String(S.bad),W-130,38,"700 22px "+FN,S.bad?"#ffb3bd":"#fff","center");
  const full=Math.min(1,S.slips.length/5);text("QUEUE",W-48,17,"600 11px "+FB,"#bfeee6","center");
  ctx.fillStyle="rgba(255,255,255,.2)";rr(W-76,24,56,10,5);ctx.fill();ctx.fillStyle=full>.8?"#ff3b4d":full>.55?"#ffb020":"#ffd66b";rr(W-76,24,Math.max(6,56*full),10,5);ctx.fill();
}
function draw(){
  ctx.save();if(S.shake>0)ctx.translate((Math.random()-.5)*S.shake*10,(Math.random()-.5)*S.shake*8);
  room();belt();
  const fr=front();
  S.slips.forEach(s=>slip(s,s.x,s.y,1,1,s===fr));
  [0,1,2].forEach(bin);
  S.fx.forEach(f=>{const e=f.t<.5?2*f.t*f.t:1-Math.pow(-2*f.t+2,2)/2;const x=f.from.x+(f.to-SW/2-f.from.x)*e,y=f.from.y+(270-f.from.y)*e;slip(f.s,x,y,1-.55*e,1-.6*Math.max(0,e-.6)/.4,false);
    if(!f.good){text("×",f.to,262,"700 36px "+FN,"#ff3b4d","center")}});
  hud();
  if(S.banner>0&&S.mode==="play"&&S.lvl>1){ctx.globalAlpha=Math.min(1,S.banner);ctx.fillStyle="rgba(15,92,85,.92)";rr(W/2-170,52,340,34,8);ctx.fill();text("Level "+S.lvl+": "+(LEVELS[Math.min(S.lvl,5)]||"Rush hour"),W/2,77,"700 22px "+FN,"#ffd66b","center");ctx.globalAlpha=1}
  ctx.restore();
}
var last=0;
/* ---------- 3D dispensary (three.js; the flat drawing above is the fallback if WebGL or three.js isn't available) ---------- */
let G3=null;
function hud3(){
  ctx.clearRect(0,0,W,H);hud();
  BINS.forEach((b,i)=>{const p=G3.keyPos(i),x=p[0],y=p[1];ctx.fillStyle="rgba(255,255,255,.95)";rr(x-16,y-2,32,28,6);ctx.fill();ctx.strokeStyle="#8fa3b1";ctx.lineWidth=2;rr(x-16,y-2,32,28,6);ctx.stroke();
    text(b.k,x,y+19,"700 19px "+FB,"#13233f","center")});
  if(S.banner>0&&S.mode==="play"&&S.lvl>1){ctx.globalAlpha=Math.min(1,S.banner);ctx.fillStyle="rgba(15,92,85,.92)";rr(W/2-170,52,340,34,8);ctx.fill();text("Level "+S.lvl+": "+(LEVELS[Math.min(S.lvl,5)]||"Rush hour"),W/2,77,"700 22px "+FN,"#ffd66b","center");ctx.globalAlpha=1}
}
function loadThree(cb){if(window.THREE)return cb();const sc=document.createElement("script");sc.src="vendor/three-r128.min.js?v=r128";sc.onload=cb;sc.onerror=()=>{};document.head.appendChild(sc)}
function make3D(glc){
  const T=THREE;let R;try{R=new T.WebGLRenderer({canvas:glc,antialias:true})}catch(e){return null}
  R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.outputEncoding=T.sRGBEncoding;
  const rnd=a=>a[Math.floor(Math.random()*a.length)];
  const scene=new T.Scene();scene.background=new T.Color(0xdfeaf0);scene.fog=new T.Fog(0xdfeaf0,18,34);
  const cam=new T.PerspectiveCamera(36,W/H,.1,60);cam.position.set(0,5.0,13.6);cam.lookAt(0,2.45,0);
  scene.add(new T.HemisphereLight(0xffffff,0xb9c9d3,.75));
  const sun=new T.DirectionalLight(0xfff4e0,.75);sun.position.set(-4,9,7);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-9,right:9,top:7,bottom:-3,near:1,far:30});scene.add(sun);
  const mat=(c,r=.7,m=0,o={})=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:r,metalness:m},o));
  const box=(w,h,d,m,x,y,z,cast=true)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,d),m);b.position.set(x,y,z);b.castShadow=cast;b.receiveShadow=true;return b};
  const texs=[],TS=2,ANI=R.capabilities.getMaxAnisotropy?R.capabilities.getMaxAnisotropy():4;function canvasTex(w,h,draw){const c=document.createElement("canvas");c.width=w*TS;c.height=h*TS;const x=c.getContext("2d");x.scale(TS,TS);draw(x,w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=ANI;texs.push(t);return t}
  // the room
  const fl=new T.Mesh(new T.PlaneGeometry(40,30),new T.MeshStandardMaterial({map:canvasTex(256,256,(x)=>{for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.fillStyle=(i+j)%2?"#cfd9e0":"#bccad4";x.fillRect(i*32,j*32,32,32)}}),roughness:.55}));
  fl.material.map.wrapS=fl.material.map.wrapT=T.RepeatWrapping;fl.material.map.repeat.set(10,8);fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;scene.add(fl);
  scene.add(box(40,12,.3,mat(0xe8f0f4,.9),0,6,-4.2,false));scene.add(box(40,.5,.32,mat(0x0f5c55,.6),0,.25,-4.04,false));
  // dispensary shelving with medicine boxes and tinsel
  const shelfM=mat(0xb9c9d3,.6,.2),bg=new T.BoxGeometry(1,1,1),boxCols=[0xffffff,0xe3f0ff,0xfff4e0,0xe9fbe9,0xffe9ee],stripeCols=[0x2a7fd7,0xc8102e,0x1f9a5a,0x7a4ad7,0xff8a1f],tinsel=[0xd9a42b,0xc8102e,0x1f9a5a];
  const meds=new T.InstancedMesh(bg,mat(0xffffff,.6),330),stripes=new T.InstancedMesh(bg,mat(0xffffff,.5),330),dm=new T.Object3D(),cc=new T.Color();let mi=0;meds.castShadow=true;
  for(const bx of[-7.4,0,7.4])for(let r=0;r<3;r++){const y=2.6+r*1.05;scene.add(box(6.6,.08,.9,shelfM,bx,y,-3.6,false));
    let x=bx-3.15;while(x<bx+3.05&&mi<330){const w=.22+Math.random()*.18,h=.3+Math.random()*.4;dm.position.set(x+w/2,y+.04+h/2,-3.45);dm.scale.set(w,h,.5);dm.updateMatrix();meds.setMatrixAt(mi,dm.matrix);meds.setColorAt(mi,cc.set(rnd(boxCols)));
      dm.position.set(x+w/2,y+.04+h*.78,-3.198);dm.scale.set(w*.98,h*.12,.01);dm.updateMatrix();stripes.setMatrixAt(mi,dm.matrix);stripes.setColorAt(mi,cc.set(rnd(stripeCols)));mi++;x+=w+.03}
    const pts=[];for(let k=0;k<=24;k++){const u=k/24;pts.push(new T.Vector3(bx-3.2+u*6.4,y-.05-Math.abs(Math.sin(u*Math.PI*3))*.18,-3.1))}
    scene.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),60,.045,6),mat(tinsel[r%3],.25,.8,{emissive:tinsel[r%3],emissiveIntensity:.15})))}
  meds.count=stripes.count=mi;scene.add(meds,stripes);
  const sign=new T.Mesh(new T.PlaneGeometry(4.2,1.05),new T.MeshBasicMaterial({map:canvasTex(840,210,(x,w,h)=>{x.fillStyle="#0f5c55";x.fillRect(0,0,w,h);x.strokeStyle="#d9a42b";x.lineWidth=10;x.strokeRect(10,10,w-20,h-20);
    x.fillStyle="#fff";x.font="700 104px "+FX;x.textAlign="center";x.fillText("Dispensary",w/2,128);x.font="700 30px "+FB;x.fillStyle="#9ff0e2";x.fillText("CHRISTMAS RUSH",w/2,178)})}));sign.position.set(0,5.65,-3.9);sign.scale.setScalar(.8);scene.add(sign);
  // ED&G(TM) branding: one badge, on the belt housing (none on the walls)
  function edgMark(x,w,h,big){const nav="#1a2744";x.fillStyle=nav;x.beginPath();x.roundRect(0,0,w,h,big*.25);x.fill();
    const fs=big;x.textBaseline="alphabetic";x.font="800 "+fs+"px 'Segoe UI',Arial,sans-serif";const a=x.measureText("ED").width,b=x.measureText("&").width,c=x.measureText("G").width;x.font="700 "+fs*.42+"px 'Segoe UI',Arial,sans-serif";const d=x.measureText("\u2122").width;
    let px=(w-(a+b+c+d+fs*.04))/2;const py=h*.5+fs*.34;x.font="800 "+fs+"px 'Segoe UI',Arial,sans-serif";x.fillStyle="#fff";x.fillText("ED",px,py);px+=a;x.fillStyle="#5fd4de";x.fillText("&",px,py);px+=b;x.fillStyle="#fff";x.fillText("G",px,py);px+=c+fs*.04;
    x.font="700 "+fs*.42+"px 'Segoe UI',Arial,sans-serif";x.fillText("\u2122",px,py-fs*.5);
    const rw=w*.7,rx=(w-rw)/2,ry=h-fs*.22;["#7fd3da","#12a0ad","#4caf50"].forEach((col,i)=>{x.fillStyle=col;x.fillRect(rx+i*rw/3,ry,rw/3,fs*.07)})}
  { const tree=new T.Group();tree.position.set(-9.6,0,0);for(let k=0;k<4;k++){const c=new T.Mesh(new T.ConeGeometry(1.5-k*.32,1.4,10),mat(0x1f6b45,.8));c.position.y=1.1+k*.75;c.castShadow=true;tree.add(c)}
    tree.add(box(.3,.7,.3,mat(0x6b4325),0,.35,0));const star=new T.Mesh(new T.OctahedronGeometry(.25),mat(0xffd34d,.3,.6,{emissive:0xffc84a,emissiveIntensity:.8}));star.position.y=4.1;tree.add(star);
    for(let k=0;k<14;k++){const a=k*2.4,h=.7+(k%7)*.45,r=1.35-(h-.7)*.33,o=new T.Mesh(new T.SphereGeometry(.11,10,8),mat([0xc8102e,0xd9a42b,0x2a7fd7][k%3],.3,.5));o.position.set(Math.cos(a)*r,h+.3,Math.sin(a)*r);tree.add(o)}
    [[.9,.5,0xc8102e],[-.8,.4,0x2a7fd7],[.2,.35,0xd9a42b]].forEach(([x,q,c])=>{tree.add(box(q*1.4,q,q,mat(c,.6),x,q/2,1.2));tree.add(box(q*1.42,q*1.02,.08,mat(0xffffff,.5),x,q/2,1.2))});scene.add(tree)}
  // the raised dispensing belt; it runs on past the left edge so prescriptions arrive out of sight
  const BY3=2.35,BZ=-1.6,BL=12.6,EXT=9,BX0=-EXT/2;
  const beltTex=canvasTex(256,64,(x,w,h)=>{x.fillStyle="#2c3640";x.fillRect(0,0,w,h);x.fillStyle="#3a4652";for(let i=0;i<8;i++)x.fillRect(i*32,0,6,h)});beltTex.wrapS=T.RepeatWrapping;beltTex.repeat.set(17,1);
  const belt=new T.Mesh(new T.PlaneGeometry(BL+EXT,1.5),new T.MeshStandardMaterial({map:beltTex,roughness:.9}));belt.rotation.x=-Math.PI/2;belt.position.set(BX0,BY3+.01,BZ);belt.receiveShadow=true;scene.add(belt);
  scene.add(box(BL+EXT+.4,.45,1.7,mat(0x5b6b78,.5,.4),BX0,BY3-.23,BZ));
  const candy=canvasTex(256,16,(x,w,h)=>{for(let i=0;i<16;i++){x.fillStyle=i%2?"#ffffff":"#c8102e";x.fillRect(i*16,0,16,h)}});candy.wrapS=T.RepeatWrapping;candy.repeat.set(14,1);
  [-1,1].forEach(k=>{const rl=new T.Mesh(new T.BoxGeometry(BL+EXT+.4,.14,.1),new T.MeshStandardMaterial({map:candy,roughness:.4}));rl.position.set(BX0,BY3+.1,BZ+k*.8);rl.castShadow=true;scene.add(rl)});
  { const badge=new T.Mesh(new T.PlaneGeometry(1.3,.38),new T.MeshBasicMaterial({map:canvasTex(260,76,(x,w,h)=>edgMark(x,w,h,40))}));badge.position.set(0,BY3-.23,BZ+.86);scene.add(badge)}
  { const rl=new T.Mesh(new T.CylinderGeometry(.25,.25,1.55,18),mat(0x8d99a6,.3,.7));rl.rotation.x=Math.PI/2;rl.position.set(BL/2+.05,BY3-.22,BZ);scene.add(rl)}
  for(const x of[-13,-9.3,-5.6,-1.9,1.9,5.6])scene.add(box(.18,BY3-.45,.18,mat(0x5b6b78,.5,.4),x,(BY3-.45)/2,BZ));
  const bulbs=[],bcol=[0xff4d6d,0xffd34d,0x2a9df4,0x25c26e],bgeo=new T.SphereGeometry(.07,10,8);
  for(let i=0;i<44;i++){const b=new T.Mesh(bgeo,new T.MeshBasicMaterial({color:bcol[i%4]}));b.position.set(-6.4+i*.3,2.02-Math.abs(Math.sin(i*.5))*.14,-.75);scene.add(b);bulbs.push(b)}
  const wx=gx=>-BL/2+.25+(gx+SW/2)/640*BL;
  // prescription bags with a label
  const bagM=mat(0xfbfaf6,.85),bagG=new T.BoxGeometry(1,.72,.5),foldG=new T.BoxGeometry(1,.12,.3),SC=1.5;
  function makeBag(sl){const g=new T.Group(),b=new T.Mesh(bagG,bagM);b.castShadow=true;b.position.y=.36;g.add(b);const f=new T.Mesh(foldG,mat(0xeeeae0,.9));f.position.y=.78;f.castShadow=true;g.add(f);
    const tx=canvasTex(320,220,(x,w,h)=>{x.fillStyle="#fff";x.fillRect(0,0,w,h);x.fillStyle="#0f5c55";x.fillRect(0,0,w,40);x.fillStyle="#fff";x.font="700 24px "+FB;x.fillText("\u211e PRESCRIPTION",14,29);x.textAlign="right";x.fillText("Qty "+sl.qty,w-14,29);x.textAlign="left";
      const [dn,fm]=parts(sl.n);let fs=54,lines=[];const fit=()=>{x.font="700 "+fs+"px "+FN;lines=[];let cur="";for(const q of dn.split(" ")){const tr=cur?cur+" "+q:q;if(x.measureText(tr).width<w-40)cur=tr;else{if(cur)lines.push(cur);cur=q}}lines.push(cur)};
      fit();while((lines.length>2||lines.some(l=>x.measureText(l).width>w-40))&&fs>24){fs-=2;fit()}x.fillStyle="#13233f";lines.forEach((l,k)=>x.fillText(l,14,92+k*(fs+2)-(lines.length>1?12:0)));
      let f2=24;x.font="500 "+f2+"px "+FB;while(x.measureText(fm).width>w-40&&f2>14){f2--;x.font="500 "+f2+"px "+FB}x.fillStyle="#5b6b78";x.fillText(fm,14,h-22);
      x.fillStyle="#c8102e";x.fillRect(w-26,40,8,h-40);x.fillStyle="#1f9a5a";x.fillRect(w-14,40,8,h-40)});
    const lb=new T.Mesh(new T.PlaneGeometry(.92,.63),new T.MeshStandardMaterial({map:tx,roughness:.7}));lb.position.set(0,.37,.252);g.add(lb);
    const ring=new T.Mesh(new T.BoxGeometry(1.1,.82,.6),new T.MeshBasicMaterial({color:0xff8a1f,transparent:true,opacity:0,depthWrite:false}));ring.position.y=.38;g.add(ring);
    g.userData={ring,tex:tx};g.scale.setScalar(SC);scene.add(g);return g}
  // storage: fridge, ambient tote, CD cupboard
  const ST=[],SX=[-3.9,0,3.9],SZ=1.3;
  function cabinet(g,w,h,d,m){const t=.08;[[w,h,t,0,h/2,-d/2+t/2],[t,h,d,-w/2+t/2,h/2,0],[t,h,d,w/2-t/2,h/2,0],[w,t,d,0,h-t/2,0],[w,.22,d,0,.11,0]].forEach(a=>g.add(box(a[0],a[1],a[2],m,a[3],a[4],a[5])))}
  const labelPlane=(w,h,cw,chh,bgc,fg,txt,fs)=>new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:canvasTex(cw,chh,(x,W2,H2)=>{x.fillStyle=bgc;x.fillRect(0,0,W2,H2);x.fillStyle=fg;x.font="700 "+fs+"px "+FN;x.textAlign="center";x.fillText(txt,W2/2,H2*.72)})}));
  { const g=new T.Group();g.position.set(SX[0],0,SZ);cabinet(g,2.3,2.25,1.3,mat(0xeef3f7,.35,.1));
    g.add(box(2.1,1.95,.04,mat(0xbfe2ff,.4,0,{emissive:0x7cc4ff,emissiveIntensity:.6}),0,1.15,-.55,false));
    for(let k=0;k<3;k++){g.add(box(1.9,.04,.5,mat(0xdde8f0,.3,.3),0,.55+k*.5,.35,false));for(let j=0;j<6;j++)g.add(box(.18,.28,.22,mat(rnd([0xffffff,0xe3f0ff,0xfff4e0]),.6),-.8+j*.32,.71+k*.5,.4))}
    const door=new T.Group();door.position.set(-1.12,0,.66);g.add(door);
    const glass=new T.Mesh(new T.BoxGeometry(2.2,1.95,.06),new T.MeshStandardMaterial({color:0xcfeaff,roughness:.1,metalness:.1,transparent:true,opacity:.38}));glass.position.set(1.1,1.2,0);door.add(glass);
    door.add(box(2.24,.1,.08,mat(0xdde5ec,.3,.4),1.12,.2,0));door.add(box(2.24,.1,.08,mat(0xdde5ec,.3,.4),1.12,2.2,0));door.add(box(.08,.9,.12,mat(0x8d99a6,.3,.7),2.05,1.2,.07));
    const disp=new T.Mesh(new T.PlaneGeometry(.9,.26),new T.MeshBasicMaterial({map:canvasTex(180,52,(x,w,h)=>{x.fillStyle="#13233f";x.fillRect(0,0,w,h);x.fillStyle="#7dff8a";x.font="700 34px "+FN;x.textAlign="center";x.fillText("4.2\u00b0C",w/2,38)})}));disp.position.set(.6,2.36,.66);g.add(disp);
    g.add(box(2.34,.34,1.32,mat(0x2a7fd7,.5),0,2.4,0));const lab=labelPlane(1,.24,250,60,"#2a7fd7","#fff","COLD STORE",34);lab.position.set(-.55,2.4,.665);g.add(lab);
    scene.add(g);ST.push({g,door,open:0,mouth:new T.Vector3(SX[0],1.4,SZ+.2)}) }
  { const g=new T.Group();g.position.set(SX[1],0,SZ);g.add(box(2.6,.5,1.5,mat(0xb9c9d3,.6,.2),0,.25,0));const tm=mat(0x1f9a5a,.55),w=2.3,h=1,d=1.3,t=.08;
    [[w,h,t,0,.5+h/2,d/2],[w,h,t,0,.5+h/2,-d/2],[t,h,d,-w/2,.5+h/2,0],[t,h,d,w/2,.5+h/2,0],[w,t,d,0,.54,0]].forEach(a=>g.add(box(a[0],a[1],a[2],tm,a[3],a[4],a[5])));
    for(let k=0;k<3;k++)g.add(box(2.1,.05,.02,mat(0x126b3d,.6),0,.75+k*.25,d/2+.05,false));
    for(let k=0;k<5;k++){const b=box(.55,.6,.35,bagM,-.8+k*.4,.95+(k%2)*.08,-.1+(k%2)*.2);b.rotation.z=(k-2)*.08;g.add(b)}
    const lab=labelPlane(1.3,.34,260,68,"#ffffff","#126b3d","AMBIENT",48);lab.position.set(0,1.05,d/2+.06);g.add(lab);
    const pts=[];for(let k=0;k<=16;k++)pts.push(new T.Vector3(-w/2+k*w/16,1.52-Math.abs(Math.sin(k*.8))*.06,d/2+.04));g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),40,.05,6),mat(0xd9a42b,.25,.8,{emissive:0xd9a42b,emissiveIntensity:.2})));
    scene.add(g);ST.push({g,door:null,open:0,mouth:new T.Vector3(SX[1],1.6,SZ)}) }
  { const g=new T.Group();g.position.set(SX[2],0,SZ);const steel=mat(0xaeb8c2,.35,.75);cabinet(g,2.3,2.25,1.2,steel);g.add(box(2.1,1.95,.04,mat(0x3c4650,.7),0,1.15,-.5,false));
    for(let k=0;k<3;k++){g.add(box(1.9,.04,.5,mat(0x8d99a6,.4,.5),0,.55+k*.55,.3,false));for(let j=0;j<4;j++)g.add(box(.3,.3,.3,mat(rnd([0xffffff,0xfff4e0]),.6),-.6+j*.4,.72+k*.55,.35))}
    const door=new T.Group();door.position.set(1.15,0,.62);g.add(door);door.add(box(2.3,2.2,.07,steel,-1.15,1.13,0));door.add(box(.08,.5,.1,mat(0x3c4650,.4,.6),-2,1.15,.06));
    const lock=new T.Group();lock.position.set(-1.9,.82,.1);lock.add(box(.28,.24,.1,mat(0xd9a42b,.3,.8),0,0,0));const sh=new T.Mesh(new T.TorusGeometry(.1,.025,8,16,Math.PI),mat(0xb7bec6,.2,.9));sh.position.y=.12;lock.add(sh);door.add(lock);
    const lab=labelPlane(1.5,.38,300,76,"#c8102e","#fff","CD CUPBOARD",36);lab.position.set(-1.15,1.85,.045);door.add(lab);
    const pts=[];for(let k=0;k<=16;k++)pts.push(new T.Vector3(-1.15+k*2.3/16,2.26-Math.abs(Math.sin(k*.8))*.07,.62));g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),40,.05,6),mat(0x1f9a5a,.25,.8,{emissive:0x1f9a5a,emissiveIntensity:.2})));
    scene.add(g);ST.push({g,door,open:0,mouth:new T.Vector3(SX[2],1.4,SZ+.2),cd:true}) }
  ST.forEach((st,i)=>{const m=new T.Mesh(new T.CircleGeometry(1.7,32),new T.MeshBasicMaterial({color:0x27c26a,transparent:true,opacity:0,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(SX[i],.02,SZ+.2);scene.add(m);st.glow=m;st.prevF=0});
  // sparkles for right answers
  const NP=120,pg=new T.BufferGeometry(),pp=new Float32Array(NP*3),pv=[];pg.setAttribute("position",new T.BufferAttribute(pp,3));scene.add(new T.Points(pg,new T.PointsMaterial({color:0xffe28a,size:.13,transparent:true,opacity:.95,depthWrite:false})));
  for(let i=0;i<NP;i++){pv.push({life:0,v:new T.Vector3()});pp[i*3+1]=-10}
  function burst(p){let n=0;for(let i=0;i<NP&&n<30;i++)if(pv[i].life<=0){pv[i].life=.8+Math.random()*.4;pv[i].v.set((Math.random()-.5)*4,2+Math.random()*3,(Math.random()-.5)*2);pp.set([p.x,p.y,p.z],i*3);n++}}
  const objs=new Map();   // slip id -> bag
  function bag(sl){let o=objs.get(sl.id);if(!o){o=makeBag(sl);objs.set(sl.id,o)}return o}
  function frame(dt){
    beltTex.offset.x=-((S.t*speed()/640*BL/((BL+EXT)/17))%1);
    const fr=front(),live=new Set();
    S.slips.forEach(sl=>{const o=bag(sl);live.add(sl.id);o.position.set(wx(sl.x),BY3,BZ+.1);o.rotation.set(0,0,0);o.scale.setScalar(SC);o.userData.ring.material.opacity=sl===fr&&seen(sl.x)&&S.mode==="play"?.35+.2*Math.sin(S.t*8):0});
    S.fx.forEach(f=>{const o=bag(f.s);live.add(f.s.id);const bi=BINS.findIndex(b=>b.x===f.to),st=ST[bi],from=new T.Vector3(wx(f.from.x),BY3,BZ+.1),e=f.t<.5?2*f.t*f.t:1-Math.pow(-2*f.t+2,2)/2;
      const p=from.lerp(st.mouth,e);p.y+=Math.sin(e*Math.PI)*1.6;o.position.copy(p);o.rotation.set(e*1.2,e*(f.good?2:5),0);o.scale.setScalar(SC*(1-.45*e));o.userData.ring.material.opacity=0;
      if(!f.landed&&f.t>.9){f.landed=true;if(f.good)burst(st.mouth);else st.shake=.4}});
    objs.forEach((o,id)=>{if(!live.has(id)){scene.remove(o);o.userData.tex.dispose();objs.delete(id)}});
    ST.forEach((st,i)=>{const fv=S.flash[i]||0;if(fv>st.prevF+.2&&st.door)st.open=1;st.prevF=fv;st.open=Math.max(0,st.open-dt*1.4);const a=Math.sin(Math.min(1,st.open*1.6)*Math.PI/2);
      if(st.door)st.door.rotation.y=st.cd?a*1.3:-a*1.3;st.glow.material.color.set(S.flashC[i]||"#27c26a");st.glow.material.opacity=Math.min(.55,fv*1.1);
      st.shake=Math.max(0,(st.shake||0)-dt);st.g.position.x=SX[i]+(st.shake?(Math.random()-.5)*.12:0)});
    for(let i=0;i<NP;i++){const q=pv[i];if(q.life<=0)continue;q.life-=dt;q.v.y-=6*dt;pp[i*3]+=q.v.x*dt;pp[i*3+1]+=q.v.y*dt;pp[i*3+2]+=q.v.z*dt;if(q.life<=0)pp[i*3+1]=-10}pg.attributes.position.needsUpdate=true;
    bulbs.forEach((b,i)=>{b.visible=((Math.floor(S.t*3)+i)%4)!==0});
    R.render(scene,cam);
  }
  function resize(){const r=glc.getBoundingClientRect();if(!r.width)return;R.setPixelRatio(Math.min(window.devicePixelRatio||1,2.5));R.setSize(r.width,r.height,false);cam.aspect=r.width/r.height;cam.updateProjectionMatrix()}
  const v3=new T.Vector3();
  function seen(gx){v3.set(wx(gx)+.5*SC,BY3+.4*SC,BZ+.1).project(cam);return v3.x>-1}   // the bag's leading edge is in view
  function keyPos(i){v3.set(SX[i],0,SZ+1.2).project(cam);return[(v3.x+1)/2*W,(1-v3.y)/2*H]}
  function dispose(){objs.forEach(o=>scene.remove(o));texs.forEach(t=>t.dispose());scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()});try{R.dispose();R.forceContextLoss()}catch(e){}}
  resize();return{frame,resize,keyPos,seen,dispose};
}
function loop(ts){if(closed)return;const dt=Math.min(.05,(ts-last)/1000||0);last=ts;if(S.mode==="play")update(dt);else S.t+=dt;if(G3){try{G3.frame(dt);hud3()}catch(e){G3=null;draw()}}else draw();raf=requestAnimationFrame(loop)}

/* ---------- sound (synthesised in the browser, no files) ----------
   Music: the "Sugar plum" arrangement (Nutcracker colours: celesta tune, plucked strings, bassoon bass, a flute answering
   the second time round) of traditional carols long out of copyright: Deck the Halls, Jingle Bells, We Wish You a Merry
   Christmas. The tempo lifts a little with each level. Sound effects for right, wrong, level up, start and game over. */
const AU=(function(){
  let ac=null,master,timer=0,muted=false,on=false,dry,wet,lvl=1,piece=null,p0=0,ei=0,order=0,nz=null;
  try{muted=localStorage.getItem("gdSound")==="0"}catch(e){}
  const hz=m=>440*Math.pow(2,(m-69)/12);
  const SEMI={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
  const midi=n=>{const m=/^([A-G])([#b]?)(\d)$/.exec(n);return SEMI[m[1]]+(m[2]==="#"?1:m[2]==="b"?-1:0)+(+m[3]+1)*12};
  const line=s=>s.trim().split(/\s+/).map(t=>{const[n,b]=t.split(":");return[midi(n),+(b||1)]});
  const CH={C:["C3","C4","E4","G4"],F:["F2","C4","F4","A4"],G:["G2","B3","D4","G4"],G7:["G2","B3","D4","F4"],D7:["D3","C4","D4","F#4"],E7:["E3","B3","D4","G#4"],Am:["A2","C4","E4","A4"]};
  for(const k in CH)CH[k]=CH[k].map(midi);
  const SONG={
    deck:{name:"Deck the Halls",bpm:112,bar:4,off:0,tune:line("G5:1.5 F5:.5 E5 D5 C5 D5 E5 C5 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5 B4 C5:2 G5:1.5 F5:.5 E5 D5 C5 D5 E5 C5 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5 B4 C5:2 D5:1.5 E5:.5 F5 D5 E5:1.5 F5:.5 G5 D5 E5:.5 F#5:.5 G5 A5:.5 B5:.5 C6 B5 A5 G5:2 G5:1.5 F5:.5 E5 D5 C5 D5 E5 C5 A5:.5 A5:.5 A5:.5 A5:.5 G5:1.5 F5:.5 E5 D5 C5:2"),
      ch:[["C",4],["G7",2],["C",2],["G7",4],["C",1],["G7",1],["C",2],["C",4],["G7",2],["C",2],["G7",4],["C",1],["G7",1],["C",2],["G",4],["G",4],["D7",2],["G",2],["D7",2],["G",2],["C",4],["C",2],["G7",1],["C",1],["F",2],["C",2],["G7",2],["C",2]]},
    jingle:{name:"Jingle Bells",bpm:120,bar:4,off:0,tune:line("E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5 D5 E5:4 F5 F5 F5 F5 F5 E5 E5 E5:.5 E5:.5 E5 D5 D5 E5 D5:2 G5:2 E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5 D5 E5:4 F5 F5 F5 F5 F5 E5 E5 E5:.5 E5:.5 G5 G5 F5 D5 C5:4"),
      ch:[["C",4],["C",4],["C",4],["C",4],["F",4],["C",4],["D7",4],["G7",4],["C",4],["C",4],["C",4],["C",4],["F",4],["C",4],["G7",4],["C",4]]},
    wish:{name:"We Wish You a Merry Christmas",bpm:108,bar:3,off:1,reps:2,tune:line("G4 C5 C5:.5 D5:.5 C5:.5 B4:.5 A4 A4 A4 D5 D5:.5 E5:.5 D5:.5 C5:.5 B4 G4 G4 E5 E5:.5 F5:.5 E5:.5 D5:.5 C5 A4 G4:.5 G4:.5 A4 D5 B4 C5:2"),
      ch:[["C",1],["C",3],["F",3],["D7",3],["G",3],["E7",3],["Am",3],["F",1.5],["G7",1.5],["C",2]]}
  };
  const PLAY=["deck","jingle","wish"];
  // a voice: dry plus a little hall echo
  function voice(t,vol,a,hold,rel,send){const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+a);if(hold>0)g.gain.setValueAtTime(vol,t+a+hold);g.gain.exponentialRampToValueAtTime(.0004,t+a+Math.max(hold,0)+rel);
    g.connect(dry);const sg=ac.createGain();sg.gain.value=send;g.connect(sg);sg.connect(wet);return[g,t+a+Math.max(hold,0)+rel+.05]}
  const osc=(type,f,t,end,dest,det=0)=>{const o=ac.createOscillator();o.type=type;o.frequency.value=f;o.detune.value=det;o.connect(dest);o.start(t);o.stop(end);return o};
  const filt=(type,f,q,dest)=>{const x=ac.createBiquadFilter();x.type=type;x.frequency.value=f;x.Q.value=q;x.connect(dest);return x};
  const I={
    celesta(f,t,v){const[g,end]=voice(t,v,.003,0,1.8,.6);osc("sine",f,t,end,g);const[h,e2]=voice(t,v*.35,.002,0,.35,.5);osc("sine",f*4,t,e2,h);const[k,e3]=voice(t,v*.2,.002,0,.8,.5);osc("sine",f*2,t,e3,k)},
    flute(f,t,d,v){const[g,end]=voice(t,v,.07,d*.85,.25,.45);const o=osc("sine",f,t,end,g);const lfo=ac.createOscillator(),lg=ac.createGain();lfo.frequency.value=5.2;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(9,t+.35);lfo.connect(lg);lg.connect(o.detune);lfo.start(t);lfo.stop(end)},
    pizz(f,t,v){const[g,end]=voice(t,v,.005,0,.45,.3);osc("triangle",f,t,end,g);osc("sine",f,t,end,g)},
    bassoon(f,t,d,v){const[g,end]=voice(t,v,.02,d*.45,.12,.25);osc("square",f,t,end,filt("bandpass",520,1.4,g));osc("sine",f,t,end,g)}
  };
  function build(key){const S=SONG[key],b=S.bar,reps=S.reps||1,len=S.ch.reduce((a,c)=>a+c[1],0),ev=[];let t=0;
    ev.push({t:0,k:"chord",c:"C",d:b*2});t=b*2;
    [0,1].forEach(pass=>{for(let r=0;r<reps;r++){let x=t;S.ch.forEach(([c,d])=>{ev.push({t:x,k:"chord",c,d});x+=d});x=t;S.tune.forEach(([m,d])=>{ev.push({t:x,k:"lead",m,d,pass});x+=d});t+=len}});
    ev.push({t,k:"chord",c:"G7",d:b});t+=b;ev.push({t,k:"chord",c:"C",d:b*2,end:true});ev.push({t,k:"lead",m:72,d:b*2,pass:1});t+=b*2;
    ev.sort((x,y)=>x.t-y.t);return{bpm:S.bpm*.98,bar:b,off:S.off,len:t,ev}}
  function play(e,t,q){
    if(e.k==="lead"){const f=hz(e.m);I.celesta(f*2,t,.12);if(e.pass)I.flute(f,t,e.d*q,.07);return}
    const v=CH[e.c],fs=v.slice(1).map(hz),root=hz(v[0]);
    for(let x=e.t;x<e.t+e.d-1e-6;x+=1){const tt=p0+(x-e.t)*q+(t-p0),p=((x-piece.off)%piece.bar+piece.bar)%piece.bar,strong=p===0||(piece.bar===4&&p===2);
      if(strong)I.bassoon(p===0?root:root*1.5,tt,q*.5,.1);else I.pizz(fs[Math.floor(x)%fs.length]*2,tt,.07)}
  }
  function begin(t){piece=build(PLAY[order%PLAY.length]);piece.q=60/(piece.bpm*Math.min(1.3,1+(lvl-1)*.05));order++;p0=t;ei=0}   // the tempo for the next carol follows the level
  function sched(){
    if(!ac||!on||!piece)return;const q=piece.q,ahead=ac.currentTime+.4;
    while(ei<piece.ev.length&&p0+piece.ev[ei].t*q<ahead){const e=piece.ev[ei++];play(e,p0+e.t*q,q)}
    if(ac.currentTime>p0+piece.len*q-.3)begin(p0+piece.len*q+.8);
  }
  function tone(type,f,t,dur,vol,to){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.02)}
  function burst(t,dur,vol,f0,f1){if(!nz){const n=ac.sampleRate,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;nz=b}const s=ac.createBufferSource();s.buffer=nz;const f=ac.createBiquadFilter();f.type="bandpass";f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);const g=ac.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f);f.connect(g);g.connect(master);s.start(t);s.stop(t+dur+.02)}
  return{
    start(){if(ac)return;try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){ac=null;return}
      master=ac.createGain();master.gain.value=muted?0:.5;const comp=ac.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=3;master.connect(comp);comp.connect(ac.destination);
      dry=ac.createGain();dry.gain.value=.65;dry.connect(master);const rev=ac.createConvolver(),len=ac.sampleRate*2.4,ir=ac.createBuffer(2,len,ac.sampleRate);
      for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6)}rev.buffer=ir;wet=ac.createGain();wet.gain.value=.65;wet.connect(rev);rev.connect(master);
      if(ac.state==="suspended")ac.resume().catch(()=>{});on=true;order=0;begin(ac.currentTime+.15);timer=setInterval(sched,100)},
    stop(){on=false;clearInterval(timer);try{if(ac)ac.close()}catch(e){}ac=null;nz=null;piece=null},
    resume(){if(ac&&ac.state==="suspended")ac.resume().catch(()=>{})},
    setMuted(m){muted=m;try{localStorage.setItem("gdSound",m?"0":"1")}catch(e){}if(ac)master.gain.setTargetAtTime(m?0:.5,ac.currentTime,.03)},
    isMuted(){return muted},
    tempo(l){lvl=l||1},
    ok(c){if(!ac)return;const t=ac.currentTime;tone("triangle",hz(79+Math.min(c,10)),t,.1,.22);tone("triangle",hz(86+Math.min(c,10)),t+.05,.12,.18)},
    bad(){if(!ac)return;const t=ac.currentTime;tone("sawtooth",160,t,.3,.25,60);burst(t,.18,.3,2500,300)},
    level(){if(!ac)return;const t=ac.currentTime;[72,76,79,84].forEach((n,i)=>tone("triangle",hz(n),t+i*.08,.2,.25))},
    go(){if(!ac)return;const t=ac.currentTime;tone("square",hz(72),t,.1,.12);tone("square",hz(79),t+.09,.16,.12)},
    over(){if(!ac)return;const t=ac.currentTime;[67,64,60,55].forEach((n,i)=>tone("sawtooth",hz(n),t+i*.2,.35,.16))},
  };
})();

/* ---------- shared weekly high scores ---------- */
function sendScore(){
  if(S.score>0&&typeof sb!=="undefined"){try{Promise.resolve(sb.rpc("submit_dash_score",{p_score:S.score,p_level:Math.min(S.lvl,99),p_ok:S.ok})).then(()=>{if(root&&!$("#ovEnd").hidden)board($("#eBoard"))}).catch(()=>{})}catch(e){}}
}
function board(el){
  if(!el||typeof sb==="undefined")return;
  try{Promise.resolve(sb.rpc("get_dash_weekly",{p_weeks_ago:0})).then(r=>{
    const rows=(r&&r.data)||[];el.textContent="";if(!rows.length)return;
    const h=document.createElement("div");h.className="edh";h.textContent="This week's best";el.appendChild(h);
    rows.slice(0,5).forEach(x=>{const d=document.createElement("div");d.className="edr"+(x.is_me?" me":"");
      const a=document.createElement("span");a.textContent=x.rank+". "+x.display_name;const b=document.createElement("b");b.textContent=Number(x.score).toLocaleString("en-GB");d.appendChild(a);d.appendChild(b);el.appendChild(d)});
  }).catch(()=>{})}catch(e){}
}

/* ---------- input: arrow keys only (Esc leaves the game) ---------- */
function advance(){
  AU.resume();
  if(S.mode==="menu"||S.mode==="over"){$("#ovStart").hidden=true;$("#ovEnd").hidden=true;reset();AU.go();try{window.__xmasGameStart&&window.__xmasGameStart("grotto")}catch(e){}}
  else if(S.mode==="pause")S.mode="play";
}
function kd(e){
  if(e.key==="Escape"){e.preventDefault();e.stopPropagation();closeGame();return}
  if(!(e.key in KEY)&&e.key!=="ArrowUp")return;e.preventDefault();e.stopPropagation();if(e.repeat)return;
  if(S.mode!=="play"){advance();return}
  if(e.key in KEY)sort(KEY[e.key]);
}
function onBlur(){if(S.mode==="play")S.mode="pause"}
// the score bar and key labels are drawn at the size they're shown on screen, so they stay sharp full screen
function fitHud(){if(!cv)return;const r=cv.getBoundingClientRect(),k=Math.max(1,(r.width||W)/W)*Math.min(window.devicePixelRatio||1,2.5);dpr=k;
  const w=Math.round(W*k),h=Math.round(H*k);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}ctx.setTransform(k,0,0,k,0,0);ctx.imageSmoothingQuality="high"}
function stopMouse(e){e.preventDefault();e.stopPropagation()}
const CSS=`#ddRoot{position:fixed;inset:0;z-index:100000;background:radial-gradient(ellipse at 50% 0%,#14324a 0,#0a1828 45%,#050a14 100%);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;font-family:'Segoe UI',Arial,sans-serif;color:#f2f7fb;--ddw:min(96vw,calc((100vh - 128px)*640/420))}
#ddRoot .ddbar{width:var(--ddw);display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:16px}
#ddRoot .ddlogo{justify-self:start;display:inline-flex;flex-direction:column;gap:5px;font:800 26px/1 'Segoe UI',Arial,sans-serif;color:#fff;letter-spacing:.01em}
#ddRoot .ddlogo i{font-style:normal;color:#5fd4de}#ddRoot .ddlogo sup{font-size:11px;font-weight:700;vertical-align:super;margin-left:1px}
#ddRoot .ddlogo::after{content:"";display:block;height:4px;width:100%;border-radius:2px;background:linear-gradient(90deg,#7fd3da 0 33.3%,#12a0ad 33.3% 66.6%,#4caf50 66.6%)}
#ddRoot .ddtitle{font:700 30px/1 'Mountains of Christmas',Georgia,serif;color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.4),0 0 22px rgba(95,212,222,.35);white-space:nowrap}
#ddRoot .ddbtns{justify-self:end;display:flex;gap:8px}
#ddRoot .ddx{display:inline-flex;align-items:center;gap:7px;height:38px;background:rgba(255,255,255,.07);color:#e3f3f8;border:1px solid rgba(255,255,255,.18);border-radius:999px;padding:0 16px;font:600 14px 'Segoe UI',Arial,sans-serif;cursor:pointer;transition:background .15s,border-color .15s}
#ddRoot .ddx:hover{background:rgba(255,255,255,.15);border-color:rgba(255,255,255,.35)}#ddRoot .ddx:focus-visible{outline:3px solid #5fd4de;outline-offset:2px}
#ddRoot .ddexit{background:#c8102e;border-color:#c8102e;color:#fff}#ddRoot .ddexit:hover{background:#a90d26;border-color:#a90d26}
#ddRoot .ddg{position:relative;width:var(--ddw);aspect-ratio:640/420;background:#0b1424;border-radius:16px;overflow:hidden;border:1px solid rgba(127,211,218,.35);box-shadow:0 0 0 1px #000,0 24px 60px -20px rgba(0,0,0,.8),0 0 50px rgba(25,195,230,.18);cursor:none;user-select:none;-webkit-user-select:none}
#ddRoot .ddkeys{width:var(--ddw);display:flex;justify-content:center;flex-wrap:wrap;gap:8px 22px;color:#9fc3d2;font-size:14px}
#ddRoot .ddkeys kbd{display:inline-flex;align-items:center;justify-content:center;min-width:26px;height:24px;margin-right:6px;padding:0 6px;border-radius:6px;background:#f2f7fb;color:#13233f;font:700 14px 'Segoe UI',Arial,sans-serif;box-shadow:0 2px 0 #8fa3b1}
@media (max-height:520px){#ddRoot .ddkeys{display:none}#ddRoot{--ddw:min(96vw,calc((100vh - 76px)*640/420))}}
#ddRoot canvas{display:block;width:100%;height:100%;pointer-events:none}#ddRoot canvas.gl3{position:absolute;inset:0;display:none}#ddRoot canvas.hud2{position:absolute;inset:0}#ddRoot .ddg.d3 canvas.gl3{display:block}
#ddRoot .ddo{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;padding:24px;background:rgba(4,10,20,.88);pointer-events:none}
#ddRoot .ddo[hidden]{display:none}
#ddRoot .ddo h3{font:700 clamp(46px,6vw,76px)/1 'Mountains of Christmas',Georgia,serif;margin:0;color:#fff;text-shadow:0 3px 0 rgba(0,0,0,.35)}
#ddRoot .ddo .fun{display:inline-block;padding:6px 12px;border-radius:999px;background:rgba(242,193,78,.16);border:1px solid rgba(242,193,78,.55);color:#ffd25a;font-weight:700}
#ddRoot .ddo p{margin:0;color:#8fb6c9;max-width:36ch}
#ddRoot .big{font:700 30px/1.1 'Arial Narrow','Roboto Condensed','Barlow Condensed',sans-serif;color:#f2f7fb}
#ddRoot .hint{display:inline-block;margin-top:6px!important;padding:10px 22px;border-radius:999px;background:#c8202f;color:#fff!important;font-weight:800;box-shadow:0 4px 0 #7a1d1d}
#ddRoot .edb{min-width:200px}
#ddRoot .edh{color:#8fb6c9;font-size:12px;letter-spacing:.08em;text-transform:uppercase;margin-bottom:4px}
#ddRoot .edr{display:flex;justify-content:space-between;gap:18px;color:#cfe3ec;font-size:14px;padding:1px 0}
#ddRoot .edr.me{color:#19c3e6}
#ddRoot .byedg{color:#e8edf7!important;font:600 14px 'Segoe UI',Arial,sans-serif;letter-spacing:.02em}#ddRoot .byedg b{font-weight:800;color:#fff}#ddRoot .byedg span{color:#5fd4de}#ddRoot .byedg sup{font-size:9px;font-weight:700}`;
function open(opts){
  if(window.__pdOpen)return;
  useDrugs(opts&&opts.drugs);
  window.__pdOpen=true;closed=false;
  Object.assign(S,{mode:"menu",slips:[],fx:[],lvl:1,done:0,ok:0,bad:0,strikes:0,score:0,combo:0,t:0,mood:"idle",moodT:0});
  const st=document.createElement("style");st.id="ddStyle";st.textContent=CSS;document.head.appendChild(st);
  root=document.createElement("div");root.id="ddRoot";root.setAttribute("role","dialog");root.setAttribute("aria-modal","true");root.setAttribute("aria-label","Dispensary Dash");
  root.innerHTML='<div class="ddbar"><span class="ddlogo" aria-label="ED&amp;G\u2122"><span>ED<i>&amp;</i>G<sup>&trade;</sup></span></span><span class="ddtitle">Dispensary Dash</span><span class="ddbtns"><button class="ddx dds" type="button">Sound on</button><button class="ddx ddexit" type="button">Exit</button></span></div><div class="ddg"><canvas class="gl3" aria-hidden="true"></canvas><canvas class="hud2" width="640" height="420"></canvas>'
    +'<div class="ddo" id="ovStart"><h3>Dispensary Dash</h3><p class="byedg">by <b>ED<span>&amp;</span>G</b><sup>&trade;</sup></p><p>It&rsquo;s the Christmas rush. Put every prescription in the right place: &larr; Cold Store, &darr; Ambient, &rarr; CD Cupboard.</p><p class="fun">Just for fun &middot; not scored</p><div class="edb" id="sBoard"></div><p class="hint">Press an arrow key to start</p></div>'
    +'<div class="ddo" id="ovEnd" hidden><h3 id="eT"></h3><p id="eP"></p><div class="big" id="eS"></div><p id="eB"></p><div class="edb" id="eBoard"></div><p class="fun">Just for fun &middot; not scored</p><p class="hint">Press an arrow key to play again</p></div></div>'
    +'<div class="ddkeys" aria-hidden="true"><span><kbd>&larr;</kbd>Cold Store</span><span><kbd>&darr;</kbd>Ambient</span><span><kbd>&rarr;</kbd>CD Cupboard</span><span><kbd>Esc</kbd>Exit</span></div>';
  const prev=document.body.style.overflow;document.body.style.overflow="hidden";document.body.appendChild(root);root._prev=prev;root._st=st;
  cv=root.querySelector("canvas.hud2");ctx=cv.getContext("2d");fitHud();root._hro=new ResizeObserver(fitHud);root._hro.observe(root.querySelector(".ddg"));
  const mb=root.querySelector(".dds");mb.textContent=AU.isMuted()?"Sound off":"Sound on";mb.addEventListener("click",()=>{AU.setMuted(!AU.isMuted());mb.textContent=AU.isMuted()?"Sound off":"Sound on";mb.blur()});
  root.querySelector(".ddexit").addEventListener("click",closeGame);
  ["mousedown","click","contextmenu","wheel","touchstart"].forEach(ev=>root.querySelector(".ddg").addEventListener(ev,stopMouse,{passive:false}));
  document.addEventListener("keydown",kd,true);window.addEventListener("blur",onBlur);
  AU.tempo(1);AU.start();board($("#sBoard"));
  last=performance.now();raf=requestAnimationFrame(loop);
  loadThree(()=>{if(closed||!root||!window.THREE)return;const g=root.querySelector("canvas.gl3");root.querySelector(".ddg").classList.add("d3");G3=make3D(g);if(!G3){root.querySelector(".ddg").classList.remove("d3");return}
    root._ro=new ResizeObserver(()=>G3&&G3.resize());root._ro.observe(g)});
}
function closeGame(){
  if(closed)return;closed=true;cancelAnimationFrame(raf);AU.stop();
  document.removeEventListener("keydown",kd,true);window.removeEventListener("blur",onBlur);
  if(G3){try{G3.dispose()}catch(e){}G3=null}
  if(root){if(root._ro)root._ro.disconnect();if(root._hro)root._hro.disconnect();document.body.style.overflow=root._prev||"";root._st.remove();root.remove();root=null}
  window.__pdOpen=false;
}
window.XmasGrotto={open,close:closeGame,timeUp:()=>{if(S.mode==="play")end("Time\u2019s up!","Five minutes of dispensing: well done.")},live:()=>(S.mode==="play"?S.score:0),builtin:()=>BUILTIN.map(d=>({name:d[0],storage:d[1],lookalike:(LASA0.find(p=>p[0]===d[0])||[])[1]||""}))};
})();
