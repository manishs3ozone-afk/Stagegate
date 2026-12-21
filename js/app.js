/* Ozone NPD stage-gate tracker: screens and rules. Data access lives in js/backend.js. */
{
const TEAM0=[
 {n:'Manish Sharma',r:'NPD Head',t:'npd'},
 {n:'Shashi Kumar',r:'Senior Design Engineer',t:'npd'},
 {n:'Rajat Sharma',r:'Senior Design Engineer',t:'npd'},
 {n:'Sanju',r:'Welder, NPD',t:'npd'},
 {n:'Honey',r:'Miscellaneous & assembly, NPD',t:'npd'},
 {n:'Ganesh',r:'Technical sheets',t:'x'},
 {n:'Ramesh Walia',r:'Production Head',t:'x'},
 {n:'Ajay',r:'Quality Head',t:'x'},
 {n:'Padam',r:'Paint shop',t:'x'},
 {n:'Ramprakash',r:'Tool room',t:'x'},
 {n:'Ashish',r:'PPC (material issue)',t:'x'},
 {n:'Purchase team',r:'Purchase: vendor BOP development',t:'x'},
 {n:'Import team',r:'Import: electronic kits & manual locks',t:'x'}];
const HEAD='Manish Sharma',QC='Ajay',ADMIN_EMAIL='Manish.s3@ozone-india.com',DOMAIN='ozone-india.com';
let TEAM=TEAM0.slice();
const okMail=e=>/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e||'');
const isCompany=e=>new RegExp('@'+DOMAIN.replace('.','\\.')+'$','i').test(e||'');
const ST=[
 {id:'tech',g:'Spec',n:'Technical specification sheet',o:'Ganesh',c:HEAD,gate:'Spec approval',d:2},
 {id:'design',g:'Design',n:'Design: 3D model, DXF flat pattern, bending & fabrication drawings, BOM',o:'LEAD',c:HEAD,gate:'Design review',d:null},
 {id:'bop',g:'BOP & tools',n:'BOP, tools & imported parts development: Purchase, Tool room, Import',o:'LEAD',c:HEAD,gate:'All parts received & approved',d:null,par:1},
 {id:'mat',g:'Material',n:'Material issue as per design requirement (PPC)',o:'Ashish',c:QC,gate:'Material check: grade, thickness & quantity as per BOM',d:1},
 {id:'laser',g:'Cut & bend',n:'Laser cutting of sheet-metal parts',o:'Ramesh Walia',c:QC,gate:'QC-1 Laser cut dimension & edge check',d:2},
 {id:'bend',g:'Cut & bend',n:'Press brake bending as per bending drawing',o:'Ramesh Walia',c:QC,gate:'QC-2 Bend angle & dimension check',d:2},
 {id:'fab',g:'Fabrication',n:'Fabrication of enclosure & door as per fabrication drawings',o:'Sanju',c:QC,gate:'QC-3 Weld & fit-up check',d:4},
 {id:'lock',g:'Fabrication',n:'Fit locking mechanism on door & enclosure',o:'LEAD',c:QC,gate:'QC-4 Trial run: mechanism function test',d:1},
 {id:'grind',g:'Finishing',n:'Grinding, buffing & sanding',o:'Ramesh Walia',c:QC,gate:'QC-5 Surface finish check',d:2},
 {id:'fixture',g:'Infill & cure',f:1,n:'Fixture preparation for infill',o:'Sanju',c:QC,gate:'QC-6 Fixture alignment check',d:1},
 {id:'infill',g:'Infill & cure',f:1,n:'Infill: aggregate mixture (OPC/PPC cement, Kesgurher powder, fluoro protein, sand, water)',o:'Honey',c:QC,gate:'QC-7 Mix ratio & fill level check',d:1},
 {id:'cure',g:'Infill & cure',f:1,w:7,n:'Curing in sunlight, 7–8 days',o:'Honey',c:QC,gate:'QC-8 Curing hardness check',d:8},
 {id:'rebuff',g:'Infill & cure',f:1,n:'Buffing: remove rust & dirt',o:'Ramesh Walia',c:QC,gate:'QC-9 Door fitting check',d:1},
 {id:'paint',g:'Paint',n:'Powder coating',nf:'Fire-rated water-based liquid paint, 3–4 coats',o:'Padam',c:QC,gate:'QC-10 Paint coverage & coat thickness check',d:3},
 {id:'pcure',g:'Paint',f:1,w:2,n:'Paint curing, 2 days',o:'Padam',c:QC,gate:'Paint cure check',d:2},
 {id:'assy',g:'Assembly',n:'Final assembly: electronic kit + mechanism, checked against documents',o:'Honey',c:QC,gate:'QC-11 PDI full quality check + quality report',d:2},
 {id:'pack',g:'Packing',n:'Initial packing: thermocol + corrugated box',o:'Honey',c:QC,gate:'QC-12 Packing check',d:1},
 {id:'wood',g:'Packing',n:'Wooden packaging, ready for dispatch',o:'Honey',c:QC,gate:'QC-13 Final packing & dispatch check',d:1},
 {id:'cert',g:'Certification',opt:1,n:'Regulatory compliance & certification (e.g. IS 550, UL 72, EN 1143-1)',o:'LEAD',c:HEAD,gate:'Certificates received & approved',d:null},
 {id:'launch',g:'Launch',n:'Market pre-launch: product images, leaflets, operational & lifestyle videos, launch date sheet',o:'Ganesh',c:HEAD,gate:'Launch readiness approval',d:7},
 {id:'close',g:'Closure',n:'Design release & closure: drawings, BOM and quality report filed',o:'LEAD',c:HEAD,gate:'NPD head sign-off',d:1}];
const GROUPS=['Spec','Design','BOP & tools','Material','Cut & bend','Fabrication','Finishing','Infill & cure','Paint','Assembly','Packing','Certification','Launch','Closure','Done'];
const SEG=[['wip','In progress'],['review','Review'],['hold','Hold'],['done','Completed']];
const BOPS=['Planned','Enquiry / PO','In development','Received','Approved'];
const SRC=['Vendor development','Tool room','Import'];
const TRACKS=[{k:'purchase',n:'Purchase',d:'vendor development of BOP components',o:'Purchase team'},{k:'tool',n:'Tool room',d:'tools, fixtures & tool-room parts',o:'Ramprakash'},{k:'import',n:'Import',d:'electronic kits & manual locks',o:'Import team'}];
const QCREM=['tech','design','mat'],qrd={};
const MANUAL=['tech','design','bop','cert'],DESIGNERS=['Manish Sharma','Shashi Kumar','Rajat Sharma'];
const TYPES={fire:'Fire resistant safe',std:'Standard safe (sheet metal)'};
const H3=3*36e5,DAY=864e5,UNLOCK=24*36e5;
const MIME_UNUSED={pdf:'application/pdf',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',webp:'image/webp',svg:'image/svg+xml',mp4:'video/mp4',webm:'video/webm',csv:'text/csv',txt:'text/plain',md:'text/markdown',json:'application/json'};


const $=s=>document.querySelector(s);
const N=()=>Date.now();
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const today=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const fd=s=>{if(!s)return '—';const[a,b,c]=String(s).split('-');return c+'-'+MON[b-1]+'-'+a.slice(2)};
const dms=s=>{if(!s)return null;const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c).getTime()};
const fdt=t=>{if(!t)return '—';const d=new Date(t);return pad(d.getDate())+'-'+MON[d.getMonth()]+'-'+String(d.getFullYear()).slice(2)+', '+pad(d.getHours())+':'+pad(d.getMinutes())};
const fdur=ms=>{ms=Math.max(0,ms);const d=Math.floor(ms/DAY),h=Math.floor(ms%DAY/36e5),m=Math.floor(ms%36e5/6e4);return d?d+'d '+h+'h':h?h+'h '+m+'m':m+'m'};
const fsz=b=>b>1048576?(b/1048576).toFixed(1)+' MB':Math.max(1,Math.round(b/1024))+' KB';
const toast=m=>{const t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(toast.h);toast.h=setTimeout(()=>t.style.display='none',3200)};

let uid=null,SESSION,PROF,PROFS=new Map(),gate='loading',authMode='signin',authMsg='',P=new Map(),CFG={days:{}},NOTES=[],loaded=false,me='',view='pipeline',pid=null,fq='',ft='',pend=false,stale=false,err='',bootT=N();

/* ---------- model ---------- */
const route=p=>ST.filter(s=>(!s.f||p.type==='fire')&&(!s.opt||p.cert));
const chain=p=>route(p).filter(s=>!s.par);
const SEQ=(()=>{const a=ST.findIndex(s=>s.id==='mat'),b=ST.findIndex(s=>s.id==='wood');return ST.slice(a,b+1).map(s=>s.id)})();
const seqOf=p=>route(p).filter(s=>SEQ.includes(s.id));
const sname=(s,p)=>p&&p.type==='fire'&&s.nf?s.nf:s.n;
const owner=(p,s)=>{const v=(p.stages?.[s.id]?.owner)||s.o;return v==='LEAD'?(p.lead||HEAD):v};
const X=(p,id)=>{const x=p.stages?.[id]||{status:'todo'};if(x.status==='qc')return{...x,status:'done'};if(x.status==='rw')return{...x,status:'wip'};return x};
const passed=x=>x.status==='done'&&x.qc?.r==='OK';
const fin=x=>passed(x)||x.status==='na';
const qcPending=x=>x.status==='done'&&!x.qc?.r;
const cls=x=>x.status==='na'?'na':passed(x)?'pass':qcPending(x)?'qcp':x.status;
const label=x=>x.status==='na'?'Not applicable':passed(x)?'Gate passed':qcPending(x)?'Completed · QC pending':({todo:'Not started',wip:'In progress',review:'Review',hold:'Hold'}[x.status]||x.status);
const dur=(p,s)=>{if(s.id==='bop'){const a=TRACKS.filter(t=>p.tracks?.[t.k]?.need!==false).map(t=>+p.tracks?.[t.k]?.days||0);return a.length&&a.every(v=>v)?Math.max(...a):null}
 if(s.id==='design')return +(p.days?.design||p.designDays)||null;if(s.id==='tech')return +p.days?.tech||null;if(s.id==='cert')return +p.days?.cert||null;return +(CFG.days?.[s.id]??s.d)};
const needs=(p,s)=>{if(!SEQ.includes(s.id))return[];const c=seqOf(p),i=c.findIndex(x=>x.id===s.id);return i>0?[c[i-1].id]:[]};
const ready=(p,s)=>needs(p,s).every(id=>!route(p).some(x=>x.id===id)||fin(X(p,id)));
const cur=p=>route(p).find(s=>!fin(X(p,s.id)));
const ageMs=x=>x.startTs?(x.passTs||N())-x.startTs:0;
const delayMs=x=>x.dueTs&&x.status!=='na'?Math.max(0,(x.passTs||N())-x.dueTs):0;
const pdelay=p=>route(p).reduce((m,s)=>Math.max(m,delayMs(X(p,s.id))),0);
const pAge=p=>{const s=dms(p.start)||p.created;return s?(X(p,'close').passTs||N())-s:0};
const head=()=>PROF?.role==='admin'&&PROF?.status==='active';
const canWork=(p,s)=>!!me&&(me===owner(p,s)||me===p.lead||head());
const canCheck=(p,s)=>!!me&&(me===s.c||head());
const unl=x=>(x.unlockUntil||0)>N();
const wLock=x=>x.status==='done'&&x.doneTs&&N()-x.doneTs>H3&&!unl(x)&&!head();
const qLock=x=>!!x.qc?.r&&N()-x.qc.t>H3&&!unl(x)&&!head();
const sLock=x=>passed(x)?(wLock(x)||qLock(x)):wLock(x);
function proj(p){const r={},st=Math.max(N(),dms(p.start)||0);let c=st;
 for(const s of route(p)){const x=X(p,s.id),sq=SEQ.includes(s.id),base=sq?c:st;let a,b;
  if(x.status==='na'){r[s.id]={a:base,b:base};continue}
  if(x.startTs){a=x.startTs;b=x.passTs||Math.max(x.dueTs||N(),N())}else{a=base;b=a+(dur(p,s)??0)*DAY}
  r[s.id]={a,b};if(sq)c=b}
 r.end=Math.max(...route(p).map(s=>r[s.id].b));return r}

/* ---------- writes ---------- */
const q=new Map();
function write(id,fn){const prev=q.get(id)||Promise.resolve();const n=prev.then(fn).catch(e=>{console.error(e);toast('Not saved: '+(e?.message||e));API.refresh()});q.set(id,n);return n}
const logArr=(p,m)=>[{t:N(),who:me||'Someone',m},...(p.log||[])].slice(0,100);
function patchStage(p,sid,ch,msg,notify){p=P.get(p.id)||p;const x={...X(p,sid),...ch};const body={stages:{[sid]:x},updated:N()};if(msg)body.log=logArr(p,msg);
 P.set(p.id,{...p,stages:{...p.stages,[sid]:x},log:body.log||p.log});render();
 if(notify)note(p,sid,notify.m,notify.to);
 return write(p.id,()=>API.patchProject(p.id,body))}
function patchProj(p,ch,msg,notify){p=P.get(p.id)||p;const body={...ch,updated:N()};if(msg)body.log=logArr(p,msg);const loc={...p,...body};if(body.stages)loc.stages={...p.stages,...body.stages};P.set(p.id,loc);render();if(notify)note(p,null,notify.m,notify.to);return write(p.id,()=>API.patchProject(p.id,body))}
function note(p,sid,m,to){if(gate!=='ok')return;API.addNote({t:N(),pid:p.id||'',pname:p.name||'',sid:sid||'',m,by:me||'Someone',to:to||''}).catch(e=>console.error(e))}

/* ---------- dialog ---------- */
function ask(title,fields,ok='Save',intro=''){return new Promise(res=>{const d=$('#dlg'),f=$('#dform');
 f.innerHTML='<h2>'+esc(title)+'</h2>'+(intro?'<p class="note" style="margin:0">'+esc(intro)+'</p>':'')+'<div class="row">'+fields.map(x=>{const v=esc(x.v??'');
  const inp=x.opts?'<select name="'+x.k+'">'+x.opts.map(o=>{const[val,lab]=Array.isArray(o)?o:[o,o];return '<option value="'+esc(val)+'"'+(String(val)===String(x.v??'')?' selected':'')+'>'+esc(lab)+'</option>'}).join('')+'</select>'
  :x.area?'<textarea name="'+x.k+'" rows="3"'+(x.req?' required':'')+'>'+v+'</textarea>':'<input name="'+x.k+'" type="'+(x.t||'text')+'" value="'+v+'"'+(x.t==='number'?' step="any" min="0"':'')+(x.req?' required':'')+'>';
  return '<label'+(x.wide?' style="grid-column:1/-1"':'')+'>'+esc(x.l)+inp+'</label>'}).join('')+'</div><div class="acts"><button type="button" id="dc">Cancel</button><button class="pri">'+esc(ok)+'</button></div>';
 let done=false;const fin=v=>{if(done)return;done=true;res(v)};
 f.onsubmit=e=>{e.preventDefault();const o={};for(const x of fields)o[x.k]=f.elements[x.k].value.trim();fin(o);d.close()};
 $('#dc').onclick=()=>{fin(null);d.close()};d.onclose=()=>fin(null);d.showModal();f.querySelector('input,select,textarea')?.focus()})}

