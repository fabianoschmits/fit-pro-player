# FPP — Redesign da experiência profissional e acompanhamento de alunos

> **Para execução no modo Médio:** usar `executing-plans` para executar as tarefas em ordem de dependência e marcar os checkboxes. Este documento reúne especificação e plano executável; não criar outro plano ou reiniciar investigação estratégica. A entrega desta etapa é somente este arquivo.

**Objetivo:** transformar a área profissional em uma central de acompanhamento legível, com o aluno como contexto de trabalho e um fluxo explícito de criação, revisão, envio e aplicação de planos.

**Base confirmada em 14/12/2026:** checkout local `main`, HEAD `61d9c9cc16a8f17ee43fdfdddea24e799bb95740`; `git ls-remote origin refs/heads/main` retornou o mesmo SHA. Repositório: `fabianoschmits/fit-pro-player`. A versão implantada em `https://www.fitpp.com.br` não foi inferida a partir do Git nem auditada novamente.

**Arquitetura:** preservar React, React Router, Zustand, CSS próprio, Framer Motion e os repositórios existentes. Introduzir composição e adaptadores de apresentação específicos para gestão; reutilizar os motores e as fronteiras de autorização atuais. Não criar um segundo sistema de planos, Insights ou periodização.

**Referência visual:** [manual atual do design system](../specs/fpp-design-system.md), especialmente DS-01, DS-03 e DS-06 a DS-11. O briefing desta entrega prevalece na escala profissional: títulos principais de 26–28px, sem alterar a tipografia pessoal do aplicativo.

**Tamanho:** 8 etapas, 32 tarefas. Nenhum código de produto, teste, build, instalação, migration ou alteração de produção foi executado para produzir este plano. Alterações locais preexistentes, incluindo `frontend/e2e/insights.spec.js` e arquivos não rastreados, devem permanecer intactas.

## 1. Restrições e critérios transversais

- Escopo frontend. Não alterar banco, RPCs, RLS, autenticação, consentimentos, vínculos, sincronização, Flex, Live Timer, motores de treino, Insights ou ciclos. SQL foi consultado apenas para confirmar os contratos efetivos, incluindo redefinições posteriores.
- Não acrescentar dependências, fontes, biblioteca gráfica, polling, consultas por linha/card ou cache profissional persistente. Reutilizar invalidação por conta, aluno e vínculo; nenhuma informação de outra conta pode sobreviver visualmente à troca.
- Fundo `--bg` preto no escuro; tema claro e accent escolhido preservados, teal padrão. Usar tokens existentes e ícones de contorno. Aplicar superfícies agrupadas, sem card por linha nem card dentro de card para espaçamento.
- Profissional: h1 26px mobile/28px desktop; nome do aluno 24px; seções 20px; nomes de listas 18px; corpo e campos 16px; metadados/status 14px; métricas 32px. Entrelinhas mínimas de 1,3 nos títulos e 1,5 no corpo. Campos e ações com alvo mínimo de 44×44px; margens mobile de 16px.
- Não modificar Home, editores pessoais ou demais famílias para obter uniformidade. Novas variantes usam `audience`, `mode` ou `variant`, com padrão pessoal preservado.
- Preservar os idiomas expostos. O código contém **12 códigos** em `LANGS`: pt/en/de/es/fr/it/pl/tr/ru/zh/ko/hi, correspondentes ao inglês de origem e 11 catálogos. Não remover idioma para coincidir com o número histórico do briefing.
- Nenhum sucesso de salvar/enviar/aplicar antes da confirmação correspondente. Diferenciar memória de edição, persistência local de modelo, rascunho remoto, envio confirmado e aplicação pelo aluno.
- Separar loading inicial, atualização, vazio confirmado, offline, erro, acesso negado, somente leitura e cobertura parcial. Ausência de campo não equivale a zero nem a falta de treino.

## 2. Problemas confirmados no código

As linhas são âncoras da base acima; não representam medições visuais de produção.

| Evidência | Problema e consequência |
|---|---|
| `frontend/src/professional.css:104–134`; `frontend/src/management-workspace.css:13–86` | Regras concorrentes de composição; nomes de 14–15px, status de 11px e métricas de 18px. Coleções continuam com um card por registro. |
| `frontend/src/components/ProfessionalWorkspaceNav.jsx:8–16`; `frontend/src/lib/navigation-contexts.js` | Sete destinos laterais com mesmo peso; menu móvel possui composições diferentes e precisa herdar corretamente as novas seções. O CSS já oculta topbar/sidebar abaixo de 960px: preservar esse acerto. |
| `frontend/src/views/ProfessionalDashboard.jsx:23–41` | Solicitações recolhidas antes das métricas, três indicadores, agenda antes de atenção, preview separado de Insights e `recentActivity` ignorado. Um `Promise.all` faz falha de uma fonte prejudicar todo o painel. |
| `frontend/src/views/ProfessionalStudents.jsx:27–30` | Ignora `lastActivityAt`, mostra motivo genérico e chama plano de “atualizado” sem distinguir entrega/aplicação. A paginação, URL e proteção de respostas antigas já existem e devem ser conservadas. |
| `frontend/src/components/ManagementUI.jsx:31–46` | Avatar sem `avatarRef` pode consultar `profiles` por item, contrariando uma lista sem N+1. |
| `frontend/src/views/ProfessionalStudentPage.jsx:51–79` | `summary` não possui overview próprio; carrega rascunho, ciclos, notas e histórico em consultas adicionais independentemente da seção. Conteúdo oculto continua montado. |
| `frontend/src/components/ProfessionalStudentIdentity.jsx:19–38` | Prioriza idade/altura/peso; objetivo e experiência ficam na expansão. |
| `frontend/src/components/professional/insights/ProfessionalInsightsPreview.jsx:6–9`; `frontend/src/views/ProfessionalInsights.jsx:55–56` | Preview mostra títulos sem evidência/período/ação e inclui estados já tratados; link de treino usa `workout.id` embora exista `executionId` diferente. |
| `frontend/src/components/ProfessionalPrescription.jsx:19–35` | Detalhe de sessão não apresenta comparação tripla completa e check-ins autorizados; resumo cronológico omite duração e séries. |
| `frontend/src/views/ProfessionalStudentPlan.jsx:78,90–105`; `frontend/src/components/ProfessionalProgramEditor.jsx:23,38` | Semana não recebe `onDay`; modelos limitados à primeira página; estado binário de envio; mistura `{...prefs,...workspace}` permite herdar ciclos e defaults pessoais do profissional. |
| `frontend/src/lib/training-workspace.js:4`; `frontend/src/lib/professional-program.js:9–25` | Conversão normaliza descartando campos como `prog`, `inc`, `repsMin`, `repsMax`, `bodyweight` e `side`, existentes no editor. Preservar o round-trip suportado. |
| `frontend/src/components/training/ExerciseCard.jsx:12–25`; `frontend/src/views/RoutineEdit.jsx:289` | Edição básica depende de expansão/modal; opções avançadas podem desaparecer por `simpleMode` pessoal. |
| `frontend/src/views/ProfessionalStudentPlan.jsx:52–65`; `frontend/src/components/ProfessionalProgramEditor.jsx:39` | Envio sem revisão visual; restauração consulta atribuições globais até 500; “Salvar modelo” chama publicação. |
| `frontend/src/views/StudentProfessionals.jsx:37–50`; `frontend/src/views/StudentProfessionalDetail.jsx:80–86` | Recebidos não são prioridade; detalhe abre biografia e exige outra seção/expansão para ver plano. |
| `frontend/src/views/StudentProfessionalMaterials.jsx:27–37`; `frontend/src/components/training/PlanLibrary.jsx:93–99` | Materiais consulta detalhe por profissional e duplica biblioteca; `PlanLibrary` busca todas as páginas automaticamente, apesar do “Ver mais” visual. |
| `frontend/src/components/StudentProgramOverview.jsx:19–27` | Chama recebido de “Programa atual” e prevê treinos sem comprovar aplicação; não tem consumidor real ativo. Reaproveitar como apresentação, sem reativar sua consulta. |

## 3. Arquitetura visual e navegação definitivas

### 3.1 Composição

- Desktop ≥960px: área total até 1200px; sidebar de 224px; conteúdo flexível com `minmax(0,1fr)`. Textos corridos até 68ch; central e editor podem usar toda a largura restante. Quatro destinos principais, seguidos do grupo contextual de gestão.
- Mobile <960px: somente `AppHeader`, conteúdo e **o menu dinâmico existente do FPP**. Sem topbar de marca, sidebar horizontal ou segunda barra inferior. Não reconstruir o menu arrastável, seu pivô, preferência de posição ou navegação pessoal.
- Na central individual mobile, as quatro seções são os itens contextuais do menu dinâmico; não repetir uma faixa de abas no conteúdo. Desktop usa sidebar profissional e uma faixa das quatro seções abaixo da identidade.
- Um h1 por tela. Na central, a identidade do aluno integra o header; não repetir “Aluno”, o nome no h1 e outra identidade grande. Objetivo/experiência e estado ficam visíveis; contato autorizado e “Dados pessoais” são acessos claros. Anotações privadas têm atalho visível fora do menu destrutivo.
- Rodapé de edição: uma ação principal e “Salvar rascunho”; alinhado ao conteúdo, sticky apenas quando couber, reservando altura real acima do menu/timer. A revisão tem seu próprio conjunto de ações, sem repetir os botões do editor.

### 3.2 Mapa de navegação

