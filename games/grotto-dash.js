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
const DRUGS=[["Adalimumab Injection",0],["Denosumab Injection",0],["Epoetin Alfa Injection",0],["Insulin Aspart (NovoRapid)",0],["Insulin Glargine (Lantus)",0],["Oxytocin 10 IU/mL Injection",0],["Semaglutide Injection Pen",0],["Tirzepatide Injection Pen",0],["Latanoprost 0.005% Multidose Eye Drops",0],["Co-amoxiclav 400 mg/57 mg per 5 mL Oral Suspension (After Mixing)",0],["Alfentanil Injection",2],["Buprenorphine Patch",2],["Dexamfetamine Tablets",2],["Diamorphine Injection",2],["Fentanyl Patch",2],["Ketamine Injection",2],["Lisdexamfetamine Capsules",2],["Methadone Oral Solution",2],["Methylphenidate Tablets",2],["Morphine Injection",2],["Oxycodone Capsules",2],["Pethidine Injection",2],["Tapentadol Tablets",2],["Temazepam Tablets",2],["Aciclovir Tablets",1],["Allopurinol Tablets",1],["Amlodipine Tablets",1],["Amoxicillin Capsules",1],["Apixaban Tablets",1],["Aspirin Dispersible Tablets",1],["Atenolol Tablets",1],["Atorvastatin Tablets",1],["Azathioprine Tablets",1],["Azithromycin Tablets",1],["Baclofen Tablets",1],["Bendroflumethiazide Tablets",1],["Bisacodyl Gastro-resistant Tablets",1],["Bisoprolol Tablets",1],["Candesartan Tablets",1],["Carbamazepine Tablets",1],["Carbimazole Tablets",1],["Carvedilol Tablets",1],["Cefalexin Capsules",1],["Cetirizine Tablets",1],["Chlorphenamine Tablets",1],["Citalopram Tablets",1],["Clarithromycin Tablets",1],["Clopidogrel Tablets",1],["Clozapine Tablets",1],["Colchicine Tablets",1],["Cyclizine Tablets",1],["Dapagliflozin Tablets",1],["Dexamethasone Tablets",1],["Digoxin Tablets",1],["Doxycycline Capsules",1],["Empagliflozin Tablets",1],["Ezetimibe Tablets",1],["Ferrous Sulfate Tablets",1],["Flucloxacillin Capsules",1],["Fluconazole Capsules",1],["Folic Acid Tablets",1],["Furosemide Tablets",1],["Glyceryl Trinitrate Sublingual Tablets",1],["Hydrocortisone Tablets",1],["Hydroxychloroquine Tablets",1],["Ibuprofen Tablets",1],["Indapamide Tablets",1],["Isosorbide Mononitrate Tablets",1],["Lamotrigine Tablets",1],["Lansoprazole Gastro-resistant Capsules",1],["Levetiracetam Tablets",1],["Levothyroxine Tablets",1],["Loperamide Capsules",1],["Loratadine Tablets",1],["Losartan Tablets",1],["Metformin Tablets",1],["Metoclopramide Tablets",1],["Metronidazole Tablets",1],["Mirtazapine Tablets",1],["Montelukast Tablets",1],["Naproxen Tablets",1],["Nitrofurantoin Capsules",1],["Olanzapine Tablets",1],["Omeprazole Gastro-resistant Capsules",1],["Ondansetron Tablets",1],["Paracetamol Tablets",1],["Penicillamine Tablets",1],["Phenoxymethylpenicillin Tablets",1],["Prednisolone Tablets",1],["Prochlorperazine Tablets",1],["Propranolol Tablets",1],["Quetiapine Tablets",1],["Ramipril Capsules",1],["Rivaroxaban Tablets",1],["Senna Tablets",1],["Sertraline Tablets",1],["Spironolactone Tablets",1],["Tamsulosin Modified-release Capsules",1],["Trimethoprim Tablets",1],["Warfarin Tablets",1],["Insulin Aspart (Fiasp)",0],["Insulin Degludec (Tresiba)",0],["Insulin Glulisine (Apidra)",0],["Insulin Lispro (Humalog)",0],["Insulin Lispro (Lyumjev)",0],["Isophane Insulin (Humulin I)",0],["Soluble Human Insulin (Humulin S)",0],["Biphasic Human Insulin (Humulin M3)",0],["Biphasic Insulin Aspart (NovoMix 30)",0],["Darbepoetin Alfa Injection",0],["Etanercept Injection",0],["Filgrastim Injection",0],["Esketamine Injection",2],["Hydromorphone Capsules",2],["Remifentanil Injection",2],["Acetazolamide Tablets",1],["Alendronic Acid Tablets",1],["Alfuzosin Tablets",1],["Amitriptyline Tablets",1],["Aripiprazole Tablets",1],["Atomoxetine Capsules",1],["Benzydamine Mouthwash",1],["Betahistine Tablets",1],["Bicalutamide Tablets",1],["Brimonidine Eye Drops",1],["Bumetanide Tablets",1],["Calcitriol Capsules",1],["Cefuroxime Tablets",1],["Celecoxib Capsules",1],["Chlorpromazine Tablets",1],["Ciprofloxacin Tablets",1],["Clindamycin Capsules",1],["Clomipramine Capsules",1],["Codeine Tablets",1],["Cyanocobalamin Tablets",1],["Dabigatran Capsules",1],["Dantrolene Capsules",1],["Desloratadine Tablets",1],["Diclofenac Gastro-resistant Tablets",1],["Dihydrocodeine Tablets",1],["Diltiazem Tablets",1],["Dipyridamole Modified-release Capsules",1],["Domperidone Tablets",1],["Donepezil Tablets",1],["Dorzolamide Eye Drops",1],["Doxazosin Tablets",1],["Duloxetine Capsules",1],["Dutasteride Capsules",1],["Edoxaban Tablets",1],["Enalapril Tablets",1],["Eplerenone Tablets",1],["Erythromycin Tablets",1],["Escitalopram Tablets",1],["Esomeprazole Gastro-resistant Tablets",1],["Ethambutol Tablets",1],["Etoricoxib Tablets",1],["Famotidine Tablets",1],["Febuxostat Tablets",1],["Felodipine MR",1],["Fenofibrate Capsules",1],["Fexofenadine Tablets",1],["Finasteride Tablets",1],["Fluoxetine Capsules",1],["Fluticasone Nasal Spray",1],["Salbutamol Inhaler",1],["Gliclazide Tablets",1],["Haloperidol Tablets",1],["Hydroxycarbamide Capsules",1],["Ibandronic Acid Tablets",1],["Irbesartan Tablets",1],["Isoniazid Tablets",1],["Ivabradine Tablets",1],["Ketoconazole Shampoo",1],["Labetalol Tablets",1],["Lacosamide Tablets",1],["Letrozole Tablets",1],["Levofloxacin Tablets",1],["Linagliptin Tablets",1],["Lisinopril Tablets",1],["Lithium Carbonate MR",1],["Lymecycline Capsules",1],["Mebeverine Tablets",1],["Melatonin MR",1],["Meloxicam Tablets",1],["Memantine Tablets",1],["Mesalazine Gastro-resistant Tablets",1],["Methotrexate Tablets",1],["Mycophenolate Mofetil Capsules",1],["Nebivolol Tablets",1],["Nicorandil Tablets",1],["Nifedipine MR",1],["Nystatin Oral Suspension",1],["Orlistat Capsules",1],["Pantoprazole Gastro-resistant Tablets",1],["Pioglitazone Tablets",1],["Pravastatin Tablets",1],["Promethazine Tablets",1],["Pyridostigmine Tablets",1],["Rosuvastatin Tablets",1],["Sitagliptin Tablets",1]];
const BYBIN=[0,1,2].map(b=>DRUGS.filter(d=>d[1]===b));
// look-alike, sound-alike names that live in different places (from level 3)
const LASA=[["Oxycodone Capsules","Oxytocin 10 IU/mL Injection"],["Hydromorphone Capsules","Hydroxychloroquine Tablets"],["Methylphenidate Tablets","Methotrexate Tablets"],["Dexamfetamine Tablets","Dexamethasone Tablets"],
  ["Esketamine Injection","Escitalopram Tablets"],["Lisdexamfetamine Capsules","Lisinopril Tablets"],["Darbepoetin Alfa Injection","Dabigatran Capsules"],["Etanercept Injection","Ethambutol Tablets"],
  ["Ketamine Injection","Ketoconazole Shampoo"],["Alfentanil Injection","Alfuzosin Tablets"],["Semaglutide Injection Pen","Sitagliptin Tablets"],["Temazepam Tablets","Tamsulosin Modified-release Capsules"],
  ["Tapentadol Tablets","Tamsulosin Modified-release Capsules"],["Pethidine Injection","Penicillamine Tablets"],["Latanoprost 0.005% Multidose Eye Drops","Brimonidine Eye Drops"],["Insulin Lispro (Humalog)","Lisinopril Tablets"],
  ["Co-amoxiclav 400 mg/57 mg per 5 mL Oral Suspension (After Mixing)","Amoxicillin Capsules"],["Remifentanil Injection","Rivaroxaban Tablets"],["Fentanyl Patch","Felodipine MR"],["Morphine Injection","Mirtazapine Tablets"]]
  .map(p=>p.map(n=>DRUGS.find(d=>d[0]===n)).filter(Boolean)).filter(p=>p.length===2&&p[0][1]!==p[1][1]);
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
function newSlip(){const it=pick();S.slips.push({n:it[0],b:it[1],x:-SW-4,y:BY+(BH-SH)/2,id:++S.seq,qty:[14,28,56,7,30,1][Math.floor(Math.random()*6)]})}
function reset(){AU.tempo(1);Object.assign(S,{mood:"idle",moodT:0,mode:"play",t:0,slips:[],fx:[],lvl:1,done:0,ok:0,bad:0,strikes:0,score:0,combo:0,spawn:.4,banner:2,shake:0,over:""});newSlip()}
function front(){let f=null;for(const s of S.slips)if(!f||s.x>f.x)f=s;return f}
function sort(bin){
  const s=front();if(!s||s.x<30)return;           // nothing in reach yet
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
  $("#ovEnd").hidden=false;board($("#eBoard"));sendScore()}
