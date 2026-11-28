/* Fluid pack: extra rule families (pack-only; never in the full test or the default puzzle mix).
   G number grid, U odd one out, H hidden rule, X code, Y syllogism. Every item carries a rule tip shown after the answer. */
const numOpts=(ans,extra)=>{
  const pool=new Set();
  [ans+1,ans-1,ans+2,ans-2,ans+10,ans-10,ans*2,Math.round(ans/2),ans+3,ans-3].concat(extra||[]).forEach(v=>{if(v!==ans&&Math.abs(v)<1000)pool.add(v)});
  return[ans,...shuf([...pool]).slice(0,4)];
};

/* G: 3x3 number grid, same rule in every row */
const GF={
  1:[['a + b',(a,b)=>a+b,1,15],['a + b + 2',(a,b)=>a+b+2,1,12],['a − b',(a,b)=>a-b,1,6,12,25]],
  2:[['a × b',(a,b)=>a*b,2,9],['2a + b',(a,b)=>2*a+b,2,15],['2a − b',(a,b)=>2*a-b,2,9,10,20]],
  3:[['a × b + a',(a,b)=>a*b+a,2,9],['a² − b',(a,b)=>a*a-b,2,9],['a + b²',(a,b)=>a+b*b,2,9]],
  4:[['a × b − a − b',(a,b)=>a*b-a-b,3,9],['a² + b²',(a,b)=>a*a+b*b,2,8],['a × (b + 1)',(a,b)=>a*(b+1),2,9]],
  5:[['(a + b)²',(a,b)=>(a+b)*(a+b),1,6],['a² − b²',(a,b)=>a*a-b*b,3,9],['a² × b',(a,b)=>a*a*b,2,6]]
};
const GALL=Object.values(GF).flat();
function genGrid(d){
  for(let tr=0;tr<60;tr++){
    const g=pick(GF[d]),rows=[];
    for(let i=0;i<3;i++){
      let a,b;
      if(g[4]){a=rnd(g[4],g[5]);b=rnd(g[2],g[3])}else{a=rnd(g[2],g[3]);b=rnd(g[2],g[3])}
      if(g[0]==='a − b'||g[0]==='a² − b²'){if(a<=b){const x=a;a=b+1;b=x}}
      rows.push([a,b,g[1](a,b)])
    }
    if(new Set(rows.map(r=>r[0]+','+r[1])).size<3)continue;
    if(rows.some(r=>Math.abs(r[2])>400))continue;
    const amb=GALL.some(o=>o!==g&&o[1]!==g[1]&&rows.slice(0,2).every(r=>o[1](r[0],r[1])===r[2])&&o[1](rows[2][0],rows[2][1])!==rows[2][2]);
    if(amb)continue;
    const ans=rows[2][2],cells=rows.map((r,i)=>r.map((v,j)=>`<span class="${i===2&&j===2?'q':''}">${i===2&&j===2?'?':v}</span>`).join('')).join('');
    const it=mcItem('FRI',d,txt(t('Number grid'),t('Every row follows the same rule. What replaces the ?'))+`<div class="ng">${cells}</div>`,numOpts(ans).map(String),0,'grid3');
    it.tip=t('Rule (every row): c = {0}',g[0]);return it;
  }
  return genSeries(d);
}

/* U: odd one out among five numbers */
function genOdd(d){
  const FIB=[1,2,3,5,8,13,21,34,55,89,144],PR=[2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71],COMP=[39,51,57,63,69,77,87,91,95];
  const ds=n=>String(n).split('').reduce((s,c)=>s+ +c,0);
  let four,odd,tip;
  if(d===1){const k=pick([3,4,5,6,7]);four=shuf(Array.from({length:12},(_,i)=>k*(i+1))).slice(0,4);do{odd=rnd(7,k*12)}while(odd%k===0);tip=t('Rule: all the others are multiples of {0}.',k)}
  else if(d===2){const s=shuf([3,4,5,6,7,8,9,10,11,12]).slice(0,5);four=s.slice(0,4).map(n=>n*n);odd=s[4]*s[4]+pick([-3,-2,-1,1,2,3]);tip=t('Rule: all the others are perfect squares.')}
  else if(d===3){four=shuf(PR.filter(p=>p>5)).slice(0,4);odd=pick(COMP);tip=t('Rule: all the others are prime.')}
  else if(d===4){const s=pick([8,9,10,11,12]),cand=[];for(let n=14;n<400;n++)if(ds(n)===s)cand.push(n);four=shuf(cand).slice(0,4);const bad=[];for(let n=14;n<400;n++)if(Math.abs(ds(n)-s)===1)bad.push(n);odd=pick(bad);tip=t('Rule: all the others have a digit sum of {0}.',s)}
  else{four=shuf(FIB.filter(v=>v>=5)).slice(0,4);const nf=[];FIB.filter(v=>v>=8).forEach(v=>[v-1,v+1].forEach(x=>{if(!FIB.includes(x))nf.push(x)}));odd=pick(nf);tip=t('Rule: all the others are Fibonacci numbers.')}
  const all=shuf(four.concat([odd])),it=mcItem('FRI',d,txt(t('Odd one out'),t('Which number does not belong with the others?')),all.map(String),all.indexOf(odd),'grid3');
  it.tip=tip;return it;
}