/* ---------- attachments ---------- */
function fileChips(arr,kind,canRm){return (arr||[]).map((f,i)=>'<span class="file"><a href="#" data-file="'+esc(f.id)+'" title="'+esc(f.name+' · '+fsz(f.size||0)+' · '+f.by+' · '+fdt(f.t))+'">'+esc(f.name)+'</a>'+(canRm&&(f.by===me||head())?'<button class="lnk" data-rm="'+kind+':'+i+'" aria-label="Remove '+esc(f.name)+'">✕</button>':'')+'</span>').join('')}
function pickFiles(){return new Promise(res=>{const inp=document.createElement('input');inp.type='file';inp.multiple=true;inp.style.display='none';document.body.append(inp);inp.onchange=()=>{const f=[...inp.files];inp.remove();res(f)};inp.click()})}
async function uploadList(files,folder){const list=[];for(const f of files){if(f.size>API.maxFile){toast(f.name+' is too large (limit 50 MB). Add a link instead.');continue}
  toast('Uploading '+f.name+'…');try{const r=await API.upload(f,folder);list.push({id:r.id,name:f.name,size:r.sizeBytes,by:me||'Someone',t:N()})}catch(e){toast(f.name+': upload failed ('+(e?.message||e)+')')}}
 return list}
async function pickUpload(pid0,sid,kind){const fl=await pickFiles();if(!fl.length)return;const list=await uploadList(fl,'p/'+pid0+'/'+sid+'/'+(kind==='qc'?'qc':'work'));if(!list.length)return;
 const p=P.get(pid0),s=ST.find(z=>z.id===sid),x=X(p,sid),key=kind==='qc'?'qcFiles':'files';
 patchStage(p,sid,{[key]:[...(x[key]||[]),...list]},sname(s,p)+': '+(kind==='qc'?'QC report attached: ':'attached: ')+list.map(f=>f.name).join(', '));toast('Attached.')}

function card(p){const c=cur(p),dl=pdelay(p),x=c?X(p,c.id):null;
 return '<a class="card'+(dl?' late':'')+'" href="#'+esc(p.id)+'"><b>'+esc(p.name)+'</b>'
 +'<div class="m"><span>No. '+esc(p.no||'—')+'</span>'+(p.type==='fire'?'<span class="chip fire">Fire</span>':'<span class="chip">Standard</span>')+'<span>Age '+fdur(pAge(p))+'</span></div>'
 +(c?'<div class="s">'+esc(sname(c,p))+'</div><div class="m"><span>'+esc(label(x))+'</span><span>'+esc(qcPending(x)?c.c:owner(p,c))+'</span>'+(dl?'<span class="chip red">'+fdur(dl)+' late</span>':'')+'</div>':'<div class="s">Closed '+fdt(X(p,'close').passTs)+'</div>')
 +'<div class="mini">'+route(p).map(s=>'<i class="'+cls(X(p,s.id))+'"></i>').join('')+'</div></a>'}

function filt(){return [...P.values()].filter(p=>(!ft||p.type===ft)&&(!fq||(p.name+' '+p.no+' '+p.design).toLowerCase().includes(fq.toLowerCase()))).sort((a,b)=>(b.updated||0)-(a.updated||0))}
function filters(){return '<div class="bar"><label class="grow">Search<input id="fq" value="'+esc(fq)+'" placeholder="Project name or number"></label><label>Product<select id="ft"><option value="">All products</option><option value="fire"'+(ft==='fire'?' selected':'')+'>Fire resistant</option><option value="std"'+(ft==='std'?' selected':'')+'>Standard</option></select></label></div>'}

function vPipeline(){const ps=[...P.values()],act=ps.filter(p=>cur(p)),any=(p,f)=>route(p).some(s=>f(X(p,s.id)));
 const inqc=act.filter(p=>any(p,qcPending)).length,late=act.filter(p=>pdelay(p)>0).length,hold=act.filter(p=>any(p,x=>x.status==='hold')).length,curing=act.filter(p=>['cure','pcure'].some(id=>{const x=X(p,id);return x.startTs&&!fin(x)})).length;
 const cols=GROUPS.map(g=>({g,ps:[]}));for(const p of filt()){const c=cur(p);cols.find(x=>x.g===(c?c.g:'Done')).ps.push(p)}
 const k=(n,l,a)=>'<div class="kpi'+(a&&n?' alarm':'')+'"><b>'+n+'</b><span>'+l+'</span></div>';
 return '<div class="kpis">'+k(act.length,'Active projects')+k(inqc,'Waiting for QC',1)+k(late,'Behind time',1)+k(hold,'On hold',1)+k(curing,'Curing / drying')+k(ps.length-act.length,'Closed')+'</div>'
 +filters()+(ps.length?'<div class="board">'+cols.map(c=>'<div class="col"><h3><span>'+esc(c.g)+'</span><span>'+c.ps.length+'</span></h3>'+c.ps.map(card).join('')+'</div>').join('')+'</div>'
 :'<div class="panel empty"><h2>No projects yet</h2><p>Start the first one with “+ New project”.</p></div>')}

function vQueue(){if(!me)return '<div class="panel empty"><h2>Who are you?</h2><p>Your login is not linked to a name yet.</p></div>';
 const chk=[],work=[],next=[],bop=[],unlock=[],design=[];
 const tq=[],tready=[],pq=[];
 for(const p of P.values()){if(head()&&cur(p)){const miss=['tech','design'].filter(id=>!X(p,id).startTs&&!dur(p,ST.find(z=>z.id===id))).map(id=>id==='tech'?'Technical sheet':'Design');for(const t of TRACKS){const tr=p.tracks?.[t.k]||{};if(tr.need!==false&&!tr.days&&!X(p,'bop').passTs)miss.push(t.n)}if(miss.length)design.push([p,miss])}
  for(const t of TRACKS){const tr=p.tracks?.[t.k]||{};if(tr.need===false||trackOwner(p,t)!==me)continue;if(['wip','review','hold'].includes(tr.status))tq.push([p,t,tr]);else if(!tr.status&&ready(p,ST.find(z=>z.id==='bop'))&&tr.days)tready.push([p,t,tr])}
  (p.bop||[]).forEach(b=>{const t=TRACKS.find(z=>z.k===deptOf(b));if((b.turn==='dept'&&trackOwner(p,t)===me)||(b.turn==='design'&&me===p.lead))pq.push([p,t,b])});
  for(const s of route(p)){const x=X(p,s.id);
  if(x.unlockReq&&head())unlock.push([p,s,x]);
  if(qcPending(x)&&(s.c===me||(head()&&s.c===HEAD)))chk.push([p,s,x]);
  else if(['wip','review','hold'].includes(x.status)&&owner(p,s)===me)work.push([p,s,x]);
  else if(x.status==='todo'&&owner(p,s)===me&&ready(p,s))next.push([p,s,x])}}
  const row=([p,s,x])=>{const dl=delayMs(x);return '<a class="qi'+(dl||x.status==='hold'?' red':'')+'" href="#'+esc(p.id)+'"><div><b>'+esc(p.name)+'</b> · '+esc(sname(s,p))+'<div class="m">'+esc(s.gate)+(x.dueTs?' · Due '+fdt(x.dueTs):' · '+(dur(p,s)??'?')+' d once started')+(x.unlockReq?' · Edit requested by '+esc(x.unlockReq.by)+': '+esc(x.unlockReq.why):'')+'</div></div>'+(dl?'<span class="chip red">'+fdur(dl)+' late</span>':'<span class="chip">'+esc(label(x))+'</span>')+'</a>'};
 const sec=(t,a,f)=>'<div class="panel"><div class="ph"><h2>'+t+'</h2><span class="chip dark">'+a.length+'</span></div>'+(a.length?'<div class="q">'+a.map(f).join('')+'</div>':'<p class="note">Nothing here.</p>')+'</div>';
 return '<h1 style="margin-bottom:14px">'+esc(me)+'’s queue</h1>'+(head()?sec('Edit requests waiting for your approval',unlock,row)+sec('Times you need to set',design,([p,m])=>'<a class="qi red" href="#'+esc(p.id)+'"><div><b>'+esc(p.name)+'</b><div class="m">Set time for: '+esc(m.join(', '))+'</div></div><span class="chip">Set time</span></a>'):'')
 +sec('QC / approvals waiting for you',chk,row)+sec('In progress with you',work,row)+sec('Ready for you to start',next,row)
 +sec('Parts waiting for your reply',pq,([p,t,b])=>'<a class="qi red" href="#'+esc(p.id)+'"><div><b>'+esc(b.name)+'</b> · '+esc(p.name)+'<div class="m">'+esc(t.n)+' · '+esc(b.status||'')+' · Needed '+fd(b.need)+'</div></div><span class="chip">Reply</span></a>')
 +sec('BOP department work with you',[...tq,...tready],([p,t,tr])=>{const dl=tr.dueTs?Math.max(0,N()-tr.dueTs):0;return '<a class="qi'+(dl?' red':'')+'" href="#'+esc(p.id)+'"><div><b>'+esc(p.name)+'</b> · BOP – '+esc(t.n)+'<div class="m">'+(tr.dueTs?'Due '+fdt(tr.dueTs):tr.days+' d once started')+'</div></div>'+(dl?'<span class="chip red">'+fdur(dl)+' late</span>':'<span class="chip">'+(tr.status?esc(label({status:tr.status})):'Ready to start')+'</span>')+'</a>'})}

function vRegister(){const ps=filt();
 return '<div class="ph"><h1>Project register</h1><div class="acts"><button id="csv">Download CSV</button><button id="copy">Copy as table</button></div></div>'+filters()
 +'<div class="panel scroll"><table class="stack"><thead><tr><th>S.No.</th><th>Project</th><th>Proj. no.</th><th>Design no.</th><th>Product</th><th>Lead</th><th>Start</th><th>Due</th><th>Current stage</th><th>Concerned person</th><th>Reason of pending</th><th>Ageing</th><th>Delay</th></tr></thead><tbody>'
 +ps.map((p,i)=>{const c=cur(p),x=c?X(p,c.id):{},dl=pdelay(p);return '<tr><td>'+(i+1)+'</td><td><a href="#'+esc(p.id)+'">'+esc(p.name)+'</a></td><td>'+esc(p.no)+'</td><td>'+esc(p.design)+'</td><td>'+(p.type==='fire'?'Fire':'Standard')+'</td><td>'+esc(p.lead)+'</td><td>'+fd(p.start)+'</td><td>'+fd(p.due)+'</td><td>'+(c?esc(sname(c,p))+' · '+esc(label(x)):'Closed')+'</td><td>'+(c?esc(qcPending(x)?c.c:owner(p,c)):'')+'</td><td>'+esc(x.rem||'')+'</td><td>'+fdur(pAge(p))+'</td><td'+(dl?' class="late"':'')+'>'+(dl?fdur(dl):'On time')+'</td></tr>'}).join('')
 +'</tbody></table>'+(ps.length?'':'<p class="empty">No projects match.</p>')+'</div>'}

function vProcess(){const r=t=>'<div class="route">'+ST.filter(s=>!s.f||t==='fire').map(s=>'<div class="'+(s.f?'f':'')+'"><b>'+esc(t==='fire'&&s.nf?s.nf:s.n)+'</b><br>'+esc(s.o==='LEAD'?'Design lead (Shashi / Rajat)':s.o)+' · '+(MANUAL.includes(s.id)?'time set by Manish':esc(CFG.days?.[s.id]??s.d)+' d')+(SEQ.includes(s.id)?' · in sequence':' · runs in parallel')+(s.opt?' · optional, Manish adds it per project':'')+'<em>'+esc(s.gate)+' — '+esc(s.c)+'</em></div>').join('')+'</div>';
 const pp=n=>{const t=TEAM.find(x=>x.n===n);return '<div class="person'+(t.t==='x'?' ext':'')+'"><b>'+esc(t.n)+'</b><span>'+esc(t.r)+'</span></div>'};
 const h=head();
 return '<div class="panel"><div class="ph"><h2>Stage durations</h2>'+(h?'<button class="pri" id="savedur">Save durations</button>':'')+'</div><p class="note">Every stage has a fixed time. The clock starts when the stage starts and its due time is fixed at that moment. Hold, Review or Completed never stop the ageing clock; the clock only stops when the QC gate passes. Past the due time the stage shows a delay. '+(h?'Changes apply to stages that start after you save.':'Only Manish Sharma can change these.')+'</p>'
 +'<div class="scroll"><table class="stack"><thead><tr><th>Stage</th><th>QC step</th><th>Checked by</th><th>Duration (days)</th></tr></thead><tbody>'
 +ST.map(s=>'<tr><td>'+esc(s.n)+(s.f?' <span class="chip fire">Fire</span>':'')+(s.opt?' <span class="chip">Optional</span>':'')+'</td><td>'+esc(s.gate)+'</td><td>'+esc(s.c)+'</td><td>'+(MANUAL.includes(s.id)?'Set per project by Manish':h?'<input type="number" min="0.1" step="any" data-dur="'+s.id+'" value="'+esc(CFG.days?.[s.id]??s.d)+'" aria-label="Days for '+esc(s.n)+'">':esc(CFG.days?.[s.id]??s.d))+'</td></tr>').join('')+'</tbody></table></div></div>'
 +'<div class="panel"><h2 style="margin-bottom:12px">Team &amp; responsibility</h2><div class="org"><div class="lvl">'+pp('Manish Sharma')+'</div><div class="lvl">'+pp('Shashi Kumar')+pp('Rajat Sharma')+'</div><div class="lvl">'+pp('Sanju')+pp('Honey')+'</div></div>'
 +'<p class="note" style="text-align:center;margin:14px 0 8px">Working with NPD (red top):</p><div class="org"><div class="lvl">'+pp('Ganesh')+pp('Ramesh Walia')+pp('Ajay')+pp('Ashish')+pp('Padam')+'</div><div class="lvl">'+pp('Purchase team')+pp('Ramprakash')+pp('Import team')+'</div></div></div>'
 +'<div class="panel"><h2>Fire resistant safe route</h2><p class="note">Red-outlined stages are only for fire safes. Every stage has a work step and a QC step; a reject sends the work back.</p>'+r('fire')+'</div>'
 +'<div class="panel"><h2>Standard safe route</h2><p class="note">Stage 3 runs alongside design with three departments: Purchase develops BOP with vendors, the tool room (Ramprakash) makes tools and parts, and the Import team brings electronic kits and manual locks. Design shares each part’s drawings and specs with the department and they go back and forth until the part is approved. Manish sets the time of the first three stages and of each department. BOP must pass before final assembly.</p>'+r('std')+'</div>'}

