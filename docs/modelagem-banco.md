# FisIQ: modelagem do banco para a refatoração

Documento para revisão dos sócios. Ainda não existe SQL nem alteração de código.

## 1. Decisões fechadas

| Tema | Decisão |
|---|---|
| Banco | Supabase (PostgreSQL, Auth e Storage) |
| Login | Código enviado por e-mail ou Google |
| Perfis | Admin geral, personal e aluno. Cada pessoa tem um único perfil |
| Consultoria | Uma por personal. É o tenant |
| Modalidades | Cadastradas pelo admin. A primeira versão tem só Musculação |
| Aluno | Cria a conta sem vínculo e entra por convite. Pode fazer várias modalidades e estar em várias consultorias |
| Online ou presencial | Atributo do aluno |
| Sexo do aluno | Mantido, opcional |
| CREF | Opcional, sem validação |
| Treino e avaliação | Sempre individuais |
| Chat | Um por aluno em cada consultoria, sem chat coletivo |
| Convite | Uso único, com validade |
| Cancelamento | O aluno pede ao personal, e o personal cancela. O histórico é preservado |
| Cobrança do aluno | Por consultoria, passando pela plataforma, via Asaas |
| Admin | Vê consultorias, chat, avaliações e o restante (somente leitura, com registro em log) |
| Logs | Tabela única no `public`, guardados por 12 meses, visíveis só ao admin |
| Exercícios oficiais | Catálogo no `public`, copiado para cada consultoria |
| Acesso aos dados | Somente pelo backend |
| Escopo | Tudo o que o app atual já faz pode entrar na primeira versão |

## 2. Fluxos e casos de uso

### Acesso
- Entrar com código por e-mail ou com Google.
- Primeiro acesso: escolher personal ou aluno e completar o cadastro. A escolha é definitiva.
  - Personal: nome, foto, e-mail, telefone, nascimento, CREF (opcional).
  - Aluno: nome, foto, e-mail, telefone, nascimento, online ou presencial, sexo (opcional).
- Editar perfil, trocar foto e sair.
- O admin não se cadastra pela tela; é criado manualmente.

### Admin geral
- Cadastrar modalidades, catálogo oficial de exercícios, planos, feature flags e configurações.
- Ver e bloquear consultorias; consultar dados operacionais em modo leitura.
- Ver todos os logs.

### Personal
- Criar a consultoria (cria o schema) e a conta de recebimento no Asaas.
- Assinar um plano da plataforma.
- Escolher, entre as modalidades cadastradas pelo admin, as que a consultoria oferece.
- Convidar alunos para uma modalidade da consultoria; pausar ou cancelar alunos.
- Definir permissões de autonomia por aluno em cada modalidade.
- Biblioteca: exercícios, mídias, preferências de mídia, favoritos, presets de séries, modelos de treino.
- Rotinas e treinos: rascunho, publicação, nova versão, duplicar, comparar, volume ponderado, ordem dos treinos.
- Avaliações e anamnese (modelos, pedir, preencher), check-ins e alertas.
- Caixa de feedbacks, sugestões por regras, evolução e aderência.
- Chat, quadro de tarefas.
- Financeiro: contratos, cobranças, baixa manual, cancelamento, despesas, painel e série mensal.

### Aluno
- Aceitar convite e ver suas consultorias e modalidades.
- Ver treinos; executar sessão (séries, ordem, substituição e exercício extra conforme permissão).
- Finalizar com esforço (1 a 8) e observação.
- Evolução, aderência, avaliações, check-ins, chat e pagamentos.

## 3. Arquitetura multi-tenant

- Um único banco. `public` é o diretório central; cada consultoria tem um schema `tenant_<id>` com a mesma estrutura.
- Login: autentica, consulta o perfil e os vínculos no `public`, resolve o schema no servidor.
- Identificador vindo do navegador nunca escolhe o schema sem conferir o vínculo.
- O schema diz onde estão os dados; as permissões dizem o que cada usuário pode fazer.
- Acesso a uma funcionalidade = flag global ligada + incluída no plano + permitida ao usuário.
- Criar consultoria: registrar em `tenants`, criar o schema, aplicar a estrutura, copiar o catálogo e os dados iniciais.
- Cada migração é aplicada a todos os schemas, gravando `tenants.schema_version`.
- No Supabase, os schemas de tenant não são expostos na API automática. O backend usa conexão direta e define o schema dentro de cada transação (`set local search_path`).