/* H: hidden operation, a # b = ? */
const HF={
  1:[['a + b + 2',(a,b)=>a+b+2,1,9],['a + 2b',(a,b)=>a+2*b,1,9],['2a + b',(a,b)=>2*a+b,1,9]],
  2:[['a × b + 1',(a,b)=>a*b+1,2,9],['2a − b',(a,b)=>2*a-b,2,9],['a × b − 1',(a,b)=>a*b-1,2,9]],
  3:[['a × b + a',(a,b)=>a*b+a,2,7],['a² + b',(a,b)=>a*a+b,2,7],['a + b²',(a,b)=>a+b*b,2,7]],
  4:[['a² − b',(a,b)=>a*a-b,2,8],['a × b − a − b',(a,b)=>a*b-a-b,3,9],['a² + b²',(a,b)=>a*a+b*b,2,8]],
  5:[['(a + b)²',(a,b)=>(a+b)*(a+b),1,6],['a² × b',(a,b)=>a*a*b,2,6],['a² − b²',(a,b)=>a*a-b*b,3,9]]
};
const HALL=Object.values(HF).flat();
function genHidden(d){
  for(let tr=0;tr<80;tr++){
    const h=pick(HF[d]),pairs=[];
    while(pairs.length<4){const a=rnd(h[2],h[3]),b=rnd(h[2],h[3]);if(a===b&&Math.random()<.7)continue;if(h[0]==='a² − b²'&&a<=b)continue;if(!pairs.some(p=>p[0]===a&&p[1]===b))pairs.push([a,b])}
    const ex=pairs.slice(0,3).map(p=>[p[0],p[1],h[1](p[0],p[1])]),q=pairs[3],ans=h[1](q[0],q[1]);
    if(Math.abs(ans)>400||ex.some(e=>Math.abs(e[2])>400))continue;
    if(HALL.some(o=>o!==h&&o[1]!==h[1]&&ex.every(e=>o[1](e[0],e[1])===e[2])&&o[1](q[0],q[1])!==ans))continue;
    const lines=ex.map(e=>`<div>${e[0]} # ${e[1]} = ${e[2]}</div>`).join('')+`<div class="qq">${q[0]} # ${q[1]} = ?</div>`;
    const it=mcItem('FRI',d,txt(t('Hidden rule'),t('The symbol # stands for one fixed rule. Find the missing value.'))+`<div class="eqs mono">${lines}</div>`,numOpts(ans,[HALL.filter(o=>o!==h).map(o=>o[1](q[0],q[1])).find(v=>v!==ans&&v>0)||ans+4]).map(String),0,'grid3');
    it.tip=t('Rule: a # b = {0}',h[0]);return it;
  }
  return genGrid(d);
}