| Contexto | Desktop | Menu dinâmico mobile, sem treino ativo | Retorno e utilidades |
|---|---|---|---|
| `/professional` e listas principais | Sidebar: Visão geral `/professional`, Alunos `/professional/students`, Acompanhamento `/professional/insights`, Modelos `/professional/templates` | Os mesmos quatro destinos; destaque corresponde à rota | Mais opções: Início `/home`, Convites, Perfil, Ciclos e os destinos profissionais omitidos por Retomar |
| Convites, perfil e ciclos globais | Grupo “Gestão”: Convites, Perfil, Ciclos; rota atual marcada | Substituir o último item principal não ativo pelo destino atual, como hoje; os quatro principais continuam no menu Mais | Header volta para a origem interna ou `/professional`; alias `/professional-profile` reconhece Perfil |
| Central `/professional/students/:id` | Sidebar marca Alunos; abas Visão geral, Treino, Evolução, Histórico | `ps-summary`, `ps-training`, `ps-evolution`, `ps-history`, com URLs `?section=summary/training/evolution/history` | Header volta à lista com estado; menu Mais contém destinos globais, Trocar aluno, Dados pessoais, Anotações e Vínculo |
| `?section=notes` / `relationship` | Área auxiliar com título contextual; quatro seções continuam disponíveis | Item auxiliar atual substitui Histórico no conjunto acima; demais seções acessíveis em Mais | Voltar à seção individual de origem; na entrada direta, `summary` |
| Plano individual, rotina, revisão e ciclo individual | Sidebar marca Alunos; breadcrumb aluno → Treino → editor; sem outra navegação profissional | Contexto do aluno, ativo `ps-training`; sem faixa de seções no conteúdo | Rotina volta ao workspace; revisão volta ao workspace; workspace/ciclo volta a `?section=training`, preservando origem |
| Modelos e aliases `/professional/programs/...` | Sidebar marca Modelos | Contexto profissional, ativo Modelos | Editor → detalhe; criação cancelada → lista com busca/offset; aliases continuam resolvendo |
| `/student/professionals`, `/add`, `/materials` | Sidebar existente do aluno | Início, Profissionais, Materiais, Adicionar, como contexto atual | `/materials` conserva URL e apresenta a mesma biblioteca recebida, sem outra fonte |
| `/student/professionals/:id` | Identidade + seções Resumo, Treino, Histórico; Vínculo em utilidades | Profissionais, Resumo, Treino, Histórico; seção Vínculo substitui Histórico quando ativa | Header → hub com filtros/scroll; informações do profissional dentro de Resumo; sem faixa de abas mobile |

**Treino pessoal ativo:** conservar `withResumeAction`, mantendo sempre o item atual. Substituir o último item não ativo pelo Retomar `/workout`; o destino retirado continua em Mais. Na gestão desktop, onde o dock já é oculto, Retomar fica na topbar. Nenhum caminho profissional inicia ou altera treino pessoal ao abrir um aluno.

**URLs preservadas:** todas as rotas de `frontend/src/App.jsx:625–668`, aliases de modelos/perfil, `summary`, `training`, `history`, `notes`, `relationship`, `execution`, `material`, queries de Insights e ciclos. Acrescentar somente `section=evolution`, `view=review`, `template`, `historySearch`, `historyStatus`, `from`, `to`, `historyOffset` e `versions=1` nos contextos definidos abaixo. Parâmetros não relacionados são preservados ao trocar seção/filtro.

**Retorno exato:** capturar `location.pathname + search`, scroll e aluno ao sair da lista; manter `studentsBackTo/studentsScroll`. Adicionar `workspaceReturnTo/workspaceReturnScroll` ao sair de Insights ou de outra seção; aceitar apenas caminhos internos profissionais conhecidos. O header usa origem explícita, depois lista anterior, depois `/professional/students`; não usar `navigate(-1)` como único mecanismo. Trocar de aluno abre a lista preservada, permite busca/paginação e inicia o novo aluno em `summary`; nunca reaproveita rascunho/notas do anterior. Voltar dentro do aluno restaura seção/scroll da origem. Deep link sem estado usa os pais acima.

### 3.3 Wireframes textuais

```text
VISÃO GERAL PROFISSIONAL
[Visão geral                 avatar / mais]
[identidade profissional compacta]
[32 alunos | 18 treinos hoje]       métricas em uma superfície, 2×2 mobile
[ 4 atenção|  2 solicitações]
Alunos que precisam de atenção
  [avatar] Nome — motivo concreto       [Abrir acompanhamento]
Treinos previstos hoje
  Nome · Treino A · previsto/em andamento/concluído
Solicitações de vínculo                [Abrir solicitação]
Atividades recentes                    [Abrir execução]

LISTA DE ALUNOS
[Alunos                          Convidar]
[Buscar aluno] [Ativos / Atenção / Sem plano em uso / Encerrados]
  [avatar] Nome 18px                  [Abrir acompanhamento →]
           Plano deste profissional em uso / uso não confirmado
           Última atividade compartilhada · data / indisponível
           Estado do vínculo · motivo concreto de atenção
[Carregar mais]

CENTRAL INDIVIDUAL
[← avatar Nome 24px                     ⋯]
Objetivo · experiência · vínculo · contato autorizado
[Dados pessoais]                  [Anotações privadas / Nova]
Desktop: [Visão geral | Treino | Evolução | Histórico]
Mobile: mesmas seções no menu dinâmico, sem outra faixa
Visão geral: último registro → plano/rascunho → semana → próxima ação → alertas
Treino: Em uso / Enviado / Rascunho → CTA real → ciclo → versões anteriores
Evolução: período → peso/medidas → frequência → desempenho → mapa muscular
Histórico: período/busca/estado → sessões cronológicas → detalhe sob demanda

WORKSPACE / REVISÃO
[← Plano de Ana                   mais]
Em uso v2 · Enviado v3 · Rascunho revisão 8, alterações não enviadas
[Nome do plano]
Semana: Seg [A · Trocar] / Ter [Descanso · Atribuir] / ... (7 linhas mobile)
Rotinas: A · 6 exercícios · 18 séries · ~45min · Seg/Qui   [Editar / ⋯]
[Salvar rascunho]                         [Revisar e enviar]
Revisão: aluno + semana + rotinas/exercícios/séries/estimativas + diferenças
[Voltar e editar] [Salvar rascunho]        [Confirmar envio]

MEUS PROFISSIONAIS / RECEBIDO
[Meus profissionais                       +]
Planos recebidos: atualização v3 · data · profissional
Em uso: v2 / outro plano conhecido        [Revisar atualização]
Revisão no mesmo contexto: semana visível → exercícios → efeito de aplicar
                                        [Aplicar atualização]
Profissionais → solicitações; informações e vínculo em acesso secundário
```

## 4. Dados, contratos e limites por tela

As funções abaixo pertencem a `frontend/src/lib/professional-workflow.js`, exceto onde indicado. `version()/versions()` e `clientDetail.assignments/executions` mantêm campos snake_case; `programPage` e resumos usam camelCase. Adaptar uma vez na fronteira, sem misturar formatos em componentes.

| Tela/área | Fonte existente e uso autorizado | Limite e apresentação obrigatória |
|---|---|---|
| Dashboard | `dashboardSummary({localDate:todayISO(),timeZone})`; `studentPage({status:'attention',limit:10})`; `linkRequests()` | Agenda e atividade recente até 10 no contrato; atenção usa `page.total`, nunca tamanho da prévia. Solicitações = `linkRequests.total`, não `pendingInvites`. |
| Lista de alunos | `studentPage({search,status,offset,limit:20})` → `lastActivityAt`, `currentProgram`, `attentionReasons`, `relationshipStatus`, `revokedAt` | Nenhuma leitura de detalhe/Insights/rascunho por linha. `currentProgram` representa seleção deste profissional; ausência não informa o plano pessoal escolhido. |
| Header e overview individual | `relationshipCycles(studentId)`; ativo: `clientDetail(studentId)`; encerrado: `historicalClientDetail(studentId)` | Detalhe atual é agregado e retorna todas execuções, atribuições e dados corporais autorizados. Frontend pode evitar consultas adicionais, mas não tornar esse payload leve. Histórico fechado congela perfil/corpo. |
| Uso/envio/rascunho | `assignments[].is_selected`, `version_id/version_number/program_id/relationship_id/created_at`; `studentPlanDraft(studentId)` quando Treino/editor for aberto | Não filtrar seleção por `status==='active'`: versão anterior pode continuar em uso após nova entrega. `sent_revision` não é versão publicada nem aplicação. |
| Evolução | `weightHistory`, `measurements`, execuções autorizadas; `get_professional_insights_context` para cobertura/timezone/check-ins | Não montar componentes pessoais que leem `S.workouts/S.bodyweight`. Só valores numéricos corporais; ignorar campos `note/notes`, fotos e dados não compartilhados. |
| Acompanhamento | `useProfessionalInsights({studentId,offset,limit})` → `data/alerts/save`; repositório `load({studentId,offset,limit})`, `save(alert,status,days)` | Contexto de 42 dias, até 200 execuções concluídas; limites e cobertura devem ser visíveis. Não representa todo o treino pessoal do aluno. |
| Histórico de sessões | `executionPage({studentId,search,status,from,to,offset,limit:20,historical})` | Status all/in_progress/completed/abandoned; intervalo `[from,to)`. Não há filtro exato de rotina nem lookup UUID nesse RPC; busca textual inclui título do snapshot e dia. |
| Notas/vínculo | `studentNotes(studentId)`, `addStudentNote({studentId,body})`, `relationshipCycles`, revogação existente; contato via `AccountPhone` | Nota até 2.000 caracteres, privada, datada. Sem mensagem ao aluno; não carregar notas antes de abrir. Contrato não pagina notas. Encerrado somente leitura. |
| Editor individual | `studentPlanDraft`, `savePlanDraft(studentId,title,workspace,revision)`, `sendPlan(studentId,revision)`; `version(id)` sob demanda | Revisão esperada, vínculo e escopo preservados. Sem aplicar no aluno. `savePlanDraft` é remoto; edição não salva permanece no `useFormDraft` em memória. |
| Modelos/origem | `programPage({search,archived:false,offset,limit:20})`, `versions(programId)`, `version(id)`, `duplicateProgram`, publicação existente | Página traz `weeklyPlan`, quantidade e dias, mas não títulos das rotinas. `versions` limita 100, sem paginação. Não consultar versão por item; somente fonte escolhida. |
| Ciclos | `useTrainingCycles({studentId,professional:true})`, funções e componentes atuais de periodização | Progresso temporal do ciclo, não adesão. Workspace atual tem janelas limitadas de atribuições/execuções; rotular visão parcial, sem outro motor. |
| Hub do aluno | `studentProfessionals()`, `studentLinkRequests()`, primeira página de `planLibrary(offset)` | Cards não trazem versão/contador de atualizações. `activeProgramTitle` = plano disponibilizado, não aplicação. Identidade pode usar iniciais; não buscar foto por card. |
| Recebidos/biblioteca | `planLibrary(offset)` → `items,total,selectedId`; itens `professional_id`, `available`, `version`, `plan_update`, `workout_updates`, `workout_update_bases` | Página de 30; total mistura planos pessoais e profissionais. Sem filtro por profissional/atualização; lista filtrada localmente deve dizer “entre os planos carregados”. Nunca drenar páginas automaticamente. |
| Detalhe do profissional, lado aluno | `studentProfessionalDetail(professionalId)` → materiais com `libraryPlanId/versionId/weeklyPlan/workoutTitles`, até 100 execuções | RPC monolítico, somente vínculo ativo, até 100 materiais e 100 sessões. Renderização por seção não reduz payload. `material` fora da janela tem aviso real. |
| Aplicação | `ProfessionalPlanApplyButton`, `isProfessionalPlanActive`, `applyLibraryPlan(id,expectedRevision)` | Seleção exige ID da biblioteca **e** versão. Preservar sincronização, token da conta, validação da resposta, captura pessoal e aplicação após ACK. |

