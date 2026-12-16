/* Persistência local (localStorage), coleções e ids únicos */
/* ===== Banco de dados local (localStorage) — coleções separadas, ids únicos ===== */
const K='meufinanceiro.v1';
const DEFC=[['moradia','Moradia','out','#6366f1'],['alim','Alimentação','out','#f59e0b'],['transp','Transporte','out','#0ea5e9'],['saude','Saúde','out','#ef4444'],['educ','Educação','out','#8b5cf6'],['lazer','Lazer','out','#ec4899'],['compras','Compras','out','#14b8a6'],['assin','Assinaturas','out','#f97316'],['dom','Contas domésticas','out','#64748b'],['dividas','Dívidas','out','#b91c1c'],['outros','Outros','out','#9ca3af'],['salario','Salário','in','#0f9d58'],['free','Freelance','in','#22c55e'],['invest','Investimentos','in','#16a34a'],['outin','Outras entradas','in','#4ade80']].map(c=>({id:c[0],name:c[1],type:c[2],color:c[3]}));
const fresh=()=>({cards:[],purchases:[],installments:[],invoicePayments:[],movs:[],fixed:[],debts:[],debtPayments:[],cats:DEFC,settings:{name:'',initial:0}});
let db;try{db=Object.assign(fresh(),JSON.parse(localStorage.getItem(K)||'{}'))}catch(e){db=fresh()}
const save=()=>{if(window.MF_AUTH&&MF_AUTH.user)return MF_AUTH.push();try{localStorage.setItem(K,JSON.stringify(db))}catch(e){}};
const cat=id=>db.cats.find(c=>c.id===id)||{name:id==='fatura'?'Fatura de cartão':'Sem categoria',color:'#9ca3af'};
