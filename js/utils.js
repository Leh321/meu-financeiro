/* Utilidades: formatação, datas e moeda (centavos) */
/* ===== Utilidades (valores sempre em centavos) ===== */
const $=s=>document.querySelector(s),pad=n=>String(n).padStart(2,'0'),uid=()=>Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-4);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const MN=['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
const todayISO=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())},TY=()=>todayISO().slice(0,7);
const addM=(ym,n)=>{let y=+ym.slice(0,4),m=+ym.slice(5)-1+n;y+=Math.floor(m/12);m=((m%12)+12)%12;return y+'-'+pad(m+1)};
const ml=ym=>MN[+ym.slice(5)-1]+'/'+ym.slice(0,4),fd=d=>d?d.split('-').reverse().join('/'):'';
const dayIn=(ym,d)=>ym+'-'+pad(Math.min(+d,new Date(+ym.slice(0,4),+ym.slice(5),0).getDate()));
const fmt=c=>(c/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'}),inC=c=>(c/100).toFixed(2).replace('.',',');
const toC=v=>{v=String(v).trim();if(v.includes(','))v=v.replace(/\./g,'').replace(',','.');return Math.round(parseFloat(v)*100)};
const dl=(a,b)=>b?((a-b)/Math.abs(b)*100).toFixed(1).replace('.',',')+'%':'—';
const sum=(a,f)=>a.reduce((s,x)=>s+f(x),0);