### 4.1 Estados de plano sem ambiguidade

Criar `frontend/src/lib/professional-plan-state.js`, com `deriveProfessionalPlanState({assignments,draft,dirty,relationshipId,programId})`. Retorna `selectedAssignment`, `latestSentAssignment`, `draftRevision`, `sentRevision`, `hasUnsentChanges`, `applicationState` e `primaryAction`. Usar no overview, Treino e editor; não transformar estado de UI em prova de backend.

| Evidência | Rótulo e ação |
|---|---|
| Sem workspace/rascunho; seleção e entrega ausentes | “Criar plano”; na lista, “Nenhum plano deste profissional em uso confirmado” |
| Memória dirty ou revisão remota diferente de `sent_revision` | “Alterações não enviadas”; continuar rascunho/revisar e enviar |
| Rascunho remoto salvo | “Rascunho salvo” + data/revisão; nunca “Enviado” somente por salvar |
| Selecionado `is_selected===true` | “Em uso · vN” com identidade exata da versão |
| Entrega mais recente e seleção iguais | “Versão enviada em uso”; editar plano |
| Entrega e seleção diferentes, mesmo programa/vínculo | “Atualização enviada · vN; aluno ainda utiliza vM” |
| Entrega existe sem seleção deste profissional | “Enviado; aplicação não confirmada”; não afirmar uso de plano pessoal específico |
| Seleção conhecida é de outro programa deste profissional | Mostrar o plano efetivamente selecionado e a entrega separadamente |
| Vínculo encerrado | “Vínculo encerrado”; dados históricos autorizados, sem edição/envio/aplicação indisponível |

Na lista, só `currentProgram` e `attentionReasons` estão disponíveis. Mostrar uso confirmado e `draft` quando presentes; os estados “enviado” e “aguarda aplicação” completos ficam no detalhe. Não preencher a lista com inferências nem consultas individuais. No lado aluno, seu próprio store pode confirmar plano pessoal/outro plano; no lado profissional, não usar o store pessoal do profissional para isso.

### 4.2 Métricas e cobertura

- Normalizar execuções no novo `frontend/src/lib/professional-student-view-model.js`: `normalizeProfessionalExecution(raw)` produz `executionId`, `workoutId`, datas, status, `entries`, comparação/snapshots e `durationMs`; manter objeto original disponível para `ProfessionalSessionDetail`. Duração usa `professionalExecutionDurationMs`, após adaptar snake/camel. Sem valor conhecido, mostrar “Duração não registrada”.
- Para nomes e cálculos do aluno passar `weeklyExerciseCatalog([])`, evitando o overlay global de exercícios pessoais do profissional. Preservar IDs repetidos por posição; não deduplicar prescrições de um mesmo exercício.
- `buildWeeklyProgress`, `buildWeeklyPerformance` e `compareTraining` recebem somente execuções autorizadas normalizadas. `historyComplete:false`; comparações entre períodos habilitadas somente se ambos estiverem cobertos por `coverage.start/end/complete/timeZone` e sem truncamento. Resultados são sobre registros compartilhados deste profissional; não exibir recordes pessoais absolutos.
- Exibir treinos realizados, tempo conhecido e séries concluídas. Se houver duração ausente, “Tempo registrado em X de Y sessões”; não converter ausências em 0. Semana atual marcada “em andamento”. Calendário marca execução registrada, dia futuro e ausência de informação distintamente.
- “Treinos previstos” histórico e percentual de adesão por dias só quando `coverage.periodization.days[{date,planned,rest,blockType}]` cobrir o período. Sem essa cobertura, mostrar contagens realizadas, sem denominador. Não reconstruir semanas passadas usando `state.week` ou a versão atual.
- Percentual de séries usa planejado/ajustado confirmado das sessões comparáveis; rotular “Execução das séries ajustadas nos registros comparáveis”, com X de Y sessões. Não apresentar como percentual de toda a semana se faltarem snapshots. Não limitar artificialmente resultado a 100%.
- `sharedCheckins` oferece somente `workoutId/reasons`, conforme consentimento atual. Não ler check-in privado do payload como fallback. Insights não fornece duração completa: associar ao detalhe já autorizado por `executionId`, sem consulta por treino.
- Sem contexto/cobertura, manter peso, medidas e dados registrados disponíveis, com mensagem de limitação; não bloquear toda a central nem afirmar inatividade/frequência reduzida. Não inventar diagnóstico/recomendação clínica.

## 5. Plano de execução

Cada tarefa modifica somente seus arquivos e as traduções/testes relacionados. Caminhos de produto são exatos; arquivos marcados **novo** serão criados na implementação. As tarefas H concentram a execução econômica das verificações; não criar teste para cada ajuste de CSS.

### A — Layout e navegação profissional (4 tarefas)

#### A1 — Consolidar o shell e os padrões profissionais

**Arquivos:** `frontend/src/components/ManagementLayout.jsx`, `frontend/src/components/ManagementUI.jsx`, `frontend/src/professional.css`, `frontend/src/management-workspace.css`.

- [x] Adicionar `data-audience` no layout e manter `className/nav/backTo/backState/action` compatíveis. Composição profissional usa escopo `[data-audience="professional"]`; aluno recebe somente ajustes explicitamente descritos em F/G.
- [x] Fazer `management-workspace.css` possuir grid, largura, sidebar, header, responsividade e coleções. Retirar definições concorrentes correspondentes de `professional.css`; conservar lá prescrição/relacionamentos. Não acrescentar outra camada de overrides ao final, mudar import order ou redefinir tokens globais.
- [x] Usar `ManagementPanel` como seção plain/grouped e linhas homogêneas agrupadas; aplicar escala da seção 1. Remover cenário decorativo das superfícies operacionais afetadas, preservando assets e outras famílias.
- [x] Adicionar prop opcional `lookupMissingAvatar=true` a `ManagementAvatar`; listas/dashboard usam `false` e `avatarRef`/iniciais, eliminando consulta por registro sem quebrar consumidores existentes.

**Aceite:** um shell, um header; 16px mobile; nenhuma linha profissional exige texto menor que 14px ou consulta de avatar. **Dependência:** nenhuma.

#### A2 — Organizar sidebar e descritores de destinos

**Arquivos:** `frontend/src/components/ProfessionalWorkspaceNav.jsx`; **novo** `frontend/src/lib/professional-workspace-navigation.js`; `frontend/src/lib/navigation-contexts.js`.

- [x] Centralizar descritores de destinos principais/utilidades e reconhecimento de aliases no novo módulo, exportando `PROFESSIONAL_PRIMARY_DESTINATIONS`, `PROFESSIONAL_UTILITY_DESTINATIONS` e `professionalStudentSectionLocation(studentId,section,search)`.
- [x] Renderizar quatro destinos principais na ordem definitiva; grupo secundário Gestão com Ciclos, Convites e Perfil. Nenhuma rota removida. Aluno/rotina/ciclo individual marca Alunos; modelos antigos marcam Modelos; perfil legado marca Perfil.

**Aceite:** localização atual sempre indicada e navegação por teclado preservada. **Dependência:** A1.

#### A3 — Menu mobile por contexto e acesso ao treino pessoal

**Arquivos:** `frontend/src/lib/navigation-contexts.js`, `frontend/src/components/TabBar.jsx`, `frontend/src/components/ManagementLayout.jsx`, `frontend/src/management-workspace.css`.

- [x] Implementar exatamente a tabela 3.2, incluindo `evolution/history`, auxiliares `notes/relationship` e aliases; reaproveitar descritores A2. Adicionar destinos contextuais ao grupo Mais do próprio menu existente.
- [x] Ocultar faixa local de seções no mobile quando já representada pelo menu contextual. Manter sidebar/topbar apenas ≥960px; não esconder globalmente o dock da gestão mobile.
- [x] Conservar algoritmo de Retomar sem substituir item atual; destino deslocado acessível em Mais. Header/topbar desktop continua com Retomar e Voltar ao aplicativo.

**Aceite:** em 320px há uma navegação contextual, sem quatro faixas empilhadas; aluno/editor mantém item Treino e Retomar leva ao treino pessoal atual. **Dependência:** A2.

#### A4 — Retorno, troca de aluno e contexto de origem

**Arquivos:** `frontend/src/views/ProfessionalStudents.jsx`, `frontend/src/views/ProfessionalStudentPage.jsx`, `frontend/src/views/ProfessionalInsights.jsx`, `frontend/src/views/ProfessionalStudentPlan.jsx`, `frontend/src/components/ManagementLink.jsx`, `frontend/src/components/ManagementLayout.jsx`.

- [x] Aplicar a regra de retorno 3.2 usando `studentsBackTo/studentsScroll` existentes e estado `workspaceReturnTo/workspaceReturnScroll`; preservar semântica de link, abrir em outra aba e URLs diretas.
- [x] Ao entrar em editor/histórico por Insight, guardar a URL completa de Insights e scroll. Retorno interno rotina→workspace→Treino não apaga a origem externa.
- [x] “Trocar aluno” abre lista anterior; seleção inicia novo aluno em summary. Restituir scroll depois de dados/restauração da paginação e layout prontos; não disparar scroll global para revelar aba.

**Aceite:** busca/status/offset/scroll sobrevivem ao percurso; aluno, execução e origem não vazam entre contextos. **Dependência:** A3.

### B — Dashboard e lista de alunos (3 tarefas)

#### B1 — Indicadores e carga independente do dashboard

**Arquivos:** `frontend/src/views/ProfessionalDashboard.jsx`, `frontend/src/features/professional/hooks/useProfessionalResource.js` (reutilizar), `frontend/src/components/ManagementUI.jsx`.