## 4. Schema `public`

```mermaid
erDiagram
  PROFILES ||--o| INSTRUCTOR_PROFILES : "personal"
  PROFILES ||--o| STUDENT_PROFILES : "aluno"
  PROFILES ||--o| TENANTS : "dono"
  PROFILES ||--o{ TENANT_MEMBERSHIPS : "acessa"
  TENANTS ||--o{ TENANT_MEMBERSHIPS : "permite"
  TENANTS ||--o{ INVITES : "emite"
  TENANTS ||--o| PAYMENT_ACCOUNTS : "recebe por"
  TENANTS ||--o{ SUBSCRIPTIONS : "assina"
  PLANS ||--o{ SUBSCRIPTIONS : "define"
  SUBSCRIPTIONS ||--o{ PLATFORM_INVOICES : "gera"
  PLANS ||--o{ PLAN_FEATURES : "inclui"
  FEATURE_FLAGS ||--o{ PLAN_FEATURES : "liberada em"
  TENANTS |o--o{ PAYMENT_REFS : "localiza"
  PAYMENT_REFS |o--o{ PAYMENT_EVENTS : "recebe"
  MODALITIES ||--o{ EXERCISE_CATALOG : "classifica"
  MODALITIES ||--o{ INVITES : "destino"
  EXERCISE_CATALOG ||--o{ EXERCISE_CATALOG_MEDIA : "tem"
  TENANTS |o--o{ AUDIT_LOGS : "origem"
  PROFILES |o--o{ AUDIT_LOGS : "autor"

  PROFILES {
    uuid id PK "igual a auth.users.id"
    user_role role "admin, personal ou student"
    text name
    text avatar_url
    text email
    text phone
    date birth_date
    timestamptz created_at
  }
  INSTRUCTOR_PROFILES {
    uuid profile_id PK
    text cref "opcional"
  }
  STUDENT_PROFILES {
    uuid profile_id PK
    training_mode mode "online ou presencial"
    text gender "opcional"
  }
  TENANTS {
    uuid id PK
    uuid owner_id FK "unico"
    text name
    text logo_url
    text schema_name "unico"
    text status "active, blocked, canceled"
    int schema_version
    text asaas_customer_id "para cobrar a assinatura"
    timestamptz created_at
  }
  TENANT_MEMBERSHIPS {
    uuid tenant_id PK
    uuid profile_id PK "aluno"
    text status "active, paused, canceled"
    timestamptz joined_at
    timestamptz canceled_at
  }
  INVITES {
    uuid id PK
    uuid tenant_id FK
    uuid modality_id FK
    uuid anamnesis_template_id "opcional, id no tenant"
    text token_hash "unico"
    timestamptz expires_at
    uuid accepted_by FK
    timestamptz accepted_at
  }
  PAYMENT_ACCOUNTS {
    uuid tenant_id PK
    text asaas_account_id "subconta"
    text wallet_id
    text api_key_encrypted
    text status "pending, approved, rejected"
  }
  PLANS {
    uuid id PK
    text name
    int price_cents
    jsonb limits
    int trial_days
    boolean active
  }
  SUBSCRIPTIONS {
    uuid id PK
    uuid tenant_id FK
    uuid plan_id FK
    text status "trialing, active, pending, past_due, canceled"
    boolean trial_used
    timestamptz trial_ends_at
    timestamptz current_period_end
    text asaas_subscription_id
  }
  PLATFORM_INVOICES {
    uuid id PK
    uuid subscription_id FK
    int amount_cents
    int fee_cents
    text status
    text asaas_payment_id "unico"
    timestamptz paid_at
  }
  FEATURE_FLAGS {
    text key PK
    boolean enabled
  }
  PLAN_FEATURES {
    uuid plan_id PK
    text feature_key PK
  }
  PAYMENT_REFS {
    text asaas_payment_id PK
    uuid tenant_id FK
    text scope "subscription ou student_charge"
  }
  PAYMENT_EVENTS {
    uuid id PK
    text event_id "unico"
    text type
    text asaas_payment_id
    jsonb payload
    text result "applied, ignored, rejected"
    text reason
    timestamptz received_at
    timestamptz processed_at
  }
  MODALITIES {
    uuid id PK
    text name "Musculacao"
    boolean active
  }
  EXERCISE_CATALOG {
    uuid id PK
    uuid modality_id FK
    text name
    text equipment
    text_array primary_muscles
    text_array secondary_muscles
  }
  EXERCISE_CATALOG_MEDIA {
    uuid id PK
    uuid catalog_id FK
    text kind "animation ou video"
    text title
    text url
    text license
  }
  PLATFORM_SETTINGS {
    text key PK
    jsonb value
  }
  AUDIT_LOGS {
    uuid id PK
    timestamptz occurred_at
    uuid tenant_id FK "nulo = plataforma"
    uuid actor_id FK "nulo = sistema"
    text actor_role
    text action
    text entity_type
    uuid entity_id
    text result "success, denied, failed"
    jsonb detail
    inet ip
    text user_agent
    uuid request_id
  }
```

