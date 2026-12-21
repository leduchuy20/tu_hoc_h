const fs=require('fs');
function grab(src, a, b){ const i=src.indexOf(a), j=src.indexOf(b,i); if(i<0||j<0) throw a; return src.slice(i,j); }
// Kiểm tra logic dàn đều ngày đến hạn của Sổ từ vựng (21/12/2026) — chạy bằng Node, không cần trình duyệt:
//   node _src/tests/t_spread_sim.js [tu_vung/_tools/stv_app.js] [_backup/truoc-dan-deu/stv_app.js]
// Tham số 2 = bản stv_app.js trước khi có dàn đều (để so next() không khoá phải y hệt); không có thì bỏ qua phép so đó.
const path=require('path'), R=path.join(__dirname,'..','..');
const NEW=fs.readFileSync(process.argv[2]||path.join(R,'tu_vung/_tools/stv_app.js'),'utf8');
const OP=process.argv[3]||path.join(R,'_backup/truoc-dan-deu/stv_app.js');
const OLD=fs.existsSync(OP)?fs.readFileSync(OP,'utf8'):null;
const head='const ROLL = 4;'; 
function mk(src){
  const base=grab(src,'const ROLL = 4;','let SRS');
  const rev=grab(src,'const revN','function revInfo');
  const nx=grab(src, src.includes('const FUZZ')?'const FUZZ':'function next(', 'const ivNext');
  const f=new Function('window', base+'let SRS={};'+rev+nx+'; return {next, today, set:(x)=>{SRS=x}, get:()=>SRS, fuzzRange: typeof fuzzRange!=="undefined"?fuzzRange:null, spreadIv: typeof spreadIv!=="undefined"?spreadIv:null};');
  return f;
}
const win={}; const N=mk(NEW)(win), O=OLD?mk(OLD)({}):null;
// bản cũ không có thì dùng chính next() không khoá làm mốc (vẫn kiểm được các phần còn lại)
const Ox=O||{next:(s,q)=>N.next(s,q),today:N.today};
let fails=0; const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m); if(!c) fails++;};
// 1. bảng fuzz
for (const iv of [0,1,2,3,4,6,7,10,20,50,100,365]) console.log('  i='+iv+' → '+N.fuzzRange(iv).join('–'));
ok(N.fuzzRange(1)[0]===1&&N.fuzzRange(2)[1]===2,'khoảng 1, 2 ngày không lệch');
ok(JSON.stringify(N.fuzzRange(20))==='[17,23]'&&JSON.stringify(N.fuzzRange(100))==='[93,107]'&&JSON.stringify(N.fuzzRange(4))==='[3,5]','bảng fuzz đúng mẫu Anki (4→3–5, 20→17–23, 100→93–107)');
// 2. next() không có k giống hệt bản cũ (mọi trạng thái × 4 nút)
let same=0, tot=0; const states=[null,{r:0,i:0,e:2.5,l:0},{r:0,i:0,e:2.5,l:0,h:12,t:1},{r:1,i:1,e:2.5,l:0},{r:2,i:3,e:2.3,l:1},{r:5,i:40,e:2.7,l:0,n:9},{r:3,i:10,e:1.3,l:2}];
const realNow=Date.now; Date.now=()=>1797800000000;
if(O){ for(const s of states) for(const q of [1,2,3,4]){ tot++; if(JSON.stringify(N.next(s,q))===JSON.stringify(O.next(s,q))) same++; }
ok(same===tot,'next(s, q) không có khoá = y hệt bản cũ ('+same+'/'+tot+')'); } else console.log('bỏ qua: không có bản cũ để so');
// 3. có khoá: bậc giờ / Quên / khoảng 1–2 ngày không đổi
win.__STV_RND=()=>0.999;
let keep=0,kt=0; for(const s of states) for(const q of [1,2,3,4]){ const a=Ox.next(s,q), b=N.next(s,q,'x'); if(a.i<2.5){kt++; if(JSON.stringify(a)===JSON.stringify(b)) keep++;} }
ok(keep===kt,'có khoá: thẻ khoảng < 2,5 ngày / bậc giờ / Quên giữ nguyên ('+keep+'/'+kt+')');
// 4. có khoá: luôn trong khoảng fuzz, d = today + i, i lưu bản đã lệch
let inr=true; for(let t=0;t<2000;t++){ win.__STV_RND=Math.random; const s={r:4,i:8+(t%50),e:2.5,l:0}; const a=Ox.next(s,3), b=N.next(s,3,'k'+t); const [lo,hi]=N.fuzzRange(a.i); if(!(b.i>=lo&&b.i<=hi&&b.d===N.today()+b.i&&b.r===a.r&&b.e===a.e&&b.n===a.n&&b.l===a.l)) inr=false; }
ok(inr,'2.000 lần chấm: khoảng luôn trong biên fuzz, d = hôm nay + i, các trường khác như cũ');
// 5. 600 thẻ cùng chấm Nhớ cùng ngày (khoảng gốc 20) — trước dồn 1 ngày, giờ rải 17–23
win.__STV_RND=Math.random;
let S={}; N.set(S); for(let c=0;c<600;c++){ const k='c'+c; S[k]=N.next({r:2,i:8,e:2.5,l:0},3,k); }
const hist={}; Object.values(S).forEach(s=>hist[s.d-N.today()]=(hist[s.d-N.today()]||0)+1);
console.log('  600 thẻ (gốc 20 ngày):',JSON.stringify(hist));
ok(Math.max(...Object.values(hist))<=110 && Object.keys(hist).length===7,'600 thẻ dàn ra 7 ngày, ngày đông nhất ≤ 110 (trước: 600 vào 1 ngày)');
// 6. ngày đã đông thì né: 300 thẻ sẵn ở +20, chấm 140 thẻ gốc 20
S={}; for(let c=0;c<300;c++) S['old'+c]={r:5,i:20,e:2.5,l:0,d:N.today()+20}; N.set(S);
for(let c=0;c<140;c++){ const k='n'+c; S[k]=N.next({r:2,i:8,e:2.5,l:0},3,k); }
const h2={}; Object.keys(S).filter(k=>k[0]==='n').forEach(k=>{const o=S[k].d-N.today(); h2[o]=(h2[o]||0)+1;});
console.log('  140 thẻ mới khi ngày +20 đã có 300:',JSON.stringify(h2));
ok((h2[20]||0)<=2,'né ngày đã có 300 thẻ (vào ngày +20: '+(h2[20]||0)+')');
// 7. bỏ qua chính thẻ đang chấm khi đếm
S={me:{r:5,i:20,e:2.5,l:0,d:N.today()+20}}; N.set(S); win.__STV_RND=()=>0; const lo=N.spreadIv(20,'me'); ok(lo===17,'đếm bỏ qua chính thẻ đang chấm, rnd=0 → ngày đầu khoảng ('+lo+')');
// 8. mô phỏng 120 ngày, 1.500 thẻ: tải mỗi ngày, có / không dàn đều
function simulate(useK, seed){
  let a=seed>>>0; const rr=()=>{a=(a+0x6D2B79F5)>>>0; let t=a; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296;}; win.__STV_RND=rr;
  const T0=N.today(); let day=0; const realT=N.today; const S={}; N.set(S);
  // 50 từ mới mỗi ngày trong 30 ngày đầu
  const loads=[];
  for(day=0; day<120; day++){
    Date.now=()=>1797800000000+day*86400000;
    const t=N.today();
    if(day<30) for(let c=0;c<50;c++){ const k='w'+day+'_'+c; S[k]=N.next(null,4,useK?k:undefined); }   // Dễ → 4 ngày
    const due=Object.keys(S).filter(k=>S[k].d<=t); if(day>=30) loads.push(due.length);
    for(const k of due){ const q=rr()<0.08?2:rr()<0.6?3:4; S[k]=N.next(S[k],q,useK?k:undefined); }
  }
  const m=loads.reduce((a,b)=>a+b,0)/loads.length, sd=Math.sqrt(loads.reduce((a,b)=>a+(b-m)**2,0)/loads.length);
  const rough=loads.slice(1).reduce((a,v,i)=>a+Math.abs(v-loads[i]),0)/(loads.length-1);
  return {max:Math.max(...loads), mean:+m.toFixed(1), sd:+sd.toFixed(1), rough:+rough.toFixed(1), L:loads.slice(0,40).join(' ')};
}
const off=simulate(false,7), on=simulate(true,7), off2=simulate(false,99), on2=simulate(true,99);
console.log('  seed 99 · không dàn:',JSON.stringify(off2),'· có dàn:',JSON.stringify(on2));
console.log('  mô phỏng ngày 30–120 · không dàn:',JSON.stringify(off),'· có dàn:',JSON.stringify(on));
ok(on.rough < off.rough*0.6 && on2.rough < off2.rough*0.6,'mô phỏng 120 ngày: chênh lệch giữa hai ngày liền nhau giảm ~một nửa ('+off.rough+'→'+on.rough+', '+off2.rough+'→'+on2.rough+')');
Date.now=realNow;
console.log(fails?('\n'+fails+' LỖI'):'\nTẤT CẢ ĐẠT'); process.exit(fails?1:0);