- [x] Separar três recursos por conta: resumo, prévia de atenção e solicitações. Chaves incluem conta, data local/timezone e filtros pertinentes; falha em solicitações não apaga agenda. Reutilizar `useRelationshipRefresh`; sem polling ou novo cache persistente.
- [x] Header compacto com identidade profissional; métricas em superfície única 2×2 mobile: ativos `summary.activeStudents`, hoje `summary.todayWorkouts`, atenção `attentionPage.total`, pendentes `requests.total`; desconhecido mostra travessão e estado de fonte.
- [x] Ativos abre `?status=active`; atenção `?status=attention`; hoje e solicitações apontam para as respectivas seções do próprio dashboard, sem inventar filtros de servidor. Manter indicação de janela quando total hoje exceder dez.

**Aceite:** contagens autoritativas; convites não contam como solicitações; troca de conta limpa imediatamente dados visíveis. **Dependência:** A1–A3.

#### B2 — Atenção, agenda, solicitações e atividade recente

**Arquivos:** `frontend/src/views/ProfessionalDashboard.jsx`; **novo** `frontend/src/components/professional/ProfessionalStudentRow.jsx`; `frontend/src/lib/professional-student-view-model.js` (**novo**, compartilhado com C2).

- [x] Ordem fixa: atenção → hoje → solicitações → atividade recente. Mostrar solicitações abertas, com data/estado e link para `/professional/requests/:id`; aceitar/rejeitar continua na página autorizada existente.
- [x] Compartilhar linha com B3. Mapear motivos: `draft` alterações não enviadas (informativo operacional); `abandoned` última execução interrompida; `stale_in_progress` execução aberta há mais de 24h; `inactive_7_days` sem execução compartilhada deste plano nos últimos sete dias; `without_program` uso deste plano não confirmado. Nunca chamar falta de dado de abandono/inatividade.
- [x] Alertas de revisão/atenção têm texto/ícone e ação; informação de rascunho não usa vermelho clínico. Remover `ProfessionalInsightsPreview` global do dashboard; link para Acompanhamento permanece na navegação.
- [x] Usar `summary.recentActivity` já recebido, até dez, com aluno/data/treino/estado e link `section=history&execution=<id>`. Agenda com `executionId` abre execução; sem ID abre Treino do aluno. Sem atividade disponível, omitir seção, sem criar consulta substituta.

**Aceite:** motivos visíveis e acionáveis, sem duplicar central de Insights ou consultas por aluno. **Dependência:** B1/A4.

#### B3 — Lista operacional de alunos

**Arquivos:** `frontend/src/views/ProfessionalStudents.jsx`, `frontend/src/components/professional/ProfessionalStudentRow.jsx`, `frontend/src/lib/professional-student-view-model.js`.

- [x] Linha: avatar, nome, plano deste profissional confirmado, última atividade compartilhada, estado do vínculo, motivos conhecidos e “Abrir acompanhamento”. Uma linha é um link, sem botão aninhado.
- [x] Busca acessível e filtros Ativos/Atenção/Sem plano em uso/Encerrados, mantendo valores URL `active/attention/without_program/inactive`. Explicar o filtro sem plano: nenhum plano deste profissional confirmado em uso.
- [x] Preservar paginação de 20, cache de páginas por conta/busca/status, deduplicação, debounce existente, cancelamento lógico de respostas antigas, bloqueio de duplo carregar e restauração do offset/scroll. Não substituir por hook genérico se isso perder a recuperação existente.
- [x] Fallbacks da seção 4.1; `lastActivityAt=null` vira “Sem atividade compartilhada registrada”. Código de motivo desconhecido vira estado neutro, sem expor identificador técnico.

**Aceite:** cada registro é compreensível sem abrir; uso/envio desconhecido não vira “Plano atualizado”; zero chamadas de detalhe/Insights/avatar por linha. **Dependência:** B2.

### C — Central individual, acompanhamento e evolução (6 tarefas)

#### C1 — Orquestração, identidade e seções sob demanda

**Arquivos:** `frontend/src/views/ProfessionalStudentPage.jsx`, `frontend/src/components/ProfessionalStudentIdentity.jsx`, `frontend/src/features/professional/hooks/useProfessionalResource.js`, `frontend/src/components/useRelationshipRefresh.js`.

- [x] Manter montagem isolada por conta/aluno. Resolver ciclos de vínculo com `relationshipCycles(studentId)`, depois detalhe ativo ou histórico autorizado; não ler todos os vínculos da conta para isso. Não usar fallback histórico para mascarar erro de rede/autorização sem comprovar vínculo encerrado.
- [x] Renderizar somente seção ativa `summary/training/evolution/history` ou utilidade `notes/relationship`. Header usa avatar/nome/objetivo/experiência/status; `AccountPhone` conserva contrato de autorização. Dados completos em área própria acionada por “Dados pessoais”.
- [x] Overview usa detalhe necessário já agregado. `studentPlanDraft` só em Treino/editor; notas só em notes; `executionPage` só em history; versões só em `versions=1`; ciclo completo só em Treino/ciclo. Se overview ainda não leu draft, informar alterações não verificadas e oferecer “Ver plano”, sem mostrar ausência fictícia.
- [x] Um único contexto `useProfessionalInsights({studentId,limit:1})` enquanto summary/evolution/history precisar dele; passar resultado ao preview e gráficos. Treino pode reutilizar contexto já montado, sem outro hook no mesmo preview. Invalidation por conta/vínculo/foco/evento de seleção; descartar dados autorizados após encerramento e carregar snapshot histórico permitido.
- [x] Reutilizar recursos/cache em memória já existentes; nenhum Map global de alunos. Respostas de aluno/conta anterior não podem povoar seção atual; erros de recursos secundários ficam locais.

**Aceite:** abrir summary não dispara consultas adicionais de notas, rascunho, histórico paginado ou versões; limitação do payload agregado continua explícita. **Dependência:** A4/B3.

#### C2 — Visão geral e resumo semanal confiáveis

**Arquivos:** `frontend/src/lib/professional-student-view-model.js`; **novo** `frontend/src/components/professional/student/ProfessionalStudentOverview.jsx`; `frontend/src/views/ProfessionalStudentPage.jsx`; `frontend/src/lib/professional-execution-display.js` (reutilizar duração).

- [x] Implementar `normalizeProfessionalExecution(raw)` e `buildProfessionalStudentSummary({detail,insightsContext,weekStart,now,planState})`, aplicando 4.2 e deduplicação por executionId, não exercício.
- [x] Ordem: última atividade/último treino autorizado → plano selecionado e situação conhecida → semana → próxima ação → até três alertas. Identidade/seleção do detalhe, sem carregar versões para decorar overview. Dados de rascunho já carregados podem ser reutilizados; ausentes ficam “não verificados”.
- [x] Métricas grandes de realizados/tempo/séries; calendário semanal. Denominador/percentual somente sob as condições 4.2. Próxima ação determinística: revisão pendente conhecida → continuar/revisar; entrega não aplicada → ver enviado; alerta novo de maior prioridade → abrir alerta; sem prescrição conhecida → abrir Treino para verificar/criar; demais → consultar histórico.

**Aceite:** métricas reproduzíveis com fontes autorizadas; nenhuma retroprojeção do plano atual, zero fictício ou afirmação sobre todos os treinos pessoais. **Dependência:** C1/E1 para estado completo; pode entregar overview com seleção e cobertura antes de E1.

#### C3 — Evolução corporal e de treino

**Arquivos:** **novo** `frontend/src/components/professional/student/ProfessionalStudentEvolution.jsx`; `frontend/src/lib/professional-student-view-model.js`; `frontend/src/components/training/weekly/WeeklyPerformanceSummary.jsx`; reutilizar `frontend/src/components/LineChart.jsx`, `frontend/src/components/MeasurementBodyMap.jsx`, `frontend/src/components/BodyMap.jsx`, `frontend/src/components/training/weekly/WeeklyActivityChart.jsx`, `frontend/src/components/training/weekly/WeeklyProgressComparison.jsx`, `frontend/src/components/training/weekly/WeeklyMuscleSummary.jsx` e `frontend/src/components/training/TrainingComparisonBodyMap.jsx`.

- [x] Período corporal 30/90 dias/todo disponível; peso e medida selecionada com datas/unidades/resumo textual. Adaptar `measured_on/weight_kg` e `measured_on/measurements_cm` para os formatos dos gráficos; descartar notas das medidas.
- [x] Treino: semana atual/anterior com comparação somente sob cobertura; frequência em dias com registros, carga/repetições por exercício com pelo menos duas ocorrências comparáveis. Usar `buildWeeklyProgress`/`buildWeeklyPerformance` e catálogo explícito, sem `ProgressSections` ou `WeightProgressSection` pessoais.
- [x] `WeeklyPerformanceSummary` recebe `onExercise` opcional; profissional mantém aluno/período ao abrir o detalhe de exercício na própria seção, sem navegar `/progress/exercises` pessoal. Sem histórico suficiente, mostrar o último valor, sem seta/tendência inventada.
- [x] Distribuição muscular usa snapshots e motores atuais; informar séries estimadas/desconhecidas. Comparação entre dois períodos só com ambos cobertos; sem dados, omitir gráfico e explicar o dado necessário.

**Aceite:** pesos/medidas do aluno, nenhuma foto/nota privada, nenhum recorde absoluto ou dado do profissional. Snapshot encerrado claramente datado. **Dependência:** C2.

#### C4 — Insights integrado à jornada

**Arquivos:** `frontend/src/views/ProfessionalInsights.jsx`, `frontend/src/components/professional/insights/ProfessionalInsightsPreview.jsx`, **novo** `frontend/src/components/professional/insights/ProfessionalInsightEvidence.jsx`, `frontend/src/lib/use-professional-insights.js`, `frontend/src/professional-insights.css`.

- [x] Extrair apresentação `ProfessionalInsightEvidence({alert,onOpenStudent,onOpenExecution,onOpenEditor})`; preview recebe resultado do hook como prop, sem duplicar carga. Mostrar apenas novos no preview, review/attention antes de positivos, máximo três; evidência, período, escopo e ação sempre visíveis.
- [x] Preservar as dez regras: recurring_time_constraint, recurring_low_completion, recurring_equipment_unavailable, recurring_exercise_changes, reduced_training_frequency, no_recent_workouts, recurring_fatigue, reported_discomfort, frequent_flex_adjustments, positive_training_consistency. Não alterar thresholds, consentimento ou cálculo.
- [x] Tempo/Flex → editor/duração; baixo cumprimento/equipamento/alterações → plano; frequência/consistência → evolution; ausência/fadiga/desconforto → histórico/execução para revisão humana. Sem recomendação clínica automática.
- [x] Link de execução usa `workout.executionId || workout.id`; preservar fallback legado e origem A4. Conservar `alert/student/listStudent/offset/search/status/category/type`, revisão, adiamento 1/3/7, arquivamento/restauração e revisão esperada/fingerprint.
- [x] Estados de Insights permanecem por conta e vínculo; arquivo/adiamento não contam como alerta novo. Totais/filtros da central continuam limitados aos alunos carregados, com cobertura visível.