## 5. Schema do tenant

Nenhuma tabela precisa de `consultancy_id`. Colunas `profile_id`, `modality_id` e `catalog_id` apontam para o `public`.

### 5.1 Alunos, modalidades e biblioteca

```mermaid
erDiagram
  CONSULTANCY_MODALITIES ||--o{ STUDENT_MODALITIES : "reune"
  STUDENTS ||--o{ STUDENT_MODALITIES : "faz"
  EXERCISES ||--o{ EXERCISE_MEDIA : "tem"
  EXERCISES ||--o{ MEDIA_PREFERENCES : "preferencia"
  EXERCISES ||--o{ EXERCISE_FAVORITES : "favorito"

  CONSULTANCY_SETTINGS {
    double indirect_weight
  }
  STUDENTS {
    uuid id PK
    uuid profile_id "unico"
    text asaas_customer_id
    timestamptz joined_at
  }
  CONSULTANCY_MODALITIES {
    uuid id PK
    uuid modality_id "public.modalities, unico"
    boolean active
  }
  STUDENT_MODALITIES {
    uuid id PK
    uuid consultancy_modality_id FK "unico com student_id"
    uuid student_id FK
    jsonb permissions
    text status "active, paused, left"
    timestamptz joined_at
  }
  EXERCISES {
    uuid id PK
    uuid catalog_id "nulo = proprio"
    uuid modality_id
    text name
    text equipment
    text_array primary_muscles
    text_array secondary_muscles
  }
  EXERCISE_MEDIA {
    uuid id PK
    uuid exercise_id FK
    boolean official
    text kind
    text title
    text url
    text license
  }
  MEDIA_PREFERENCES {
    uuid id PK
    uuid exercise_id FK
    uuid student_id FK "nulo = todos"
    text mode "official, own, both"
    uuid own_media_id FK
  }
  EXERCISE_FAVORITES {
    uuid profile_id PK
    uuid exercise_id PK
  }
  SET_PRESETS {
    uuid id PK
    text name "unico"
    jsonb sets
  }
  WORKOUT_TEMPLATES {
    uuid id PK
    text name
    jsonb content
  }
```

### 5.2 Prescrição e execução