/* X: letter code */
const ALPHA='ABCDEFGHIJKLMNOPQRSTUVWXYZ',sh=(c,k)=>ALPHA[((ALPHA.indexOf(c)+k)%26+26)%26];
const CODE={
  shift:k=>w=>[...w].map(c=>sh(c,k)).join(''),
  rev:()=>w=>[...w].reverse().join(''),
  alt:()=>w=>[...w].map((c,i)=>sh(c,i%2?-1:1)).join(''),
  shrev:k=>w=>[...w].map(c=>sh(c,k)).reverse().join(''),
  pos:()=>w=>[...w].map((c,i)=>sh(c,i+1)).join('')
};
function genCode(d){
  const len=d<3?3:4,k=rnd(1,4);
  const spec=[null,{f:CODE.shift(k),tip:t('Rule: shift every letter {0} forward in the alphabet.',k)},{f:CODE.rev(),tip:t('Rule: reverse the letters.')},{f:CODE.alt(),tip:t('Rule: alternately shift the letters +1 and −1.')},{f:CODE.shrev(k),tip:t('Rule: shift every letter by {0}, then reverse the word.',k)},{f:CODE.pos(),tip:t('Rule: shift the letters by +1, +2, +3… by position.')}][d];
  const word=()=>shuf(ALPHA.split('').filter(c=>!'AEIOU'.includes(c))).slice(0,len).join(''),w1=word();let w2,q;
  do{w2=word()}while(w2===w1);do{q=word()}while(q===w1||q===w2);
  const ans=spec.f(q),dis=new Set();
  [CODE.shift(1),CODE.shift(2),CODE.shift(k+1),CODE.shift(k),CODE.rev(),CODE.alt(),CODE.pos(),CODE.shrev(1),CODE.shrev(k)].forEach(f=>{const v=f(q);if(v!==ans)dis.add(v)});
  const pool=shuf([...dis]);while(pool.length<4){const v=[...ans];const i=rnd(0,len-1);v[i]=sh(v[i],pick([-1,1,2]));const s=v.join('');if(s!==ans&&!pool.includes(s))pool.push(s)}
  const it=mcItem('FRI',d,txt(t('Code'),t('Apply the same code to the last word.'))+`<div class="eqs mono"><div>${w1} → ${spec.f(w1)}</div><div>${w2} → ${spec.f(w2)}</div><div class="qq">${q} → ?</div></div>`,[ans,...pool.slice(0,4)],0,'grid3');
  it.tip=spec.tip;return it;
}

/* Y: syllogisms with invented words, so knowledge cannot help */
const SW=['zorp','blen','kral','mivo','tesk','dunt','farn','quil','vamp','jek'];
const SYL={
  1:[[[['A',0,1],['A',1,2]],['A',0,2],0,'chain'],[[['N',0,1],['A',2,0]],['N',2,1],0,'neg']],
  2:[[[['A',0,1],['N',1,2]],['N',0,2],0,'neg'],[[['A',0,1],['N',1,2]],['S',0,2],1,'neg']],
  3:[[[['S',0,1],['A',1,2]],['S',0,2],0,'exist'],[[['A',0,1],['S',1,2]],['S',0,2],2,'cannot'],[[['A',0,1],['A',2,1]],['A',0,2],2,'cannot']],
  4:[[[['S',0,1],['S',1,2]],['S',0,2],2,'cannot'],[[['N',0,1],['S',2,1]],['O',2,0],0,'neg']],
  5:[[[['A',0,1],['A',1,2],['N',2,3]],['N',0,3],0,'chain'],[[['A',0,1],['S',1,2],['A',2,3]],['S',0,3],2,'cannot'],[[['S',0,1],['A',1,2],['N',2,3]],['O',0,3],0,'exist']]
};
const synTxt=(s,W)=>{const a=W[s[1]],b=W[s[2]],f=k=>t(k,a+'s',b+'s',a,b);return{A:()=>f('All {0} are {1}.'),N:()=>f('No {0} are {1}.'),S:()=>f('Some {0} are {1}.'),O:()=>f('Some {0} are not {1}.')}[s[0]]()};
function genSyl(d){
  const T=pick(SYL[d]),W=shuf(SW).slice(0,4);
  const stim=txt(t('Syllogism'),t('Assume the statements are true. Is the conclusion definitely true, definitely false, or cannot be determined?'))+`<div class="eqs">${T[0].map(p=>`<div>${synTxt(p,W)}</div>`).join('')}<div class="qq">${t('Conclusion: {0}',synTxt(T[1],W))}</div></div>`;
  const it=mcItem('FRI',d,stim,[t('Definitely true'),t('Definitely false'),t('Cannot be determined')],T[2]);
  it.tip={chain:t('Chain the statements: each “all” passes the property one step along.'),neg:t('A “no” statement blocks the chain: what is in the first group is kept out of the last.'),exist:t('“Some” plus “all”: the members of the “some” group inherit the “all” property.'),cannot:t('“Some” never guarantees overlap further down the chain, so it cannot be determined.')}[T[3]];
  return it;
}

const PACKGEN={G:genGrid,U:genOdd,H:genHidden,X:genCode,Y:genSyl};