**Aceite:** alerta leva ao aluno/execução/editor correto; nenhuma duplicação do motor nem reaparecimento indevido de alerta tratado. **Dependência:** C1/C2/A4.

#### C5 — Histórico cronológico e detalhe triplo

**Arquivos:** **novo** `frontend/src/components/professional/student/ProfessionalStudentHistory.jsx`; `frontend/src/views/ProfessionalStudentPage.jsx`, `frontend/src/components/ProfessionalPrescription.jsx`, `frontend/src/lib/professional-student-view-model.js`; reutilizar `frontend/src/lib/training-comparison.js`.

- [x] URL: `historySearch`, `historyStatus`, `from`, `to`, `historyOffset`; converter datas locais para intervalo `[from,to)` com timezone conhecido. Trocar filtro zera apenas historyOffset. Reaproveitar `executionPage`, páginas manuais de 20, proteção de resposta antiga e total do servidor.
- [x] Controle “Buscar rotina/treino” usa busca textual real; explicar que pesquisa nome/dia. Não criar seletor que alegue filtro exato de rotina. Status: todos/concluído/em andamento/interrompido.
- [x] Linhas com data, nome do snapshot, estado, duração registrada, séries concluídas e resumo dos exercícios. Montar `ProfessionalSessionDetail` somente ao abrir; três áreas Planejado/Ajustado pelo Flex/Realizado, posição dos exercícios preservada, cargas/repetições/séries apenas quando snapshot permitir.
- [x] Se comparação só contiver séries/pesos musculares, não inventar cargas/repetições prescritas; usar `payload.prescription/prescribedEntries/prescription_snapshot` autorizado. Motivos do check-in somente via `sharedCheckins` atual associado por workoutId.
- [x] Deep link ativo fora da página usa execução já recebida em `detail.executions`, por `id` ou legado `payload.workoutId`, destacada acima da lista sem alterar total/offset. Encerrado não possui lookup UUID autorizado: preservar `execution` na URL, avisar alvo fora da página e oferecer carregar mais manual; links novos podem incluir from/to conhecidos. Não fazer varredura automática ou query direta que contorne RLS.
- [x] Tirar planos/versões da lista de sessões; ficam em Treino → versões anteriores E3.

**Aceite:** filtros/paginação/deep links preservados; treino com Flex e exercícios repetidos mantém original/ajustado/realizado distintos; acesso encerrado só via contrato histórico. **Dependência:** C1/C2/C4.

#### C6 — Anotações privadas, dados pessoais e vínculo

**Arquivos:** **novo** `frontend/src/components/professional/student/ProfessionalStudentNotes.jsx`; `frontend/src/views/ProfessionalStudentPage.jsx`, `frontend/src/components/ProfessionalStudentIdentity.jsx`.

- [x] `?section=notes`: timeline decrescente com data/hora, campo até 2.000 e “Salvar anotação privada”; atalho “Nova anotação” abre essa seção e foca o campo. Manter texto em erro usando `useFormDraft` existente, identidade conta/aluno/vínculo; sem storage paralelo.
- [x] Carregar `studentNotes` só ao acessar. No vínculo encerrado usar notas históricas autorizadas, leitura apenas. Não oferecer editar/apagar se contrato atual só adiciona.
- [x] Dados pessoais completos em área própria com dados compartilhados; vínculo em `?section=relationship` ou menu contextual, com ciclos de vínculo e encerramento existente. Confirmação destrutiva fora da área principal.

**Aceite:** nota nunca vira mensagem ao aluno; campo não se perde em erro/troca de seção, nem aparece para outra conta/vínculo. **Dependência:** C1/A4.

### D — Editor visual, rotinas, modelos e organização semanal (5 tarefas)

#### D1 — Isolar contexto profissional e preservar a prescrição

**Arquivos:** **novo** `frontend/src/lib/professional-editor-context.js`; `frontend/src/lib/training-workspace.js`, `frontend/src/lib/professional-program.js`, `frontend/src/views/ProfessionalStudentPlan.jsx`, `frontend/src/components/ProfessionalProgramEditor.jsx`, `frontend/src/views/RoutineEdit.jsx`, `frontend/src/sheets.jsx`.

- [x] Exportar `createProfessionalEditorContext({workspace,displayPreferences,studentProfile})`. Whitelist apenas preferências de apresentação necessárias (unidade/tema/animação); sem spread de `S` pessoal. `trainingCycles:[]`, `assignedProgram:null`, `active:null`, `workouts:[]`, `exWeights:{}`, `dayPlanScopes:{}`; perfil e corpo vêm do aluno autorizado ou neutro no modelo. Objetivo/tempo do profissional não entram em cálculo.
- [x] Defaults de adição/substituição/configuração usam contexto passado explicitamente, sem cargas pessoais. Estender `exConfigSheet` com contexto opcional preservando padrão pessoal; todos os caminhos profissionais o fornecem. Não chamar `dayAssignSheet` que escreve no store pessoal.
- [x] Preservar nos adaptadores/normalização os campos de prescrição já suportados pelo editor/motor: básicos, tempo/cardio, descanso, orientação, RIR/RPE, `sg`, `prog/inc/repsMin/repsMax/bodyweight/side`. Validar tipos/limites existentes, sem spread de dados de execução/conta na prescrição. Manter metadados do workspace ao editar; conversões `id↔exerciseId`, `weight↔load` não descartam os demais campos.
- [x] Ao converter para publicação, conservar progressão por exercício; quando a regra é herdada da rotina, materializar somente a regra necessária no payload de entrega conforme `policyFor`, em uma cópia. Não inventar um motor de progressão ou um contrato de aquecimento; recursos pessoais de aquecimento continuam existentes e dados já representáveis permanecem preservados.

**Aceite:** ciclo/cargas pessoais não alteram semana/defaults profissionais; round-trip não apaga prescrição avançada suportada. **Dependência:** A1.

#### D2 — Semana editável e resumo das rotinas

**Arquivos:** `frontend/src/components/training/TrainingPlanWorkspace.jsx`, `frontend/src/views/ProfessionalStudentPlan.jsx`, `frontend/src/components/ProfessionalProgramEditor.jsx`; **novo** `frontend/src/components/professional/ProfessionalWeekAssignmentSheet.jsx`; `frontend/src/management-workspace.css`.

- [x] Acrescentar `variant="professional"` ao workspace/PlanWeek/RoutineList, com padrão pessoal intacto. Passar `onDay(dayIndex)` nos dois editores. `ProfessionalWeekAssignmentSheet({day,state,onAssign,onClose})` apresenta descanso e rotinas existentes; escolher altera somente `week[day]`; descanso apaga a propriedade.
- [x] Uma rotina por dia; mesma rotina pode ocupar vários dias; trocar dia não clona rotina. Semana segunda→domingo na apresentação, mantendo índices atuais 0 domingo. Desktop sete células; mobile sete linhas com dia, nome completo e ação 44px.
- [x] Resumo de rotina: exercícios, soma das séries prescritas, estimativa via `estimateWorkoutDuration`, dias atribuídos, `RoutineMuscleThumb`; mapa detalhado opcional. Editar/duplicar/remover acessíveis em menu; duplicação cria IDs novos e não copia atribuições semanais automaticamente.
- [x] Rotinas sem dia continuam no rascunho, com “Não incluída no envio”; revisão lista somente atribuídas e informa quantidade não enviada. Remover rotina limpa referências de semana conforme editor atual.

**Aceite:** atribuir/trocar/remover sem abrir rotina, sem mutação do plano pessoal ou múltiplos treinos no mesmo dia. **Dependência:** D1.

#### D3 — Edição profissional rápida de exercícios

**Arquivos:** `frontend/src/views/RoutineEdit.jsx`, `frontend/src/components/training/ExerciseCard.jsx`, `frontend/src/sheets.jsx`, `frontend/src/components/ProfessionalWorkoutDuration.jsx`, `frontend/src/professional.css`.

- [x] Variante profissional mostra campos básicos diretamente: séries/repetições/carga; ou segundos/minutos/velocidade conforme modo; descanso e observação. Reutilizar `NumberField/TextArea` e `onChange` já passado por RoutineEditor. Desktop em linha; mobile blocos de no máximo duas colunas, com labels visíveis.
- [x] RIR/RPE acessíveis em detalhes avançados, respeitando exclusividade/limites atuais. Não esconder progressão profissional por `simpleMode` pessoal. Mídia opcional sob expansão; campos essenciais permanecem visíveis.
- [x] Preservar duplicar/substituir/reordenar/remover, `cleanupSg`, supersets, progressões e demais formatos atuais. Botões mover para teclado/mobile além de arrasto. `exercisePicker` sempre `catalogOnly:true`; fonte elegível e `validateAvailableWeeklyPlan` também validam envio/publicação.
- [x] `ProfessionalWorkoutDuration` recebe contexto isolado e tempo real compartilhado do aluno; adequação continua prévia com confirmação e proteção contra rascunho alterado. Sem perfil/tempo autorizado, mostrar somente estimativa, sem inventar “tempo habitual”.

**Aceite:** edição comum não exige vários modais; edição pessoal preservada; ajuste de duração modifica somente rascunho atual. **Dependência:** D1/D2.

#### D4 — Criar plano a partir de fonte elegível

**Arquivos:** `frontend/src/views/ProfessionalStudentPlan.jsx`; **novo** `frontend/src/components/professional/ProfessionalProgramSourcePicker.jsx`; `frontend/src/lib/training-workspace.js`.