function vProject(){const p=P.get(pid);if(!p)return '<div class="panel empty"><h2>Project not found</h2><p><a href="#pipeline">Back to the pipeline</a></p></div>';
 const rt=route(p),done=rt.filter(s=>fin(X(p,s.id))).length,dl=pdelay(p),pr=proj(p),end=pr.end,dueMs=p.due?dms(p.due)+DAY-1:null;
 let h='<div class="panel"><div class="ph"><div><p class="note" style="margin:0 0 4px"><a href="#pipeline">Pipeline</a> / '+esc(p.no||'')+'</p><h1>'+esc(p.name)+'</h1></div><div class="acts"><button class="pri" id="dcbtn">Data Center · '+(()=>{const c=dcCount(p);return c.have+'/'+c.all})()+'</button><button id="editp">Edit details</button>'+(head()?'<button id="certbtn">'+(p.cert?'Remove certification stage':'+ Certification stage')+'</button><button class="bad" id="delp">Delete</button>':'')+'</div></div>'
 +'<div class="facts"><div><span>Product </span>'+esc(TYPES[p.type])+'</div><div><span>Project no. </span>'+esc(p.no||'—')+'</div><div><span>Design no. </span>'+esc(p.design||'—')+'</div><div><span>Value </span>'+(p.value?'₹ '+esc(Number(p.value).toLocaleString('en-IN')):'—')+'</div><div><span>Lead </span>'+esc(p.lead)+'</div><div><span>Tech sheet </span>'+esc(p.techBy)+'</div><div><span>Start </span>'+fd(p.start)+'</div><div><span>Due for closure </span>'+fd(p.due)+'</div><div><span>Project age </span><b>'+fdur(pAge(p))+'</b></div></div>'
 +'<div class="track">'+rt.map(s=>'<i class="'+cls(X(p,s.id))+'" title="'+esc(sname(s,p)+': '+label(X(p,s.id)))+'"></i>').join('')+'</div>'
 +'<div class="facts"><div><b>'+done+' of '+rt.length+'</b> <span>gates passed</span></div>'+(dl?'<div class="chip red">'+fdur(dl)+' behind</div>':'<div class="chip">On time</div>')
 +(end&&dur(p,ST[0])&&dur(p,ST[1])?'<div><span>Expected finish </span><b'+(dueMs&&end>dueMs?' style="color:var(--redink)"':'')+'>'+fdt(end)+'</b>'+(dueMs&&end>dueMs?' <span class="chip red">after due date</span>':'')+'</div>':'<div class="note">Expected finish appears once Manish sets the time of the tech sheet and design.</div>')+'</div></div>';
 h+='<div class="grid2"><div class="panel"><h2 style="margin-bottom:4px">Stages, QC steps &amp; attachments</h2>'+rt.map((s,i)=>stageRow(p,s,i,pr)).join('')+'</div>';
 h+='<div><div class="panel"><h2 style="margin-bottom:8px">Activity</h2><div class="log">'+((p.log||[]).map(l=>'<div><time>'+esc(fdt(l.t))+' · '+esc(l.who)+'</time>'+esc(l.m)+'</div>').join('')||'<p class="note">No activity yet.</p>')+'</div></div></div></div>';
 return h}

function stageRow(p,s,i,pr){const x=X(p,s.id),dl=delayMs(x),rd=ready(p,s),cw=canWork(p,s),cc=canCheck(p,s),ow=owner(p,s),d=dur(p,s),lk=sLock(x),ps=passed(x);
 const noDur=MANUAL.includes(s.id)&&!d;
 const segOK=cw&&x.status!=='na'&&!lk&&(x.status!=='todo'||rd)&&!noDur;
 const why=!cw?'Only '+ow+', the lead or Manish can change this':!rd&&x.status==='todo'?'Waiting for the previous production stage to pass its gate':noDur?'Waiting for Manish to set the time':lk?'Locked: ask Manish to approve an edit':'';
 const seg='<div class="seg" role="group" aria-label="Stage status">'+SEG.map(([k,l])=>'<button class="'+(x.status===k?'on'+(k==='hold'?' h':''):'')+'" data-st="'+k+'" '+(segOK?'':'disabled')+' title="'+esc(why)+'">'+l+'</button>').join('')+'</div>';
 const tm=[];
 tm.push('<div><span>Responsible</span>'+(cw&&!lk&&(head()||me===p.lead)?'<select data-f="owner">'+TEAM.map(t=>'<option'+(t.n===ow?' selected':'')+'>'+esc(t.n)+'</option>').join('')+'</select>':esc(ow))+'</div>');
 tm.push('<div><span>Duration'+(MANUAL.includes(s.id)?' (set by Manish)':'')+'</span>'+(s.id==='bop'?(d?d+' d (longest department)':'<b style="color:var(--redink)">Set per department</b>'):MANUAL.includes(s.id)?(head()&&!x.startTs?'<input type="number" min="0.5" step="any" data-dd="'+s.id+'" value="'+esc(d||'')+'" placeholder="Days" aria-label="Days for '+esc(s.n)+'">':(d?d+' d':'<b style="color:var(--redink)">Manish to set</b>')):d+' d')+'</div>');
 tm.push('<div><span>Started</span>'+fdt(x.startTs)+'</div>');
 tm.push('<div><span>'+(x.dueTs?'Due':'Planned due')+'</span>'+(x.dueTs?fdt(x.dueTs):(pr[s.id]&&d?'≈ '+fdt(pr[s.id].b):'—'))+'</div>');
 tm.push('<div><span>Ageing</span>'+(x.startTs?fdur(ageMs(x))+(ps?'':' · running'):'—')+'</div>');
 tm.push('<div class="'+(dl?'late':'')+'"><span>Delay</span>'+(x.startTs?(dl?fdur(dl):'None'):'—')+'</div>');
 if(x.doneTs)tm.push('<div><span>Work completed</span>'+fdt(x.doneTs)+'</div>');
 if(x.passTs)tm.push('<div><span>Gate passed</span>'+fdt(x.passTs)+'</div>');
 let wait='';if(s.w&&x.startTs&&!x.doneTs){const n=(N()-x.startTs)/DAY;wait='<div class="wait">Day '+Math.floor(n)+' of '+s.w+(s.id==='cure'?'–8':'')+' <meter min="0" max="'+s.w+'" value="'+Math.min(n,s.w)+'"></meter></div>'}
 const qcBox=(x.status==='done'||(x.qcHist||[]).length)?(()=>{const qp=qcPending(x),ql=qLock(x);
  return '<div class="qcbox'+(qp?' pending':'')+'"><h4>QC step · '+esc(s.gate)+'</h4><div class="note">Inspector: '+esc(s.c)+' · '+(qp?'<b style="color:var(--redink)">Waiting for check</b>':x.qc?.r==='OK'?'<b>OK</b> by '+esc(x.qc.by)+' on '+fdt(x.qc.t)+(x.qc.note?' · Remark: '+esc(x.qc.note):''):'Not yet')+'</div>'
  +(x.status==='done'?'<div class="files"><span class="note">QC report:</span>'+(fileChips(x.qcFiles,'qc',cc&&!ql)||'<span class="note">none attached</span>')+(cc&&!ql?'<button class="sm" data-up="qc">Upload QC report</button>':'')+'</div>':'')
  +(qp&&QCREM.includes(s.id)?'<label>QC remark<textarea data-qr rows="2" '+(cc?'':'disabled')+' placeholder="Checked against requirement; observations">'+esc(qrd[p.id+':'+s.id]||'')+'</textarea></label><p class="note" style="margin:4px 0">To pass: attach a QC report, write a QC remark, or both.</p>':'')
  +(qp?'<div class="acts"><button class="sm pri" data-a="ok" '+(cc?'':'disabled title="Only '+esc(s.c)+' or Manish"')+'>✓ OK — pass gate</button><button class="sm bad" data-a="reject" '+(cc?'':'disabled')+'>✗ Reject</button></div>':'')
  +((x.qcHist||[]).length?'<div class="hist">'+x.qcHist.map(h=>'✗ Rejected by '+esc(h.by)+' on '+fdt(h.t)+' — '+esc(h.note)+((h.files||[]).length?' · '+fileChips(h.files,'',false):'')).join('<br>')+'</div>':'')+'</div>'})():'';
 let lockBox='';if((x.status==='done'&&(wLock(x)||qLock(x)))||x.unlockReq||unl(x)){
  if(unl(x))lockBox='<div class="lockbox">Edit approved until '+fdt(x.unlockUntil)+'.</div>';
  else if(x.unlockReq)lockBox='<div class="lockbox"><span><b>Edit requested</b> by '+esc(x.unlockReq.by)+' on '+fdt(x.unlockReq.t)+': '+esc(x.unlockReq.why)+'</span>'+(head()?'<button class="sm pri" data-a="approve">Approve edit (24 h)</button><button class="sm" data-a="decline">Decline</button>':'<span class="note">Waiting for Manish Sharma.</span>')+'</div>';
  else if(!head())lockBox='<div class="lockbox"><span>Locked: more than 3 hours since completion.</span>'+(cw||cc?'<button class="sm" data-a="request">Request edit</button>':'')+'</div>'}
 const headA=head()?(x.status!=='na'&&!ps?'<button class="sm" data-a="na">Not applicable</button>':'')+(x.status==='na'?'<button class="sm" data-a="undo-na">Restore stage</button>':''):'';
 return '<div class="stage '+cls(x)+'" data-s="'+s.id+'"><div class="num">'+(ps?'✓':i+1)+'</div><div>'
 +'<div class="st-top"><h3>'+esc(sname(s,p))+'</h3>'+(SEQ.includes(s.id)?'':'<span class="chip">Parallel</span>')+'<span class="chip'+(qcPending(x)||x.status==='hold'?' red':ps?' dark':'')+'">'+esc(label(x))+(x.rework?' · rework '+x.rework:'')+'</span>'+(dl?'<span class="chip red">'+fdur(dl)+' late</span>':'')+(lk?'<span class="chip lock">Locked</span>':'')+'</div>'
 +(s.par?'<div class="note">Runs in parallel with the other stages. Status follows the three departments below; it goes to Manish for approval when all are completed.</div>':'')
 +(s.opt?'<div class="note">Optional stage added by Manish Sharma. List each standard below and track it to the certificate; keep application files, test reports and certificates in the Data Center.</div>':'')
 +'<div class="times">'+tm.join('')+'</div>'+wait+(s.id==='bop'?bopSection(p,x):seg)+(s.id==='cert'?certSection(p,cw&&!lk&&x.status!=='na'):'')
 +'<label>'+(x.status==='hold'?'Hold reason / remarks':'Remarks / reason of pending')+'<input data-f="rem" value="'+esc(x.rem||'')+'" '+(cw&&!lk?'':'disabled')+' placeholder="e.g. waiting for sheet, vendor sample delayed"></label>'
 +'<div class="files"><span class="note">Attachments:</span>'+(fileChips(x.files,'work',cw&&!lk)||'<span class="note">none</span>')+(cw&&!lk&&x.status!=='na'?'<button class="sm" data-up="work">Attach file</button>':'')+'</div>'
 +dcHint(p,s)+qxRow(p,s)+qcBox+lockBox+(headA?'<div class="acts" style="margin-top:8px">'+headA+'</div>':'')+'</div></div>'}

/* ---------- stage 3: department tracks & part exchange ---------- */
const PSTAT=['Drawing shared','Query with design','Enquiry / PO','In development','Sample received','Approved'];
const deptOf=b=>b.dept||({'Vendor development':'purchase','Tool room':'tool','Import':'import'}[b.src])||'purchase';
const trackOwner=(p,t)=>p.tracks?.[t.k]?.owner||t.o;
const isDesign=p=>!!me&&(DESIGNERS.includes(me)||me===p.lead);
const canTrack=(p,t)=>!!me&&(me===trackOwner(p,t)||me===p.lead||head());
const tLock=(p,tr,x)=>tr.status==='done'&&tr.doneTs&&N()-tr.doneTs>H3&&!unl(x)&&!head();
const sideOf=(p,t)=>isDesign(p)?'design':me===trackOwner(p,t)?'dept':null;
let drafts={},openParts=new Set();
function bopSection(p,x){const bs=ST.find(s=>s.id==='bop'),rd=ready(p,bs);
 return '<div class="tracks">'+TRACKS.map(t=>{const tr=p.tracks?.[t.k]||{},need=tr.need!==false,ow=trackOwner(p,t),st=tr.status||'todo',tl=tLock(p,tr,x),side=sideOf(p,t);
  const dl=tr.dueTs?Math.max(0,(tr.doneTs||N())-tr.dueTs):0,can=canTrack(p,t)&&!tl&&need&&rd&&!!tr.days&&!passed(x);
  const why=!need?'Not needed':!rd?'Not ready yet':!tr.days?'Waiting for Manish to set the time':tl?'Locked: ask Manish to approve an edit':!canTrack(p,t)?'Only '+ow+', the lead or Manish':'';
  const parts=(p.bop||[]).map((b,i)=>[b,i]).filter(([b])=>deptOf(b)===t.k);
  return '<div class="trk'+(need?'':' off')+'" data-t="'+t.k+'"><div class="st-top"><h3>'+esc(t.n)+' <span class="note">· '+esc(t.d)+'</span></h3>'
  +(need?'<span class="chip'+(st==='hold'?' red':st==='done'?' dark':'')+'">'+esc(({todo:'Not started',wip:'In progress',review:'Review',hold:'Hold',done:'Completed'})[st])+'</span>':'<span class="chip">Not needed</span>')+(dl?'<span class="chip red">'+fdur(dl)+' late</span>':'')+(tl?'<span class="chip lock">Locked</span>':'')+'</div>'
  +(need?'<div class="times"><div><span>Responsible</span>'+((head()||me===p.lead)&&!tl?'<select data-town>'+TEAM.map(m=>'<option'+(m.n===ow?' selected':'')+'>'+esc(m.n)+'</option>').join('')+'</select>':esc(ow))+'</div>'
  +'<div><span>Time (set by Manish)</span>'+(head()&&!tr.startTs?'<input type="number" min="0.5" step="any" data-tdays value="'+esc(tr.days||'')+'" placeholder="Days" aria-label="Days for '+esc(t.n)+'">':tr.days?esc(tr.days)+' d':'<b style="color:var(--redink)">Manish to set</b>')+'</div>'
  +'<div><span>Started</span>'+fdt(tr.startTs)+'</div><div><span>Due</span>'+fdt(tr.dueTs)+'</div>'
  +'<div><span>Ageing</span>'+(tr.startTs?fdur((x.passTs||N())-tr.startTs)+(x.passTs?'':' · running'):'—')+'</div><div class="'+(dl?'late':'')+'"><span>Delay</span>'+(tr.startTs?(dl?fdur(dl):'None'):'—')+'</div>'
  +(tr.doneTs?'<div><span>Completed</span>'+fdt(tr.doneTs)+'</div>':'')+'</div>'
  +'<div class="seg" role="group" aria-label="'+esc(t.n)+' status">'+SEG.map(([k,l])=>'<button class="'+(st===k?'on'+(k==='hold'?' h':''):'')+'" data-ts="'+k+'" '+(can?'':'disabled')+' title="'+esc(why)+'">'+l+'</button>').join('')+'</div>'
  +(tr.rem?'<div class="note">Remark: '+esc(tr.rem)+'</div>':'')
  +(tl&&!x.unlockReq&&canTrack(p,t)?'<div class="lockbox"><span>Locked: more than 3 hours since completion.</span><button class="sm" data-tq>Request edit</button></div>':''):'')
  +'<div class="parts"><div class="ph" style="margin:8px 0 4px"><b>Parts with '+esc(t.n)+' ('+parts.length+')</b>'+(isDesign(p)&&need?'<button class="sm" data-padd>+ Share a part with '+esc(t.n)+'</button>':'')+'</div>'
  +(parts.length?parts.map(([b,i])=>partRow(p,t,b,i,side)).join(''):'<p class="note">'+(need?'Design shares each part’s drawings and technical specs here; '+esc(t.n)+' replies here.':'')+'</p>')+'</div>'
  +(head()?'<div class="acts" style="margin-top:6px"><button class="sm" data-tneed>'+(need?'Mark not needed for this project':'Mark needed')+'</button></div>':'')+'</div>'}).join('')+'</div>'}