```mermaid
erDiagram
  STUDENT_MODALITIES ||--o{ ROUTINES : "recebe"
  STUDENT_MODALITIES ||--o{ WORKOUTS : "recebe"
  ROUTINES |o--o{ WORKOUTS : "agrupa"
  WORKOUTS ||--o{ WORKOUT_VERSIONS : "versiona"
  WORKOUT_VERSIONS ||--o{ VERSION_EXERCISES : "contem"
  VERSION_EXERCISES ||--o{ VERSION_SETS : "contem"
  WORKOUT_VERSIONS ||--o{ WORKOUT_SESSIONS : "executada"
  WORKOUT_SESSIONS ||--o{ LOGGED_SETS : "registra"
  VERSION_SETS |o--o{ LOGGED_SETS : "serie prescrita"
  WORKOUT_SESSIONS ||--o{ SESSION_SUBSTITUTIONS : "tem"
  WORKOUT_SESSIONS ||--o{ SESSION_EXTRA_EXERCISES : "tem"
  SESSION_EXTRA_EXERCISES |o--o{ LOGGED_SETS : "series"

  ROUTINES {
    uuid id PK
    uuid student_modality_id FK
    text name
    text goal
    text level
    text notes
    date starts_on
    date ends_on
    text visibility "always, from_start"
    boolean auto_archive
    boolean show_time
    text workout_label "none, weekday, number, alphabet"
    text status "active, archived, deleted"
  }
  WORKOUTS {
    uuid id PK
    uuid student_modality_id FK
    uuid routine_id FK "opcional"
    text name
    int position
    int weekly_frequency "1 a 7"
  }
  WORKOUT_VERSIONS {
    uuid id PK
    uuid workout_id FK
    int version
    text status "draft, published"
    uuid based_on FK
    timestamptz published_at
  }
  VERSION_EXERCISES {
    uuid id PK
    uuid version_id FK
    uuid exercise_id FK
    text exercise_name "copia"
    int position
    uuid combination_id
    uuid_array alternative_ids
  }
  VERSION_SETS {
    uuid id PK
    uuid version_exercise_id FK
    int position
    text set_type "warmup, prep, work"
    int reps
    int reps_max
    double load_kg
    double load_pct
    int rir
    double rpe
    text tempo
    int rest_s
    text note
  }
  WORKOUT_SESSIONS {
    uuid id PK
    uuid student_modality_id FK
    uuid version_id FK
    timestamptz started_at
    timestamptz finished_at
    text note
    int effort "1 a 8"
    uuid_array exercise_order
    uuid_array completed_exercises
    timestamptz feedback_resolved_at
  }
  LOGGED_SETS {
    uuid id PK
    uuid session_id FK
    uuid version_set_id FK "nulo se extra"
    uuid version_exercise_id FK
    uuid extra_exercise_id FK
    int position
    int reps
    double load_kg
    int rir
    int rest_s
    text note
  }
  SESSION_SUBSTITUTIONS {
    uuid session_id PK
    uuid version_exercise_id PK
    uuid exercise_id FK
  }
  SESSION_EXTRA_EXERCISES {
    uuid id PK
    uuid session_id FK
    uuid exercise_id FK
    text exercise_name
    int position
  }
```

### 5.3 Acompanhamento e financeiro

```mermaid
erDiagram
  ASSESSMENT_TEMPLATES ||--o{ ASSESSMENTS : "gera"
  STUDENTS ||--o{ ASSESSMENTS : "responde"
  STUDENTS |o--o{ CHECKIN_CONFIGS : "configurado"
  STUDENTS ||--o{ CHECKINS : "envia"
  STUDENTS ||--o{ MESSAGES : "conversa"
  STUDENT_MODALITIES ||--o{ SUGGESTIONS : "recebe"
  STUDENTS |o--o{ TASKS : "referencia"
  STUDENTS ||--o{ STUDENT_CONTRACTS : "contrata"
  STUDENT_CONTRACTS |o--o{ STUDENT_CHARGES : "gera"
  STUDENTS ||--o{ STUDENT_CHARGES : "paga"

  ASSESSMENT_TEMPLATES {
    uuid id PK
    text name
    text kind
    jsonb fields
  }
  ASSESSMENTS {
    uuid id PK
    uuid student_id FK
    uuid template_id FK
    text template_name
    jsonb fields "copia no pedido"
    jsonb answers
    text status "pending, done"
    uuid requested_by
    text filled_by "student, personal"
    timestamptz submitted_at
  }
  CHECKIN_CONFIGS {
    uuid id PK
    uuid student_id FK "nulo = padrao"
    int frequency_days "1 a 30"
    jsonb question_ids
  }
  CHECKINS {
    uuid id PK
    uuid student_id FK
    jsonb answers
    jsonb flags
    timestamptz created_at
  }
  MESSAGES {
    uuid id PK
    uuid student_id FK
    uuid sender_profile_id
    text body
    uuid exercise_id FK
    text exercise_name
    timestamptz created_at
    timestamptz read_at
  }
  SUGGESTIONS {
    uuid id PK
    uuid student_modality_id FK
    uuid version_id FK
    text kind
    text dedupe_key
    text status "pending, approved, rejected"
    text title
    text rationale
    jsonb evidence
    jsonb proposal
    uuid result_version_id FK
    timestamptz decided_at
  }
  TASKS {
    uuid id PK
    uuid student_id FK "opcional"
    text title
    text tag
    text status "todo, in-progress, done"
    date due_date
    int position
    text source_key
  }
  STUDENT_CONTRACTS {
    uuid id PK
    uuid student_id FK
    text description
    int amount_cents
    int due_day
    text start_month
    boolean active
  }
  STUDENT_CHARGES {
    uuid id PK
    uuid student_id FK
    uuid contract_id FK "opcional"
    text period
    text description
    int amount_cents
    int fee_cents
    int platform_fee_cents
    date due_date
    text status "pending, paid, overdue, failed, canceled, refunded"
    text method
    text source "provider, manual"
    text asaas_payment_id "unico"
    timestamptz paid_at
    timestamptz refunded_at
  }
  EXPENSES {
    uuid id PK
    text description
    text category
    int amount_cents
    date date
  }
```

