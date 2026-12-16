/* Login (e-mail e senha) e sincronização dos dados do usuário com o Supabase */
const CFG = window.MF_CONFIG || {};
var MF_AUTH = { user: null, lock: false, on: !!(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY && window.supabase) };
let sb = null, pushT = null;
const setSync = t => { const e = document.getElementById('sy'); if (e) e.textContent = t; };

/* Grava os dados na nuvem (com pequeno atraso para agrupar alterações seguidas) */
MF_AUTH.push = () => { if (MF_AUTH.lock || !MF_AUTH.user) return; setSync('Salvando…'); clearTimeout(pushT); pushT = setTimeout(MF_AUTH.flush, 500); };
MF_AUTH.flush = async () => {
  clearTimeout(pushT); pushT = null;
  if (MF_AUTH.lock || !MF_AUTH.user) return;
  try {
    const { error } = await sb.from('user_data').upsert({ user_id: MF_AUTH.user.id, data: db, updated_at: new Date().toISOString() });
    setSync(error ? 'Erro ao salvar. Verifique a conexão.' : 'Salvo na nuvem');
  } catch (e) { setSync('Erro ao salvar. Verifique a conexão.'); }
};
document.addEventListener('visibilitychange', () => { if (document.hidden && pushT) MF_AUTH.flush(); });
addEventListener('beforeunload', e => { if (pushT) { MF_AUTH.flush(); e.preventDefault(); e.returnValue = ''; } });

const aErr = m => /Invalid login/i.test(m) ? 'E-mail ou senha incorretos.'
  : /not confirmed/i.test(m) ? 'Confirme seu e-mail antes de entrar.'
  : /already/i.test(m) ? 'Este e-mail já tem cadastro.'
  : /rate|too many/i.test(m) ? 'Muitas tentativas. Aguarde um pouco e tente de novo.'
  : /network|fetch/i.test(m) ? 'Sem conexão. Tente novamente.'
  : 'Não foi possível concluir. Tente novamente.';

/* Tela de acesso: login, cadastro, recuperação e nova senha */
function authUI(mode, msg = '', ok) {
  document.getElementById('au')?.remove();
  const T = {
    login: ['Entrar', 'Acesse suas finanças de qualquer aparelho.', 'Entrar'],
    signup: ['Criar conta', 'Use um e-mail e uma senha com pelo menos 8 caracteres.', 'Criar conta'],
    forgot: ['Recuperar senha', 'Informe seu e-mail e enviaremos um link para redefinir a senha.', 'Enviar link'],
    recovery: ['Nova senha', 'Escolha uma nova senha para a sua conta.', 'Salvar senha']
  }[mode];
  const links = { login: '<button type="button" data-g="signup">Criar conta</button><button type="button" data-g="forgot">Esqueci minha senha</button>', signup: '<button type="button" data-g="login">Já tenho conta</button>', forgot: '<button type="button" data-g="login">Voltar</button>', recovery: '' }[mode];
  const o = document.createElement('div'); o.id = 'au';
  o.innerHTML = `<form class="ac2"><div class="br"><i class="lm"></i><h1>${T[0]}</h1></div><p>${T[1]}</p>
    ${mode !== 'recovery' ? '<label>E-mail<input name="email" type="email" autocomplete="email" required></label>' : ''}
    ${mode !== 'forgot' ? `<label>${mode === 'recovery' ? 'Nova senha' : 'Senha'}<input name="pw" type="password" minlength="${mode === 'login' ? 1 : 8}" autocomplete="${mode === 'login' ? 'current-password' : 'new-password'}" required></label>` : ''}
    <div class="ms ${ok ? 'ok' : ''}" role="alert">${esc(msg)}</div><button class="bt">${T[2]}</button><div class="lk">${links}</div></form>`;
  document.body.append(o);
  o.querySelectorAll('[data-g]').forEach(b => b.onclick = () => authUI(b.dataset.g));
  const f = o.firstChild, btn = f.querySelector('.bt');
  f.onsubmit = async e => {
    e.preventDefault(); btn.disabled = true;
    const em = f.elements.email?.value.trim(), pw = f.elements.pw?.value;
    try {
      if (mode === 'login') { const { data, error } = await sb.auth.signInWithPassword({ email: em, password: pw }); if (error) throw error; await enter(data.user); }
      else if (mode === 'signup') {
        if (pw.length < 8) throw { message: 'SHORT' };
        const { data, error } = await sb.auth.signUp({ email: em, password: pw }); if (error) throw error;
        if (data.session) await enter(data.user); else authUI('login', 'Conta criada. Confirme o e-mail que enviamos e depois entre.', 1);
      } else if (mode === 'forgot') {
        const { error } = await sb.auth.resetPasswordForEmail(em, { redirectTo: location.origin + location.pathname }); if (error) throw error;
        authUI('login', 'Se o e-mail estiver cadastrado, enviamos um link para redefinir a senha.', 1);
      } else {
        if (pw.length < 8) throw { message: 'SHORT' };
        const { error } = await sb.auth.updateUser({ password: pw }); if (error) throw error;
        history.replaceState(null, '', location.pathname + location.search);
        const { data } = await sb.auth.getSession();
        data.session ? await enter(data.session.user) : authUI('login', 'Senha alterada. Entre com a nova senha.', 1);
      }
    } catch (x) {
      f.querySelector('.ms').textContent = x && x.message === 'SHORT' ? 'A senha precisa ter pelo menos 8 caracteres.' : aErr((x && x.message) || '');
      btn.disabled = false;
    }
  };
  (f.elements.email || f.elements.pw).focus();
}