- [x] Três escolhas: zero, modelo, plano anterior deste aluno autorizado. Picker `({mode,repo,studentDetail,onChoose,onCancel})` usa `programPage({search,archived:false,offset,limit:20})` em modelos, com busca, carregar mais e geração de resposta; metadados de planos anteriores vêm de assignments já autorizadas por vínculo.
- [x] Modelos mostram nome, quantidade real e dias da semana a partir de `weeklyPlan`; não fingir títulos de rotina indisponíveis na página. Somente selecionar fonte dispara `versions/programId` ou `version/id`; cópia usa conversão com IDs novos e não altera fonte.
- [x] `?template=:programId` abre cópia após validar conta/aluno/vínculo. Se houver rascunho, apresentar continuar ou substituir com confirmação explícita; não sobrescrever por deep link. Fonte indisponível/sem versão mantém rascunho e erro recuperável.
- [x] Exercício antigo inelegível continua legível; exigir substituir antes de enviar/publicar. Não criar RPC de clonagem; `duplicateProgram` continua para duplicação de entidade modelo.

**Aceite:** fonte da segunda página é selecionável; fonte original intacta; nenhum N+1 ou restrição silenciosa à primeira página. **Dependência:** C1/D1/E1 para identidade do draft.

#### D5 — Modelos com o mesmo workspace e ações distintas

**Arquivos:** `frontend/src/views/ProfessionalPrograms.jsx`, `frontend/src/components/ProfessionalProgramEditor.jsx`, `frontend/src/components/professional/ProfessionalProgramSourcePicker.jsx`, `frontend/src/components/training/TrainingPlanPreview.jsx`.

- [x] Lista usa busca/paginação existentes; detalhe prioriza nome/semana/rotinas e editar. Criar/editar usam D1–D3. Duplicar/arquivar/restaurar ficam no menu; publicação e uso em aluno têm nomes explícitos.
- [x] Separar “Salvar rascunho neste dispositivo” (cache `professionalProgramDrafts` existente e flush confirmado) de “Publicar modelo” (`onPublish`/pipeline atual). Metadados remotos mantêm “Salvar informações”. Não rotular publicação como salvar simples.
- [x] “Utilizar em aluno” abre seleção paginada via `studentPage`, depois navega para `/professional/students/:id/plan?template=:programId`. Não chamar assign diretamente, pulando rascunho/revisão.
- [x] Versões sob área própria, carregadas ao acessar; preservar limite 100, restauração/arquivamento e proteção de exclusão existentes. Alias programs e templates continuam operacionais.

**Aceite:** publicar modelo nunca comunica envio ao aluno; usar modelo não altera original. **Dependência:** D2–D4/E1; guardas de publicação de E1 obrigatórias.

### E — Revisão, envio e periodização (4 tarefas)

#### E1 — Estado e recuperação do rascunho individual

**Arquivos:** `frontend/src/lib/professional-plan-state.js` (**novo**), `frontend/src/views/ProfessionalStudentPlan.jsx`, `frontend/src/components/useFormDraft.js`, `frontend/src/components/DraftRecovery.jsx`, `frontend/src/views/ProfessionalStudentPage.jsx`, `frontend/src/components/ProfessionalProgramEditor.jsx`, `frontend/src/views/ProfessionalPrograms.jsx`.

- [x] Implementar helper 4.1 e painel Em uso/Enviado/Rascunho com revisões/datas distintas. Rascunho de aluno continua memória + persistência remota; não habilitar `persistModel` nem criar localStorage/IndexedDB paralelo para ele.
- [x] Identidade do draft: conta/generation + aluno + ID do vínculo ativo. Recuperar chave legada `student-plan:<id>` somente se seu `saved.relationship_id` corresponder ao vínculo atual; na falta dessa prova não importar automaticamente. Comparar revisão remota antes de continuar memória recuperada; conflito oferece manter cópia em memória e recarregar remoto por escolha, sem sobrescrita silenciosa.
- [x] Não substituir dirty após fetch, não apagar draft ao salvar falho. Limpar baseline somente após ACK remoto e revisão confirmada. Guardar token da conta/vínculo antes e depois de awaits; uma ref cobre sequência inteira save+send e bloqueia duplo clique/navegação destrutiva durante operação.
- [x] Preservar integralmente guardas recentes de modelos: Web Locks/autoridade de writer, rascunho legado, baseMetadata, revisão esperada, payload idêntico após commit ambíguo, gravação serializada/flush e restauração de cache após falha de remoção. `onPublished` só após `await memory.clearDraft()` confirmado. Não reescrever `useFormDraft` para o redesign.

**Aceite:** rascunho de vínculo antigo não entra no novo, dirty sobrevive a erro, edição local não aparece como enviada. **Dependência:** C1/D1; concluir antes de D4/D5/E2.

#### E2 — Revisão compacta e envio confirmado

**Arquivos:** **novo** `frontend/src/components/professional/ProfessionalPlanReview.jsx`; `frontend/src/views/ProfessionalStudentPlan.jsx`, `frontend/src/components/training/TrainingPlanPreview.jsx`; reutilizar `frontend/src/lib/professional-plan-diff.js`.

- [x] CTA editor “Revisar e enviar” abre `?view=review` na mesma rota. Mostrar aluno/nome/semana, rotinas atribuídas, exercícios, séries, duração estimada e alterações comparáveis. Não usar estimativa como tempo realizado.
- [x] Se última enviada acessível, comparar com `compareProfessionalPlanVersions`. Havendo exerciseId repetido no mesmo dia ou base ausente, mostrar diferença por dia e versões completas, sem diff preciso por exercício inventado.
- [x] Ações: Voltar e editar, Salvar rascunho, Confirmar envio. Validar `validateAvailableWeeklyPlan`; salvar se dirty/sem draft, usar revisão retornada em `sendPlan`, aguardar ACK e atualizar/refazer leitura do draft/assignments do mesmo contexto.
- [x] Cancelamento/erro/conflito conserva edição; erro 40001 oferece reabrir versão remota, sem retry que sobrescreva. Reenvio da mesma revisão usa idempotência atual, sem duplicar publicação. Sucesso diz “Plano enviado; aplicação depende do aluno”, mantendo em uso anterior.

**Aceite:** envio tem revisão real; nenhuma aplicação automática; salvar para depois não envia. **Dependência:** D2–D4/E1.

#### E3 — Versões anteriores e restauração segura

**Arquivos:** `frontend/src/views/ProfessionalStudentPage.jsx`, `frontend/src/views/ProfessionalStudentPlan.jsx`, `frontend/src/lib/professional-plan-state.js`, `frontend/src/components/ProfessionalPrescription.jsx`.

- [x] Treino → `versions=1` lista entregas datadas por programa/vínculo; versão selecionada anterior continua destacada mesmo com status revogado por substituição. Carregar conteúdo por `version(id)` ao abrir, não por linha.
- [x] Restauração usa assignments autorizadas do aluno, não `repo.assignments()` global. Revalidar draft remoto/revisão/vínculo; pedir confirmação para substituir somente rascunho; salvar via savePlanDraft, mantendo enviado/histórico/seleção do aluno.
- [x] Versões inacessíveis/janela incompleta ficam explicitadas, sem fabricar histórico ilimitado. Edição de versão antiga cria rascunho/cópia; não modifica versão publicada.

**Aceite:** sessões e entregas não se misturam; restauração não muda plano ativo ou fonte publicada. **Dependência:** C1/E1/E2.

#### E4 — Periodização dentro de Treino

**Arquivos:** `frontend/src/views/ProfessionalStudentPage.jsx`, `frontend/src/views/ProfessionalTrainingPeriodization.jsx`, `frontend/src/components/professional/ProfessionalProgramSourcePicker.jsx`; reutilizar `frontend/src/lib/use-training-cycles.js`, `frontend/src/lib/training-periodization.js`, `frontend/src/lib/training-periodization-core.js`, `frontend/src/lib/training-cycle-navigation.js`, `frontend/src/components/training/periodization/CycleTimeline.jsx`.

- [x] Seção Treino mostra ciclo/bloco/semana, `CycleTimeline`, progresso temporal e próxima transição pelos helpers atuais `getCycleProgress/buildCycleTimeline/getEffectiveCycleState`. Sem ciclo, uma ação “Criar ciclo”, sem motor substituto.
- [x] Abrir detalhe/editar/revisar nas rotas atuais com `?cycle=:id&view=detail|edit|review`, mantendo `parseCycleLocation`. Grade semanal comum não incorpora editor completo de ciclos.
- [x] Reutilizar D4 para origem por modelo com busca/paginação e versão sob seleção; retirar N+1 do seletor atual. Preservar janelas já contratadas (até 20 versões de atribuições e 100 execuções no workspace) e avisar parcialidade.
- [x] Não alterar ativação, deload, pausas, blocos protegidos/iniciados, propostas, versionamento ou histórico. Progresso temporal nunca é apresentado como execução dos treinos.

**Aceite:** acesso natural pelo aluno/Treino; revisão do ciclo mantém proteção existente. **Dependência:** C1/D4/E1.

### F — Experiência do aluno (4 tarefas)

#### F1 — Uma biblioteca, paginação real e revisão reutilizável

**Arquivos:** `frontend/src/components/training/PlanLibrary.jsx`; **novos** `frontend/src/components/training/usePlanLibrary.js`, `frontend/src/components/training/PlanLibraryReview.jsx`.

- [x] Extrair a carga existente para `usePlanLibrary({repo,accountId})`, expondo `items/selectedId/total/hasMore/status/error/loadMore/refresh` e reconhecimento já existente, sem storage novo. Primeira página 30; próxima só em ação explícita; deduplicação por ID e geração por conta. `hasMore` deriva offset bruto + quantidade versus total, sem contar apenas profissionais filtrados.
- [x] Remover while que drena todas as páginas. Preservar `onUpdates/onRemoveReady`, seleção visual, bases de atualização e reconhecimento por dia. Se outras páginas faltarem, badge/ausência é parcial, nunca total global de atualizações.
- [x] `PlanLibraryReview({item,material,activeState,repo,onApplied})` aceita item de biblioteca ou material autorizado do detalhe; apresenta semana/rotinas/exercícios antes da aplicação. Material com IDs exatos pode ser revisto/aplicado sem procurar sua linha em todas as páginas; metadados de update ausentes ficam indisponíveis, sem busca ilimitada.
- [x] `/plan` mantém a mesma biblioteca e opções pessoais; somente mudar carga automática e reutilizar apresentação, sem reorganizar experiência pessoal restante.

**Aceite:** uma única lógica de biblioteca, sem carregamento ilimitado; deep link de material não exige drenar lista. **Dependência:** A1/D1 para preview isolado.

#### F2 — Hub Meus profissionais com recebidos em destaque

**Arquivos:** `frontend/src/views/StudentProfessionals.jsx`, `frontend/src/views/StudentProfessionalMaterials.jsx`, `frontend/src/components/StudentProgramOverview.jsx`, `frontend/src/components/training/PlanLibrary.jsx`.