function partRow(p,t,b,i,side){const key=p.id+':'+i,th=b.thread||[],late=b.need&&b.status!=='Approved'&&N()>dms(b.need)+DAY,turn=b.turn;
 const opts=PSTAT.includes(b.status)?PSTAT:[b.status,...PSTAT];
 return '<details class="part" data-bi="'+i+'"'+(openParts.has(key)?' open':'')+'><summary><b>'+esc(b.name)+'</b>'+(b.qty?' · Qty '+esc(b.qty):'')+' · <span'+(late?' style="color:var(--redink);font-weight:700"':'')+'>Needed '+fd(b.need)+'</span> · '+esc(b.status||'Drawing shared')
 +(turn?' <span class="chip'+((turn==='dept'&&side==='dept')||(turn==='design'&&side==='design')?' red':'')+'">With '+(turn==='design'?'Design':esc(t.n))+'</span>':'')+' <span class="note">'+th.length+' message'+(th.length===1?'':'s')+'</span></summary>'
 +'<div class="thread">'+(th.length?th.map(m=>'<div class="msg '+(m.side==='design'?'d':'p')+'"><time>'+esc(m.side==='design'?'Design':t.n)+' · '+esc(m.by)+' · '+fdt(m.t)+'</time>'+(m.m?'<div>'+esc(m.m)+'</div>':'')+(m.files?.length?'<div class="files">'+fileChips(m.files,'',false)+'</div>':'')+'</div>').join(''):'<p class="note">No messages yet.</p>')+'</div>'
 +(side?'<label>Message as '+(side==='design'?'Design':esc(t.n))+'<textarea data-pm rows="2" placeholder="'+(side==='design'?'Drawing / spec notes, revision, answer to query':'Query, vendor feedback, quotation, sample status')+'">'+esc(drafts[key]||'')+'</textarea></label>'
  +'<div class="acts" style="margin-top:6px"><button class="sm pri" data-psend>Send</button><button class="sm" data-pfile>Attach files &amp; send</button>'
  +'<label style="display:flex;align-items:center;gap:6px">Status<select data-ps style="min-height:36px;width:auto;padding:4px 6px;font-size:14px">'+opts.map(o=>'<option'+(o===b.status?' selected':'')+'>'+esc(o)+'</option>').join('')+'</select></label>'
  +(side==='design'?'<button class="sm" data-pedit>Edit part</button>':'')+'</div>':'<p class="note">Only Design and '+esc(trackOwner(p,t))+' can write here.</p>')+'</details>'}
async function upFiles(folder){const fl=await pickFiles();return fl.length?uploadList(fl,folder||'misc'):[]}

function trackPatch(p,k,tr,msg,nt,extraStage){p=P.get(p.id)||p;const tracks={...(p.tracks||{}),[k]:tr},x=X(p,'bop'),bs=ST.find(s=>s.id==='bop'),now=N();let sch=extraStage||null,nt2=null;
 const np={...p,tracks};
 if(tr.status&&tr.status!=='todo'&&!x.startTs){const d=dur(np,bs)||tr.days||0;sch={...(sch||{}),status:'wip',startTs:now,dueTs:now+d*DAY}}
 const need=TRACKS.filter(z=>tracks[z.k]?.need!==false),all=need.length&&need.every(z=>tracks[z.k]?.status==='done');
 if(all&&x.status!=='done'&&x.startTs!==undefined){sch={...(sch||{}),status:'done',doneTs:now,qc:{},qcFiles:[],passTs:null};nt2={m:'All BOP departments completed. Waiting for your approval of stage 3.',to:HEAD}}
 else if(!all&&x.status==='done'&&!passed(x))sch={...(sch||{}),status:'wip',doneTs:null,qc:null};
 const body={tracks};if(sch)body.stages={bop:{...x,...sch}};
 patchProj(p,body,msg,nt);if(nt2)note(p,'bop',nt2.m,nt2.to)}
async function bopClick(t,p){const tk=t.closest('[data-t]').dataset.t,T=TRACKS.find(z=>z.k===tk),tr={...(p.tracks?.[tk]||{})},x=X(p,'bop'),now=N(),pd=t.closest('[data-bi]'),bi=pd?+pd.dataset.bi:-1,b=bi>=0?(p.bop||[])[bi]:null;
 if(t.dataset.ts){const k=t.dataset.ts;if(k===(tr.status||'todo'))return;if(tLock(p,tr,x))return toast('Locked. Request an edit from Manish.');if(!tr.days)return toast('Manish has not set the time for '+T.n+' yet.');
  let msg='BOP – '+T.n+': '+label({status:k}),nt=null;
  if(!tr.startTs){tr.startTs=now;tr.dueTs=now+tr.days*DAY;msg+=' (started, due '+fdt(tr.dueTs)+')'}
  if(k==='hold'){const o=await ask('Put '+T.n+' on hold',[{k:'why',l:'Reason (the ageing clock keeps running)',req:1,area:1,wide:1}],'Hold');if(!o||!o.why)return;tr.rem=o.why;msg+=' — '+o.why;nt={m:'BOP – '+T.n+' on HOLD: '+o.why,to:HEAD}}
  if(k==='done'){const o=await ask('Mark '+T.n+' completed?',[{k:'rem',l:'Note (optional)',v:tr.rem||'',area:1,wide:1}],'Mark completed','After 3 hours it can only be changed with Manish Sharma’s approval.');if(!o)return;tr.rem=o.rem;tr.doneTs=now;nt={m:'BOP – '+T.n+' completed by '+me,to:HEAD}}else tr.doneTs=null;
  tr.status=k;return trackPatch(p,tk,tr,msg,nt)}
 if(t.dataset.tq!==undefined){const o=await ask('Request edit',[{k:'why',l:'What needs to change and why',req:1,area:1,wide:1}],'Send request');if(!o||!o.why)return;
  return patchStage(p,'bop',{unlockReq:{by:me,t:now,why:'['+T.n+'] '+o.why}},'BOP – '+T.n+': edit requested',{m:'Edit request on BOP – '+T.n+': '+o.why,to:HEAD})}
 if(t.dataset.tneed!==undefined){if(!head())return;tr.need=tr.need===false;return trackPatch(p,tk,tr,'BOP – '+T.n+': '+(tr.need?'needed':'not needed for this project'))}
 if(t.dataset.padd!==undefined){const o=await ask('Share a part with '+T.n,[{k:'name',l:'Part name / number',req:1,wide:1},{k:'qty',l:'Quantity'},{k:'need',l:'Needed by',t:'date'},{k:'m',l:'Technical specs / notes for '+T.n,area:1,wide:1}],'Share part','After sharing, open the part and use “Attach files & send” for drawings and spec sheets.');if(!o||!o.name)return;
  const part={name:o.name,qty:o.qty,need:o.need,dept:tk,status:'Drawing shared',turn:'dept',by:me,t:now,thread:o.m?[{t:now,by:me,side:'design',m:o.m}]:[]};
  openParts.add(p.id+':'+(p.bop||[]).length);
  return patchProj(p,{bop:[...(p.bop||[]),part]},'Part shared with '+T.n+': '+o.name,{m:'Design shared part “'+o.name+'” with '+T.n,to:trackOwner(p,T)})}
 if(!b)return;const key=p.id+':'+bi,side=sideOf(p,T);
 if(t.dataset.psend!==undefined||t.dataset.pfile!==undefined){if(!side)return;let files=[];
  if(t.dataset.pfile!==undefined){files=await upFiles('p/'+p.id+'/bop');if(!files||!files.length)return}
  const m=(drafts[key]||'').trim();if(!m&&!files.length)return toast('Write a message first.');
  p=P.get(p.id);const arr=(p.bop||[]).map(z=>({...z}));const nb=arr[bi];nb.thread=[...(nb.thread||[]),{t:N(),by:me,side,m,files}];nb.turn=side==='design'?'dept':'design';
  if(side==='design'&&nb.status==='Query with design')nb.status='Drawing shared';
  delete drafts[key];const ta=main.querySelector('[data-bi="'+bi+'"] [data-pm]');if(ta)ta.value='';
  const who=side==='design'?'Design':T.n,to=side==='design'?trackOwner(p,T):p.lead;toast('Sent.');
  return patchProj(p,{bop:arr},who+' → '+(side==='design'?T.n:'Design')+' on “'+nb.name+'”'+(files.length?' ('+files.length+' file'+(files.length>1?'s':'')+')':''),{m:who+' sent a message on part “'+nb.name+'”'+(m?': '+m.slice(0,120):'')+(files.length?' + '+files.length+' file(s)':''),to})}
 if(t.dataset.pedit!==undefined){const o=await ask('Edit part',[{k:'name',l:'Part name / number',v:b.name,req:1,wide:1},{k:'qty',l:'Quantity',v:b.qty},{k:'need',l:'Needed by',t:'date',v:b.need},{k:'vendor',l:'Vendor / supplier',v:b.vendor},{k:'dept',l:'Department',v:tk,opts:TRACKS.map(z=>[z.k,z.n])},{k:'del',l:'Remove this part?',v:'no',opts:[['no','Keep'],['yes','Remove']]}]);if(!o)return;
  const arr=(p.bop||[]).map(z=>({...z}));if(o.del==='yes'){arr.splice(bi,1);openParts.clear()}else{delete o.del;arr[bi]={...arr[bi],...o}}
  return patchProj(p,{bop:arr},(o.del==='yes'?'Part removed: ':'Part edited: ')+b.name)}}
function bopChange(t,p){const tk=t.closest('[data-t]').dataset.t,T=TRACKS.find(z=>z.k===tk),tr={...(p.tracks?.[tk]||{})};t.blur();
 if(t.dataset.tdays!==undefined){const v=+t.value;if(!head()||!(v>0))return;tr.days=v;return trackPatch(p,tk,tr,'BOP – '+T.n+': time set to '+v+' days',{m:'Time for BOP – '+T.n+' set to '+v+' days',to:trackOwner(p,T)})}
 if(t.dataset.town!==undefined){tr.owner=t.value;return trackPatch(p,tk,tr,'BOP – '+T.n+': responsible → '+t.value,{m:'You are responsible for BOP – '+T.n,to:t.value})}
 const pd=t.closest('[data-bi]');if(t.dataset.ps!==undefined&&pd){const bi=+pd.dataset.bi,arr=(p.bop||[]).map(z=>({...z}));arr[bi].status=t.value;
  return patchProj(p,{bop:arr},'Part “'+arr[bi].name+'” → '+t.value,{m:'Part “'+arr[bi].name+'” is now: '+t.value,to:sideOf(p,T)==='design'?trackOwner(p,T):p.lead})}}
async function resetTracks(p){p=P.get(p.id)||p;const tracks={...(p.tracks||{})};for(const z of TRACKS)if(tracks[z.k]?.status==='done')tracks[z.k]={...tracks[z.k],status:'wip',doneTs:null};return patchProj(p,{tracks},'BOP departments sent back for rework')}