/* Carrega os dados da conta e abre o app */
async function enter(user) {
  MF_AUTH.user = user;
  const { data, error } = await sb.from('user_data').select('data').eq('user_id', user.id).maybeSingle();
  if (error) { MF_AUTH.user = null; return authUI('login', 'Não foi possível carregar seus dados. Tente de novo.'); }
  db = Object.assign(fresh(), data ? data.data : {});
  if (!data) { // conta nova: oferece trazer dados que já estavam salvos neste navegador
    try {
      const l = JSON.parse(localStorage.getItem(K) || 'null');
      if (l && ((l.movs || []).length || (l.cards || []).length) && confirm('Encontramos dados salvos neste navegador. Deseja importá-los para a sua conta?')) db = Object.assign(fresh(), l);
    } catch (e) { }
  }
  document.getElementById('au')?.remove(); mountUser(); S.view = 'dash'; S.card = null;
  if (!data) MF_AUTH.push();
  render();
}
function mountUser() {
  document.querySelector('.ub')?.remove();
  $('#nav').insertAdjacentHTML('beforeend', `<div class="ub"><b title="${esc(MF_AUTH.user.email)}">${esc(MF_AUTH.user.email)}</b><small id="sy">Salvo na nuvem</small><button data-a="logout">Sair</button></div>`);
}
const leave = (msg, ok) => { MF_AUTH.user = null; db = fresh(); document.querySelector('.ub')?.remove(); authUI('login', msg, ok); };
Object.assign(ACT, {
  logout: async () => { await MF_AUTH.flush(); await sb.auth.signOut(); leave(); },
  delAccount: () => modal('Excluir conta', '<p>Isso apaga a sua conta e todos os seus dados de forma definitiva. Faça um backup em Configurações antes. Esta ação não pode ser desfeita.</p>', () => {
    MF_AUTH.lock = true;
    sb.rpc('delete_my_account').then(async ({ error }) => {
      if (error) { MF_AUTH.lock = false; alert('Não foi possível excluir a conta. Tente novamente.'); return; }
      await sb.auth.signOut(); leave('Conta excluída.', 1);
    });
  }, 'Excluir definitivamente')
});
A.conf = () => { if (MF_AUTH.user) $('#main').insertAdjacentHTML('beforeend', `<div class="pn"><h3>Conta</h3><p><small>${esc(MF_AUTH.user.email)}</small></p><div class="ac">${btn('Sair', 'logout', '', 'g')}${btn('Excluir minha conta', 'delAccount', '', 'd')}</div></div>`); };

/* Inicialização: com Supabase configurado exige login; sem configuração, roda em modo local */
function boot() {
  if (!MF_AUTH.on) { render(); return; }
  db = fresh();
  sb = supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY);
  sb.auth.onAuthStateChange(ev => { if (ev === 'PASSWORD_RECOVERY') authUI('recovery'); });
  if (/type=recovery/.test(location.hash)) { authUI('recovery'); return; }
  sb.auth.getSession().then(({ data }) => data.session ? enter(data.session.user) : authUI('login'));
}
