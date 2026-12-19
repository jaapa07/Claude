-- Radar de Concursos: esquema inicial (PostgreSQL 15+).
-- Dados pessoais só nas tabelas de conta: usuarios, sessoes, tokens, transacoes, aceites, auditoria.

-- ===== Conteúdo =====
create table concursos (
  id            text primary key,
  dados         jsonb not null,                -- o concurso inteiro, validado pelo ConcursoSchema
  atualizado_em timestamptz not null default now()
);

-- ===== Monitor de diários oficiais =====
create table candidatos (
  id          text primary key,                -- hash de fonte|data|título|texto
  data        text not null,                   -- AAAA-MM-DD da publicação (texto: evita erro de fuso)
  fonte       text not null,
  tipo        text not null,
  relevancia  int  not null,
  status      text not null default 'novo' check (status in ('novo', 'descartado', 'publicado')),
  concurso_id text references concursos(id) on delete set null,
  dados       jsonb not null,                  -- o restante do candidato (texto, links, trecho…)
  criado_em   timestamptz not null default now()
);
create index candidatos_data on candidatos (data desc, relevancia desc);
create index candidatos_concurso on candidatos (concurso_id) where concurso_id is not null;

create table execucoes (
  id         bigint generated always as identity primary key,
  fonte      text not null,
  data       text not null,
  ok         boolean not null,
  atos_lidos int not null,
  candidatos int not null,
  erro       text,
  duracao_ms int not null,
  em         timestamptz not null default now()
);
create index execucoes_em on execucoes (em desc);

-- ===== Contas =====
create table usuarios (
  id                uuid primary key,
  email             text not null,
  email_verificado  boolean not null default false,
  senha_hash        text not null,             -- scrypt; nunca sai do servidor
  historico_senhas  text[] not null default '{}',
  senha_alterada_em timestamptz not null,
  tentativas_erradas int not null default 0,
  bloqueado         boolean not null default false,
  versao_sessao     int not null default 1,
  recuperacoes_em   timestamptz[] not null default '{}',
  status            text not null default 'ativo' check (status in ('ativo', 'excluido')),
  criado_em         timestamptz not null default now(),
  ultimo_login_em   timestamptz
);
-- um e-mail só pode ter uma conta ativa
create unique index usuarios_email_ativo on usuarios (email) where status = 'ativo';

create table sessoes (
  hash          text primary key,              -- sha256 do identificador do cookie
  usuario_id    uuid not null references usuarios(id) on delete cascade,
  versao        int not null,
  troca_senha   boolean not null default false,
  criada_em     timestamptz not null,
  ultimo_uso_em timestamptz not null
);
create index sessoes_usuario on sessoes (usuario_id);

create table tokens (
  hash       text primary key,                 -- sha256 da chave enviada por e-mail
  usuario_id uuid not null references usuarios(id) on delete cascade,
  tipo       text not null check (tipo in ('verificar_email', 'recuperar_senha')),
  criado_em  timestamptz not null,
  expira_em  timestamptz not null
);
create unique index tokens_um_por_tipo on tokens (usuario_id, tipo);  -- só a última chave vale

-- ===== Pagamento (Hotmart) =====
create table transacoes (
  transacao     text primary key,
  produto       text not null,
  status        text not null check (status in ('ativo', 'revogado')),
  usuario_id    uuid references usuarios(id),
  email         text,                          -- só até vincular a um e-mail confirmado; depois é apagado
  ultimo_evento text not null,
  criada_em     timestamptz not null default now(),
  atualizada_em timestamptz not null default now()
);
create index transacoes_usuario on transacoes (usuario_id) where usuario_id is not null;
create index transacoes_email on transacoes (email) where email is not null;

create table eventos_hotmart (
  id          text primary key,                -- garante que o mesmo aviso não é processado duas vezes
  recebido_em timestamptz not null default now()
);

-- ===== Provas legais: só aceitam inclusão =====
create table aceites (
  id         bigint generated always as identity primary key,
  usuario_id uuid not null references usuarios(id),
  versao     text not null,
  hash       text not null,                    -- sha256 do texto aceito
  em         timestamptz not null default now(),
  ip         text not null,
  navegador  text not null
);
create index aceites_usuario on aceites (usuario_id);

create table auditoria (
  id         bigint generated always as identity primary key,
  em         timestamptz not null default now(),
  evento     text not null,
  usuario_id uuid,
  ip         text,
  detalhe    text                              -- nunca senha, hash, token ou e-mail
);
create index auditoria_usuario on auditoria (usuario_id, em desc);

-- Ninguém altera nem apaga a trilha pelo aplicativo. A auditoria só pode ser apagada
-- depois de 5 anos (prazo padrão Lincros); os aceites ficam até o DPO definir o prazo.
create function so_acrescenta() returns trigger language plpgsql as $$
begin
  if tg_op = 'DELETE' and tg_table_name = 'auditoria' and old.em < now() - interval '5 years' then
    return old;
  end if;
  raise exception 'a tabela % só aceita inclusão', tg_table_name;
end $$;
create trigger auditoria_so_acrescenta before update or delete on auditoria for each row execute function so_acrescenta();
create trigger aceites_so_acrescenta before update or delete on aceites for each row execute function so_acrescenta();