/* ---------- product data center ---------- */
/* ---------- QC inspection sheets (Excel) ---------- */
const QX={tech:'01 Technical spec sheet',design:'02 Design review',bop:'03 BOP tools and imports',mat:'04 Material issue PPC',laser:'05 Laser cutting QC-1',bend:'06 Bending QC-2',fab:'07 Fabrication QC-3',lock:'08 Locking mechanism QC-4',grind:'09 Grinding buffing QC-5',fixture:'10 Fixture for infill QC-6',infill:'11 Infill QC-7',cure:'12 Curing QC-8',rebuff:'13 Buffing door fitting QC-9',paint:'14A Powder coating QC-10',pcure:'15 Paint curing',assy:'16 Final assembly PDI QC-11',pack:'17 Initial packing QC-12',wood:'18 Wooden packing dispatch QC-13',cert:'21 Regulatory certification',launch:'19 Market pre-launch',close:'20 Design release closure'};
const qxFile=(p,s)=>s.id==='paint'&&p.type==='fire'?['paint-fire','14B Fire-rated paint QC-10']:[s.id,QX[s.id]];
function qxRow(p,s){if(!QX[s.id])return '';return '<div class="files"><span class="note">QC inspection sheet:</span><button class="sm" data-qx>⤓ Download Excel</button><span class="note">Fill the yellow cells, then upload the filled Excel (or a PDF of it) in the QC step.</span></div>'}
let XJ=null;
const loadXJ=()=>XJ||(XJ=new Promise((res,rej)=>{const sc=document.createElement('script');sc.src='vendor/exceljs.min.js';sc.onload=()=>window.ExcelJS?res(window.ExcelJS):rej({code:'lib'});sc.onerror=()=>{XJ=null;rej({code:'lib'})};document.head.append(sc)}));
const argb=c=>({argb:'FF'+c});
async function buildXlsx(spec,p){const E=await loadXJ(),wb=new E.Workbook();wb.creator='Ozone NPD tracker';
 for(const sh of spec.sheets){const ws=wb.addWorksheet(sh.name,{views:[{showGridLines:sh.page.grid!==false}],pageSetup:{paperSize:9,orientation:sh.page.land?'landscape':'portrait',fitToPage:true,fitToWidth:1,fitToHeight:0,horizontalCentered:true,margins:{left:.4,right:.4,top:.75,bottom:.75,header:.3,footer:.3}}});
  if(sh.page.titles)ws.pageSetup.printTitlesRow=sh.page.titles.replace(/\$/g,'');
  for(const[k,w]of Object.entries(sh.cols))ws.getColumn(k).width=w;
  for(const[r,h]of Object.entries(sh.rows))ws.getRow(+r).height=h;
  for(const[a,v,si]of sh.cells){const c=ws.getCell(a),st=spec.styles[si]||{};
   if(v!==null&&v!==undefined)c.value=typeof v==='string'&&v[0]==='='?{formula:v.slice(1)}:v;
   if(st.f){const[n,z,b,it,co]=st.f;c.font={name:n,size:z,bold:!!b,italic:!!it,...(co?{color:argb(co)}:{})}}
   if(st.bg)c.fill={type:'pattern',pattern:'solid',fgColor:argb(st.bg)};
   if(st.a){const[h,vv,w]=st.a;c.alignment={...(h?{horizontal:h}:{}),...(vv?{vertical:vv}:{}),wrapText:!!w}}
   if(st.b){const e={style:st.b[0],...(st.b[1]?{color:argb(st.b[1])}:{})};c.border={top:e,left:e,bottom:e,right:e}}
   if(st.n)c.numFmt=st.n}
  for(const m of sh.merges)ws.mergeCells(m);
  for(const d of sh.dv)for(const r of d.ref.split(' ')){const o={type:d.t,allowBlank:d.blank,showErrorMessage:d.show,...(d.err?{error:d.err}:{}),...(d.et?{errorTitle:d.et}:{})};
   if(d.t==='list')o.formulae=[d.f1];else if(d.t==='date'){o.operator=d.op||'greaterThan';o.formulae=[new Date(2000,0,1)]}else{o.operator=d.op||'between';o.formulae=[+d.f1]}
   if(r.includes(':')){const[a,b]=r.split(':'),A=ws.getCell(a),B=ws.getCell(b);for(let y=A.row;y<=B.row;y++)for(let x=A.col;x<=B.col;x++)ws.getCell(y,x).dataValidation=o}else ws.getCell(r).dataValidation=o}
  for(const c of sh.cf){const style={};if(c.s.font)style.font={bold:!!c.s.font[0],...(c.s.font[1]?{color:argb(c.s.font[1])}:{})};if(c.s.bg)style.fill={type:'pattern',pattern:'solid',bgColor:argb(c.s.bg)};
   ws.addConditionalFormatting({ref:c.ref,rules:[c.t==='cellIs'?{type:'cellIs',operator:c.op,formulae:c.f,style}:{type:'expression',formulae:c.f,style}]})}
  if(sh.name==='Inspection report'&&ws.getCell('A5').value==='Project name'){ws.getCell('C5').value=p.name||null;ws.getCell('E5').value=p.no||null;ws.getCell('C6').value=p.design||null;ws.getCell('E6').value=p.type==='fire'?'Fire resistant safe':'Standard safe'}}
 return wb.xlsx.writeBuffer()}
