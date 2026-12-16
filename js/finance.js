/* Regras financeiras: faturas, parcelas, contas fixas, dívidas */
/* ===== Regras financeiras ===== */
// Mês da fatura: compra até o dia do fechamento entra no ciclo atual; depois, no seguinte.
const invYm=(c,date)=>+date.slice(8)<=c.close?date.slice(0,7):addM(date.slice(0,7),1);
const dueDate=(c,ym)=>c.due>c.close?dayIn(ym,c.due):dayIn(addM(ym,1),c.due),dueYm=(c,ym)=>dueDate(c,ym).slice(0,7);
const isPaid=(id,ym)=>db.invoicePayments.some(p=>p.cardId===id&&p.ym===ym);
const curYm=c=>invYm(c,todayISO());
const unpaid=c=>db.installments.filter(i=>i.cardId===c.id&&!isPaid(c.id,i.ym));
const used=c=>sum(unpaid(c),i=>i.amount),avail=c=>c.limit-used(c);
function genInst(p){ // gera as parcelas (centavos; resto na 1ª) sem duplicar
 db.installments=db.installments.filter(i=>i.purchaseId!==p.id);const c=db.cards.find(x=>x.id===p.cardId),base=Math.floor(p.amount/p.parcels),rest=p.amount-base*p.parcels,y0=invYm(c,p.date);
 for(let k=0;k<p.parcels;k++)db.installments.push({id:uid(),purchaseId:p.id,cardId:c.id,ym:addM(y0,k),n:k+1,of:p.parcels,amount:base+(k?0:rest),cat:p.cat,desc:p.desc,date:p.date})}
const balAt=iso=>db.settings.initial+sum(db.movs.filter(m=>m.date<=iso),m=>m.type==='in'?m.amount:-m.amount)-sum(db.invoicePayments.filter(p=>p.date<=iso),p=>p.amount);
function stats(ym,mode){ // consumo = competência (parcelas); caixa = pagamentos efetivos
 let inc=0,exp=0,ct={},py={};const add=(o,k,v)=>o[k]=(o[k]||0)+v;
 db.movs.filter(m=>m.date.slice(0,7)===ym).forEach(m=>{if(m.type==='in')inc+=m.amount;else{exp+=m.amount;add(ct,m.cat,m.amount);add(py,m.pay,m.amount)}});
 if(mode==='consumo'){db.installments.filter(i=>i.ym===ym).forEach(i=>{exp+=i.amount;add(ct,i.cat,i.amount);add(py,'Crédito',i.amount)});db.fixed.forEach(f=>occ(f,ym).forEach(d=>{if(!fxPaid(f,d)){exp+=f.amount;add(ct,f.cat,f.amount)}}))}
 else db.invoicePayments.filter(p=>p.date.slice(0,7)===ym).forEach(p=>{exp+=p.amount;add(ct,'fatura',p.amount);add(py,'Crédito',p.amount)});
 return{inc,exp,ct,py}}
function occ(f,ym){ // datas previstas de uma conta fixa no mês
 if(f.status!=='ativa')return[];let o=[];const m=+ym.slice(5);
 if(f.per==='mensal')o=[dayIn(ym,f.day)];else if(f.per==='anual'){if(+f.start.slice(5,7)===m)o=[dayIn(ym,f.day)]}
 else{const st=f.per==='semanal'?7:(f.every||30),end=new Date(+ym.slice(0,4),m,0,23);let t=new Date(f.start+'T12:00');while(t<=end){const i=t.getFullYear()+'-'+pad(t.getMonth()+1)+'-'+pad(t.getDate());if(i.slice(0,7)===ym)o.push(i);t.setDate(t.getDate()+st)}}
 return o.filter(d=>d>=f.start&&(!f.end||d<=f.end))}
const fxPaid=(f,d)=>db.movs.some(m=>m.ref==='fx:'+f.id+':'+d);
const dPaid=d=>sum(db.debtPayments.filter(p=>p.debtId===d.id),p=>p.amount),dRem=d=>Math.max(0,d.original-dPaid(d)),dPv=d=>d.pv||Math.ceil(d.original/d.parcels);
const dDue=ym=>sum(db.debts,d=>{const pv=dPv(d),k=Math.floor(dPaid(d)/pv);let t=0;for(let i=k;i<d.parcels;i++)if(addM(d.first.slice(0,7),i)===ym&&dRem(d)>0)t+=Math.min(pv,Math.max(0,d.original-i*pv));return t});
const invDue=ym=>sum(db.installments,i=>{const c=db.cards.find(x=>x.id===i.cardId);return c&&!isPaid(c.id,i.ym)&&dueYm(c,i.ym)===ym?i.amount:0});
const fxPend=ym=>sum(db.fixed,f=>sum(occ(f,ym).filter(d=>!fxPaid(f,d)),()=>f.amount));
const pending=ym=>fxPend(ym)+dDue(ym)+invDue(ym);