- [x] Hub: header → recebidos/atualizações disponíveis entre carregados → profissionais → solicitações. Reutilizar F1; priorizar atualizações comprovadas dos itens já carregados, mantendo possibilidade de carregar mais do total misto.
- [x] Cards profissionais mostram identificação, vínculo e `activeProgramTitle` como “Plano disponibilizado”, não em uso. Usar iniciais quando avatar não vem no DTO; zero detalhes/fotos por card.
- [x] `/student/professionals/materials` conserva URL como shell da mesma seção recebida; remover Promise.all de detalhes por profissional. Não criar biblioteca paralela.
- [x] Converter `StudentProgramOverview` para apresentação sem consulta, recebendo plano/estado conhecidos; remover import não usado se não houver consumidor após composição. Não usar `studentOverview()` para deduzir aplicação ou próximos treinos.

**Aceite:** plano/atualização em acesso direto no hub; lista parcial explicitada; nenhuma afirmação de “nenhuma atualização” enquanto faltarem páginas. **Dependência:** F1.

#### F3 — Detalhe do profissional priorizando o plano

**Arquivos:** `frontend/src/views/StudentProfessionalDetail.jsx`, `frontend/src/components/training/PlanLibraryReview.jsx`, `frontend/src/components/training/TrainingPlanPreview.jsx`, `frontend/src/lib/navigation-contexts.js`.

- [x] `summary` passa a abrir resumo útil de recebido/atualização/em uso conhecido, com semana visível e exercícios no mesmo contexto. Biografia/registro/contato entram em informações secundárias próprias. `training` utiliza o mesmo review, sem outra listagem divergente.
- [x] Preservar `summary/training/history/relationship/material`; `material=<assignmentId>` abre a versão exata sem expansão extra. Fora dos até 100 materiais, informar janela e permitir voltar aos recebidos; não escolher outra versão silenciosamente.
- [x] Ler aplicação pelo próprio store do aluno com `isProfessionalPlanActive`, ID e versão; outro plano/pessoal só quando seu estado confirma. Manter proteção de conta/profissional, `useStudentManagementRequest`, invalidação de vínculo e reconciliação de desvínculo após navegação.
- [x] Histórico desse RPC continua limitado a 100, com aviso; encerramento não ganha nova leitura de detalhe. Histórico pessoal existente permanece disponível pela navegação do aplicativo.

**Aceite:** aluno vê semana/exercícios e atualização sem atravessar múltiplas páginas; uma única ação de aplicação depois da revisão. **Dependência:** A3/F1/F2.

#### F4 — Aplicação explícita e preservação do plano anterior

**Arquivos:** `frontend/src/components/training/ProfessionalPlanApplyButton.jsx`, `frontend/src/components/training/PlanLibraryReview.jsx`, `frontend/src/components/training/PlanLibrary.jsx`, `frontend/src/views/StudentProfessionalDetail.jsx`.

- [x] Mostrar versão/data recebida (`assignedAt/publishedAt` ou `plan_update.created_at`) e versão em uso conhecida. “Em uso” quando ID+versão coincidem; “Aplicar atualização” quando há versão recebida diferente comprovada; demais “Aplicar plano”. Não confundir “vista” com “aplicada”.
- [x] Explicação curta: “Aplica a semana completa, incluindo os dias de descanso. Seus treinos pessoais e histórico continuam salvos.” Uma ação abre confirmação atual; cancelar conserva seleção.
- [x] Preservar `retryAccountSync`, `_pendingSync`, token/snapshot/revisão, `beginAccountPlanApplication`, validação completa da resposta, preservação de rotinas pessoais, recuperação offline e ACK antes de aceitar estado. Não duplicar implementação no hub/review.
- [x] Offline/indisponível/vínculo encerrado mantém plano anterior e erro recuperável. Atualizar rótulos com `t()`; ação após ACK refaz lista sem transformar erro de refresh em repetição da aplicação confirmada.

**Aceite:** receber/ver/cancelar não muda treino atual; aplicar confirmado muda seleção e preserva histórico/rotinas pessoais; outra conta jamais recebe o resultado tardio. **Dependência:** F3/E2.

### G — Responsividade, acessibilidade e acabamento (3 tarefas)

#### G1 — Responsividade e hierarquia legível

**Arquivos:** `frontend/src/management-workspace.css`, `frontend/src/professional.css`, `frontend/src/professional-insights.css` e componentes profissionais alterados em A–F.

- [x] Aplicar escala da seção 1, mobile 320/390: 288/358px úteis, métricas 2×2, semana em lista, campos no máximo duas colunas quando couberem, nome e motivo sem truncamento essencial. Desktop usa listas/editor/calendário com texto limitado, sem esticar parágrafos.
- [x] Usar min-width:0/minmax(0,1fr), quebra de texto e alturas automáticas. Sem `overflow-x:clip` para ocultar defeito ou sete colunas estreitas no celular. Timeline/tabela só pode rolar dentro de região identificada.
- [x] Safe area/menu/timer com um proprietário por inset; nenhum rodapé fixo duplicado. Reserva real de ações sticky; teclado/zoom não encobre campo ou ação. Novos estilos profissionais não mudam telas pessoais.

**Aceite:** conteúdo essencial e CTAs completos em 320/390 e desktop; nada escondido sob menu/timer. **Dependência:** A–F.

#### G2 — Acessibilidade, foco e estados de dados

**Arquivos:** componentes A–F, `frontend/src/components/ManagementUI.jsx`, `frontend/src/management-workspace.css`.

- [x] Labels/nomes/estado acessíveis, hierarquia h1→h2→h3, alvos 44px, foco 2px com offset 3px; texto normal ≥4,5:1 e controles/foco ≥3:1 usando tokens/accent existentes.
- [x] Não aninhar botões/links em linha clicável; seletores e expansão com `aria-expanded`, menus com foco de retorno e mesma regra de fechamento dirty em Escape/backdrop/Voltar. Erro de submit foca primeiro campo inválido.
- [x] Skeleton inicial reserva layout; refresh conserva somente dados ainda autorizados do mesmo contexto. Estado crítico fica persistente; offline/erro/vazio/cobertura incompleta têm texto próprio e retry pertinente.
- [x] Gráficos/mapas têm resumo textual, unidade/legenda e controle de período; não dependem apenas de cor. Não usar sucesso verde/vermelho para afirmar condição clínica.

**Aceite:** três fluxos H2 utilizáveis com teclado e leitura textual; permissão/revogação não conserva conteúdo privado em loading. **Dependência:** G1.

#### G3 — Movimento útil e idiomas

**Arquivos:** CSS alterado; componentes A–F; `frontend/src/locales/pt.js`, `frontend/src/locales/de.js`, `frontend/src/locales/es.js`, `frontend/src/locales/fr.js`, `frontend/src/locales/it.js`, `frontend/src/locales/pl.js`, `frontend/src/locales/tr.js`, `frontend/src/locales/ru.js`, `frontend/src/locales/zh.js`, `frontend/src/locales/ko.js`, `frontend/src/locales/hi.js`; `frontend/src/lib/professional-english.js` e `frontend/src/lib/professional-insights-locales.js` quando forem os catálogos proprietários da chave.

- [x] Reutilizar PageTransition/Framer Motion/CSS existentes: seção 180ms opacidade; expansão/layout 180ms; remoção 120ms; atribuição semanal feedback local 160ms; feedback de gravação após ACK 160ms. Sem atrasar callbacks, stagger de lista, loop decorativo, `transition:all` ou transform no ancestral de fixed.
- [x] `prefers-reduced-motion` aplica estado final sem deslocamento/escala; reordenação continua por botões. Não mexer no boot/launch.
- [x] Todo texto novo/alterado passa por `t()`, catálogos e checkers existentes; `dateLocale/fmtNum` e unidades atuais. Verificar rótulos extensos em pt/de; não reduzir fonte. Manter IDs/labels internos de rotas e filtros compatíveis.

**Aceite:** movimento esclarece alteração sem esperar; zero string nova sem catálogo e nenhum idioma removido. **Dependência:** G1/G2.

### H — Validação direcionada (3 tarefas; somente na implementação futura)

#### H1 — Contratos de risco com testes existentes

**Arquivos de teste existentes a estender/reusar conforme o código alterado:**

- Navegação/listas/central: `frontend/src/lib/navigation-contexts.test.js`, `frontend/src/views/ProfessionalDashboard.test.jsx`, `frontend/src/views/ProfessionalStudents.test.jsx`, `frontend/src/views/ProfessionalStudentPage.test.jsx`.
- Edição/rascunhos: `frontend/src/lib/training-workspace.test.js`, `frontend/src/lib/professional-program.test.js`, `frontend/src/components/form-draft.refinement.test.jsx`, `frontend/src/components/ProfessionalProgramEditor.publication.test.jsx`, `frontend/src/views/ProfessionalPrograms.publication.test.jsx`.
- Recebimento: `frontend/src/components/training/PlanLibrary.test.jsx`, `frontend/src/components/training/ProfessionalPlanApplyButton.test.jsx`, `frontend/src/views/StudentProfessionalDetail.test.jsx`.

- [x] Acrescentar somente verificações novas de risco: (1) navegação/URL/resposta antiga e carga por seção; (2) seleção/envio/draft distintos e dados sem cobertura; (3) onDay não modifica store pessoal, ciclo/carga isolados e campos avançados sobrevivem round-trip; (4) fonte página 2, recuperação por vínculo/revisão e ACK/conflito/duplo envio; (5) paginação explícita e cancelar/erro mantêm plano anterior. Adaptar expectativas antigas que exigem eager loading ou envio direto.
- [x] Preservar testes existentes de publicação/Web Locks/baseMetadata/flush; não substituí-los por snapshots visuais. Regras determinísticas de Insights continuam cobertas por `frontend/src/lib/professional-insights.test.js`; executar esse arquivo se C4 tocar seu contrato/hook, sem inventar dez novos cenários E2E.
- [x] Rodar Vitest apenas nos arquivos de risco alterados, em lote por domínio, por exemplo `npm --prefix frontend run test -- src/lib/training-workspace.test.js src/lib/professional-program.test.js src/components/form-draft.refinement.test.jsx src/components/ProfessionalProgramEditor.publication.test.jsx src/views/ProfessionalPrograms.publication.test.jsx`. Repetir lote só após mudança/falha relevante. Nenhuma suíte completa.