async function qxSave(t,p){const r=t.closest('[data-s]');if(!r)return;const s=ST.find(z=>z.id===r.dataset.s),[f,nm]=qxFile(p,s);
 t.disabled=true;const o=t.textContent;t.textContent='Preparing…';try{const res=await fetch('qc/'+f+'.json');if(!res.ok)throw{code:'missing'};const buf=await buildXlsx(await res.json(),p);
  saveFile((nm+' - '+(p.name||'project')).replace(/[\\/:*?"<>|]+/g,' ').slice(0,180)+'.xlsx',new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));toast('QC sheet saved.')}
 catch(e){console.error(e);if(e?.code!=='declined')toast(e?.code==='missing'?'QC sheet not found.':e?.code==='lib'?'Could not load the Excel builder; check the connection and try again.':e?.code==='host_unavailable'?'This app can’t save files here; open it in a browser.':'Could not download the sheet ('+(e?.code||e?.message||'error')+').')}
 finally{t.disabled=false;t.textContent=o}}

/* ---------- optional stage: certification ---------- */
const STDS=['IS 550 – burglary-resistant safes','UL 72 – fire tests, record protection','UL 687 – burglary-resistant safes','EN 1143-1 – secure storage units','EN 14450 – secure storage units','EN 15659 – light fire storage units','EN 1047-1 – fire-resistant data cabinets','EN 1300 – high-security locks'];
const AGS=['BIS (India)','UL (USA)','VdS (Germany)','ECB·S (Germany)','CNPP (France)','LPCB (UK)','RISE (Sweden)','Istituto Giordano (Italy)','Gryfit (Poland)','SABS (South Africa)','GOST-R (Russia)','JIS (Japan)','CCC (China)','Other'];
const CST=['Planned','Applied','Sample sent','Under test','Certified','Failed','Expired'];
const certBad=c=>c.status==='Failed'||c.status==='Expired'||(c.valid&&dms(c.valid)+DAY<N());
function certSection(p,can){const cs=p.certs||[],dis=can?'':' disabled';
 const sel=(i,k,l,opts,v)=>'<label>'+l+'<select data-ci="'+i+'" data-cf="'+k+'"'+dis+'><option value="">—</option>'+opts.map(o=>'<option'+(o===v?' selected':'')+'>'+esc(o)+'</option>').join('')+(v&&!opts.includes(v)?'<option selected>'+esc(v)+'</option>':'')+'</select></label>';
 const inp=(i,k,l,v,ph,ty)=>'<label'+(k==='std'?' class="wide"':'')+'>'+l+'<input data-ci="'+i+'" data-cf="'+k+'" value="'+esc(v||'')+'" placeholder="'+ph+'"'+(ty?' type="'+ty+'"':'')+(k==='std'?' list="stdl"':'')+dis+'></label>';
 return '<datalist id="stdl">'+STDS.map(o=>'<option value="'+esc(o)+'">').join('')+'</datalist><div class="certs"><h4>Standards &amp; certificates</h4>'
 +(cs.map((c,i)=>'<div class="cert'+(certBad(c)?' bad':c.status==='Certified'?' ok':'')+'">'+inp(i,'std','Standard',c.std,'e.g. IS 550, UL 72, EN 1143-1')+sel(i,'ag','Testing agency',AGS,c.ag)+inp(i,'grade','Grade / class',c.grade,'e.g. Class B')+sel(i,'status','Status',CST,c.status)+inp(i,'app','Application no.',c.app,'')+inp(i,'cno','Certificate no.',c.cno,'')+inp(i,'valid','Valid until',c.valid,'','date')
  +(can?'<button class="lnk" data-crm="'+i+'">Remove</button>':'')+'</div>').join('')||'<p class="note">No standards listed yet.</p>')
 +(can?'<button class="sm" data-cadd>+ Add standard</button>':'')+'</div>'}
function certChange(t,p){const i=+t.dataset.ci,k=t.dataset.cf,v=t.value.trim(),s=ST.find(z=>z.id==='cert'),x=X(p,'cert');t.blur();
 if(sLock(x)||!canWork(p,s))return toast('This stage is locked.');const cs=(p.certs||[]).map(c=>({...c}));if(!cs[i])return;cs[i][k]=v;
 const lab={std:'standard',ag:'agency',grade:'grade',app:'application no.',status:'status',cno:'certificate no.',valid:'valid until'}[k];
 patchProj(p,{certs:cs},'Certification '+(cs[i].std||'#'+(i+1))+': '+lab+' → '+(v||'cleared'),k==='status'?{m:'Certification '+(cs[i].std||'')+': '+v,to:HEAD}:null)}
function certClick(t,p){const s=ST.find(z=>z.id==='cert'),x=X(p,'cert');if(sLock(x)||!canWork(p,s))return toast('This stage is locked.');
 const cs=(p.certs||[]).slice();if(t.dataset.cadd!==undefined){cs.push({std:'',status:'Planned'});return patchProj(p,{certs:cs})}
 const i=+t.dataset.crm,c=cs[i];cs.splice(i,1);patchProj(p,{certs:cs},'Certification row removed: '+(c?.std||'blank'))}
async function certToggle(p){if(!head())return;
 if(p.cert){const x=X(p,'cert');if(x.startTs){const o=await ask('Remove the certification stage?',[{k:'c',l:'Type REMOVE to confirm',req:1}],'Remove','This stage has started. Its records stay saved and come back if you add the stage again.');if(!o||o.c!=='REMOVE')return}
  return patchProj(p,{cert:false},'Certification stage removed by Manish',{m:'Certification stage removed',to:p.lead})}
 patchProj(p,{cert:true},'Certification stage added by Manish',{m:'Certification stage added: set the time and list the standards',to:p.lead});toast('Certification stage added. Set its time in the stage.')}

const DC=[
 {k:'tech',n:'Technical specification',who:'Ganesh',slots:[['techspec','Technical specification sheet'],['kitspec','Kit specification sheet']]},
 {k:'bom',n:'Design & BOM',who:'Design',slots:[['ebom','Engineering BOM'],['mbom','Manufacturing BOM']]},
 {k:'cost',n:'Costing',who:'Manish',secret:1,slots:[['costing','Costing sheet (based on manufacturing BOM)']]},
 {k:'draw',n:'Manufacturing drawings',who:'Design',slots:[['dxf','Cutting DXF'],['bendd','Bending drawing (PDF)'],['fabd','Fabrication drawing'],['infill','Material infill sheet']]},
 {k:'packg',n:'Packaging details',who:'Design',slots:[['box','Corrugated box design'],['epe','EPE foam design'],['manual','Manual design'],['pouch','Poly zip pouch design'],['ply','Ply wooden box (if required)'],['pmisc','Miscellaneous']]},
 {k:'qc',n:'Final quality check',who:'QC',slots:[['pdi','Final quality check / PDI report']]},
 {k:'cert',n:'Regulatory compliance & certification',who:'Design',opt:1,slots:[['certapp','Application & technical file'],['certtest','Test reports'],['certdoc','Certificates']]},
 {k:'mkt',n:'Market pre-launch',who:'Ganesh',slots:[['img','Product images'],['leaf','Leaflets'],['opvid','Operational video'],['lsvid','Lifestyle video'],['launch','Launch date sheet']]}];
const WHO={Ganesh:'Ganesh',Design:'Design team (Manish, Shashi, Rajat)',Manish:'Manish Sharma only',QC:'Ajay (Quality)'};
const STAGE_DOCS={tech:['techspec','kitspec'],design:['ebom','mbom','dxf','bendd','fabd','infill'],wood:['box','epe','manual','pouch','ply'],assy:['pdi'],launch:['img','leaf','opvid','lsvid','launch'],cert:['certapp','certtest','certdoc']};
let COST=new Map();
const isPPC=()=>!!PROF&&PROF.status==='active'&&(PROF.name==='Ashish'||/ppc/i.test(PROF.dept||''));
const dcSec=k=>DC.find(s=>s.slots.some(z=>z[0]===k));
const dcFiles=(p,k)=>k==='costing'?(COST.get(p.id)?.files||[]):(p.dc?.[k]||[]);
const dcNA=(p,k)=>!!p.dcna?.[k]||(k==='infill'&&p.type!=='fire')||(k.startsWith('cert')&&!p.cert);
const dcCan=(p,who)=>!!me&&(head()||(who==='Ganesh'?(me==='Ganesh'||me===p.techBy):who==='Design'?isDesign(p):who==='QC'?me===QC:false));
const dcSee=sec=>!sec.secret||head()||isPPC();
function dcCount(p){let have=0,all=0,miss=[];for(const sec of DC){if(!dcSee(sec))continue;for(const[k,l]of sec.slots){if(dcNA(p,k))continue;all++;if(dcFiles(p,k).length)have++;else miss.push(l)}}return{have,all,miss}}
function dcChip(f){if(f.kind==='link')return '<a href="'+esc(/^https:\/\//i.test(f.url||'')?f.url:'#')+'" target="_blank" rel="noopener">'+esc(f.name)+' ↗</a>';return '<a href="#" data-file="'+esc(f.id)+'">'+esc(f.name)+'</a>'}
function dcHint(p,s){const ks=STAGE_DOCS[s.id];if(!ks)return '';return '<div class="files"><span class="note">Data Center:</span>'+ks.filter(k=>!dcNA(p,k)).map(k=>{const l=dcSec(k).slots.find(z=>z[0]===k)[1],ok=dcFiles(p,k).length;return '<span class="file'+(ok?'':' miss')+'">'+(ok?'✓ ':'✗ ')+esc(l)+'</span>'}).join('')+'<a class="sm" href="#dc-'+esc(p.id)+'">Open Data Center</a></div>'}
function vDC(){const p=P.get(pid);if(!p)return '<div class="panel empty"><h2>Project not found</h2><p><a href="#pipeline">Back to the pipeline</a></p></div>';
 const c=dcCount(p),pct=c.all?Math.round(c.have/c.all*100):0;
 let h='<div class="panel dchead"><p class="note" style="margin:0 0 4px"><a href="#pipeline">Pipeline</a> / <a href="#'+esc(p.id)+'">'+esc(p.name)+'</a> / Data Center</p><div class="ph"><h1>Data Center · '+esc(p.name)+'</h1><a class="btnl" href="#'+esc(p.id)+'">Back to stages</a></div>'
 +'<div class="dcsum"><div><b>'+c.have+'<small> of '+c.all+'</small></b><span>documents in place</span></div><div class="grow"><div class="bigbar"><i style="width:'+pct+'%"></i></div><p class="note">'+(c.miss.length?'Missing: '+esc(c.miss.join(', ')):'Everything is in place.')+'</p></div></div>'
 +'<p class="note">The single place for this product’s documents. The newest upload in each row is the current one; older ones stay as revisions. Uploads lock 3 hours after upload; only Manish Sharma can remove them after that.</p></div>';
 h+='<div class="dcgrid">'+DC.map(sec=>{if(sec.opt&&!p.cert)return '';if(!dcSee(sec))return '<div class="panel dcs"><h2>'+esc(sec.n)+'</h2><p class="note">Visible only to Manish Sharma and PPC.</p></div>';
  const can=sec.secret?head():dcCan(p,sec.who);
  return '<div class="panel dcs'+(sec.secret?' secret':'')+'"><div class="ph" style="margin-bottom:6px"><h2>'+esc(sec.n)+'</h2>'+(sec.secret?'<span class="chip red">Only Manish &amp; PPC</span>':'')+'</div><p class="note" style="margin:0 0 8px">Uploaded by '+esc(WHO[sec.who])+'</p>'
  +sec.slots.map(([k,l])=>{const fs=dcFiles(p,k),na=dcNA(p,k),curF=fs[fs.length-1],old=fs.slice(0,-1).reverse();
   return '<div class="slot'+(na?' na':'')+'" data-dc="'+k+'"><div class="sl"><b>'+esc(l)+'</b>'+(na?' <span class="chip">Not required</span>':fs.length?' <span class="chip dark">Rev '+fs.length+'</span>':' <span class="chip red">Missing</span>')+'</div>'
   +(curF?'<div class="files"><span class="file">'+dcChip(curF)+(canRm(curF)?'<button class="lnk" data-dcrm="'+(fs.length-1)+'" aria-label="Remove">✕</button>':'')+'</span><span class="note">'+esc(curF.by)+' · '+fdt(curF.t)+(curF.note?' · '+esc(curF.note):'')+'</span></div>':'')
   +(old.length?'<details class="note"><summary>'+old.length+' earlier revision'+(old.length>1?'s':'')+'</summary>'+old.map((f,j)=>'<div class="files"><span class="file">'+dcChip(f)+(canRm(f)?'<button class="lnk" data-dcrm="'+(fs.length-2-j)+'" aria-label="Remove">✕</button>':'')+'</span>'+esc(f.by)+' · '+fdt(f.t)+'</div>').join('')+'</details>':'')
   +'<div class="acts">'+(!na&&can?'<button class="sm" data-dcup>'+(fs.length?'Upload new revision':'Upload')+'</button><button class="sm" data-dclink>Add link</button>':'')
   +(head()&&!sec.secret&&!(k==='infill'&&p.type!=='fire')?'<button class="sm" data-dcna>'+(na?'Mark required':'Not required')+'</button>':'')+'</div></div>'}).join('')+'</div>'}).join('');
 const qr=[],sa=[],pa=[];
 for(const s of route(p)){const x=X(p,s.id);for(const f of x.qcFiles||[])qr.push([s,f,x.qc?.r==='OK'?'OK':'current']);for(const hh of x.qcHist||[])for(const f of hh.files||[])qr.push([s,f,'rejected']);for(const f of x.files||[])sa.push([s,f])}
 for(const b of p.bop||[])for(const m of b.thread||[])for(const f of m.files||[])pa.push([b,m,f]);
 const lst=(a,f)=>a.length?'<div class="q">'+a.map(f).join('')+'</div>':'<p class="note">Nothing yet.</p>';
 h+='<div class="panel dcs"><h2>QC reports from every stage</h2><p class="note" style="margin:0 0 8px">Collected automatically from the QC steps.</p>'+lst(qr,([s,f,r])=>'<div class="files"><span class="file">'+dcChip(f)+'</span><span class="note">'+esc(s.gate)+' · '+esc(r)+' · '+esc(f.by)+' · '+fdt(f.t)+'</span></div>')+'</div>';
 h+='<div class="panel dcs"><h2>Stage attachments</h2><p class="note" style="margin:0 0 8px">Files attached to the stages.</p>'+lst(sa,([s,f])=>'<div class="files"><span class="file">'+dcChip(f)+'</span><span class="note">'+esc(sname(s,p))+' · '+esc(f.by)+' · '+fdt(f.t)+'</span></div>')+'</div>';
 h+='<div class="panel dcs"><h2>Part drawings &amp; specs (stage 3)</h2><p class="note" style="margin:0 0 8px">Files exchanged between Design and Purchase, Tool room and Import.</p>'+lst(pa,([b,m,f])=>'<div class="files"><span class="file">'+dcChip(f)+'</span><span class="note">'+esc(b.name)+' · '+esc(TRACKS.find(z=>z.k===deptOf(b)).n)+' · '+esc(m.by)+' · '+fdt(m.t)+'</span></div>')+'</div>';
 return h+'</div>'}
const canRm=f=>head()||(f.by===me&&N()-f.t<H3);
async function costWrite(p,files){const body={pid:p.id,pname:p.name,files,t:N()};COST.set(p.id,body);render();
 try{await API.saveCosting(p.id,body)}catch(e){toast('Could not save costing: '+(e?.message||e))}}
async function dcClick(t,p){const sl=t.closest('[data-dc]');if(!sl)return;const k=sl.dataset.dc,sec=dcSec(k),lab=sec.slots.find(z=>z[0]===k)[1],fs=[...dcFiles(p,k)];
 const can=sec.secret?head():dcCan(p,sec.who);
 const save=(arr,msg,nt)=>{if(k==='costing')return costWrite(p,arr);p=P.get(p.id);return patchProj(p,{dc:{...(p.dc||{}),[k]:arr}},'Data Center – '+lab+': '+msg,nt)};
 if(t.dataset.dcup!==undefined){if(!can)return;const l=await upFiles(k==='costing'?'costing/'+p.id:'p/'+p.id+'/dc/'+k);if(!l||!l.length)return;const arr=[...fs,...l];toast('Saved to Data Center.');
  return save(arr,'uploaded '+l.map(f=>f.name).join(', '),sec.secret?null:{m:'Data Center: '+lab+' uploaded by '+me,to:HEAD})}
 if(t.dataset.dclink!==undefined){if(!can)return;const o=await ask('Add a link: '+lab,[{k:'name',l:'Title',req:1,wide:1,v:lab},{k:'url',l:'Link (https://, e.g. Google Drive or OneDrive)',req:1,wide:1},{k:'note',l:'Note (optional)',wide:1}],'Add link','Use a link for very large files (over 50 MB) or files kept on Google Drive / OneDrive. Make sure everyone who needs it can open the link.');
  if(!o)return;if(!/^https:\/\/\S+$/i.test(o.url))return toast('The link must start with https://');
  return save([...fs,{kind:'link',name:o.name,url:o.url,note:o.note,by:me,t:N()}],'link added',sec.secret?null:{m:'Data Center: '+lab+' link added by '+me,to:HEAD})}
 if(t.dataset.dcrm!==undefined){const i=+t.dataset.dcrm,f=fs[i];if(!f||!canRm(f))return;if(!(await ask('Remove “'+f.name+'”?',[],'Remove')))return;fs.splice(i,1);if(f.id)API.removeFile(f.id).catch(()=>{});return save(fs,'removed '+f.name)}
 if(t.dataset.dcna!==undefined){if(!head())return;p=P.get(p.id);const na={...(p.dcna||{}),[k]:!p.dcna?.[k]};return patchProj(p,{dcna:na},'Data Center – '+lab+': '+(na[k]?'not required':'required'))}}

/* ---------- notifications ---------- */
const seenKey=()=>'ozseen:'+(me||'-');
const getSeen=()=>{try{return +localStorage.getItem(seenKey())||0}catch(e){return 0}};
function renderBell(){const s=getSeen(),n=NOTES.filter(x=>x.t>s&&x.by!==me).length,b=$('#bn');b.hidden=!n;b.textContent=n;document.title=(n?'('+n+') ':'')+'Ozone NPD stage-gate tracker';
 if($('#np').classList.contains('open'))$('#nplist').innerHTML=NOTES.length?NOTES.map(x=>'<a href="#'+esc(x.pid||'admin')+'" class="'+(x.t>s&&x.by!==me?'new':'')+'"><time>'+esc(fdt(x.t))+' · '+esc(x.by)+(x.to&&x.to===me?' · for you':'')+'</time><b>'+esc(x.pname||'Access request')+'</b> — '+esc(x.m)+'</a>').join(''):'<p class="note">No notifications yet.</p>'}
$('#bell').onclick=()=>{$('#np').classList.add('open');renderBell();setTimeout(()=>{try{localStorage.setItem(seenKey(),String(N()))}catch(e){}},1500);$('#npx').focus()};
$('#npx').onclick=()=>{$('#np').classList.remove('open');renderBell()};
$('#nplist').addEventListener('click',e=>{if(e.target.closest('a'))$('#np').classList.remove('open')});

/* ---------- render ---------- */
function render(){computeGate();renderBell();const m=$('#main');if(m.contains(document.activeElement)&&document.activeElement.matches('input,select,textarea')){pend=true;return}pend=false;
 const okG=gate==='ok';$('#newp').hidden=!okG;$('#bell').hidden=!okG;$('#nav').parentElement.hidden=!okG;$('#navadmin').hidden=!head();$('#signout').hidden=!SESSION;{const n=[...PROFS.values()].filter(x=>x.status==='pending').length,b=$('#adminbadge');b.hidden=!head()||!n;b.textContent=n}
 $('#who').innerHTML=okG?'Signed in as<b>'+esc(me)+(head()?' · Admin':'')+'</b>':'';
 if(!okG){m.innerHTML=vGate();return}
 for(const a of document.querySelectorAll('#nav a'))a.classList.toggle('on',a.dataset.v===view);
 let h='';if(err)h+='<div class="banner">'+esc(err)+'</div>';else if(stale)h+='<div class="banner">Shared data can’t be reached right now; what you see may be out of date.</div>';
 if(!loaded&&!err){m.innerHTML=h+'<div class="empty">Loading projects…</div>';return}
 h+=view==='admin'&&head()?vAdmin():view==='queue'?vQueue():view==='register'?vRegister():view==='process'?vProcess():view==='project'?vProject():view==='dc'?vDC():vPipeline();
 m.innerHTML=h}
document.addEventListener('focusout',()=>setTimeout(()=>{if(pend)render()},0));
setInterval(render,60000);
function go(){const h=decodeURIComponent(location.hash.slice(1));if(['pipeline','queue','register','process','admin'].includes(h)){view=h;pid=null}else if(h.startsWith('p-')){view='project';pid=h}else if(h.startsWith('dc-p-')){view='dc';pid=h.slice(3)}else{view='pipeline';pid=null}render();scrollTo(0,0)}
addEventListener('hashchange',go);

/* ---------- events ---------- */
const PFIELDS=p=>[{k:'name',l:'Project / product name',v:p.name,req:1,wide:1},{k:'type',l:'Product type',v:p.type,opts:[['fire',TYPES.fire],['std',TYPES.std]]},{k:'no',l:'Project no.',v:p.no},{k:'design',l:'Design no.',v:p.design},{k:'value',l:'Project value (₹)',t:'number',v:p.value},{k:'start',l:'Start date',t:'date',v:p.start||today()},{k:'due',l:'Due date for final closure',t:'date',v:p.due},{k:'lead',l:'Design lead',v:p.lead,opts:['Shashi Kumar','Rajat Sharma','Manish Sharma']},{k:'techBy',l:'Technical sheet by',v:p.techBy||'Ganesh',opts:TEAM.map(t=>t.n)}];
$('#newp').onclick=async()=>{if(!API.configured)return;if(gate!=='ok')return;
 const o=await ask('New project',[...PFIELDS({}),...(head()?[{k:'dt',l:'Technical sheet time (days)',t:'number'},{k:'dd',l:'Design time (days)',t:'number'}]:[])],'Create project',head()?'Set the BOP department times on the project page.':'Manish Sharma will set the times of the first three stages.');
 if(!o||!o.name)return;const days={};if(+o.dt>0)days.tech=+o.dt;if(+o.dd>0)days.design=+o.dd;delete o.dt;delete o.dd;o.days=days;const id='p-'+N().toString(36)+Math.random().toString(36).slice(2,5);
 const p={id,...o,created:N(),updated:N(),stages:{},bop:[],log:[]};p.log=logArr(p,'Project created ('+TYPES[o.type]+')');P.set(id,p);location.hash=id;
 write(id,()=>API.createProject(p));note(p,null,'New project created ('+TYPES[o.type]+')',o.techBy)};

const main=$('#main');
main.addEventListener('toggle',e=>{const d=e.target;if(d.dataset?.bi!==undefined&&pid){const k=pid+':'+d.dataset.bi;d.open?openParts.add(k):openParts.delete(k)}},true);
main.addEventListener('input',e=>{if(e.target.dataset.qr!==undefined){const r=e.target.closest('[data-s]');if(r&&pid)qrd[pid+':'+r.dataset.s]=e.target.value;return}if(e.target.dataset.pm!==undefined){const d=e.target.closest('[data-bi]');if(d&&pid)drafts[pid+':'+d.dataset.bi]=e.target.value;return}if(e.target.id==='fq'){fq=e.target.value;const pos=e.target.selectionStart;e.target.blur();pend=false;render();const n=$('#fq');n.focus();n.setSelectionRange(pos,pos)}});
main.addEventListener('change',e=>{const t=e.target;
 if(t.id==='ft'){ft=t.value;t.blur();render();return}
 if(t.name==='pick'){$('#newname').hidden=t.value!=='__new';return}
 if(t.dataset.dur!==undefined)return;
 const p=P.get(pid);if(!p)return;
 if(t.dataset.pm!==undefined)return;
 if(t.closest('[data-t]'))return bopChange(t,p);
 if(t.dataset.cf!==undefined)return certChange(t,p);
 if(t.dataset.dd!==undefined){const v=+t.value,k=t.dataset.dd,sn=ST.find(z=>z.id===k).n;t.blur();if(!head()||!(v>0))return;return patchProj(p,{days:{...(p.days||{}),[k]:v}},sn+': time set to '+v+' days by Manish',{m:sn+': time set to '+v+' days',to:k==='tech'?owner(p,ST[0]):p.lead})}
 const row=t.closest('[data-s]');if(!row||!t.dataset.f)return;const s=ST.find(x=>x.id===row.dataset.s),x=X(p,s.id),f=t.dataset.f,v=t.value.trim();
 t.blur();if(sLock(x)||!canWork(p,s))return toast('This stage is locked.');
 patchStage(p,s.id,{[f]:v},sname(s,p)+': '+(f==='rem'?'remarks → '+(v||'cleared'):'responsible → '+v))});

main.addEventListener('click',async e=>{const t=e.target.closest('button');if(!t)return;
 if(t.dataset.ad)return adminAct(t.dataset.ad,t.dataset.id);
 if(t.id==='csv')return exportCsv();if(t.id==='copy')return copyTable();
 if(t.id==='savedur'){if(!head())return;const days={};for(const i of main.querySelectorAll('[data-dur]')){const v=+i.value;if(v>0)days[i.dataset.dur]=v}
  CFG={days};toast('Saving…');try{await API.saveConfig({days,t:N(),by:me});toast('Durations saved.')}catch(e){toast('Could not save durations: '+(e?.code||e))}return}
 const p=P.get(pid);if(!p)return;
 if(t.id==='editp'){const o=await ask('Edit project',PFIELDS(p));if(o)patchProj(p,o,'Project details edited');return}
 if(t.id==='delp'){const o=await ask('Delete “'+p.name+'”?',[{k:'c',l:'Type DELETE to confirm',req:1}],'Delete');if(o&&o.c==='DELETE'){P.delete(p.id);location.hash='pipeline';write(p.id,()=>API.deleteProject(p.id))}return}
 if(t.id==='dcbtn'){location.hash='dc-'+p.id;return}
 if(t.id==='certbtn')return certToggle(p);
 if(t.dataset.qx!==undefined)return qxSave(t,p);
 if(t.dataset.cadd!==undefined||t.dataset.crm!==undefined)return certClick(t,p);
 if(t.closest('[data-dc]'))return dcClick(t,p);
 if(t.closest('[data-t]'))return bopClick(t,p);
 const row=t.closest('[data-s]');if(!row)return;const s=ST.find(z=>z.id===row.dataset.s),x=X(p,s.id),nm=sname(s,p),now=N();
 if(t.dataset.up)return pickUpload(p.id,s.id,t.dataset.up);
 if(t.dataset.rm){const[kind,i]=t.dataset.rm.split(':'),key=kind==='qc'?'qcFiles':'files',arr=[...(x[key]||[])],f=arr[+i];if(!f)return;
  const o=await ask('Remove “'+f.name+'”?',[],'Remove');if(!o)return;arr.splice(+i,1);patchStage(p,s.id,{[key]:arr},nm+': removed '+f.name);if(f.id)API.removeFile(f.id).catch(()=>{});return}
 if(t.dataset.st){const k=t.dataset.st;if(k===x.status)return;if(sLock(x))return toast('Locked. Request an edit from Manish.');
  const ch={status:k};let msg=nm+': '+label({status:k}),nt=null;
  if(!x.startTs){const d=dur(p,s);if(!d)return toast('Design time is not set yet.');ch.startTs=now;ch.dueTs=now+d*DAY;msg+=' (started, due '+fdt(ch.dueTs)+')'}
  if(k==='hold'){const o=await ask('Put on hold',[{k:'why',l:'Reason for hold (the ageing clock keeps running)',req:1,area:1,wide:1}],'Hold');if(!o||!o.why)return;ch.rem=o.why;msg+=' — '+o.why;nt={m:nm+' put on HOLD: '+o.why,to:HEAD}}
  if(k==='done'){const o=await ask('Mark “'+nm+'” completed?',[{k:'rem',l:'Completion note (optional)',v:x.rem||'',area:1,wide:1}],'Mark completed','It goes to '+s.c+' for '+s.gate+'. After 3 hours it can only be changed with Manish Sharma’s approval.');if(!o)return;
   ch.doneTs=now;ch.qc={};ch.qcFiles=[];ch.passTs=null;ch.rem=o.rem;msg+=' — sent for '+s.gate;nt={m:nm+' completed by '+(me||'someone')+'. Waiting for '+s.gate+'.',to:s.c}}
  else if(x.status==='done'){ch.doneTs=null;ch.qc=null;ch.passTs=null;ch.unlockUntil=0;msg+=' (completion withdrawn)';nt=nt||{m:nm+' re-opened: '+label({status:k}),to:HEAD}}
  return patchStage(p,s.id,ch,msg,nt)}
 const sq=seqOf(p),nx=SEQ.includes(s.id)?sq[sq.findIndex(z=>z.id===s.id)+1]:null;
 switch(t.dataset.a){
  case'ok':{if(!canCheck(p,s))return;const qn=(qrd[p.id+':'+s.id]||'').trim();
   if(QCREM.includes(s.id)){if(!(x.qcFiles||[]).length&&!qn)return toast('Attach a QC report or write a QC remark first.')}else if(s.c===QC&&!(x.qcFiles||[]).length)return toast('Upload the QC report first.');
   delete qrd[p.id+':'+s.id];
   return patchStage(p,s.id,{qc:{r:'OK',by:me,t:now,note:qn},passTs:now,rem:x.rem||''},s.gate+': OK — gate passed'+(qn?' · remark: '+qn:''),{m:s.gate+' passed (OK by '+me+')'+(nx?'. Next: '+sname(nx,p)+' — '+owner(p,nx):route(p).some(z=>z.id!==s.id&&!fin(X(p,z.id)))?'':'. All stages passed.'),to:nx?owner(p,nx):HEAD})}
  case'reject':{if(!canCheck(p,s))return;const o=await ask('Reject: '+s.gate,[{k:'note',l:'Reason for reject (what must be reworked)',req:1,area:1,wide:1}],'Reject','Attach the QC report before rejecting if you have one. The ageing clock keeps running during rework.');if(!o||!o.note)return;
   if(s.id==='bop')await resetTracks(p);
   return patchStage(p,s.id,{status:'wip',doneTs:null,passTs:null,qc:null,qcFiles:[],rem:o.note,rework:(x.rework||0)+1,qcHist:[{by:me,t:now,note:o.note,files:x.qcFiles||[]},...(x.qcHist||[])]},s.gate+': REJECTED — '+o.note,{m:s.gate+' REJECTED: '+o.note+'. Back to '+owner(p,s)+' for rework.',to:owner(p,s)})}
  case'request':{const o=await ask('Request edit',[{k:'why',l:'What needs to change and why',req:1,area:1,wide:1}],'Send request','Manish Sharma will be notified.');if(!o||!o.why)return;
   return patchStage(p,s.id,{unlockReq:{by:me,t:now,why:o.why}},nm+': edit requested — '+o.why,{m:'Edit request on '+nm+': '+o.why,to:HEAD})}
  case'approve':if(!head())return;return patchStage(p,s.id,{unlockReq:null,unlockUntil:now+UNLOCK},nm+': edit approved for 24 h',{m:'Edit approved on '+nm+' for 24 hours',to:x.unlockReq?.by})
  case'decline':if(!head())return;return patchStage(p,s.id,{unlockReq:null},nm+': edit request declined',{m:'Edit request on '+nm+' declined',to:x.unlockReq?.by})
  case'na':{if(!head())return;const o=await ask('Mark “'+nm+'” not applicable?',[],'Confirm');if(!o)return;return patchStage(p,s.id,{status:'na'},nm+': marked not applicable')}
  case'undo-na':if(!head())return;return patchStage(p,s.id,{status:x.startTs?'wip':'todo'},nm+': restored')}});

/* ---------- sign-in, access and admin ---------- */
function computeGate(){
 if(!API.configured){gate='setup';return}
 if(authMode==='recovery'){gate='auth';return}
 if(SESSION===undefined){gate='loading';return}
 if(!SESSION){gate='auth';me='';return}
 if(PROF===undefined){gate='loading';return}
 if(PROF===null){gate='noprofile';me='';return}
 if(PROF.status==='active'){me=PROF.name||PROF.email;gate='ok';return}
 me='';gate=PROF.status}
const nameField=(v)=>{const taken=new Set([...PROFS.values()].filter(a=>a.status==='active').map(a=>a.name));
 const opts=TEAM0.filter(t=>t.n!==HEAD&&!taken.has(t.n));const listed=opts.some(t=>t.n===v);
 return '<label>Your name<select name="pick"><option value="">Choose your name…</option>'+opts.map(t=>'<option'+(t.n===v?' selected':'')+'>'+esc(t.n)+'</option>').join('')+'<option value="__new"'+(v&&!listed?' selected':'')+'>My name is not listed</option></select></label>'
 +'<label id="newname"'+(v&&!listed?'':' hidden')+'>Full name<input name="fullname" value="'+esc(v&&!listed?v:'')+'"></label>'};
const personFields=(p={})=>nameField(p.name||'')+'<label>Department / role<input name="dept" value="'+esc(p.dept||'')+'" placeholder="e.g. Quality, Production, NPD"></label><label>Mobile (optional)<input name="mobile" type="tel" value="'+esc(p.mobile||'')+'"></label>';
function vGate(){
 const msg=authMsg?'<div class="banner">'+esc(authMsg)+'</div>':'';
 if(gate==='setup')return '<div class="panel gatep"><h1>Not connected yet</h1><p>Open <b>config.js</b> and fill in your Supabase project URL and anon key. The steps are in <b>docs/SETUP.md</b>.</p></div>';
 if(gate==='loading')return '<div class="empty">Checking your sign-in…</div>';
 if(gate==='auth'){
  const em='<label>Email<input name="email" type="email" autocomplete="username" required placeholder="name@example.com"></label>';
  if(authMode==='recovery')return '<div class="panel gatep"><h1>Set a new password</h1>'+msg+'<form id="auth" data-mode="recovery" class="q" novalidate><label>New password<input name="pw" type="password" autocomplete="new-password" minlength="8" required></label><label>Repeat new password<input name="pw2" type="password" autocomplete="new-password" required></label><div class="acts"><button class="pri">Save password</button></div></form></div>';
  if(authMode==='sent')return '<div class="panel gatep"><h1>Check your mailbox</h1>'+msg+'<div class="acts"><button data-auth="signin" class="pri">Back to sign in</button>'+(authSent?'<button data-auth="resend">Send the confirmation mail again</button>':'')+'</div></div>';
  if(authMode==='signup')return '<div class="panel gatep"><h1>Create your Ozone NPD login</h1>'+msg+'<p class="note">'+esc(HEAD)+': enter only your email and password; your name is filled in for you. Everyone else: use your work email if you have one. We send a confirmation link to your mailbox; after you confirm it, Manish Sharma approves your access.</p>'
   +'<form id="auth" data-mode="signup" class="q" style="margin-top:12px" novalidate>'+em+'<label>Password (at least 8 characters)<input name="pw" type="password" autocomplete="new-password" minlength="8" required></label><label>Repeat password<input name="pw2" type="password" autocomplete="new-password" required></label>'+personFields()
   +'<div class="acts"><button class="pri">Create login</button><button type="button" data-auth="signin">I already have a login</button></div></form></div>';
  if(authMode==='forgot')return '<div class="panel gatep"><h1>Reset your password</h1>'+msg+'<form id="auth" data-mode="forgot" class="q" novalidate>'+em+'<div class="acts"><button class="pri">Send reset link</button><button type="button" data-auth="signin">Back to sign in</button></div></form></div>';
  return '<div class="panel gatep"><h1>Sign in</h1>'+msg+'<p class="note">For Ozone Corp staff and approved partners.</p><form id="auth" data-mode="signin" class="q" novalidate>'+em+'<label>Password<input name="pw" type="password" autocomplete="current-password" required></label>'
   +'<div class="acts"><button class="pri">Sign in</button><button type="button" data-auth="signup">Create a login</button><button type="button" class="lnk" data-auth="forgot">Forgot password?</button></div></form></div>'}
 if(gate==='disabled')return '<div class="panel gatep"><h1>Your access is switched off</h1><p>Please contact Manish Sharma, '+esc(ADMIN_EMAIL)+'.</p></div>';
 if(gate==='pending')return '<div class="panel gatep"><h1>Waiting for approval</h1><p>Your request as <b>'+esc(PROF.name||'—')+'</b> ('+esc(PROF.email)+') was sent on '+fdt(Date.parse(PROF.requested_at))+'. Manish Sharma has been notified. This page opens by itself once he approves.</p></div>';
 const again=gate==='rejected';
 return '<div class="panel gatep"><h1>'+(again?'Apply again':'Request access')+'</h1>'+(again?'<div class="banner">Your last request was not approved'+(PROF.reason?': '+esc(PROF.reason):'')+'.</div>':'')+msg
  +'<p class="note">Signed in as '+esc(SESSION.user.email)+'. Manish Sharma approves your access.</p><form id="auth" data-mode="'+(again?'reapply':'request')+'" class="q" novalidate>'+personFields(again?PROF:{})+'<div class="acts"><button class="pri">Request access</button></div></form></div>'}
let authSent='';
main.addEventListener('click',async e=>{const b=e.target.closest('[data-auth]');if(!b)return;e.preventDefault();const m=b.dataset.auth;
 if(m==='resend'){try{await API.resendConfirmation(authSent);toast('Sent again. Check your mailbox and spam folder.')}catch(err){toast(err.message)}return}
 authMode=m;authMsg='';render();main.querySelector('input')?.focus()});
main.addEventListener('submit',async e=>{if(e.target.id!=='auth')return;e.preventDefault();const f=e.target.elements,mode=e.target.dataset.mode,btn=e.target.querySelector('.pri');
 const val=n=>(f[n]?.value||'').trim(),em=val('email').toLowerCase();
 const person=()=>{const pick=val('pick'),name=(pick==='__new'?val('fullname'):pick).trim();return{name,dept:val('dept'),mobile:val('mobile')}};
 const done=(m,mode2)=>{authMsg=m;if(mode2)authMode=mode2;render()};
 try{btn.disabled=true;
  if(mode==='signin'){if(!em||!val('pw'))return toast('Enter your email and password.');await API.signIn(em,val('pw'));authMsg='';return}
  if(mode==='signup'){if(!okMail(em))return toast('Enter a valid email address.');if(val('pw').length<8)return toast('Use at least 8 characters for the password.');if(val('pw')!==val('pw2'))return toast('The two passwords are different.');
   const isHead=em.toLowerCase()===ADMIN_EMAIL.toLowerCase();
   const ps=isHead?{name:HEAD,dept:'NPD Head',mobile:val('mobile')}:person();if(!ps.name)return toast('Choose or type your name.');
   const r=await API.signUp(em,val('pw'),ps);authSent=em;
   if(r.session)return; // email confirmation switched off in Supabase: signed in already
   return done('We sent a confirmation link to '+em+'. Open it to confirm your email, then sign in. Manish Sharma then approves your access.','sent')}
  if(mode==='forgot'){if(!okMail(em))return toast('Enter a valid email address.');await API.resetPassword(em);authSent='';return done('If '+em+' has a login, a reset link is on its way. Open it on this device to set a new password.','sent')}
  if(mode==='recovery'){if(val('pw').length<8)return toast('Use at least 8 characters.');if(val('pw')!==val('pw2'))return toast('The two passwords are different.');await API.setPassword(val('pw'));authMode='signin';authMsg='';toast('Password saved.');history.replaceState(null,'',location.pathname+'#pipeline');return onSession(await API.session())}
  if(mode==='request'||mode==='reapply'){const ps=person();if(!ps.name)return toast('Choose or type your name.');
   if(mode==='request')await API.requestAccess(ps.name,ps.dept,ps.mobile);else await API.updateProfile(uid,{...ps,status:'pending'});
   await loadProfile();authMsg='';render();return}
 }catch(err){const m=err?.message||String(err);
  if(/not confirmed/i.test(m)){authSent=em;return done('Your email is not confirmed yet. Open the link we sent to '+em+', or send it again.','sent')}
  if(/invalid login/i.test(m))return done('Wrong email or password.');
  if(/only @/i.test(m)||/valid email/i.test(m)||/database error saving new user/i.test(m))return done('This email address can’t be registered. Check it, or ask Manish Sharma.');
  done(m)}
 finally{if(btn&&btn.isConnected)btn.disabled=false}});

function vAdmin(){const all=[...PROFS.values()],pendR=all.filter(r=>r.status==='pending').sort((a,b)=>b.requested_at.localeCompare(a.requested_at)),rej=all.filter(r=>r.status==='rejected'),accs=all.filter(a=>a.status==='active'||a.status==='disabled').sort((a,b)=>(a.name||'').localeCompare(b.name||''));
 const ch=r=>(r.confirmed_at?'<span class="chip dark">Email confirmed</span>':'<span class="chip red">Not confirmed yet</span>')+(isCompany(r.email)?'':' <span class="chip">Outside Ozone</span>');
 const btn=(a,id,l,c)=>'<button class="sm'+(c?' '+c:'')+'" data-ad="'+a+'" data-id="'+esc(id)+'">'+l+'</button>';
 const ts=v=>v?fdt(Date.parse(v)):'—';
 let h='<div class="ph"><h1 style="margin-bottom:14px">Admin panel</h1><div class="acts"><button id="backup">Download full backup (JSON)</button></div></div>';
 h+='<div class="panel"><div class="ph"><h2>Access requests</h2><span class="chip dark">'+pendR.length+'</span></div>'+(pendR.length?'<div class="scroll"><table class="stack"><thead><tr><th>Name</th><th>Ozone email</th><th>Email check</th><th>Department</th><th>Mobile</th><th>Requested</th><th>Action</th></tr></thead><tbody>'+pendR.map(r=>'<tr><td>'+esc(r.name)+'</td><td>'+esc(r.email)+'</td><td>'+ch(r)+'</td><td>'+esc(r.dept)+'</td><td>'+esc(r.mobile)+'</td><td>'+ts(r.requested_at)+'</td><td><div class="acts">'+btn('approve',r.id,'Approve','pri')+btn('reject',r.id,'Reject','bad')+'</div></td></tr>').join('')+'</tbody></table></div>':'<p class="note">No requests waiting.</p>')+'</div>';
 h+='<div class="panel"><div class="ph"><h2>Users</h2><span class="chip">'+accs.length+'</span></div>'+(accs.length?'<div class="scroll"><table class="stack"><thead><tr><th>Name in app</th><th>Ozone email</th><th>Department</th><th>Approved</th><th>Status</th><th>Action</th></tr></thead><tbody>'+accs.map(a=>'<tr><td>'+esc(a.name)+(a.id===uid?' (you)':'')+(a.role==='admin'?' <span class="chip dark">Admin</span>':'')+'</td><td>'+esc(a.email)+'</td><td>'+esc(a.dept)+'</td><td>'+ts(a.approved_at)+'</td><td>'+(a.status==='disabled'?'<span class="chip red">Disabled</span>':'<span class="chip dark">Active</span>')+'</td><td>'+(a.id===uid?'':'<div class="acts">'+btn('edit',a.id,'Edit')+btn('toggle',a.id,a.status==='disabled'?'Enable':'Disable')+btn('remove',a.id,'Remove','bad')+'</div>')+'</td></tr>').join('')+'</tbody></table></div>':'<p class="note">No approved users yet.</p>')+'</div>';
 if(rej.length)h+='<div class="panel"><h2 style="margin-bottom:8px">Rejected requests</h2><div class="q">'+rej.map(r=>'<div class="qi"><div><b>'+esc(r.name)+'</b> · '+esc(r.email)+'<div class="m">'+esc(r.reason||'No reason given')+' · '+ts(r.requested_at)+'</div></div>'+btn('clear',r.id,'Delete')+'</div>').join('')+'</div></div>';
 h+='<div class="panel"><h2>How a person gets a login</h2><ol style="padding-left:20px"><li>Send them the app link.</li><li>They choose <b>Create a login</b> and register with their email and a password. Any address works: Ozone staff, vendors or consultants.</li><li>They get a confirmation mail and click the link in it.</li><li>Their request appears above and in your notifications. Approve it and choose their name in the app: the name decides which stages are theirs.</li><li>Until you approve, they see nothing of the projects. Disable or remove a login here at any time.</li></ol></div>';
 return h}
async function adminAct(a,id){if(!head())return;const r=PROFS.get(id);if(!r)return;
 const names=()=>[...new Set([...TEAM0.map(t=>t.n).filter(n=>n!==HEAD),r.name].filter(Boolean))];
 try{
 if(a==='approve'){const o=await ask('Approve '+(r.name||r.email),[{k:'name',l:'Name in the app (decides which stages are theirs)',v:r.name,opts:names()},{k:'dept',l:'Department / role',v:r.dept}],'Approve',r.email+(r.confirmed_at?': email confirmed.':': email NOT confirmed yet.')+(isCompany(r.email)?'':' This is not an Ozone address: approve only if you know who it is.'));if(!o)return;
  const dup=[...PROFS.values()].find(x=>x.id!==id&&x.name===o.name&&x.status==='active');
  if(dup&&!(await ask(o.name+' already has a login',[],'Approve anyway','Another login ('+(dup.email||'')+') already uses this name. Both would act as '+o.name+'.')))return;
  await API.updateProfile(id,{name:o.name,dept:o.dept,status:'active',reason:'',approved_at:new Date().toISOString(),approved_by:me});note({},null,o.name+' ('+r.email+') now has access',o.name);return toast('Approved.')}
 if(a==='reject'){const o=await ask('Reject '+(r.name||r.email)+'?',[{k:'reason',l:'Reason (they will see it)',area:1,wide:1}],'Reject');if(!o)return;await API.updateProfile(id,{status:'rejected',reason:o.reason});return toast('Rejected.')}
 if(a==='edit'){const o=await ask('Edit '+r.name,[{k:'name',l:'Name in the app',v:r.name,opts:names()},{k:'dept',l:'Department / role',v:r.dept}]);if(!o)return;await API.updateProfile(id,o);return toast('Saved.')}
 if(a==='toggle'){await API.updateProfile(id,{status:r.status==='disabled'?'active':'disabled'});return toast(r.status==='disabled'?'Enabled.':'Disabled.')}
 if(a==='remove'){if(!(await ask('Remove '+r.name+'’s login?',[],'Remove','They keep their sign-in but see nothing until they request access again and you approve it.')))return;await API.deleteProfile(id);return toast('Removed.')}
 if(a==='clear'){await API.deleteProfile(id);return toast('Deleted.')}
 }catch(e){toast('Could not save: '+(e?.message||e))}}

/* ---------- export ---------- */
function rows(){const head2=['S.No.','Project','Product','Project No.','Design No.','Value','Lead','Tech sheet by','Start','Due for closure','Tech sheet days','Design days','Current stage','Concerned person','Reason of pending','Project age (days)','Delay (days)'];
 for(const s of ST)head2.push(...['responsible','status','started','due','work completed','QC result','gate passed','ageing (days)','delay (days)','rework count','remarks'].map(k=>s.n+' – '+k));
 for(const t of TRACKS)head2.push(...['responsible','days','status','started','due','completed','parts'].map(k=>'BOP '+t.n+' – '+k));
 const r2=v=>v?(v/DAY).toFixed(1):'';const out=[head2];
 filt().forEach((p,i)=>{const c=cur(p),x=c?X(p,c.id):{};const r=[i+1,p.name,TYPES[p.type],p.no,p.design,p.value,p.lead,p.techBy,p.start,p.due,p.days?.tech||'',p.days?.design||p.designDays||'',c?sname(c,p):'Closed',c?(qcPending(x)?c.c:owner(p,c)):'',x.rem||'',r2(pAge(p)),r2(pdelay(p))];
  for(const s of ST){const y=X(p,s.id);r.push(...(route(p).includes(s)?[owner(p,s),label(y),y.startTs?fdt(y.startTs):'',y.dueTs?fdt(y.dueTs):'',y.doneTs?fdt(y.doneTs):'',y.qc?.r?y.qc.r+' by '+y.qc.by:'',y.passTs?fdt(y.passTs):'',r2(ageMs(y)),r2(delayMs(y)),y.rework||'',y.rem||'']:['','—','','','','','','','','','']))}
  for(const t of TRACKS){const tr=p.tracks?.[t.k]||{};r.push(...(tr.need===false?['','not needed','','','','','']:[trackOwner(p,t),tr.days||'',tr.status?label({status:tr.status}):'Not started',tr.startTs?fdt(tr.startTs):'',tr.dueTs?fdt(tr.dueTs):'',tr.doneTs?fdt(tr.doneTs):'',(p.bop||[]).filter(b=>deptOf(b)===t.k).map(b=>b.name+' ('+(b.status||'')+')').join('; ')]))}
  out.push(r)});return out}
const csvCell=v=>{v=String(v??'');if(/^[=+\-@]/.test(v))v="'"+v;return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
async function exportCsv(){const data=rows().map(r=>r.map(csvCell).join(',')).join('\r\n');
 saveFile('Ozone-NPD-tracker-'+today()+'.csv',new Blob(['\ufeff'+data],{type:'text/csv'}))}
async function copyTable(){try{await navigator.clipboard.writeText(rows().map(r=>r.map(v=>String(v??'').replace(/[\t\n]/g,' ')).join('\t')).join('\n'));toast('Copied. Paste into Excel.')}catch(e){toast('Copy was blocked by the browser.')}}

/* ---------- files, downloads, desktop alerts ---------- */
function saveFile(name,blob){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000)}
const VIEWABLE=/\.(pdf|png|jpe?g|gif|webp|svg|mp4|webm|txt)$/i;
document.addEventListener('click',async e=>{const a=e.target.closest('a[data-file]');if(!a)return;e.preventDefault();const path=a.dataset.file;
 if(!VIEWABLE.test(path)){try{const u=await API.fileUrl(path,a.textContent.trim()||'file');const x=document.createElement('a');x.href=u;document.body.append(x);x.click();x.remove()}catch(err){toast('Could not download the file: '+(err?.message||err))}return}
 const w=window.open('','_blank');try{const u=await API.fileUrl(path);if(w){w.opener=null;w.location.href=u}else location.href=u}catch(err){if(w)w.close();toast('Could not open the file: '+(err?.message||err))}});
main.addEventListener('click',async e=>{if(!e.target.closest('#backup'))return;if(!head())return;toast('Preparing backup…');
 try{const d=await API.backup();saveFile('Ozone-NPD-backup-'+today()+'.json',new Blob([JSON.stringify(d,null,1)],{type:'application/json'}))}catch(err){toast('Backup failed: '+(err?.message||err))}});
const canDesk=()=>'Notification' in window;
function desk(list){if(!canDesk()||Notification.permission!=='granted')return;for(const n of list.slice(0,3)){try{new Notification('Ozone NPD'+(n.pname?' · '+n.pname:''),{body:n.m,tag:'oz'+n.id})}catch(e){}}}
$('#nplist').addEventListener('click',async e=>{if(!e.target.closest('#deskon'))return;e.preventDefault();try{await Notification.requestPermission()}catch(err){}renderBell()});
const bell0=renderBell;
renderBell=function(){bell0();if(!$('#np').classList.contains('open')||!canDesk()||Notification.permission!=='default')return;
 $('#nplist').insertAdjacentHTML('afterbegin','<button class="sm" id="deskon" style="margin-bottom:8px">Turn on desktop alerts for messages addressed to me</button>')};
$('#signout').onclick=async()=>{try{await API.signOut()}catch(e){}location.hash='pipeline';location.reload()};

/* ---------- start-up ---------- */
let started=false,firstNotes=true,pollT=null;
async function loadProfile(){if(!SESSION){PROF=undefined;return}try{PROF=await API.myProfile(SESSION.user.id)}catch(e){PROF=null;authMsg=e?.message||String(e)}}
function poll(){clearInterval(pollT);pollT=setInterval(async()=>{if(!SESSION||started)return clearInterval(pollT);const before=PROF?.status;await loadProfile();
 if(PROF?.status==='active'){clearInterval(pollT);startData()}if(PROF?.status!==before)render()},15000)}
function startData(){if(started)return;started=true;
 const tm=setTimeout(()=>{stale=true;render()},10000);
 API.listenProjects((list,e)=>{clearTimeout(tm);if(e){err='Could not load projects: '+(e.message||e);loaded=true;render();return}
  stale=false;err='';P=new Map(list.map(p=>[p.id,p]));loaded=true;render()});
 API.listenConfig(d=>{if(d){CFG={days:{},...d};render()}});
 API.listenProfiles(list=>{if(!list)return;PROFS=new Map(list.map(p=>[p.id,p]));
  const extra=list.filter(a=>a.name&&a.status==='active'&&!TEAM0.some(t=>t.n===a.name)).map(a=>({n:a.name,r:a.dept||'Team member',t:'x'}));
  TEAM=[...TEAM0,...extra.filter((x,i,arr)=>arr.findIndex(y=>y.n===x.n)===i)];
  const mine=PROFS.get(uid);if(mine){PROF=mine;if(mine.status!=='active')location.reload()}render()});
 if(head()||isPPC())API.listenCosting(m=>{if(m){COST=m;render()}});
 API.listenNotes(list=>{if(!list)return;const prev=new Set(NOTES.map(x=>x.id));NOTES=list;
  if(!firstNotes){const fresh=NOTES.filter(x=>!prev.has(x.id)&&x.by!==me&&x.t>bootT);if(fresh[0]){toast('New: '+(fresh[0].pname?fresh[0].pname+': ':'')+fresh[0].m);desk(fresh.filter(x=>x.to===me||(head()&&x.to===HEAD)))}}
  firstNotes=false;renderBell()});
 if(head())setTimeout(()=>API.pruneNotes(N()-150*DAY).catch(()=>{}),8000)}
async function onSession(s){SESSION=s||null;uid=s?.user?.id||null;
 if(SESSION){await loadProfile();if(PROF?.status==='active')startData();else poll()}else PROF=undefined;
 render()}
go();
if(API.configured)API.onAuth((ev,s)=>{
 if(ev==='PASSWORD_RECOVERY'){authMode='recovery';SESSION=s;render();return}
 if(ev==='SIGNED_OUT'){if(started)location.reload();else setTimeout(()=>onSession(null),0);return}
 if(ev==='INITIAL_SESSION'||ev==='SIGNED_IN'){if(ev==='SIGNED_IN'&&SESSION&&s&&SESSION.user.id===s.user.id){SESSION=s;return}setTimeout(()=>onSession(s),0)}});
else render();

}
