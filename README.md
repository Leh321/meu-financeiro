# Meu Financeiro

Sistema web de controle financeiro pessoal, em HTML, CSS e JavaScript puro (Chart.js para gráficos), com login opcional via Supabase.

## Recursos
- Dashboard com visão de consumo e de caixa
- Movimentações com filtros, incluindo compras no crédito
- Cartões de crédito com parcelamento pelo fechamento da fatura e pagamento de fatura
- Contas fixas, dívidas, metas, planejamento mensal e comparativo
- Categorias com ícones e cores, backup e importação em JSON
- Login com e-mail e senha: cada pessoa vê somente os próprios dados

## Estrutura
```
index.html
css/style.css
js/config.js     URL e chave pública do Supabase
js/utils.js      formatação, datas e moeda (valores em centavos)
js/database.js   persistência e coleções
js/finance.js    regras financeiras
js/ui.js         componentes, modais e gráficos
js/views.js      telas
js/actions.js    ações e navegação
js/auth.js       login, cadastro e sincronização com a nuvem
js/app.js        metas, planejamento, comparativo e inicialização
supabase/schema.sql   tabela e regras de segurança
```

## Ativar o login (Supabase)
1. Crie um projeto em https://supabase.com.
2. Em **SQL Editor**, cole o conteúdo de `supabase/schema.sql` e execute.
3. Em **Authentication > Providers**, mantenha **Email** ativo (recomendado: exigir confirmação de e-mail).
4. Em **Authentication > URL Configuration**, informe em *Site URL* o endereço do seu site (por exemplo `https://SEU-USUARIO.github.io/meu-financeiro/`) e adicione o mesmo endereço em *Redirect URLs*.
5. Em **Project Settings > API**, copie a **Project URL** e a chave **anon / publishable** para `js/config.js`.
   A chave anon é pública por desenho; a proteção dos dados vem das regras (RLS) do passo 2.
   Nunca coloque a chave `service_role` no projeto.
6. Publique no GitHub Pages (Settings > Pages > Deploy from a branch > main / root).

Sem preencher `js/config.js`, o app roda em modo local, sem login, e os dados ficam no `localStorage` do navegador.

## Privacidade
Com o login ativo, os dados financeiros de cada pessoa ficam armazenados no Supabase, protegidos por regras de acesso por usuário. Quem distribui o sistema é responsável por informar isso aos usuários (política de privacidade, LGPD). Cada usuário pode excluir a própria conta em Configurações.

## Licença
MIT. Veja o arquivo `LICENSE` e troque `[SEU NOME]` pelo seu nome.