## 6. Regras

- **Vínculos do aluno:** a matrícula na consultoria e a participação em uma ou mais modalidades que ela oferece. O convite só pode apontar para uma modalidade ativa na consultoria.
- **Convite:** aceitar cria o vínculo em `tenant_memberships`, o registro em `students` e a participação em `student_modalities`, na mesma transação. Só perfil de aluno pode aceitar.
- **Sair de uma modalidade:** não cancela a matrícula nem interrompe o pagamento.
- **Cancelamento da matrícula** (feito pelo personal, a pedido do aluno):
  - cobranças vencidas continuam devidas, e o personal pode cancelá-las manualmente;
  - cobranças ainda não vencidas são canceladas automaticamente, inclusive no Asaas;
  - o contrato é encerrado e as participações em modalidades também;
  - treinos e histórico ficam guardados, mas o aluno deixa de acessar os treinos;
  - o aluno continua vendo e pagando o que deve.
  Pedido de exclusão de dados segue a LGPD.
- **Versão publicada:** como no app atual, não pode ser alterada depois que existir sessão registrada sobre ela.
- **Prescrito e realizado** ficam em tabelas separadas.
- **Assinatura cancelada:** a consultoria é bloqueada e os dados são preservados.
- **Valores** em centavos.

### Logs
- Só inserção: ninguém edita nem apaga registros.
- Gravados pelo backend na mesma transação da ação.
- Sem conteúdo de chat, respostas de avaliação, códigos ou tokens em `detail`.
- Particionados por mês; a partição com mais de 12 meses é descartada inteira.
- Acesso do admin a dados de uma consultoria também é registrado.

## 7. Pagamentos com Asaas (proposta)

- Cada personal tem uma subconta no Asaas. A cobrança do aluno é emitida nela, com split para a carteira da plataforma.
- O webhook valida o cabeçalho `asaas-access-token`, grava o evento, usa `payment_refs` para achar a consultoria e processa cada `event_id` uma única vez.
- A chave de API de cada subconta é guardada criptografada.
- Segundo a documentação do Asaas, o split precisa ser habilitado na conta principal, e novos clientes que criam subcontas pela API passam por um período de avaliação regulatória. Convém iniciar esse processo cedo.

Referências: [split de pagamentos](https://docs.asaas.com/docs/split-de-pagamentos), [criação de subcontas](https://docs.asaas.com/docs/criacao-de-subcontas).

## 8. Pendências

| Pendência | Observação |
|---|---|
| Planos, preços, limites e teste grátis | As tabelas já aceitam qualquer definição |
| Taxa da plataforma sobre o pagamento do aluno | Percentual, valor fixo ou nenhuma; e quem paga a tarifa do Asaas |
| Quem emite a cobrança | Confirmar a proposta da seção 7 |
| Prazo para guardar dados de consultoria cancelada | Definir com orientação jurídica |
| Dados reais no app atual | Se houver, é preciso um plano de migração |
| Stack do front e do backend | O projeto atual mistura Next.js e Vite |