**Aceite:** invariantes novas verificadas e guardas existentes mantidas; não testar CSS reversível com dezenas de testes unitários. **Dependência:** A–G.

#### H2 — Somente três fluxos principais no navegador

**Arquivos:** adaptar casos em `frontend/e2e/management.spec.js` e `frontend/e2e/plan-library.spec.js`, reutilizando `frontend/e2e/fixtures.test.js`; exemplos e fixtures existentes de `plan-switching.spec.js` e `relationship-lifecycle.spec.js` servem de referência, sem executar essas suítes completas.

1. **`professional workspace flow 1` — localizar, evoluir e consultar histórico.** Busca/filtro/segunda página → aluno summary → evolução autorizada com período incompleto → histórico filtrado → execução com Flex e deep link → retorno restaura lista/scroll. Na mesma fixture, invalidar vínculo e confirmar modo histórico sem nova leitura viva/notas editáveis. Validar origem de Insight por executionId.
2. **`professional workspace flow 2` — criar, editar, salvar e enviar.** Modelo página 2 ou origem anterior elegível → alterar dia diretamente → rotina com exercício elegível/controles básicos → salvar draft → recarregar/continuar → revisão → envio único confirmado. Simular uma falha/revisão concorrente antes do sucesso; draft não some, versão em uso anterior continua selecionada, original do modelo não muda. Guardas de publicação ficam no lote H1.
3. **`professional workspace flow 3` — receber, revisar e aplicar.** Hub mostra atualização real → semana/exercícios → cancelar mantém plano anterior → offline bloqueia com recuperação → aplicar com ACK → recarregar confirma ID+versão e preserva treinos pessoais/histórico. Reconhecer visualização não marca aplicação; encerramento torna atualização indisponível sem apagar treino anterior.

- [x] Usar esses três casos com prefixo comum para seleção: `npm --prefix frontend run test:e2e -- e2e/management.spec.js e2e/plan-library.spec.js --grep "professional workspace flow" --project=mobile-chromium`. Reaproveitar cada fluxo para largura 320 e 390; usar pt escuro e de claro como pares, sem matriz cartesiana de todas telas/idiomas.
- [x] Fazer uma passagem desktop 1280px dos mesmos três casos, projeto desktop-chromium, para sidebar/grade/editor. Acrescentar nos próprios casos asserts de overflow, alvo/header/menu, foco e seção atual; registrar somente capturas essenciais. Reduced motion e zoom/teclado são conferências pontuais no fluxo correspondente, não novos fluxos.
- [x] Não acessar produção nem executar auditorias completas, matriz management histórica, todos os navegadores ou dezenas de cenários redundantes.

**Aceite:** os três percursos completos passam; permissões/conta/draft/revogação/plano anterior verificados por combinação H1+H2. **Dependência:** H1.

#### H3 — Verificações estáticas e um build final

- [x] Executar ESLint somente nos JS/JSX efetivamente alterados: na pasta `frontend`, `npm exec --no -- eslint <caminhos relativos alterados>`. Não usar lint global nem instalar pacote para esse comando.
- [x] Executar uma vez, após correções, `npm --prefix frontend run typecheck` e `npm --prefix frontend run check:i18n`. Conferir o diff para escopo profissional, ausência de migrations/dependências e preservação dos arquivos locais alheios.
- [x] Executar **um** `npm --prefix frontend run build` ao final, quando verificações anteriores passarem. Se falhar, corrigir a causa e repetir somente a verificação necessária; nenhum build intermediário ou mobile nativo.
- [x] Registrar resultado real e limitações na entrega de implementação; não declarar produção atualizada, backend paginado ou análises universais. Não iniciar deploy/merge como parte automática deste plano.

**Aceite:** lint direcionado, TypeScript, i18n e build confirmados; apenas o frontend autorizado e seus testes/traduções mudaram. **Dependência:** H1/H2.

## 6. Sequência, dependências e limites de conclusão

Ordem recomendada para o modo Médio: **A1→A2→A3→A4→B1→B2→B3→C1→D1→E1→C2→C3→C4→C5→C6→D2→D3→D4→D5→E2→E3→E4→F1→F2→F3→F4→G1→G2→G3→H1→H2→H3**. A disposição de E1 antes das demais tarefas de editor resolve a identidade do vínculo e os estados compartilhados; C2 tem modo degradado explícito enquanto draft não foi consultado. Não paralelizar edições dos mesmos componentes sem divisão de propriedade.

O inventário de telas afetadas é fechado: dashboard/lista/central profissional (incluindo dados/notas/histórico/evolução), acompanhamento/preview de Insights, plano/rotina/revisão individuais, lista/detalhe/editor de modelos, resumo/editor existente de ciclos, hub/detalhe/materiais do aluno e apresentação compartilhada de PlanLibrary. Convites/perfil/solicitação recebem apenas navegação/shell e seus fluxos atuais permanecem. Home, dados pessoais do profissional, treino pessoal, Flex, timer, autenticação e sincronização não são redesenhados.

Limitações aceitas sem backend adicional:

1. Detalhe profissional agregado continua potencialmente grande; não há RPC leve nem paginação dos dados embutidos/notas. Evitar duplicação e consultas antecipadas é a melhoria possível nesta entrega.
2. Lista não possui todos os estados de entrega/aplicação; usar os dados conhecidos e detalhar no aluno, sem N+1. Seleção ausente não identifica plano pessoal/outro profissional.
3. Insights tem janela/cobertura própria, não todo o treino pessoal; planejamento histórico/adesão só quando snapshots e cobertura de periodização permitem. Fotografia, texto privado do aluno e dados não compartilhados ficam excluídos.
4. Histórico aceita busca textual, estado e datas, sem filtro exato de rotina. Deep link histórico encerrado fora da página exige navegação manual; não há lookup UUID autorizado que dispense isso.
5. Modelos/versões e detalhe do profissional no lado aluno possuem limites existentes; não prometer histórico infinito. Biblioteca do aluno pagina 30 itens mistos sem filtro remoto, portanto atualizações fora das páginas carregadas são desconhecidas.
6. Diferenças por exercício repetido e snapshots antigos incompletos não têm precisão garantida; mostrar comparação integral/por dia e indicar ausência. Recursos de prescrição só são oferecidos como enviados quando representáveis no contrato existente.

Conclusão da implementação exige os três fluxos H2, invariantes H1 e verificações H3; cumprimento visual sem preservação dos contratos não conclui este plano.


## 7. Registro de execução — 14/12/2026

32 tarefas implementadas na branch `feat/fpp-professional-workspace-redesign`, a partir de `origin/main` `61d9c9c`. Backend, migrations, dependências e checkout principal preservados. A solicitação posterior autoriza commit, push e prévia Vercel; produção permanece fora do escopo.

### Validação executada

- 138 testes direcionados passaram: 136 em 11 arquivos de contratos, navegação, publicação, lista, central, comparação e aplicação; mais 2 de recuperação por vínculo/conta e paginação da biblioteca.
- Os três percursos representativos passaram em mobile Chromium (320/390, pt escuro) e desktop Chromium (de claro): 6 execuções. Incluem fonte da segunda página, carga por seção, vínculo encerrado, histórico, revisão remota ao reabrir rascunho limpo, falha/retry de envio, cancelamento/offline de aplicação e conservação da seleção anterior. Capturas de revisão inspecionadas; reduced motion exercitado.
- ESLint direcionado, TypeScript, i18n (11 idiomas, 2269 chaves) e um build final passaram. Build mantém aviso de importação dinâmica/estática de sheets e tamanho dos chunks existentes.
- Revisão independente final encontrou dois problemas corrigidos: reconciliação da revisão remota com memória limpa e diff dos campos de progressão/lateralidade/peso corporal. Dirty permanece protegido contra sobrescrita.

### Ressalvas verificadas

- H1 foi executada, mas não significa suíte legada inteiramente verde: `form-draft.refinement.test.jsx` apresenta 9 falhas e `ProfessionalPrograms.publication.test.jsx` apresenta 4 falhas, reproduzidas também no checkout original da mesma `main`. São falhas preexistentes de persistência/base de publicação; testes e guardas não foram removidos ou enfraquecidos. A cobertura direcionada acima passou. Não foi executada suíte completa.
- O detalhe de modelo ainda lê `versions(programId)` junto à entidade para obter a base imutável exigida pela segurança da publicação; o contrato retorna a janela existente inteira (até 100). A apresentação do histórico fica recolhida, sem criar outro endpoint ou comprometer a revisão esperada.
- Permanecem as seis limitações autorizadas da seção 6: RPC agregado, estados parciais na lista, cobertura/snapshots, busca histórica sem lookup adicional, janelas existentes e comparação limitada de exercícios repetidos. Dados desconhecidos são explicitados.
- A consulta de aplicação confirmada no detalhe do profissional usa imediatamente o ACK/store do aluno; não desmonta a apresentação para reler materiais. A biblioteca pode atualizar seus metadados separadamente, sem reenviar a aplicação.


### Correções posteriores sobre `04b3bf5` — 14/12/2026

- As 13 falhas citadas acima foram resolvidas. Causa de teste/ambiente: os componentes eram montados sem o shell que concede autoridade de writer; a fixture de cache também não sincronizava o estado read-only e não aguardava `setDraft`/`discardDraft`, deixando escopos React `act` assíncronos pendentes e contaminando os casos posteriores. As fixtures agora inicializam a conta/autoridade, aguardam persistência e descartam o writer ao terminar. `useFormDraft`, `active-session-writer` e a lógica de publicação/revisão não foram alterados. Permanecem todas as verificações de quota, flush, perda de autoridade, conflitos e commits ambíguos.
- Restaurada a ação Encerrar prescrição em Treino → versões enviadas: somente prescrição ativa e vínculo ativo, confirmação existente, `revokeAssignment(id)` e recarga após ACK. Confirmação antiga é recusada após mudar o contexto autorizado. Encerrar vínculo continua separado.
- `payload.durationMs` numérico, finito e não negativo (incluindo zero) tem prioridade sobre os intervalos de timestamps. Timestamps ficam como estimativa legada, identificada na lista/detalhe da execução.
- Validação desta correção: somente os dois arquivos antes falhos completos (29/29), mais 12 casos focados de duração/revogação nos arquivos correspondentes; ESLint somente nos oito JS/JSX alterados e um build final aprovados. Nenhuma suíte completa, alteração de backend/migration ou dependência.