function update(dt){
  S.t+=dt;S.banner=Math.max(0,S.banner-dt);S.moodT=Math.max(0,S.moodT-dt);S.shake=Math.max(0,S.shake-dt);for(let i=0;i<3;i++)S.flash[i]=Math.max(0,S.flash[i]-dt);
  const v=speed();
  // belt: slips queue up behind the one at the end
  const order=S.slips.slice().sort((a,b)=>b.x-a.x);
  let prev=null;order.forEach((s,i)=>{let lim=STOP-i*(SW+6);if(prev)lim=Math.min(lim,prev.x-SW-6);s.x=Math.min(s.x+v*dt,lim);prev=s});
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
function loop(ts){if(closed)return;const dt=Math.min(.05,(ts-last)/1000||0);last=ts;if(S.mode==="play")update(dt);else S.t+=dt;draw();raf=requestAnimationFrame(loop)}

/* ---------- sound (synthesised in the browser, no files) ---------- */
const AU=(function(){
  let ac=null,master,timer=0,step=0,nextT=0,muted=false,on=false,bpm=116,nz=null;
  try{muted=localStorage.getItem("gdSound")==="0"}catch(e){}
  const hz=m=>440*Math.pow(2,(m-69)/12);
  function tone(type,f,t,dur,vol,to){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.02)}
  function burst(t,dur,vol,f0,f1){if(!nz){const n=ac.sampleRate,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;nz=b}const s=ac.createBufferSource(),fl=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nz;fl.type="lowpass";fl.frequency.setValueAtTime(f0,t);fl.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(fl);fl.connect(g);g.connect(master);s.start(t);s.stop(t+dur+.02)}
  // upbeat shop-floor groove: bass + plucked arpeggio + soft kick and hat; tempo rises with the level
  const BASS=[0,0,7,0, 5,5,7,5, 3,3,10,3, 7,7,5,7];
  const ARP=[12,16,19,16, 12,17,21,17, 15,19,22,19, 14,19,23,19];
  function sched(){
    if(!ac||!on)return;
    while(nextT<ac.currentTime+.25){
      const i=step%16,t=nextT,q=60/bpm/4;
      if(i%4===0)tone("sine",110,t,.12,.4,42);
      if(i%4===2)burst(t,.035,.07,9000,5000);
      if(i%2===0)tone("triangle",hz(36+BASS[i]),t,q*1.7,.22);
      tone("square",hz(60+ARP[i]),t,q*1.1,.035);
      nextT+=q;step++;
    }
  }
  return{
    start(){if(ac)return;try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){ac=null;return}
      master=ac.createGain();master.gain.value=muted?0:.5;master.connect(ac.destination);if(ac.state==="suspended")ac.resume().catch(()=>{});
      on=true;nextT=ac.currentTime+.1;step=0;timer=setInterval(sched,40)},
    stop(){on=false;clearInterval(timer);try{if(ac)ac.close()}catch(e){}ac=null;nz=null},
    resume(){if(ac&&ac.state==="suspended")ac.resume().catch(()=>{})},
    setMuted(m){muted=m;try{localStorage.setItem("gdSound",m?"0":"1")}catch(e){}if(ac)master.gain.setTargetAtTime(m?0:.5,ac.currentTime,.03)},
    isMuted(){return muted},
    tempo(l){bpm=Math.min(150,112+l*6)},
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
function stopMouse(e){e.preventDefault();e.stopPropagation()}
const CSS=`#ddRoot{position:fixed;inset:0;z-index:100000;background:radial-gradient(ellipse at 50% 30%,#0d1c30 0,#050a14 70%);display:flex;align-items:center;justify-content:center;font-family:'Segoe UI',Arial,sans-serif;color:#f2f7fb}
#ddRoot .ddx{position:absolute;top:14px;right:14px;background:rgba(255,255,255,.08);color:#cfe9f2;border:1px solid rgba(255,255,255,.2);border-radius:8px;padding:8px 14px;font:600 14px 'Segoe UI',Arial,sans-serif;cursor:pointer}
#ddRoot .ddx:hover{background:rgba(255,255,255,.16)}#ddRoot .dds{right:92px}
#ddRoot .ddg{position:relative;width:min(94vw,calc(88vh*640/420));aspect-ratio:640/420;background:#0b1424;border-radius:14px;overflow:hidden;border:2px solid #173048;box-shadow:0 0 0 1px #000,0 0 40px rgba(25,195,230,.2);cursor:none;user-select:none;-webkit-user-select:none}
#ddRoot canvas{display:block;width:100%;height:100%;pointer-events:none}
#ddRoot .ddo{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;padding:24px;background:rgba(4,10,20,.88);pointer-events:none}
#ddRoot .ddo[hidden]{display:none}
#ddRoot .ddo h3{font:700 44px/1 'Arial Narrow','Roboto Condensed','Barlow Condensed',sans-serif;text-transform:uppercase;margin:0;letter-spacing:.5px}
#ddRoot .ddo p{margin:0;color:#8fb6c9;max-width:36ch}
#ddRoot .big{font:700 30px/1.1 'Arial Narrow','Roboto Condensed','Barlow Condensed',sans-serif;color:#f2f7fb}
#ddRoot .hint{color:#19c3e6!important;font-weight:600}
#ddRoot .edb{min-width:200px}
#ddRoot .edh{color:#8fb6c9;font-size:12px;letter-spacing:.08em;text-transform:uppercase;margin-bottom:4px}
#ddRoot .edr{display:flex;justify-content:space-between;gap:18px;color:#cfe3ec;font-size:14px;padding:1px 0}
#ddRoot .edr.me{color:#19c3e6}`;
function open(){
  if(window.__pdOpen)return;
  window.__pdOpen=true;closed=false;
  Object.assign(S,{mode:"menu",slips:[],fx:[],lvl:1,done:0,ok:0,bad:0,strikes:0,score:0,combo:0,t:0,mood:"idle",moodT:0});
  const st=document.createElement("style");st.id="ddStyle";st.textContent=CSS;document.head.appendChild(st);
  root=document.createElement("div");root.id="ddRoot";root.setAttribute("role","dialog");root.setAttribute("aria-modal","true");root.setAttribute("aria-label","Dispensary Dash");
  root.innerHTML='<button class="ddx" type="button">Exit</button><button class="ddx dds" type="button">Sound on</button><div class="ddg"><canvas width="640" height="420"></canvas>'
    +'<div class="ddo" id="ovStart"><h3>Dispensary Dash</h3><p>It&rsquo;s the Christmas rush. Put every prescription in the right place: &larr; Cold Store, &darr; Ambient, &rarr; CD Cupboard.</p><div class="edb" id="sBoard"></div><p class="hint">Press an arrow key</p></div>'
    +'<div class="ddo" id="ovEnd" hidden><h3 id="eT"></h3><p id="eP"></p><div class="big" id="eS"></div><p id="eB"></p><div class="edb" id="eBoard"></div><p class="hint">Press an arrow key</p></div></div>';
  const prev=document.body.style.overflow;document.body.style.overflow="hidden";document.body.appendChild(root);root._prev=prev;root._st=st;
  cv=root.querySelector("canvas");ctx=cv.getContext("2d");dpr=Math.min(window.devicePixelRatio||1,2);cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
  const mb=root.querySelector(".dds");mb.textContent=AU.isMuted()?"Sound off":"Sound on";mb.addEventListener("click",()=>{AU.setMuted(!AU.isMuted());mb.textContent=AU.isMuted()?"Sound off":"Sound on";mb.blur()});
  root.querySelector(".ddx").addEventListener("click",closeGame);
  ["mousedown","click","contextmenu","wheel","touchstart"].forEach(ev=>root.querySelector(".ddg").addEventListener(ev,stopMouse,{passive:false}));
  document.addEventListener("keydown",kd,true);window.addEventListener("blur",onBlur);
  AU.tempo(1);AU.start();board($("#sBoard"));
  last=performance.now();raf=requestAnimationFrame(loop);
}
function closeGame(){
  if(closed)return;closed=true;cancelAnimationFrame(raf);AU.stop();
  document.removeEventListener("keydown",kd,true);window.removeEventListener("blur",onBlur);
  if(root){document.body.style.overflow=root._prev||"";root._st.remove();root.remove();root=null}
  window.__pdOpen=false;
}
window.XmasGrotto={open,close:closeGame,live:()=>(S.mode==="play"?S.score:0)};
})();
