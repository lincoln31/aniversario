const fs=require('fs');
const [,,src,out]=process.argv;
const raw=fs.readFileSync(src,'utf8').replace(/\u202f|\u00a0/g,' ').replace(/\u200e/g,'');
const re=/^(\d{1,2})\/(\d{1,2})\/(\d{4}), (\d{1,2}):(\d{2}) ([ap])\. ?m\. - (.*)$/;
const J='Juan Esteban Collazos',C='Conejita';
const msgs=[];
for(const l of raw.split(/\r?\n/)){
  const m=l.match(re);
  if(m){let h=+m[4]%12;if(m[6]==='p')h+=12;const rest=m[7],i=rest.indexOf(': ');if(i<0)continue;
    const a=rest.slice(0,i);if(a!==J&&a!==C)continue;
    msgs.push({dt:new Date(+m[3],+m[2]-1,+m[1],h,+m[5]),p:a===J?'yo':'ella',t:rest.slice(i+2)});}
  else if(msgs.length)msgs[msgs.length-1].t+='\n'+l;
}
const START=new Date(2025,11,13);const preludio=msgs.filter(m=>m.dt<START).length;
for(let i=msgs.length-1;i>=0;i--)if(msgs[i].dt<START)msgs.splice(i,1);
const TEAMO=new Date(2026,6,2);
const pad=n=>String(n).padStart(2,'0');
const dkey=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const OTH=p=>p==='yo'?'ella':'yo';
const mediaList=[];const text=[]; // text msgs
for(const m of msgs){
  const fm=m.t.match(/((IMG|VID|PTT|AUD|STK)-\d{8}-WA\d+\.\w+) \(archivo adjunto\)/);
  if(fm){m.media=fm[2];mediaList.push({f:fm[1],t:fm[2],w:m.p,k:dkey(m.dt)});}
  else if(/<Multimedia omitido>|Video note omitted/.test(m.t)){m.media='VN';}
  else{m.t=m.t.replace(/<Se editó este mensaje\.>/g,'').trim();m.n=norm(m.t);m.url=/https?:\/\//.test(m.t);text.push(m);}
}
const mk=Object.fromEntries;
const P=()=>({yo:0,ella:0});
const stat={yo:{msgs:0,text:0,words:0,chars:0,media:{},emojis:{},nick:{},phrases:{}},ella:{msgs:0,text:0,words:0,chars:0,media:{},emojis:{},nick:{},phrases:{}}};
const wf={yo:{},ella:{}};
const stop=new Set('de la que el en y a los se del las un por con no una su para es al lo como mas pero sus le ya o este si porque esta entre cuando muy sin sobre tambien me hasta hay donde quien desde todo nos durante todos uno les ni contra otros ese eso ante ellos e esto mi antes algunos unos yo otro otras otra tanto esa estos mucho nada muchos cual poco ella estar estas algo te tu tus ti q k xq pa pq ok ahi aqui va vas voy bien estoy eres son fue ser soy tengo tiene bueno solo'.split(' '));
const emoRe=/\p{Extended_Pictographic}(\u200d\p{Extended_Pictographic}|\ufe0f)*/gu;
const phrases={'Te amo':/\bte amo+\b/,'Te quiero':/\b(te quiero+|tq|tqm|tkm)\b(?! (ver|conocer|preguntar|decir|pedir|contar|llevar|mostrar|invitar|hablar|dar|hacer|ayudar|abrazar|besar|a |en |hoy|para|todo|conmigo|cerca|aqui|ahi|ya |manana|con |de |por |un rato|mas cerca|[a-z]+(ar|er|ir)\b))/,'Te extraño':/\b(te ?extran\w+|textran\w+|te he extranado|te extrano)\b/,'Mi vida':/\bmi vida\b/,'Buenos días':/\b(buen(os)? dias?|buendia)s?\b/,'Gracias':/\bgracias\b/,'Perdón':/\b(perdon|disculpa)\b/,'Jajaja':/\bja(ja)+j*\b|\bjaj+a*\b/,'Cuídate':/\bcuidate\b/,'Ya llegué':/\bya llegue\b/,'Que descanses':/\bdescansa(s)?\b|\bdescanses\b/,'Besos':/\bbes(o|os|itos|ito)\b/,'Abrazo':/\babraz(o|os|itos|ito)\b/};
const nickRe={'Amor':/\bamor(es)?\b/,'Amorcito':/\bamorcit[oa]\b/,'Mi vida':/\bmi vida\b/,'Cielo':/\bcielo\b/,'Preciosa':/\bprecios[ao]\b/,'Hermosa':/\bherm[oa]s[oa]\b/,'Bonita':/\bbonit[oa]\b/,'Linda':/\blind[oa]\b/,'Rico':/\bric[oa]\b/,'Guapo':/\bguap[oa]\b/,'Bebé':/\b(bebe|bebecito|bebita)\b/,'Princesa':/\bprincesa\b/,'Reina':/\breina\b/,'Tesoro':/\btesoro\b/};
const aff=/\b(amor|amorcit[oa]|mi vida|te amo+|te quiero+|tqm|tq|cielo|precios[ao]|herm[oa]s[oa]|mi rey|extrano|bebe)\b/;
const topics={'Comida':/\b(almuerzo|almorzar|almorzaste|comer|comida|comiste|cena|cenar|desayuno|desayunar|pizza|hambre|helado|pollo|arroz|hamburguesa|empanada|cafe|postre|antojo)\w*/,'Moto':/\bmoto(s)?\b|\bcasco\b|\bsoat\b|\bgasolina\b/,'Dormir':/\b(dormir|duerme|dormida|dormido|sueno|acostar|acuesto|cama|descansar|siesta)\b/,'Trabajo':/\b(trabajo|trabajar|oficina|jefe|turno|reunion|cliente|clientes|chatea|soporte|sistema)\b/,'Salir / planes':/\b(salir|salimos|plan|paseo|viaje|viajar|cine|vamos a ir|nos vemos|vernos)\b/,'Casa':/\bcasa\b/,'Familia':/\b(mama|mami|papa|suegra|suegro|hermano|hermana|familia|tia|tio|abuela)\b/,'Salud':/\b(medico|enfermo|enferma|gripa|dolor|duele|cita|medicina|fiebre|cansad[oa])\b/,'Plata':/\b(plata|nequi|pagar|pague|pago|dinero|transferencia|factura)\b/,'Música / series':/\b(pelicula|serie|series|cancion|musica|netflix|youtube|anime|tiktok|reel)\b/};
const topicC={yo:{},ella:{}};
for(const p of['yo','ella'])for(const k in topics)topicC[p][k]=0;
const rit={'Ya llegué':/\bya llegue\b/,'¿Ya llegaste?':/\b(ya )?llegaste\b/,'¿Ya comiste?':/\b(comiste|almorzaste|cenaste|desayunaste|ya comio)\b/,'Avísame':/\bavisame\b|\bavisa(s)? cuando\b/,'¿Qué haces?':/\bque haces\b|\bque hace[s]? mi\b/,'Cuídate':/\bcuidate\b|\bcuidese\b/,'Te quiero ver':/\b(te quiero ver|quiero verte|ya quiero verte|ganas de verte)\b/,'Me gustas':/\bme gustas\b/,'Te extraño':/\b(te ?extran\w+|textran\w+|te he extranado)\b/,'Buenos días':/\b(buen(os)? dias?|buendia)\b/,'Descansa':/\bdescansa(s)?\b|\bdescanses\b/,'Mi novio / mi novia':/\bmi novi[oa]\b/};
const ritC={yo:{},ella:{}};
const hours={yo:Array(24).fill(0),ella:Array(24).fill(0)};
const heat=Array.from({length:7},()=>Array(24).fill(0));
const days={},months={},love={};
const questions={yo:0,ella:0},laughs={yo:0,ella:0},madrugada={yo:0,ella:0};
const madrDays=new Set();const nightC={};
let longest={yo:{len:0},ella:{len:0}};
for(const m of msgs){
  const s=stat[m.p];s.msgs++;
  const k=dkey(m.dt);days[k]=days[k]||P();days[k][m.p]++;
  const mo=k.slice(0,7);months[mo]=months[mo]||{yo:0,ella:0,words:0,textmsgs:0,aff:0,laugh:0};months[mo][m.p]++;
  hours[m.p][m.dt.getHours()]++;heat[(m.dt.getDay()+6)%7][m.dt.getHours()]++;
  if(m.dt.getHours()<5){madrugada[m.p]++;const kk=dkey(new Date(m.dt-5*3600e3));const o=(nightC[kk]=nightC[kk]||{yo:0,ella:0});o[m.p]++;}
  if(m.media){s.media[m.media]=(s.media[m.media]||0)+1;continue;}
}
for(const m of text){
  const s=stat[m.p];s.text++;
  const mo=dkey(m.dt).slice(0,7);
  const base=m.n.replace(/https?:\/\/\S+/g,' ');
  const ws=base.replace(/[^a-z0-9ñ\s]/g,' ').split(/\s+/).filter(Boolean);
  s.words+=ws.length;s.chars+=m.t.length;months[mo].words+=ws.length;months[mo].textmsgs++;
  if(m.t.includes('?'))questions[m.p]++;
  if(!m.url&&m.t.length>longest[m.p].len)longest[m.p]={len:m.t.length,t:m.t,k:dkey(m.dt)};
  for(const w of ws)if(w.length>2&&!stop.has(w)&&!/^(ja)+j?$/.test(w)&&!/^\d+$/.test(w)&&w!=='https'&&w!=='null')wf[m.p][w]=(wf[m.p][w]||0)+1;
  for(const[nm,r]of Object.entries(phrases)){if(nm==='Te amo'&&m.dt<TEAMO)continue;const c=(base.match(new RegExp(r.source,'g'))||[]).length;if(c)s.phrases[nm]=(s.phrases[nm]||0)+c;}
  for(const[nm,r]of Object.entries(nickRe)){const c=(base.match(new RegExp(r.source,'g'))||[]).length;if(c)s.nick[nm]=(s.nick[nm]||0)+c;}
  for(const[nm,r]of Object.entries(topics)){if(r.test(base))topicC[m.p][nm]++;}
  for(const e of m.t.match(emoRe)||[])s.emojis[e]=(s.emojis[e]||0)+1;
  for(const[nm,r]of Object.entries(rit)){if(r.test(base))ritC[m.p][nm]=(ritC[m.p][nm]||0)+1;}
  if(aff.test(base))months[mo].aff++;
  if(phrases['Jajaja'].test(base)){months[mo].laugh++;}
}
// laughs caused
for(let i=1;i<text.length;i++){const a=text[i],b=text[i-1];
  if(a.p!==b.p&&(a.dt-b.dt)<5*60000&&/\bja(ja)+|\bjaj/.test(a.n)&&!/\bja(ja)+|\bjaj/.test(b.n))laughs[b.p]++;}
// sessions
const sessions=[];let cur=null;
for(const m of msgs){
  if(cur&&(m.dt-cur.end)<=30*60000){cur.end=m.dt;cur.n++;cur.words+=0;cur.by[m.p]++;}
  else{if(cur)sessions.push(cur);cur={start:m.dt,end:m.dt,n:1,by:{yo:0,ella:0}};cur.by[m.p]++;}
}
sessions.push(cur);
const real=sessions.filter(s=>s.n>=2);
const totalMin=real.reduce((a,s)=>a+(s.end-s.start)/60000,0);
const longestDur=[...real].sort((a,b)=>(b.end-b.start)-(a.end-a.start))[0];
const longestN=[...real].sort((a,b)=>b.n-a.n)[0];
const sInfo=s=>({k:dkey(s.start),start:s.start.toISOString(),end:s.end.toISOString(),n:s.n,min:Math.round((s.end-s.start)/60000),by:s.by});
// response times
const rt={yo:[],ella:[]};
for(let i=1;i<msgs.length;i++){const a=msgs[i],b=msgs[i-1];if(a.p!==b.p){const g=(a.dt-b.dt)/60000;if(g<180)rt[a.p].push(g);}}
const stats=a=>{a=a.slice().sort((x,y)=>x-y);return{med:+(a[Math.floor(a.length/2)]||0).toFixed(1),under1:+(a.filter(x=>x<1).length/a.length*100).toFixed(0),n:a.length}};
// per day first/last (day boundary at 5am)
const sh=d=>dkey(new Date(d-5*3600e3));
const byDay={};for(const m of msgs){const k=sh(m.dt);(byDay[k]=byDay[k]||[]).push(m);}
const first={yo:0,ella:0},lastM={yo:0,ella:0},bd={yo:0,ella:0},bn={yo:0,ella:0};
const reBD=/\b(buenos? dias?|buendia|buen dia)\b/,reBN=/\b(descansa|descanses|buenas noches|hasta manana|sueña|suena bonito|que duermas|a dormir)\b/;
for(const[k,l]of Object.entries(byDay)){first[l[0].p]++;lastM[l[l.length-1].p]++;
  const b=l.find(m=>m.n&&reBD.test(m.n));if(b)bd[b.p]++;
  const n=[...l].reverse().find(m=>m.n&&reBN.test(m.n));if(n)bn[n.p]++;}
// unique words
const uniq={yo:[],ella:[]};
for(const w of new Set([...Object.keys(wf.yo),...Object.keys(wf.ella)])){const a=wf.yo[w]||0,b=wf.ella[w]||0;if(a+b<35||w.length<4)continue;
  const sc=Math.log((a+2)/(b+2));(sc>0?uniq.yo:uniq.ella).push({w,a,b,sc:Math.abs(sc)});}
for(const p of['yo','ella'])uniq[p]=uniq[p].sort((x,y)=>y.sc-x.sc).slice(0,10);
// trigrams
const tri={};
for(const m of text){if(m.url)continue;const ws=m.n.replace(/[^a-z0-9ñ\s]/g,' ').split(/\s+/).filter(Boolean);
  for(let n=3;n<=4;n++)for(let i=0;i+n<=ws.length;i++){const g=ws.slice(i,i+n);if(g.every(w=>stop.has(w)||/^ja/.test(w)))continue;if(g.some(w=>/^ja/.test(w)))continue;const key=g.join(' ');tri[key]=(tri[key]||0)+1;}}
let tg=Object.entries(tri).filter(([k,v])=>v>=25).sort((a,b)=>b[1]-a[1]);
// drop sub-phrases of longer phrases with similar counts
const keep=[];for(const[k,v]of tg){if(keep.some(([k2,v2])=>k2.includes(k)&&v2>=v*0.7))continue;keep.push([k,v]);}
const topPhrases=keep.slice(0,14);
// milestones
const find=(p,re)=>text.find(m=>(!p||m.p===p)&&re.test(m.n));
const ms=(label,m)=>({label,k:dkey(m.dt),who:m.p,t:m.t.slice(0,160)});
const after=(d)=>text.filter(m=>m.dt>=d);
const fnd=(p,re,d)=>after(d||START).find(m=>(!p||m.p===p)&&re.test(m.n));
const t1=fnd(null,phrases['Te amo'],TEAMO);
const milestones=[
 {id:'inicio',...ms('El primer mensaje de verdad',text[0])},
 {id:'amorcito',...ms('La primera palabra de cariño: “amorcito”',fnd('ella',/\bamorcit/))},
 {id:'enamorar',...ms('El día que preguntaste si me iba a enamorar',fnd('ella',/te vas a enamorar de mi/))},
 {id:'miamor',...ms('El primer “mi amor”',fnd(null,/\bmi amor\b/))},
 {id:'tq_yo',...ms('Mi primer “te quiero”',fnd('yo',phrases['Te quiero']))},
 {id:'tq_ella',...ms('Tu primer “te quiero”',fnd('ella',phrases['Te quiero']))},
 {id:'ta_primero',...ms('El primer “te amo” del chat',t1)},
 {id:'ta_vuelta',...ms('Y el primero que yo te devolví',after(TEAMO).find(m=>m.p!==t1.p&&phrases['Te amo'].test(m.n)))},
];
// streak
const dk=Object.keys(days).sort();let best=0,c=0,bestEnd=null,pd=null,startOfBest=null,cs=null;
for(const k of dk){const d=new Date(k+'T00:00:00');if(pd&&(d-pd)/864e5===1)c++;else{c=1;cs=k}if(c>best){best=c;bestEnd=k;startOfBest=cs}pd=d;}
const busiest=Object.entries(days).sort((a,b)=>(b[1].yo+b[1].ella)-(a[1].yo+a[1].ella)).slice(0,5);
const affDay=Object.entries(byDay).map(([k,l])=>[k,l.filter(m=>m.n&&aff.test(m.n)).length]).sort((a,b)=>b[1]-a[1]).slice(0,3);
// weekend
let wkdN=0,wkdS=0,wknN=0,wknS=0;for(const[k,v]of Object.entries(days)){const dd=new Date(k+'T00:00:00').getDay();const t=v.yo+v.ella;if(dd===0||dd===6){wknN++;wknS+=t}else{wkdN++;wkdS+=t}}
for(const[k,v]of Object.entries(nightC))if(v.yo>=3&&v.ella>=3)madrDays.add(k);
// love quotes
const lq={yo:[],ella:[]};
for(const m of text){if(m.url||m.t.length<70||m.t.length>380)continue;const c=(m.n.match(/\b(te amo+|te quiero+|mi vida|amor|preciosa|hermosa|precioso|cielo|extrano|extranar|mucho)\b/g)||[]).length;const strong=/\b(te amo|te quiero|te extrano|siempre|gracias por)\b/.test(m.n);if(c>=3&&strong)lq[m.p].push({k:dkey(m.dt),t:m.t,c});}
for(const p of['yo','ella'])lq[p]=lq[p].sort((a,b)=>b.c-a.c).slice(0,8);
// finalize
for(const p of['yo','ella']){const s=stat[p];s.topEmojis=Object.entries(s.emojis).sort((a,b)=>b[1]-a[1]).slice(0,8);s.emojiTotal=Object.values(s.emojis).reduce((a,b)=>a+b,0);delete s.emojis;
 s.avgWords=+(s.words/s.text).toFixed(1);s.questions=questions[p];s.laughsCaused=laughs[p];s.madrugada=madrugada[p];}
const words=stat.yo.words+stat.ella.words;
const res={first:dk[0],last:dk[dk.length-1],total:msgs.length,activeDays:dk.length,words,
 S:stat,months,days,hours,heat,streak:{best,start:startOfBest,end:bestEnd},busiest,affDay,
 ritC,preludio,rt:{yo:stats(rt.yo),ella:stats(rt.ella)},dayFirst:first,dayLast:lastM,buenosDias:bd,buenasNoches:bn,
 sessions:{count:real.length,hours:Math.round(totalMin/60),longestDur:sInfo(longestDur),longestN:sInfo(longestN),avgMin:Math.round(totalMin/real.length)},
 lq,uniq,topPhrases,milestones,topics:topicC,madrDays:madrDays.size,
 weekend:{wknAvg:Math.round(wknS/wknN),wkdAvg:Math.round(wkdS/wkdN)},mediaList};
fs.writeFileSync(out,JSON.stringify(res));
const j=(x)=>console.log(JSON.stringify(x));
j({total:res.total,words,sessions:res.sessions,rt:res.rt,first,lastM,bd,bn,laughs,questions,madrugada,madrDays:res.madrDays,weekend:res.weekend,streak:res.streak,affDay});
j(milestones);j(ritC);j(topPhrases);j(uniq);j(topicC);
j(lq);
