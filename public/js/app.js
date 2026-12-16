import {firebaseConfig} from "./firebase-config.js";
import {C,samples} from "./sample-data.js";
import {initializeApp} from "https://www.gstatic.com/firebasejs/12.4.0/firebase-app.js";
import {getAuth,onAuthStateChanged,signInWithEmailAndPassword,createUserWithEmailAndPassword,sendPasswordResetEmail,signOut} from "https://www.gstatic.com/firebasejs/12.4.0/firebase-auth.js";
import {getFirestore,doc,collection,setDoc,deleteDoc,onSnapshot,writeBatch} from "https://www.gstatic.com/firebasejs/12.4.0/firebase-firestore.js";
const app=initializeApp(firebaseConfig);
const auth=getAuth(app),db=getFirestore(app);
const $=s=>document.querySelector(s),f=$('#f'),E=f.elements;
const fresh=()=>({start:60000,cats:[...C],units:['pc','kg','g','L','ml','pack','box','bottle'],rows:[],sort:'date',desc:false});
let S=fresh(),uid=null,stops=[];
let edit=null,gone=null,kind;
const fail=()=>{$('#msg').textContent='That change wasn’t saved. Check your connection, then reload.'};
const settings=()=>doc(db,'users',uid,'liquidation','settings'),rowDoc=id=>doc(db,'users',uid,'liquidationRows',String(id));
const save=()=>{const{rows,...rest}=S;setDoc(settings(),rest).catch(fail)};
const put=r=>setDoc(rowDoc(r.id),r).catch(fail);
async function putMany(list){for(let i=0;i<list.length;i+=400){const b=writeBatch(db);list.slice(i,i+400).forEach(r=>b.set(rowDoc(r.id),r));await b.commit().catch(fail)}}
const sub=r=>r.price===''?null:Math.round((r.qty===''?1:+r.qty)*+r.price*100)/100;
const num=n=>n==null?'-':n.toLocaleString('en-PH',{maximumFractionDigits:2});
const sorted=()=>[...S.rows].sort((a,b)=>(String(a[S.sort]).localeCompare(String(b[S.sort]))||a.date.localeCompare(b.date)||a.id-b.id)*(S.desc?-1:1));
const day=d=>new Date(d+'T00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
const el=(t,text,c)=>{const e=document.createElement(t);e.textContent=text;if(c)e.className=c;return e};
function options(sel,list,blank){const v=sel.value;sel.replaceChildren(...(blank?[new Option('None','')]:[]),...list.map(x=>new Option(x,x)));if([...sel.options].some(o=>o.value===v))sel.value=v}
function totals(){const t=S.rows.reduce((a,r)=>a+(sub(r)||0),0);return[t,S.start-t]}
function render(){
$('#sample').hidden=S.rows.length>0;if(document.activeElement!==$('#start'))$('#start').value=S.start;
options(E.cat,S.cats);options(E.unit,S.units,true);
const[t,end]=totals();$('#spent').textContent='₱'+num(t);$('#end').textContent='₱'+num(end);$('#end').className=end<0?'miss':'';
$('#rows').replaceChildren(...sorted().map(r=>{const tr=el('tr','');
tr.append(el('td',day(r.date)),el('td',r.item||'Missing name',r.item?'':'miss'),el('td',r.cat),el('td',r.qty,'n'),el('td',r.unit),el('td',r.price===''?'':num(+r.price),'n'),el('td',num(sub(r)),'n'));
const td=el('td',''),a=el('button','Edit'),b=el('button','Delete');
a.onclick=()=>{edit=r.id;if(r.cat)E.cat.value=r.cat;for(const k of['date','item','qty','unit','price'])E[k].value=r[k];$('#add').textContent='Save item';$('#cancel').hidden=false;calc();f.scrollIntoView();E.item.focus()};
b.onclick=()=>{gone=r;S.rows=S.rows.filter(x=>x!==r);deleteDoc(rowDoc(r.id)).catch(fail);if(edit===r.id)reset();$('#undo').hidden=false;render()};
td.append(a,b);tr.append(td);return tr}));
$('#items').replaceChildren(...[...new Set(S.rows.map(r=>r.item).filter(Boolean))].map(x=>new Option(x)));
$('#dir').textContent=S.desc?'Descending':'Ascending';$('#sort').value=S.sort}
const calc=()=>$('#sub').value=num(sub({qty:E.qty.value,price:E.price.value}));
function reset(){edit=null;E.item.value=E.qty.value=E.price.value='';$('#add').textContent='Add item';$('#cancel').hidden=true;calc()}
f.oninput=calc;
E.item.onchange=()=>{const p=[...S.rows].reverse().find(r=>r.item.toLowerCase()===E.item.value.toLowerCase());if(p&&!edit){E.cat.value=p.cat;E.unit.value=p.unit;E.price.value=p.price;calc()}};
f.onsubmit=e=>{e.preventDefault();const r={id:edit||Date.now()};for(const k of['date','item','cat','qty','unit','price'])r[k]=E[k].value.trim();
const i=S.rows.findIndex(x=>x.id===edit);i<0?S.rows.push(r):S.rows[i]=r;put(r);reset();render();E.item.focus()};
$('#cancel').onclick=reset;
$('#start').oninput=e=>{S.start=+e.target.value;save();render()};
$('#sort').onchange=e=>{S.sort=e.target.value;save();render()};
$('#dir').onclick=()=>{S.desc=!S.desc;save();render()};
$('#undo').onclick=e=>{S.rows.push(gone);put(gone);e.target.hidden=true;render()};
function manage(){const key=kind==='cats'?'cat':'unit',L=S[kind];$('#dt').textContent=kind==='cats'?'Categories':'Units';
$('#list').replaceChildren(...L.map((n,i)=>{const d=el('div',''),inp=el('input',''),x=el('button','Remove');inp.value=n;inp.setAttribute('aria-label','Rename '+n);
inp.onchange=()=>{const v=inp.value.trim();if(!v||L.includes(v)){inp.value=n;return}L[i]=v;const hit=S.rows.filter(r=>r[key]===n);hit.forEach(r=>r[key]=v);putMany(hit);save();render();manage()};
x.onclick=()=>{L.splice(i,1);save();render();manage()};d.append(inp,x);return d}))}
document.querySelectorAll('[data-list]').forEach(b=>b.onclick=()=>{kind=b.dataset.list;manage();$('#dlg').showModal()});
$('#addn').onclick=()=>{const v=$('#new').value.trim();if(v&&!S[kind].includes(v)){S[kind].push(v);$('#new').value='';save();render();manage()}};
$('#close').onclick=()=>$('#dlg').close();
$('#pdf').onclick=()=>{try{
const doc=new jspdf.jsPDF(),[t,end]=totals();doc.addImage($('header img'),'PNG',14,8,18,18);
doc.setFontSize(16);doc.text("Marina Bay's Cafe Liquidation",36,19);doc.setFontSize(11);doc.text('Starting cash: PHP '+num(+S.start),14,34);
doc.autoTable({startY:38,head:[['Date','Item','Category','Qty','Unit','Price','Subtotal']],body:sorted().map(r=>[day(r.date),r.item||'Missing name',r.cat,r.qty,r.unit,r.price===''?'':num(+r.price),num(sub(r))]),foot:[['','Total spent','','','','',num(t)],['','Ending cash','','','','',num(end)]],showFoot:'lastPage',headStyles:{fillColor:[29,91,130]},footStyles:{fillColor:[196,154,108],textColor:[58,35,23]},styles:{fontSize:9}});
const name='liquidation.pdf';doc.save(name)
}catch(e){$('#msg').textContent='The PDF wasn’t saved. Press Download PDF to try again.'}};
const n=new Date();E.date.value=new Date(n-n.getTimezoneOffset()*6e4).toISOString().slice(0,10);calc();
$('#sample').onclick=()=>{const list=samples();S.rows=list;putMany(list);render()};
const A=$('#auth'),say=t=>$('#msg').textContent=t;
const explain=e=>say({'auth/invalid-credential':'Wrong email or password.','auth/email-already-in-use':'That email already has an account. Sign in instead.','auth/weak-password':'Use a password of at least 6 characters.','auth/invalid-email':'Enter a valid email address.','auth/operation-not-allowed':'Turn on Email/Password sign-in in the Firebase console.'}[e.code]||'Sign-in failed ('+e.code+').');
const creds=()=>[auth,A.elements.email.value,A.elements.password.value];
A.onsubmit=e=>{e.preventDefault();say('');signInWithEmailAndPassword(...creds()).catch(explain)};
$('#signup').onclick=()=>{if(A.reportValidity()){say('');createUserWithEmailAndPassword(...creds()).catch(explain)}};
$('#forgot').onclick=()=>{if(A.elements.email.reportValidity())sendPasswordResetEmail(auth,A.elements.email.value).then(()=>say('If that email has an account, a reset link is on its way.'),explain)};
$('#out').onclick=()=>signOut(auth);
onAuthStateChanged(auth,user=>{
stops.forEach(s=>s());stops=[];uid=user?.uid||null;S=fresh();gone=null;reset();A.reset();$('#undo').hidden=true;$('#dlg').close();
$('#app').hidden=$('#pdf').hidden=true;$('#out').hidden=!user;A.hidden=!!user;say(user?'Loading your records…':'');
if(!user)return;
$('#who').textContent='Signed in as '+user.email;
let a=false,b=false,open=false;
const show=()=>{if(a&&b){open=true;say('');$('#app').hidden=$('#pdf').hidden=false;render()}};
const err=()=>say('Couldn’t load your records. Check your connection and Firestore rules.');
const opt={includeMetadataChanges:true};
stops=[onSnapshot(settings(),opt,s=>{if(!open&&s.metadata.fromCache)return;if(s.exists())Object.assign(S,s.data());a=true;show()},err),
onSnapshot(collection(db,'users',uid,'liquidationRows'),opt,q=>{if(!open&&q.metadata.fromCache)return;S.rows=q.docs.map(d=>d.data());b=true;show()},err)];
});
