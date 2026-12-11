# FPP — plano executável de design system e UX/UI

> Para execução futura por modelo em raciocínio leve: usar `executing-plans`, ler os três documentos e executar as tarefas em ordem, marcando seus checkboxes. Execução autorizada pelo usuário em 2026-12-01; preservar a ordem e registrar a validação efetiva.

**Objetivo:** unificar a interface e completar os ciclos de gestão comprovadamente incompletos, preservando contratos de treino, histórico, privacidade e offline.

**Arquitetura:** evoluir o DS existente em `ui.jsx`, `FppPerformanceButton`, `AppHeader`, `ManagementLayout`, `Modals` e CSS próprio. Extrair conteúdo extenso em componentes de responsabilidade única; conservar repositórios, motores e Router. Nenhuma biblioteca nova.

**Stack:** React19, Vite, Zustand, React Router/HashRouter, CSS, Framer Motion, Supabase, Capacitor7 e PWA. Fonte e catálogo existentes.

**Especificação:** [manual visual](../specs/fpp-design-system.md). **Cobertura:** [inventário](fpp-screen-inventory.md), 80 entradas de navegação/72 registros de superfícies. **Base:** main `f191eadd2a4d8efb751f55fb8ce850abfbc7c9b6`, confirmada em 2026-12-01. **Destino:** `feat/fpp-design-system-refinement`.

## Contrato de execução

São **11 etapas, 47 tarefas**. O executor não precisa repetir a auditoria geral: ler o escopo da tarefa, seu código atual e as dependências que forem alteradas depois desta base. Se main mudar, conferir apenas o diff desde a base e ajustar referências afetadas. Não substituir o trabalho local preexistente; iniciar a futura branch a partir da main em checkout isolado e transportar estes três documentos. Não fazer checkout/merge sobre o index local modificado. Não criar PR/publicação/migration aplicada sem instrução posterior; este plano não autoriza deploy.

As restrições DS-01..11 se aplicam a todas as tarefas. Dados de produção não são fixtures. Nunca ampliar papel/vínculo/RLS/consentimento; nunca regravar snapshots a partir do plano atual; nunca simular delete escondendo a linha. Estados PWA e nativos são distintos. Nenhuma tarefa autoriza refazer motores, calendário, sincronização ou Live Timer.

Três migrations são **especificadas, não criadas ou aplicadas aqui**: lifecycle de ciclos, patch administrativo de chamado e cancelamento de solicitação pendente. Os nomes previstos são posteriores às duas migrations atuais de 2026-12-01; no início da implementação, conferir colisão de timestamp, sem alterar migrations antigas. Os contratos estão em I-05..07.

Cada tarefa registra objetivo/alteração, arquivos, reuso, comportamento/restrições, dependências e aceite. Caminhos são relativos à raiz. Quando uma lista usa prefixo `frontend/src/`, todos os itens separados por vírgula naquela lista pertencem explicitamente a esse diretório.

**Foco da revisão:** clique rápido enquanto há gravação; troca de conta/aba escritora; draft e teclado/Voltar; dados parciais/mais de uma página; cópia protegida e histórico. Casos de aceitação correspondentes estão em A-03, B-03/04, F-04 e I-01..07. Validação estrutural não substitui navegador.

## 1. A — tokens e componentes compartilhados

### A-01 — tornar os tokens e seus proprietários canônicos

- [x] Implementada; validação visual transversal reservada a K.
- **Objetivo/alteração:** aplicar DS-01..04, retirar definições concorrentes e cenários operacionais; preservar preferências de accent, inclusive `lime` legado.
- **Arquivos:** `frontend/src/index.css`, `frontend/src/fpp-ui-foundations.css`, `frontend/src/professional.css`, `frontend/src/management-workspace.css`, `frontend/src/page-scenery-legibility.css`, `frontend/src/main.jsx`, `frontend/src/App.jsx`, `frontend/src/lib/page-scenery-cache.js`.
- **Reuso:** tokens, `ACCENTS` em `frontend/src/lib/format.js`, aliases tipográficos e imports atuais.
- **Comportamento/restrições:** um proprietário por regra; remover preload global de cenários sem uso. Não apagar assets, refazer precache, mudar pilha da fonte ou preferências persistidas. Não transpor o CSS local preexistente para main.
- **Depende:** nenhum.
- **Aceite:** preto e superfícies exatos nos dois shells; claro preservado; todos os accents funcionam; `--on-acc`/`--acc-text`/foco seguem DS-02; nenhum seletor novo global para compensar conflito antigo. Verificar cores computadas depois em K.

### A-02 — uniformizar botões, campos e seletores

- [x] Implementada; validação visual transversal reservada a K.
- **Objetivo/alteração:** DS-05 em todos os controles da fachada; acrescentar `ghost`, manter variantes existentes e alturas44/48.
- **Arquivos:** `frontend/src/components/ui.jsx`, `frontend/src/components/ui-types.d.ts`, `frontend/src/components/FppPerformanceButton.jsx`, `frontend/src/index.css`, `frontend/src/fpp-ui-foundations.css`.
- **Reuso:** `TextField`, `NumberField`, `TextArea`, `SearchField`, `Switch`, `Check`, `Stepper`, `Slider`, `Segmented`, `SelectRow`, `ActionGroup`; reexports `NumField.jsx`/`Stepper.jsx` permanecem.
- **Comportamento/restrições:** label/erro/ajuda associados; 16px nos inputs; manter vírgula, nullable e draft parcial. `Row` interativa não pode encapsular outro botão/switch: separar acionador e controle no DOM. Nenhum reset global destrutivo de todos os buttons.
- **Depende:** A-01.
- **Aceite:** alvos44 inclusive clear, ícone, stepper, switch, check e segmented; erro anunciável; disabled/loading não mudam largura; todos os controles utilizáveis por teclado e em320px.

### A-03 — executar ações imediatamente e manter locks reais

- [x] Implementada; validação visual transversal reservada a K.
- **Objetivo/alteração:** retirar esperas de ativação320ms e confirmação520ms; feedback acompanha operação, sem governá-la.
- **Arquivos:** `frontend/src/components/useFppActivation.js`, `frontend/src/components/useFppAction.js`, `frontend/src/components/fpp-action-timing.js`, `frontend/src/components/FppPerformanceButton.jsx`, `frontend/src/components/ManagementLink.jsx`, `frontend/src/motion-feedback.css`.
- **Reuso:** `running` ref/estados busy, delay visual220ms, labels/reserva de largura e callbacks existentes.
- **Comportamento/restrições:** `onClick`/`onAction`/submit são chamados no mesmo evento; `onSuccess` após sucesso real, sem timeout. `return false` não vira sucesso; throw mantém retry; callback de feedback não transforma resultado persistido. Preservar modificadores de links, submit nativo, preventDefault, desmontagem e proteção síncrona contra duplo clique. Atualizar comentários que hoje prometem deferimento.
- **Depende:** A-02.
- **Aceite:** clique e teclado não aguardam timers para mutar/navegar; dois cliques durante Promise pendente executam uma operação; série e timer continuam imediatos; reduced motion não muda o resultado funcional.

### A-04 — consolidar listas, menus e estados

- [x] Implementada; validação visual transversal reservada a K.
- **Objetivo/alteração:** DS-07/08; usar coleções em lista e um componente compartilhado de ações de entidade.
- **Arquivos:** `frontend/src/components/ui.jsx`, `frontend/src/components/ManagementUI.jsx`, `frontend/src/components/FppFeedback.jsx`, `frontend/src/components/Toast.jsx`, `frontend/src/components/AppStatus.jsx`, `frontend/src/components/ErrorBoundary.jsx`, `frontend/src/fpp-ui-foundations.css`, `frontend/src/motion-feedback.css`.
- **Reuso:** `Section`, `Row`, `ManagementPanel/Status/Empty/Avatar`, `FppSkeleton/Progress/ActionFeedback/Toast`, host de sheets e `Icon`.
- **Comportamento/restrições:** exportar `ActionMenu({label,items})`, itens `{id,label,icon,disabled,danger,onSelect}`. Mobile abre lista no sheet; desktop menu ancorado ao acionador, com Escape, setas e retorno de foco. Ação usa o mesmo lock/feedback de Button. `ManagementPanel` ganha `surface='plain'|'grouped'`, padrão plain. Não criar catálogo paralelo de Empty/Status/Button; não consultar avatar por nova linha se a projeção já trouxe avatarRef.
- **Depende:** A-02,A-03; host consolidado em B-03 antes de migrar consumidores.
- **Aceite:** loading/vazio/erro/offline/leitura/sucesso visíveis e acessíveis; nenhuma promessa falsa de durabilidade; menu não perde foco nem contém ação duplicada como botão externo.

## 2. B — header, navegação e sheets

### B-01 — reduzir os shells a um header mobile

- [x] Implementada; revisão visual e integração dos consumidores em K e tarefas dependentes.
- **Objetivo/alteração:** aplicar DS-06/10, atribuindo insets a um único dono; reduzir ProfileHeader e gestão.
- **Arquivos:** `frontend/src/App.jsx`, `frontend/src/components/AppHeader.jsx`, `frontend/src/components/ManagementLayout.jsx`, `frontend/src/components/ManagementUI.jsx`, `frontend/src/features/console/ConsoleLayout.jsx`, `frontend/src/index.css`, `frontend/src/management-workspace.css`, `frontend/src/professional.css`, `frontend/src/features/console/console-base.css`.
- **Reuso:** AppHeader, ProfileHeader, ManagementLayout e ConsoleLayout existentes; `--sat`/`--sab` do detector atual.
- **Comportamento/restrições:** mobile gestão oculta marca/topbar e trilha lateral redundante; desktop≥960 preserva sidebar/topbar. ProfileHeader vira avatar40/nome/link de perfil; peso/meta/IMC ficam nas posições C-01/E-05, mantendo BmiModal. Header aceita uma ação e menu; retirar `.narrow` duplicando inset do shell. Chat/entrada/console têm composição própria, sem receber padding do app comum.
- **Depende:** A-01,A-02,A-04.
- **Aceite:** um h1/header mobile por destino, altura52 quando cabe; nenhum safe top/bottom aplicado duas vezes; título longo pode quebrar sem cobrir ação; desktop funcional.

### B-02 — fechar o mapa de navegação de todas as rotas

- [x] Implementada; revisão visual e integração dos consumidores em K e tarefas dependentes.
- **Objetivo/alteração:** corrigir resolver, itens ativos, retorno e dock, cobrindo R01–67 e as quatro rotas E-01.
- **Arquivos:** `frontend/src/lib/navigation-contexts.js`, `frontend/src/components/TabBar.jsx`, `frontend/src/components/ProfessionalWorkspaceNav.jsx`, `frontend/src/components/ManagementLayout.jsx`, `frontend/src/App.jsx`, `frontend/src/management-workspace.css`, `frontend/src/index.css`, `frontend/src/components/tabbar-motion.css`.
- **Reuso:** `resolveNavigationContext`, `withResumeAction`, persistência de posição do menu, `CanonicalRedirect`, `useManagementNavVisibility`.
- **Comportamento/restrições:** aplicar mapa abaixo antes de fallback; garantir representação visível de activeKey. Remover ocultamento global do dock na gestão mobile. Desktop com sidebar, chat e console usam Retomar direto no header quando ativo; sem segunda barra. Mais fica para convites/perfil/ciclos e ações raras; logout somente em Conta. Preservar aliases/search/hash/state e abrir links externos/modificadores normalmente.
- **Depende:** B-01,A-03.
- **Aceite:** quatro casos pedidos e filhos de aluno recebem contexto certo; activeKey existe nos itens ou no pivot atual; um toque retoma treino sem trocar o item ativo pelo de outra tela; dock não cobre chat e retorna corretamente ao sair dele. Query não faz perder filtro/scroll da lista.

| Família de caminhos | Contexto / chave ativa | Composição decidida |
|---|---|---|
| `/home`, `/tests/home-glass` | home/home | Manter Home/Plano/Treinar/Evolução e atalho adicional atual. |
| `/plan`, `/plan/r/:id`, `/plan/periodization` e seus estados | training/plan | Home/Plano/Biblioteca/Histórico; Retomar substitui último item não atual quando necessário. |
| `/library` | training/library | Mesmo conjunto. |
| `/workout` | workout/start | Conjunto de execução existente. |
| `/progress` e qualquer filho registrado; aliases stats/history/body | progress/progress | Home/Plano/Treinar/Evolução. Não usar prefixo para aceitar rota inexistente como tela válida. |
| `/professional`, `/professional/insights`, modelos/programas | professional; prof-overview/prof-insights/prof-programs | Base Home/Alunos/Acompanhamento/Modelos; inserir item da página atual se ausente, substituindo último item não Home. |
| `/professional/periodization`, convites, perfil/edit, alias `/professional-profile`, pedidos | professional; prof-periodization/prof-invites/prof-profile/prof-students | A página atual substitui slot de Modelos quando preciso; alternativas continuam em Mais. |
| `/professional/students/:studentId` e filhos `/plan`, `/plan/r/:routineId`, `/periodization` | professionalStudent; ps-summary ou ps-training | Home/Alunos/Resumo/Treino; filhos de plano/ciclo = ps-training, demais sections preservadas no detalhe. |
| `/professional/students` exato | professional/prof-students | Distinguir da regex de ID. |
| `/student/professionals`, `/add`, `/materials` | studentProfessionals; student-list/student-add/student-materials | Manter itens contextuais atuais e Retomar. |
| `/student/professionals/:professionalId` | studentProfessionalDetail; prof-summary/prof-training | Excluir palavras reservadas add/materials antes da regex de ID; preservar sections existentes. |
| `/community` e perfis | home/community | Feed/perfil mantêm contexto; conversa e inbox usam header adequado. Thread não renderiza dock. |
| `/account`, `/more`, `/settings`, `/personal-data`, privacidade logada, `/motion-feedback` | account; chave equivalente da tela | Conta representada no pivot; demonstração = settings. |
| `/support` e filhos | support; support/support-tickets/support-new | Manter itens de suporte e Retomar. |
| `/`, `/onboarding`, `/invite/:code`, `/connect`, páginas legais públicas | sem dock | Gates atuais decidem entrada; não registrar contexto de conta inexistente. |
| `/console` e todos filhos | console, sem dock | Sidebar/header próprios, Retomar direto quando houver sessão. |
| `*` | fallback existente | Replace para Home somente após gates, sem inventar nova página. |

### B-03 — unificar fechamento, foco, teclado e scroll de overlays

- [x] Implementada; revisão visual e integração dos consumidores em K e tarefas dependentes.
- **Objetivo/alteração:** DS-08; mesma decisão para fechar por botão, backdrop, gesto, Escape e Voltar.
- **Arquivos:** `frontend/src/components/Modals.jsx`, `frontend/src/components/Dialog.jsx`, `frontend/src/store/useUI.js`, `frontend/src/lib/dialog-focus.js`, `frontend/src/sheets.jsx`, `frontend/src/index.css`, `frontend/src/professional.css`.
- **Reuso:** openSheet/closeSheet/closeAll, histórico atual da pilha, useDialogFocus, confirmSheet; não substituir por outra biblioteca.
- **Comportamento/restrições:** acrescentar opção `beforeClose({reason})` ao descriptor de sheet e API `requestCloseSheet(id,reason)`; retorno false conserva camada. Fechamento aprovado usa remoção interna, sem chamar guard recursivamente. `closeAll` percorre guards em ordem superior→inferior; hard clear reservado a descarte explícito de scope/conta. Gesto só começa no handle/cabeçalho. Manter contabilidade de entradas já consumidas e locked. Altura com visualViewport e rodapé interno; não somar teclado e safe inset em duplicidade.
- **Depende:** A-04,B-01.
- **Aceite:** sheet dirty nunca some por gesto/Voltar sem decisão; cancelar descarte preserva foco/draft; fechar camada superior devolve foco e não reabre histórico; teste existente de Modals/back continua válido; página atrás não rola.

### B-04 — preservar rascunhos sem criar outro cache de dados

- [x] Implementada; revisão visual e integração dos consumidores em K e tarefas dependentes.
- **Objetivo/alteração:** aplicar política DS-05 de draft em formulários que ainda perdem conteúdo; conservar mecanismos específicos melhores já existentes.
- **Arquivos:** novo `frontend/src/components/useFormDraft.js`; `frontend/src/store/useUI.js`, `frontend/src/App.jsx`, `frontend/src/lib/reload-safety.js`; consumidores exatos nas tarefas C-03,F-02,G-02,H-01/H-05.
- **Reuso:** getScopeToken/isScopeCurrent, drafts de onboarding/chat/ciclos existentes, acquireUpdateBlocker, beforeClose B-03.
- **Comportamento/restrições:** hook `useFormDraft({draftKey,initialValue})` retorna `{draft,setDraft,dirty,clearDraft,discardDraft}`; chaves incluem scope e entidade/rota. Registro dirty adquire bloqueador de update; rascunho conservado em memória mantém bloqueador até salvar/descartar. Troca de conta limpa referências antes de renderizar destino. Beforeunload somente dirty; no retorno, Continuar/Descartar. Não persistir mensagens, notas, fotos ou DTO de conta em storage novo; não migrar Router.
- **Depende:** B-03.
- **Aceite:** navegar e retornar não zera formulário; reload avisa; update não interrompe draft; salvar falho preserva edição; contaB não vê draft de A. Chat/onboarding continuam usando seus owners sem duplicar drafts.

## 3. C — Home, Plano, Biblioteca e rotina

### C-01 — ordenar a Home pelo próximo treino

- [x] Implementada; validação visual transversal em K, operações protegidas verificadas novamente em I.
- **Objetivo/alteração:** identidade compacta, data, treino de hoje, Começar/Retomar, calendário semanal, evolução secundária e dois recentes.
- **Arquivos:** `frontend/src/views/Home.jsx`, `frontend/src/App.jsx`, `frontend/src/home-weekly.css`, `frontend/src/index.css`, `frontend/src/lib/profile-motivation.js`.
- **Reuso:** renderNow, calendário e resumo semanal já integrado, useWeeklyClock/useWeeklyHistory, BwSheet/GoalSheet/BmiModal.
- **Comportamento/restrições:** manter os seis estados atuais: ativo, concluído hoje, planejado, rotina vazia, configuração inicial e descanso. Linha Peso e meta abre ferramentas existentes; IMC acessível ali/no perfil. Motivação habilitada vira texto auxiliar expansível depois do treino, sem temporizador de rotação. Calendário conserva atalho de resumo dentro dele; nenhum WeeklyProgressPreview duplicado.
- **Depende:** B-01,B-02,A-04.
- **Aceite:** começo/retomada é dominante e alcançável sem navegar por cards; calendário e todos dados de perfil/peso/meta/IMC continuam acessíveis; cobertura semanal parcial não vira comparação falsa.

### C-02 — simplificar Plano e sua biblioteca

- [x] Implementada; validação visual transversal em K, operações protegidas verificadas novamente em I.
- **Objetivo/alteração:** semana primeiro, rotinas e biblioteca de planos abaixo; separar pessoal/profissional/ciclo com estado explícito.
- **Arquivos:** `frontend/src/views/Plan.jsx`, `frontend/src/components/training/TrainingPlanWorkspace.jsx`, `frontend/src/components/training/PlanLibrary.jsx`, `frontend/src/components/training/TrainingPlanPreview.jsx`, `frontend/src/components/PlanWizard.jsx`, `frontend/src/components/PlanProgress.jsx`, `frontend/src/sheets.jsx`, `frontend/src/index.css`.
- **Reuso:** DayAssign/DayOverride/Calendar, PlanTools/PlanImport, sete passos PlanWizard, ProfessionalPlanApplyButton.
- **Comportamento/restrições:** criação como ação principal; estilo/perfil/import/export/imprimir em menu. Próximo ciclo abre estado F-02, sem editor embutido. Aplicar plano mantém diff/revisão/confirm, pessoais e consentimento. Trocar divs selecionáveis por botões. Não recriar catálogo nem alterar agenda do ciclo congelado.
- **Depende:** C-01,B-03,B-04.
- **Aceite:** agenda e fonte do plano são distinguíveis; nenhum plano aplicado sem confirmação; importação explica substituir agenda e preserva formulário na falha.

### C-03 — tornar o editor de rotina um editor de exercícios

- [x] Implementada; validação visual transversal em K, operações protegidas verificadas novamente em I.
- **Objetivo/alteração:** nome e lista primeiro; configurações essenciais por item; organização/avançado em menu/modo próprio.
- **Arquivos:** `frontend/src/views/RoutineEdit.jsx`, `frontend/src/components/training/ExerciseCard.jsx`, `frontend/src/components/RoutineMuscleThumb.jsx`, `frontend/src/sheets.jsx`, `frontend/src/index.css`.
- **Reuso:** RoutineEditor com `state/onUpdate/onSave/onBack/onOpen`, ExConfig/ProgressionFields, ExercisePicker, RoutineTemplatePicker, Button/ActionMenu.
- **Comportamento/restrições:** ações editar, duplicar, mover, substituir, remover, supersérie e aquecimento ficam no menu do item; modo Organizar expõe mover acessível/reordenação. Uma superfície por exercício. Nome/dias e prescrições mantêm fluxo de save atual; readOnly chega a todas ações, inclusive sheets. Reutilização profissional e de bloco não pode mutar S global.
- **Depende:** C-02,A-04,B-04.
- **Aceite:** modalidades, supersets e aquecimentos editáveis sem controles grandes permanentes; duplicar gera identidades corretas; rotina protegida não muda por nenhum caminho; falha de gravação não fecha editor.

### C-04 — padronizar Biblioteca, detalhes e customizados

- [x] Implementada; validação visual transversal em K, operações protegidas verificadas novamente em I.
- **Objetivo/alteração:** busca, filtros compactos, resultado em lista e detalhe com mídia antes da explicação.
- **Arquivos:** `frontend/src/views/Library.jsx`, `frontend/src/sheets.jsx`, `frontend/src/components/Media.jsx`, `frontend/src/components/ExerciseSpriteThumb.jsx`, `frontend/src/components/ExerciseMuscleThumb.jsx`, `frontend/src/index.css`.
- **Reuso:** allExercises(S), filtros/paginação atuais, ExerciseDetail/OneRM, CustomExForm e sprite existente.
- **Comportamento/restrições:** contar resultados a partir do conjunto real, incluindo customizados; vazio normal oferece limpar filtros. Sprite estático na linha, movimento no detalhe. Criar customizado no header/menu; editar/excluir só custom. Preservar ID e snapshots ao editar/remover; I-01 fecha proteção funcional.
- **Depende:** C-03,A-02.
- **Aceite:** encontrar/adicionar oficial ou custom não exige outro catálogo; busca vazia tem orientação; exclusão oficial indisponível; detalhe mantém instruções, cálculo1RM, músculos e swipe/vizinhos.

## 4. D — execução, Flex, timer e conclusão

### D-01 — preservar o player e reduzir competição visual

- [x] Implementada; conclusão validada para journal e persistência local, revisão visual em K.
- **Objetivo/alteração:** um relógio e um fluxo exercício→sprite→série→carga/reps/tempo→registrar→próximo; avançado em expansão existente.
- **Arquivos:** `frontend/src/views/Workout.jsx`, `frontend/src/components/WorkoutExercisePlayer.jsx`, `frontend/src/components/WorkSetOverlay.jsx`, `frontend/src/components/WorkoutDurationSheet.jsx`, `frontend/src/components/WorkoutMinutesSelector.jsx`, `frontend/src/components/ProfessionalWorkoutDuration.jsx`, `frontend/src/workout-player.css`, `frontend/src/components/WorkoutMinutesSelector.css`.
- **Reuso:** StartChooser/ActiveWorkout, AnimatedDetails, startFlow, motor de duração/Flex e registro existentes.
- **Comportamento/restrições:** retirar relógio redundante do container, conservar o do player. Remover override fixo `--surface-2:#242426` e gradientes de chrome; usar tokens. Flex mostra impacto/resumo antes do início e detalhe Original/Ajustado; realizado fica no resultado. Não alterar prescrição, motor de modalidade, deadlines, áudio ou fila.
- **Depende:** A-03,C-03,B-02.
- **Aceite:** reps/tempo/cardio, unilateral, supersérie e aquecimento mantêm operação; registro nunca espera animação; série atual e ação não disputam espaço com ajustes; follower/recuperação continuam bloqueando escrita indevida.

### D-02 — integrar o Live Timer à geometria do shell

- [x] Implementada; conclusão validada para journal e persistência local, revisão visual em K.
- **Objetivo/alteração:** compactar o temporizador já existente e reservar espaço real.
- **Arquivos:** `frontend/src/components/RestTimer.jsx`, `frontend/src/index.css`, `frontend/src/components/Modals.jsx`, `frontend/src/store/useUI.js` somente para apresentação, `frontend/src/components/WorkSetOverlay.jsx`.
- **Reuso:** timer de useUI, nextTimerSet, addRest/stopRest e FppProgress; tempo de trabalho continua no overlay atual.
- **Comportamento/restrições:** tempo28px, próximo exercício/série até duas linhas, progresso e três ações -15/+15/Pular44. Medir barra e atualizar `--rest-reserve`; offset pelo dock/safe vigente. Sheet cobre barra; teclado recolhe sua apresentação, não a contagem. Retorno exibe deadline vigente. Não tocar `live-timer*.js`, persistência, recovery/idempotência ou bridge nativa sem erro novo reproduzido.
- **Depende:** B-01,B-03,D-01.
- **Aceite:** nome longo/320px não corta ações; timer não cobre dock/última série/campo; navegar, abrir sheet e teclado não reinicia nem duplica; PWA não promete Live Activity nativa.

### D-03 — concluir com resumo e acessos a detalhes

- [x] Implementada; conclusão validada para journal e persistência local, revisão visual em K.
- **Objetivo/alteração:** reduzir conclusão a resultado principal e próximos acessos, evitando um modal com todos os relatórios.
- **Arquivos:** `frontend/src/sheets.jsx` (`WorkoutComplete`, `TopWeight`, `WorkoutFinishNote`, `FinishSummary`, `WorkoutDetail`), `frontend/src/components/WorkoutShareModal.jsx`, `frontend/src/components/training/TrainingComparisonSummary.jsx`, `frontend/src/index.css`, `frontend/src/workout-share-compact.css`.
- **Reuso:** resumo atual, PR/recordes, TrainingComparisonSummary, TrainingCheckinSummary e os11 layouts de share.
- **Comportamento/restrições:** nota opcional antes de confirmar; após gravação local, resumo duração/séries/volume e links para BodyMap, semana e check-in. Check-in nunca bloqueia fim; Agora não sempre disponível. Compartilhar é ação explícita. Não padronizar a arte dos11 layouts exportados nem gerar imagens nesta fase de planejamento.
- **Depende:** D-01,D-02; I-03 é gate funcional antes de considerar conclusão pronta.
- **Aceite:** treino termina uma vez; dados persistidos antes do sucesso; cancelar check-in não perde resultado; abrir detalhe/voltar mantém sessão final correta.

## 5. E — evolução, BodyMap, semana e corpo

### E-01 — decompor Stats sem duplicar análises

- [x] Implementada; revisão visual em K e conclusão dos gates de entidades em I.
- **Objetivo/alteração:** `/progress` vira visão geral; quatro páginas recebem seções existentes conforme registro de rotas abaixo.
- **Arquivos:** `frontend/src/views/Stats.jsx`, `frontend/src/App.jsx`, novos `frontend/src/views/ExerciseProgress.jsx`, `frontend/src/views/MuscleProgress.jsx`, `frontend/src/views/ActivityProgress.jsx`, `frontend/src/views/WeightProgress.jsx`, novo `frontend/src/components/progress/ProgressSections.jsx`, `frontend/src/components/Heatmap.jsx`, `frontend/src/components/LineChart.jsx`, `frontend/src/components/BodyProgressNavigation.jsx`, `frontend/src/components/training/weekly/WeeklyPerformanceSummary.jsx`, `frontend/src/index.css`.
- **Reuso:** extrair os componentes/seletores atuais de Stats em `ProgressSections`, exportando ExerciseProgressSection/MuscleProgressSection/ActivityProgressSection/WeightProgressSection. Apenas composição; usar libs atuais para fórmulas.
- **Comportamento/restrições:** overview mantém resumo de período, links de semana/mapa, poucos indicadores e acessos a histórico/corpo/fotos; remove gráficos extensos repetidos. Atividade mostra mês do Heatmap; total de treinos soma `a.n`, dias ativos usa quantidade de dias. `/progress?exercise=ID` faz replace para detalhe equivalente, sem perder query. Nenhum novo endpoint.
- **Depende:** B-02,A-04.
- **Aceite:** toda análise anterior tem destino; links antigos continuam válidos; múltiplos treinos no dia não viram um treino; não rotular calendário mensal como últimos12meses.

### E-02 — organizar a leitura do resumo semanal

- [x] Implementada; revisão visual em K e conclusão dos gates de entidades em I.
- **Objetivo/alteração:** aplicar sequência e densidade decididas, com expansão das análises secundárias.
- **Arquivos:** `frontend/src/views/WeeklyProgress.jsx`, `frontend/src/components/training/weekly/WeeklyProgressHeader.jsx`, `WeeklyProgressMetrics.jsx`, `WeeklyActivityChart.jsx`, `WeeklyMuscleSummary.jsx`, `WeeklyProgressComparison.jsx`, `WeeklyProgressInsights.jsx`, `WeeklyPerformanceSummary.jsx`, `WeeklyPlanningSummary.jsx`, `WeeklyWorkoutList.jsx` — todos em `frontend/src/components/training/weekly/`; `frontend/src/weekly-progress.css`.
- **Reuso:** componentes semanais existentes, WeeklyCheckinSummary e PeriodizationContext.
- **Comportamento/restrições:** header compacto; semana centralizada com setas; quatro métricas2×2; atividade com Tempo/Séries/Treinos; músculos; evolução; recordes; planejamento; checkins; periodização; treinos relacionados. Visíveis: métricas, gráfico e resumo muscular. Evolução/recordes com até3 itens e Ver detalhes; planejamento/checkins/ciclo por resumo expansível; nenhum conteúdo eliminado. Estado de semana/data usa `?week=YYYY-MM-DD`, normalizado ao início local oficial; parâmetros legados diferentes são normalizados com replace preservando os demais.
- **Métricas fechadas:** `summary.metrics.workouts` (Treinos concluídos), `durationSeconds` (Tempo treinado; Tempo registrado quando `coverage.unknownDurationWorkouts`), `completedSets` (Séries concluídas), `muscleGroupsWorked` (Grupos musculares, x/18). Manter weeklyNumber/weeklyDuration e deltas existentes nos três primeiros; quarto sem delta. Não substituir grupo muscular por volume só para preencher quatro posições.
- **Depende:** E-01,C-01; integração visual de checkin/ciclo termina após F.
- **Aceite:** ordem completa presente; sem dados fictícios; cobertura parcial limita comparação/recorde; setas e retorno preservam semana; dias e treinos concretos abrem detalhe correto.

### E-03 — mostrar BodyMap antes da explicação extensa

- [x] Implementada; revisão visual em K e conclusão dos gates de entidades em I.
- **Objetivo/alteração:** seleção de treino e referência compactas, corpo/legenda, detalhe muscular e exercícios.
- **Arquivos:** `frontend/src/views/TrainingComparison.jsx`, `frontend/src/components/training/TrainingComparisonBodyMap.jsx`, `TrainingComparisonSummary.jsx`, `TrainingComparisonPreview.jsx` no mesmo diretório; `frontend/src/components/BodyMap.jsx`, `frontend/src/training-comparison.css`.
- **Reuso:** SessionPicker paginado, mapas e cálculos oficiais de18 grupos.
- **Comportamento/restrições:** Original/Ajustada/Realizado em controle44; manter valores internos existentes `planned`, `adjusted`, `actual` em `comparison.loads`, padrão actual e só etapas disponíveis. Não renomear campos para original/executed. Manter acesso a comparação simultânea por expansão, com a mesma `comparison.thresholds`. Frente/costas e legenda próximas; texto de contexto depois do corpo. Sessão indisponível, freestyle e histórico antigo mantêm explicação real. Não reconstruir original nem ajustar snapshot a plano recente.
- **Depende:** B-03,E-01.
- **Aceite:** 18 grupos e exercícios relacionados continuam acessíveis por teclado/leitor; original/ajustada/realizado são distinguíveis; sem novo cálculo ou normalização visual enganosa.

### E-04 — dar endereço ao treino no histórico

- [x] Implementada; revisão visual em K e conclusão dos gates de entidades em I.
- **Objetivo/alteração:** lista mensal e seleção individual recuperável por URL; preservar leitura e exclusão seguras.
- **Arquivos:** `frontend/src/views/History.jsx`, `frontend/src/sheets.jsx` (`WorkoutDetail`), `frontend/src/views/ProfessionalStudentPage.jsx`, `frontend/src/views/ProfessionalInsights.jsx`, `frontend/src/index.css`.
- **Reuso:** WorkoutDetail, loadHistory e detalhe de execução profissional já autorizado.
- **Comportamento/restrições:** `/progress/history?workout=ID` abre o detalhe pessoal; fechar remove só esse parâmetro e mantém filtro/posição. Profissional usa `/professional/students/:studentId?section=history&execution=ID`, somente execução já no contexto autorizado. ID ausente mostra indisponível, nunca primeiro treino como substituto. Conteúdo numérico concluído é somente leitura; repetir/compartilhar/excluir confirmados continuam.
- **Depende:** E-01,B-03; F-04/G-01 integram links.
- **Aceite:** reload/deep-link chega à sessão certa; excluir mantém `_pendingWorkoutDeletes` e snapshots remanescentes; profissional não abre histórico pessoal completo por um link genérico.

### E-05 — separar peso, medidas e fotografias

- [x] Implementada; revisão visual em K e conclusão dos gates de entidades em I.
- **Objetivo/alteração:** páginas e modos especializados, com operações de cada entidade próximas do dado.
- **Arquivos:** `frontend/src/views/WeightProgress.jsx`, `frontend/src/views/BodyProgress.jsx`, `frontend/src/views/ProgressPhotos.jsx`, `frontend/src/components/BodyProgressNavigation.jsx`, `frontend/src/components/MeasurementBodyMap.jsx`, `frontend/src/components/ProgressPhotoGallery.jsx`, `ProgressPhotoUpload.jsx`, `ProgressPhotoCompare.jsx`, `ProgressPhotoDemo.jsx` em `frontend/src/components/`; `frontend/src/body-progress.css`, `frontend/src/sheets.jsx`.
- **Reuso:** BwSheet/GoalSheet/BmiModal, CheckinView/EvolutionView, upsert/removeBodyMeasurement, pipeline fotográfico existente.
- **Comportamento/restrições:** peso apresenta curva/meta e lista por data; medidas sincronizam `view=checkin|history|compare`; fotos `view=compare` abre preview e Editar fotos volta ao editor. Manter valor medido/interpolado/último conhecido distintos. Fotografias seguem conta/bucket privado/URL assinada e cleanup; sem mudar data/ângulo por uma ação não suportada.
- **Depende:** E-01,B-03; I-02 completa validação/correção.
- **Aceite:** criar/editar/remover peso/medida sem mudar data errada; comparação antes/depois preservada; visitante vê demo sinalizada; foto privada não aparece na troca de conta ou em material profissional.

## Registro fechado de novas rotas e estados

Registrar as quatro rotas abaixo como lazy imports em App e em `preloadCoreRoutes` porque substituem análises pessoais já disponíveis offline. Isso conserva funcionalidade existente, não exige pré-carregar telas profissionais/console adicionais. Nenhuma outra rota de página será criada neste plano.

| Caminho | Componente | Origem | Voltar | Contexto inferior | Permissão |
|---|---|---|---|---|---|
| `/progress/exercises` | `views/ExerciseProgress.jsx` | Evolução e WeeklyPerformanceSummary; legado `?exercise=` | `/progress`, conservando filtro em state | progress/progress | Conta ou visitante com dados locais próprios. |
| `/progress/muscles` | `views/MuscleProgress.jsx` | Evolução, distribuição/fadiga/força | `/progress` | progress/progress | Igual ao overview, sem dado profissional novo. |
| `/progress/activity` | `views/ActivityProgress.jsx` | Evolução, atividade/volume/esforço | `/progress` | progress/progress | Igual ao overview. |
| `/progress/weight` | `views/WeightProgress.jsx` | Evolução; linha Peso e meta da Home | Origem interna salva; fallback `/progress` | progress/progress | Dado corporal próprio/visitante local. |

Novos componentes de rotas acima ficam em `frontend/src/`. Para queries: usar URLSearchParams, preservar parâmetros não pertencentes ao fluxo e validar enum/ID antes de abrir. Voltar de deep-link sem origem usa o pai explícito, nunca `navigate(-1)` cego para fora do app.

| Base existente e estado | Componente responsável | Acesso e Voltar | Contexto e permissão |
|---|---|---|---|
| `/progress/history?workout=ID` | History + WorkoutDetail | Lista/semana/insight pessoal; fechar retorna lista com filtros | progress; apenas dono/local. |
| `/progress/body?view=checkin|history|compare` | BodyProgress | Navegação corporal; Voltar para Evolução | progress; próprio/local. |
| `/progress/photos?view=compare` | ProgressPhotos/Gallery | Evolução/corpo; Editar retira view; Voltar para origem/corpo | progress; fotos de conta própria ou demo visitante. |
| `/progress/weekly?week=YYYY-MM-DD` | WeeklyProgress | Calendário/Histórico; Voltar origem/Home | progress; cálculo da semana local. |
| Cada uma de `/plan/periodization`, `/professional/periodization`, `/professional/students/:studentId/periodization`, sem query de cycle | CycleList | Plano/Workspace/Aluno; pai = `/plan`, `/professional`, detalhe do aluno | training/plan; professional/prof-periodization; professionalStudent/ps-training, respectivamente. Gates atuais por ator. |
| Mesmas bases `?cycle=ID` | CycleDetail | Lista; Voltar lista com status/search/scroll | Mesmo contexto/mesma autorização do ciclo. |
| Mesmas bases `?cycle=new&view=edit&step=info` ou `?cycle=ID&view=edit&step=info|blocks|plans|review` | CycleEditor | Criar/Editar; Próximo empilha etapa; Voltar etapa anterior, depois detalhe/lista; draft preservado | Próprio/visitante: edição local permitida; profissional com vínculo e conexão. |
| Mesmas bases `?cycle=ID&view=block&block=BLOCK_ID` ou `?cycle=new&view=block&block=BLOCK_ID` | CycleBlockEditor | Etapa Planejamentos/detalhe; state guarda returnTo validado, fallback detalhe ou editor novo/etapa plans | Mesmo contexto; iniciado é somente leitura; novo usa draft do fluxo em memória. |
| Mesmas bases `?cycle=ID&view=review&block=BLOCK_ID` (block opcional para ciclo inteiro) | CycleReview | Detalhe/timeline; Voltar detalhe | Leitura autorizada e cobertura real. |
| `/professional/insights?student=ID&alert=EPISODE_KEY` com filtros preservados | ProfessionalInsights | Lista/preview; Voltar remove alert/student de seleção, mantendo filtros anteriores | professional/prof-insights; vínculo/consentimento atuais. |
| `/professional/students/:studentId?section=history&execution=ID` | ProfessionalStudentPage | Insight/aluno; Voltar para query de origem validada, fallback histórico do aluno | professionalStudent; só execução do vínculo autorizado. |
| `/settings?section=account|preferences|training|notifications|privacy|support|professional` | Settings | Conta/dock/atalho; header Voltar `/account` | account/settings; opções autenticadas preservam gates. |

Estados de ciclo desconhecidos caem na lista com aviso, nunca criam cópia/versão por abrir URL. `cycle=new` mantém draft em memória e recebe ID real no save; não criar ciclo no mount. Step inválida normaliza para info com replace. Filtros de lista `status`/`q` permanecem na query ao abrir o detalhe. No detalhe de bloco, `&routine=ROUTINE_ID` abre a rotina da cópia congelada; voltar remove routine antes de sair do bloco.

## 6. F — check-in, periodização e Professional Insights

### F-01 — compactar check-in e separar privacidade

- [x] Implementado; revisão visual e validação integrada na etapa K.
- **Objetivo/alteração:** contexto, motivos e observação; privacidade em subfluxo; salvar ou Agora não.
- **Arquivos:** `frontend/src/components/training/checkin/TrainingCheckinSheet.jsx`, `TrainingCheckinReasons.jsx`, `TrainingCheckinSharing.jsx`, `TrainingCheckinSummary.jsx`, `WeeklyCheckinSummary.jsx` no mesmo diretório; `frontend/src/training-checkin.css`, `frontend/src/lib/training-checkin-locales.js`.
- **Reuso:** saveTrainingCheckin/queueCheckin, sync e conflitos existentes, Button/ActionMenu/confirmSheet.
- **Comportamento/restrições:** linha “Privacidade · Só você” abre seleção de profissionais e motivos, com consentimento próprio de desconforto. Nota permanece privada. Resumo distingue privado/compartilhado confirmado, compartilhamento pendente e revogação pendente, a partir do ACK/fila existentes. Revogar offline informa que o acesso remoto só será retirado após sincronização, sem prometer revogação imediata. Ações Editar/Remover/Compartilhar/Revogar; remover confirma. Conflito compara local/remoto explicitamente; escolha local não restaura consentimento. Nenhuma nova fila ou RPC.
- **Depende:** D-03,B-03,A-04.
- **Aceite:** responder é sempre opcional; editar/remover/revogar sobrevivem offline pelo contrato atual; retry usa operação estável; teclado não cobre nota/submit; nenhuma nota aparece para profissional.

### F-02 — decompor periodização e endereçar seus estados

- [x] Implementado; revisão visual e validação integrada na etapa K.
- **Objetivo/alteração:** retirar lista/detalhe/editor/revisão do mesmo render extenso, usando registro de estados acima.
- **Arquivos:** `frontend/src/views/TrainingPeriodization.jsx`, `frontend/src/views/ProfessionalTrainingPeriodization.jsx`; novos `frontend/src/components/training/periodization/CycleList.jsx`, `CycleDetail.jsx`, `CycleEditor.jsx`, `CycleBlockEditor.jsx`, `CycleReview.jsx`, `CycleTimeline.jsx` no mesmo diretório; novo `frontend/src/lib/training-cycle-navigation.js`; `frontend/src/training-periodization.css`, `frontend/src/lib/training-periodization-locales.js`.
- **Reuso:** useTrainingCycles, repositório/core existentes, campos de quatro etapas, RoutineEditor, AppHeader, ActionMenu e draft local.
- **Comportamento/restrições:** helper `parseCycleLocation(search)` retorna cycleId/view/step/blockId/routineId/status/q; `cycleSearch(state)` serializa os mesmos campos. Lista separa Atual, Programados, Rascunhos, Anteriores e Arquivados. Detalhe mostra nome/objetivo/bloco/progresso/timeline. Editor mantém exatamente Informações→Blocos→Planejamentos→Revisão. Não criar nova rota por etapa nem salvar no mount. Draft offline de conta continua local, sem envio automático; profissional requer conexão.
- **Depende:** B-02,B-04,C-03,F-01.
- **Aceite:** refresh/deep-link/Voltar recuperam destino e etapa; novo ciclo só nasce no save; estados inválidos são tratados; lista nunca mistura proposta aguardando aceite com ciclo ativo.

### F-03 — editar e revisar o bloco certo

- [x] Implementado; revisão visual e validação integrada na etapa K.
- **Objetivo/alteração:** bloco compacto, timeline proporcional e editor isolado da cópia do bloco; revisão em destino próprio.
- **Arquivos:** componentes `CycleTimeline.jsx`, `CycleBlockEditor.jsx`, `CycleEditor.jsx`, `CycleReview.jsx` criados em F-02; `frontend/src/views/TrainingPeriodization.jsx`, `frontend/src/views/ProfessionalTrainingPeriodization.jsx`, `frontend/src/training-periodization.css`.
- **Reuso:** buildCycleTimeline, firstWeek/lastWeek, métricas/reviews oficiais, RoutineEditor via suas props isoladas, Stepper/ActionMenu.
- **Comportamento/restrições:** timeline usa fração `weeks/totalWeeks`, com escala comum, duração e lista acessível; trilha local rolável quando rótulos não couberem. Unidade igual mostra “Semana12”, caso contrário intervalo. Bloco: nome/número/duração, stepper e menu mover/duplicar/remover. Progressão/metas/prescrição avançadas em expansão. Rotina aberta por `routine=` atualiza somente `block.plan`; nenhuma ida para editor global `/plan/r/:id`. `cycle=new` também admite block/routine antes do primeiro save; compartilhar o draft em memória de F-02/B-04, sem salvar no mount. Revisão reúne métricas, evolução de exercícios, músculos, checkins e próximo bloco sem duplicar fórmulas.
- **Depende:** F-02,E-02,E-03; I-04 valida fontes e envio.
- **Aceite:** ciclo2/4/5/1 produz comprimentos proporcionais e Semana12; editar rotina do bloco não altera plano global; startedBlockIds impedem mudar conteúdo, identidade, ordem e datas congelados; nada retroativo é habilitado só pela UI nova.

### F-04 — tornar Insights verificável e navegável

- [x] Implementado; revisão visual e validação integrada na etapa K.
- **Objetivo/alteração:** lista com aluno/motivo/evidência/estado e detalhe individual, com filtros recuperáveis.
- **Arquivos:** `frontend/src/views/ProfessionalInsights.jsx`, `frontend/src/components/professional/insights/ProfessionalInsightsPreview.jsx`, `frontend/src/lib/use-professional-insights.js`, `frontend/src/lib/professional-insights-repository.js`, `frontend/src/professional-insights.css`, `frontend/src/lib/professional-insights-locales.js`, `frontend/src/views/ProfessionalStudentPage.jsx`.
- **Reuso:** dez regras, fingerprints, load/save existentes, URLSearchParams e detalhe E-04.
- **Comportamento/restrições:** primeira página20 e Carregar mais cumulativo20, sem consultas por tecla ou por alerta. Derivar regras uma vez por contexto recebido e memorizar filtros. Mostrar “Nos alunos carregados”, x de y vínculos e contagens de escopo explícito; não alegar busca global antes de carregar toda carteira. Se filtro não encontra, indicar que há mais alunos a carregar. Detalhe `student+alert` carrega diretamente aluno autorizado, mesmo fora da página atual. Reservar `listStudent` ao filtro da lista e `student` à seleção do detalhe; URL antiga com student sem alert normaliza para listStudent com replace. Fechar detalhe remove alert/student de seleção e mantém listStudent/demais filtros. URL é fonte primária; preferência de sessão apenas filtros, por conta, sem persistir evidência profissional. Lista→detalhe→lista conserva busca/status/categoria/tipo/aluno/posição.
- **Depende:** B-02,E-04,A-04.
- **Aceite:** aluno da segunda página aparece ao carregar mais e pode ser filtrado; total de vínculos não vira total de alertas; detalhe mostra identidade, motivo, janela, cobertura, treinos concretos e percentual **do aluno quando disponível**. Abrir plano é ação principal; Revisado/Adiar1/3/7dias/Arquivar/Restaurar continuam. Nunca usar agregado da carteira como evidência individual nem expandir consentimento.

## 7. G — profissional e aluno

### G-01 — ordenar dashboard, alunos e acompanhamento

- [x] Implementado; revisão integrada K e operações I-07 pendentes.
- **Objetivo/alteração:** Hoje/solicitações primeiro, listas consistentes e detalhe de aluno sem repetir métricas.
- **Arquivos:** `frontend/src/views/ProfessionalDashboard.jsx`, `frontend/src/views/ProfessionalStudents.jsx`, `frontend/src/views/ProfessionalStudentPage.jsx`, `frontend/src/components/ProfessionalStudentIdentity.jsx`, `frontend/src/components/ManagementUI.jsx`, `frontend/src/professional.css`, `frontend/src/management-workspace.css`.
- **Reuso:** hooks de recursos/listas profissionais, identidade, ManagementPanel/Row/Status e InsightsPreview.
- **Comportamento/restrições:** filtros de alunos em query q/status/offset, reset de offset ao filtrar; retorno restaura posição. Detalhe mantém seções existentes e aceita history/execution de E-04, com Gerenciar plano principal. Histórico e notas append-only não recebem edição fictícia. Preview de acompanhamento é resumo/link, não cópia de todos alertas.
- **Depende:** B,F-04,E-04.
- **Aceite:** ativo/inativo/vínculo encerrado são distintos; plano/histórico não repetidos no resumo; volta da edição mantém aluno/filtro; nunca consulta todo histórico pessoal para completar painel profissional.

### G-02 — explicitar versões, rascunhos e planos em uso

- [x] Implementado; revisão integrada K e operações I-07 pendentes.
- **Objetivo/alteração:** padronizar plano do aluno e modelos/programas, distinguindo todos estados do ciclo de entrega.
- **Arquivos:** `frontend/src/views/ProfessionalStudentPlan.jsx`, `frontend/src/views/ProfessionalPrograms.jsx`, `frontend/src/components/ProfessionalProgramEditor.jsx`, `frontend/src/components/ProfessionalPrescription.jsx`, `frontend/src/components/training/TrainingPlanWorkspace.jsx`, `frontend/src/components/training/TrainingPlanPreview.jsx`, `frontend/src/components/training/ProfessionalPlanApplyButton.jsx`, `frontend/src/professional.css`.
- **Reuso:** workspace/RoutineEditor, studentPlanDraft/savePlanDraft/sendPlan, versões/diff/aplicação existentes.
- **Comportamento/restrições:** uma entrada de ciclo, duração junto da rotina e footer de editor DS-08. Lista pesquisável com Ativos/Arquivados; versões em detalhe secundário. Rascunho, publicado, enviado, aceito, em uso e histórico têm labels próprios. Preservar aliases templates/programs e voltar à família de origem. Editar/publicar nunca substitui plano do aluno sem fluxo de envio/aplicação.
- **Depende:** C-02,C-03,B-04,F-02; I-07 expõe operações faltantes.
- **Aceite:** editor idêntico no comportamento básico; dirty preservado; publish cria versão; excluir bloqueado por uso continua bloqueado; aluno mantém autonomia e rotinas pessoais.

### G-03 — unificar perfil, convites, vínculos e materiais

- [x] Implementado; revisão integrada K e operações I-07 pendentes.
- **Objetivo/alteração:** entrada contínua código→profissional→pedido e gestão com ações compactas.
- **Arquivos:** `frontend/src/views/ProfessionalProfile.jsx`, `ProfessionalInvites.jsx`, `ProfessionalLinkRequestPage.jsx`, `StudentProfessionals.jsx`, `StudentProfessionalDetail.jsx`, `StudentProfessionalMaterials.jsx`, `InviteLanding.jsx` em `frontend/src/views/`; `frontend/src/components/ProfessionalProfileForm.jsx`, `StudentProfessionalInvite.jsx`, `StudentProgramOverview.jsx`, `StudentProfessionalVerification.jsx`, `InviteQrCode.jsx` em `frontend/src/components/`; `frontend/src/professional.css`.
- **Reuso:** request/accept/reject/revoke/invite existentes, perfil e códigos atuais, ProfessionalPlanApplyButton.
- **Comportamento/restrições:** ativos e pendentes primeiro; histórico de vínculos separado. Código com Copiar/Compartilhar; QR/editar/revogar/excluir em menu. Materiais são planos/prescrições, apresentados em lista por profissional; não adicionar upload comercial. Manter `?material`, `?section`, retorno de Auth e estado pending. Reduzir consultas repetidas usando projeções já carregadas; não criar RPC agregadora só para estilo.
- **Depende:** B-01/02/03,G-01,G-02. Usar Auth atual para entrada; H-01 harmoniza seu visual depois. I-07 completa cancelar pedido.
- **Aceite:** pedido não parece aceito; registro/especialidades usam alvo44; desvincular preserva histórico; exclusão de convite só ocorre nas condições do servidor; acessar material correto não exige percorrer todos painéis.

## 8. H — comunidade, conta, suporte e administração

### H-01 — padronizar entrada, onboarding e páginas legais

- [x] Implementado; gates funcionais I, movimento J e revisão visual K pendentes.
- **Objetivo/alteração:** DS nos controles e fluxo de entrada, preservando estados e propriedade dos drafts.
- **Arquivos:** `frontend/src/views/Landing.jsx`, `AccountOnboarding.jsx`, `PrivacyPages.jsx`, `PrivacySettings.jsx` em `frontend/src/views/`; `frontend/src/components/AuthSheet.jsx`, `AccountAssociationSheet.jsx`, `JourneyLayout.jsx`, `PrivacyConsentModal.jsx`, `PrivacyControls.jsx` em `frontend/src/components/`; `frontend/src/components/onboarding/TrainingOnboarding.jsx`, `ProfessionalOnboarding.jsx`, `training-onboarding.css`, `professional-onboarding.css` no mesmo diretório; `frontend/src/landing.css`, `frontend/src/account-journey.css`.
- **Reuso:** jornadas atuais, AuthProvider, onboardingOwner/saveTrainingDraft/completeTrainingOnboarding, consentimentos e associação existentes.
- **Comportamento/restrições:** login/cadastro/email/recovery/reset/associação continuam estados de sheet, sem novas rotas. Preservar aluno/profissional/visitante, convite pendente e escolha dispositivo/nuvem/separados. Menor conteúdo decorativo antes do formulário em320; um submit. Documentos legais mantêm texto/canal/direitos e acesso público. Não alterar Auth/RLS por refino visual.
- **Depende:** A,B.
- **Aceite:** todos estados S01–08 alcançáveis; falha e retry preservam dados e owner; onboarding de treino e profissional concluem pelos helpers duráveis atuais; teclado/foco/consentimentos corretos.

### H-02 — organizar conta, preferências e suporte ao app

- [x] Implementado; gates funcionais I, movimento J e revisão visual K pendentes.
- **Objetivo/alteração:** grupos Conta/Preferências/Treino/Notificações/Dados e privacidade/Suporte/Profissional; âncoras navegáveis.
- **Arquivos:** `frontend/src/views/More.jsx`, `Settings.jsx`, `PersonalData.jsx`, `PrivacySettings.jsx` em `frontend/src/views/`; `frontend/src/components/NotificationSettings.jsx`, `AccountPhone.jsx`, `PhoneField.jsx`, `DiagnosticsControls.jsx`, `PwaInstallPrompt.jsx`, `PwaInstallGuide.jsx`, `phone-contact.css`, `pwa-install-prompt.css`, `pwa-install-guide.css` em `frontend/src/components/`; `frontend/src/index.css`.
- **Reuso:** Section/Row/Switch/SelectRow, controles e repositórios atuais.
- **Comportamento/restrições:** logout somente em Conta/More; Settings retira a cópia. Exclusão de conta permanece uma ação em Dados e privacidade, com confirmação existente; Conta aponta para ela. “Sobre” passa a informação de versão/rodapé, e link para privacy recebe nome jurídico correto. Preservar idioma, unidades, motivação, tema/accent/body, timer/wakelock/som/esforço/pesagem/simpleMode, notificações/quietHours, import CSV/XML/JSON/backup, export, starter, diagnóstico, instalação e limpeza local. Telefone vazio continua remoção pelo contrato atual.
- **Depende:** H-01,A-02,B-04.
- **Aceite:** todas opções de R17/S09 continuam acessíveis; query section rola/foca grupo certo; nenhuma importação, limpeza, logout ou exclusão ocorre sem confirmação de consequência e sem tratar falha real.

### H-03 — alinhar feed, perfis e superfícies sociais

- [x] Implementado; gates funcionais I, movimento J e revisão visual K pendentes.
- **Objetivo/alteração:** header compacto e organização de posts/comentários/notifications/menus por DS, mantendo mídia do usuário.
- **Arquivos:** `frontend/src/views/Community.jsx`, `frontend/src/components/community/CommunityComments.jsx`, `CommunityReportDialog.jsx`, `UserBlockActions.jsx`, `CommunityComposerMedia.jsx`, `CommunityPostMedia.jsx` no mesmo diretório; `frontend/src/views/community.css`, `frontend/src/components/community/community-media.css`.
- **Reuso:** cursor/ranking/feed, crop, CRUD, report, block e CommunityAccess existentes.
- **Comportamento/restrições:** rótulo de ranking vira “Para você”. Compositor de publicação preserva imagem obrigatória e recorte; editar continua legenda/permitir comentários. Comentários/respostas têm alvos44, autor/menu e retorno ao alvo `post/comment`. Notificação carrega a página do comentário antes de destacar. Menus separam autor/terceiro e não expõem dados do denunciante.
- **Depende:** A-04,B-01/B-03; I-08 completa confirmações/enriquecimento.
- **Aceite:** criar/ler/editar/excluir permitido, curtir/responder/denunciar/bloquear e notificações continuam; erro otimista faz rollback e preserva draft; voltar ao feed restaura cursor/scroll.

### H-04 — preservar o chat em seu próprio viewport

- [x] Implementado; gates funcionais I, movimento J e revisão visual K pendentes.
- **Objetivo/alteração:** inbox em lista e thread com header/scroll/compositor próprios, sem dock cobrindo entrada.
- **Arquivos:** `frontend/src/views/CommunityMessages.jsx`, `frontend/src/components/community/MessageButton.jsx`, `frontend/src/views/direct-messages.css`, `frontend/src/App.jsx` somente gate do dock; `frontend/src/lib/direct-messages.js` apenas para integrar retornos existentes.
- **Reuso:** createMessageRepository, páginas50, polling5s atual, nonce, receipts/read, edição/delete/hide e draft atual.
- **Comportamento/restrições:** teclado reduz viewport do thread, compositor permanece acessível; prepend conserva âncora; nova mensagem só leva ao fim se usuário estava no fim. Não acrescentar polling/subscription paralelo. Ocultar conversa explica efeito apenas para si; excluir mensagem usa confirmação I-08. Com sessão ativa, Retomar é ação direta do header e outras ações vão ao menu.
- **Depende:** B-02,B-03,H-03.
- **Aceite:** scroll antigo não salta ao carregar anteriores; envio falho mantém texto; teclado abrir/fechar não cobre campo; editar/excluir/não lida/bloquear conservam permissões e limite3000.

### H-05 — concluir a navegação de ajuda e chamados

- [x] Implementado; gates funcionais I, movimento J e revisão visual K pendentes.
- **Objetivo/alteração:** FAQ compacto, formulário de página e lista/conversa consistente.
- **Arquivos:** `frontend/src/views/Support.jsx`, `SupportTickets.jsx`, `SupportTicket.jsx` em `frontend/src/views/`; `frontend/src/support.css`, `frontend/src/lib/support.js`.
- **Reuso:** FAQ/categorias, SupportComposer, createSupportRepository e diagnósticos opcionais.
- **Comportamento/restrições:** listMyTickets({limit:50,offset}) com Carregar mais, concat por id, retry na página que falhou e fim explícito. Retorno de detalhe conserva filtro/posição. Conversa continua render10 por vez e mantém âncora; RPC atual traz todas mensagens, limitação declarada sem prometer paginação remota. Mensagem de suporte é histórico, sem editar/apagar individualmente. Falha em diagnóstico opcional não apaga ticket criado.
- **Depende:** B-03,B-04,A-04.
- **Aceite:** chamado51 é alcançável; busca/FAQ/novo/detalhe/denúncia têm caminho completo; draft sobrevive falha; resposta e arquivado têm estado claro; sem novos endpoints de mensagens nesta entrega.

### H-06 — aplicar o DS a todo o Console

- [x] Implementado; gates funcionais I, movimento J e revisão visual K pendentes.
- **Objetivo/alteração:** manter experiência administrativa desktop e tornar mobile lista→detalhe, cobrindo R50–61 e S64–70.
- **Arquivos:** em `frontend/src/features/console/`: `ConsoleLayout.jsx`, `ConsoleUI.jsx`, `ConsoleOverview.jsx`, `ConsoleUsers.jsx`, `ConsoleUserPage.jsx`, `ConsoleProfessionals.jsx`, `ConsoleCommunity.jsx`, `CommunityModerationPanel.jsx`, `ConsoleMessages.jsx`, `ConsoleConversation.jsx`, `ConsoleFaq.jsx`, `ConsoleNotifications.jsx`, `ConsoleSystem.jsx`, `ConsoleSprites.jsx`, `ConsoleInsights.jsx`, `console-base.css`, `console.css`, `console-sprites.css`. Em `frontend/src/features/console/insights/`, somente apresentação: `InsightsFunnel.jsx`, `InsightsFriction.jsx`, `InsightsFilters.jsx`, `InsightsEmptyState.jsx`, `InsightsDonutChart.jsx`, `InsightsBarChart.jsx`, `InsightsAlerts.jsx`, `InsightsPanel.jsx`, `InsightsOverview.jsx`, `InsightsKpis.jsx`, `InsightsFunnels.jsx`, `InsightsSupport.jsx`, `InsightsRetention.jsx`, `InsightsPerformance.jsx`, `InsightsTrendChart.jsx`, `InsightsUserExperience.jsx`, `InsightsWorkouts.jsx`, `insights-labels.js`, `insights.css`; `useInsightsResource.js` mantém sua coleta/contrato.
- **Reuso:** ConsoleAccess/Layout/resources, operações administrativas e componentes de gráfico existentes, Button/ActionMenu.
- **Comportamento/restrições:** tabela desktop para usuários/profissionais/chamados/FAQ/moderação quando houver colunas comparáveis; mobile linhas com destino de detalhe, filtros e estado. Preservar sections do usuário,8tabs analytics (inclusive alerts),5tabs sistema, notificações25/read/delete/lote, pending sprites/revisão/concluídos/todos e histórico de decisão. Lote informa sucessos/falhas separadamente. Não tornar dados administrativos públicos nem reduzir gates por esconder botão.
- **Depende:** B-01,A-04; I-06/I-08 são gates dos bugs funcionais.
- **Aceite:** todas rotas e superfícies console do inventário possuem revisão; filtros/página/retorno mantidos; sidebar desktop e cabeçalho mobile não competem; sem tabela comprimida ilegível em320.

### H-07 — manter experimentos isolados e exemplos atuais

- [x] Implementado; gates funcionais I, movimento J e revisão visual K pendentes.
- **Objetivo/alteração:** padronizar chrome, controles e acessibilidade do laboratório sem transformar temas experimentais no DS de produção.
- **Arquivos:** `frontend/src/features/console/ConsoleLaboratory.jsx`, `frontend/src/views/MotionFeedback.jsx`, `frontend/src/motion-showcase.css`, `frontend/src/experiments/home-glass/HomeGlass.jsx` e `home-glass.css`; `frontend/src/experiments/alternative-menus/AlternativeMenus.jsx`, `alternative-menus.css`, `themes-expression.css`, `themes-materials.css`; `frontend/src/experiments/workout-players/WorkoutPlayers.jsx`, `PlayerParts.jsx`, `DesignsA.jsx`, `DesignsB.jsx`, `ExerciseDemo.jsx`, `workout-players.css`, `player-parts.css`, `designs-a.css`, `designs-b.css` no respectivo diretório.
- **Reuso:** demos/10menus/10players, sessão demonstrativa e Home real existentes.
- **Comportamento/restrições:** identificar laboratório; preservar preparo/aviso/execução/descanso/fim/resumo, áudio/reset/histórico. MotionFeedback demonstra os novos estados sem executar gravações reais. Não promover fontes/cores/layouts dessas demos para telas comuns; não gerar vídeo/imagem nova.
- **Depende:** H-06,A-03,C-01; exemplos de movimento fecham em J-01.
- **Aceite:** experimentos continuam acessíveis pelos caminhos atuais e gates existentes; exemplos não quebram ações do app; targets/foco/reduced motion corrigidos.

## 9. I — funcionalidades incompletas e gerenciamento

Esta etapa especifica mutações; não substitui repositórios por gravações ad hoc. Feedback de operação segue A-03/A-04: sucesso somente após confirmação local/remota pertinente, erro preserva formulário/seleção e permite retry sem reaplicar trabalho já confirmado.

### I-01 — fechar proteção de rotinas e CRUD customizado

- [x] Implementado; provas automatizadas direcionadas na etapa I, revisão integrada em K.
- **Objetivo/alteração:** corrigir AddToRoutine contornando readOnly e padronizar fluxos de mutação pessoal.
- **Arquivos:** `frontend/src/sheets.jsx` (`AddToRoutine`, `CustomExForm`, `deleteCustomEx`, `ExercisePicker`), `frontend/src/views/RoutineEdit.jsx`, `frontend/src/views/Library.jsx`.
- **Reuso/contrato:** useStore.update/flushPersistence; domínio plan→repository.savePlan→`save_athlete_plan`; customEx em preferences→savePreferences→`save_account_preferences`. Sem migration.
- **Comportamento/restrições:** lista de destinos exclui rotinas assigned/protegidas; no clique salvar reler store e rejeitar destino que ficou protegido ou desapareceu. Somente rotinas pessoais autorizadas recebem push. Exclusão de rotina/custom confirma nome/consequência, mantém histórico n/muscleSnapshot e referências de execução; oficial nunca recebe delete. Enquanto custom está em sessão ativa, exclusão continua bloqueada.
- **Depende:** C-03,C-04,A-03.
- **Aceite:** abrir sheet, mudar plano para profissional e tentar adicionar não muta nada; rotina pessoal continua funcional; excluir custom usado em histórico não altera treino concluído nem deixa superset órfão. Falha local não anuncia salvo.

### I-02 — corrigir metas e permitir correção corporal por data

- [x] Implementado; provas automatizadas direcionadas na etapa I, revisão integrada em K.
- **Objetivo/alteração:** valor inválido não pode remover meta; remoção e edição corporal têm consequência/durabilidade explícitas.
- **Arquivos:** `frontend/src/views/BodyProgress.jsx`, `frontend/src/views/WeightProgress.jsx`, `frontend/src/sheets.jsx` (`BwSheet`, `GoalSheet`), `frontend/src/lib/body-measurements.js` apenas se for necessário expor helper atual.
- **Reuso/contrato:** upsertBodyMeasurement/removeBodyMeasurement, syncProfileWeightFromBodyweight, useLocalSheetSave/flushPersistence; body→saveBody→`save_athlete_body`; metas→savePreferences→`save_account_preferences`. Sem migration.
- **Comportamento/restrições:** saveGoal valida intervalo atual até400 antes de update; valor fora da faixa mantém meta anterior e mostra erro. Campo vazio/remover explícito exige confirmação para retirar meta. Corrigir medida abre data original, preenche valor existente e usa upsert nessa mesma data/semana, preservando outros pontos. Peso por data conserva semântica atual de upsert; excluir confirma a data/valor e recalcula peso do perfil pelo helper existente.
- **Depende:** E-05,B-03,A-03.
- **Aceite:** 401 não apaga meta; cancelar remover mantém valor; corrigir ponto antigo não cria registro hoje; erro de flush conserva edição e permite retry sem duplicação.

### I-03 — alinhar conclusão, importação e exclusão ao resultado durável

- [x] Implementado; provas automatizadas direcionadas na etapa I, revisão integrada em K.
- **Objetivo/alteração:** corrigir feedback/fechamento antecipado nos caminhos comprovados de sheets, sem refazer motores.
- **Arquivos:** `frontend/src/sheets.jsx` (`WorkoutFinishNote`, `doFinishWorkout`, `PlanImport`, `ImportSummary`, `WorkoutDetail`), `frontend/src/store/useStore.js` somente retorno/orquestração de operação se necessário; `frontend/src/lib/finish-workout.js` somente contrato de retorno se a orquestração atual não o expuser.
- **Reuso/contrato:** completeSessionRecovery/queueSessionOperation, journal de execução, useLocalSheetSave/flushPersistence e `_pendingWorkoutDeletes`; RPCs atuais start/append/complete/abandon_workout_session e `delete_completed_workout`. Sem migration.
- **Comportamento/restrições:** operação lógica e ID da conclusão são criados uma vez; conservar resultado calculado para retry de persistência, sem recalcular/reconcluir. Só depois de confirmar persistência local necessária fechar nota/ativo e mostrar sucesso; remoto offline fica na fila existente com mensagem adequada. Import preserva preview/draft na falha. Exclusão concluída mantém tombstone pendente por conta, nunca apenas filtra a UI. Não alterar durationMs/snapshots/checkin/Flex.
- **Depende:** D-03,A-03,B-03.
- **Aceite:** falha de armazenamento não produz toast de sucesso nem desaparece com formulário; retry não duplica treino/checkin/operação; offline conserva fila e reload recupera o resultado; outra conta não confirma callback anterior.

### I-04 — corrigir fontes de ciclo e envio profissional

- [x] Implementado; provas automatizadas direcionadas na etapa I, revisão integrada em K.
- **Objetivo/alteração:** remover referências inválidas do template próprio e enviar proposta pelo contrato já disponível.
- **Arquivos:** `frontend/src/views/ProfessionalTrainingPeriodization.jsx`, `frontend/src/views/TrainingPeriodization.jsx`, componentes CycleEditor/CycleBlockEditor de F-02; `frontend/src/lib/training-periodization.js` somente helper de cópia específico se necessário.
- **Reuso/contrato:** repository.save(cycle,studentId)→`save_training_cycle(p_cycle jsonb,p_expected_revision bigint,p_operation_id uuid,p_student_id uuid default null)`. Sem migration.
- **Comportamento/restrições:** no template próprio (`p_student_id=null`), fonte de modelo congela rotinas/semana sem programAssignmentId/programVersionId ou metadados assigned indevidos; não aplicar essa limpeza global a snapshots históricos. No ciclo do aluno, exigir fonte autorizada e conservar referências corretas. Corrigir também o fluxo de rotina para cópia do bloco definido em F-03. CTA “Enviar para revisão” salva proposta nova como scheduled; backend deixa confirmed=false. Atualização de confirmado mantém status, gera pending version e só aluno aceita com acceptProposedVersionId. Profissional não ativa/pausa/retoma pelo aluno.
- **Depende:** F-02,F-03,G-02.
- **Aceite:** template de programa salva sem erro de referência; plano global não muda editando bloco; proposta enviada aparece aguardando aceite, sem substituir vigente; bloco protegido e referência de assignment mantêm validação do servidor.

### I-05 — completar arquivo/restauração e exclusão de draft de ciclo

- [x] Implementado; provas automatizadas direcionadas na etapa I, revisão integrada em K.
- **Objetivo/alteração:** lifecycle explícito sem apagar versões/execuções nem confundir arquivo com cancelamento.
- **Arquivos futuros:** `supabase/migrations/202612010003_training_cycle_lifecycle.sql`; `frontend/src/lib/training-periodization-repository.js`, `frontend/src/lib/use-training-cycles.js`, `frontend/src/lib/training-periodization-core.js`, `frontend/src/lib/persisted-state.js` somente normalização compatível de campos; CycleList/CycleDetail de F-02.
- **Reuso:** autorização, revision, journal `training_cycle_operations`, loaded cycles e locks por ator/ciclo existentes. Os novos comandos e retorno são fechados abaixo.
- **Comportamento/restrições:** arquivar é visibilidade por ator, permitido a rascunho próprio ou terminal completed/cancelled; ativo/scheduled/paused precisa concluir/cancelar antes. Exclusão é tombstone do draft nunca confirmado, autor apenas, sem execução/versão confirmada/proposta pendente de ciclo confirmado. Não oferecer hard delete. Conta offline só continua salvando localDraft; comandos remotos exigem conexão. Draft exclusivamente local pode ser descartado com update+flush atual; `versionId` UUID também existe localmente e NÃO prova origem remota. Marcar metadado cliente `localOnly=true` somente ao criar draft novo sem ACK remoto; limpar no primeiro ACK; nunca enviar esse metadado como prescrição. Draft legado sem prova de origem exige conexão e leitura antes de decidir descarte. Não inferir localOnly apenas de localDraft/revision/versionId. Nenhum autosync novo.
- **Depende:** I-04,F-02,F-03.
- **Aceite:** arquivar/restaurar não muda calendário/status nem visibilidade do outro participante; excluir ativo/aceito é rejeitado também no backend; replay não duplica operação; stale mostra conflito e oferece reler; histórico continua resolvendo ciclos arquivados. Requer validação SQL dirigida em ambiente autorizado, nunca produção nesta etapa.

**Contrato futuro I-05:**

| Operação | Assinatura/retorno | Regras e persistência |
|---|---|---|
| Arquivar/restaurar | `set_training_cycle_archived(p_cycle_id uuid,p_archived boolean,p_expected_actor_revision bigint,p_operation_id uuid,p_student_id uuid default null) returns jsonb` | Nova relação `training_cycle_actor_states` com PK(cycle_id,actor_id), archived_at e revision; acesso somente via RPC com autorização atual. Ausência da linha equivale a revisão0. Alterar arquivo incrementa só revisão do ator, nunca revisão da prescrição. |
| Excluir draft | `delete_training_cycle_draft(p_cycle_id uuid,p_expected_revision bigint,p_operation_id uuid,p_student_id uuid default null) returns jsonb` | Tombstone canônico deleted_at/deleted_by no ciclo; incrementa revisão do ciclo. Somente autor de draft elegível; receptor não exclui autoria do profissional. |
| Retorno dos dois | `{cycleId,cycleRevision,actorStateRevision,archivedAt,deletedAt}` | UUIDs/inteiros e datas ISO ou null. Repository incorpora cada revisão no campo correto; `revision` atual do ciclo continua sendo cycleRevision. |
| Leitura/save | Estender `training_cycles_context` com archivedAt/actorStateRevision e omitir tombstones; `save_training_cycle` rejeita tombstone | Arquivado continua no conjunto histórico/cálculo, sendo filtrado somente na lista; nenhuma ressurreição por tela antiga. |

Os dois comandos verificam conta/ator, propriedade ou vínculo autorizado pelo contexto atual, estado elegível e revisão sob lock transacional. Mesmo operationId+mesmo request retorna resposta gravada; mesmo ID com request diferente→`22023`; revisão stale→`40001`; não elegível→`55000`; permissão→`42501`. Registrar comando/request/response no journal existente sem expor payload a outro ator. Novo estado do ator não concede acesso a ciclo antes inacessível; RLS/grants das estruturas antigas não são ampliados. Nenhum delete de versões, reviews, treinos ou snapshots. UI: arquivar reversível tem toast+Desfazer; excluir draft confirma nome e retirada da proposta ainda não aceita; erro conserva linha e contexto.

### I-06 — corrigir administração de chamados e completar FAQ

- [x] Implementado; provas automatizadas direcionadas na etapa I, revisão integrada em K.
- **Objetivo/alteração:** status não pode apagar responsável implicitamente; links de filas devem funcionar; excluir FAQ deve ser real.
- **Arquivos futuros:** `supabase/migrations/202612010004_ops_support_patch_ticket.sql`; `frontend/src/lib/support.js`, `frontend/src/features/console/ConsoleOverview.jsx`, `ConsoleMessages.jsx`, `ConsoleConversation.jsx`, `ConsoleFaq.jsx` no mesmo diretório.
- **Reuso:** createSupportRepository, updateTicket, deleteFaqArticle→`ops_support_delete_faq`, confirmação e recursos atuais. Só patch exige migration; FAQ e paginação de tickets não exigem.
- **Comportamento/restrições:** normalizar `?status=unread`→`?tab=all&status=unread` e `?status=answered`→`?tab=answered`, retirando status redundante só no segundo caso. Preservar q/category/priority/from/to/page e demais filtros; unread não equivale a pending. Manter abas reais pending/read/answered/resolved/all/archived. Ações rápidas/lote enviam somente chaves alteradas ao novo patch. FAQ existente recebe Excluir no menu do editor; confirmar nome, aguardar backend, voltar/refazer lista. Erro preserva artigo/seleção.
- **Depende:** H-05,H-06,A-03.
- **Aceite:** mudança de status conserva responsável escolhido por outro admin; null explícito desatribui; links do dashboard chegam à fila certa; FAQ excluído deixa de ser retornado pelo repo; lote mostra resultado parcial sem falso sucesso.

**Contrato futuro I-06:** `ops_support_patch_ticket(p_ticket_id uuid,p_patch jsonb) returns jsonb`. Chaves permitidas: `status`, `priority`, `assigned_admin_id`; ausente preserva; null permitido apenas para desatribuir responsável. Rejeitar chaves desconhecidas e status/priority fora dos enums **existentes**. Exigir conta ativa+`ops_require_admin`, ticket existente, lock `FOR UPDATE` e assignee administrador ativo quando não null. Aplicar patch e gravar `support_ticket_events` com antes/depois na mesma transação. Retorno mínimo, em nomes usados pelo banco: `{id,status,priority,assigned_admin_id,updated_at}`. Repositório mantém API `updateTicket(id,{status?,priority?,assignedAdminId?})`, mapeando assignedAdminId→assigned_admin_id e serializando somente propriedades presentes, sem default null; demais chamadores usam essa mesma API. Erro deixa ticket inalterado e mantém tentativa no formulário; mudança concorrente de status/assignee só sobrescreve chaves efetivamente pedidas. Não remover a RPC antiga necessária a clientes anteriores nesta entrega.

### I-07 — fechar gerenciamento de pedidos, assignments e rascunhos

- [x] Implementado; provas automatizadas direcionadas na etapa I, revisão integrada em K.
- **Objetivo/alteração:** expor operações corretas já suportadas e adicionar cancelamento do próprio pedido pendente.
- **Arquivos futuros:** `supabase/migrations/202612010005_cancel_professional_link_request.sql`; `frontend/src/lib/professional-workflow.js`, `frontend/src/views/StudentProfessionals.jsx`, `StudentProfessionalDetail.jsx`, `ProfessionalStudentPage.jsx`, `ProfessionalStudentPlan.jsx`, `ProfessionalPrograms.jsx`, `ProfessionalInvites.jsx` em `frontend/src/views/`; `frontend/src/components/StudentProfessionalInvite.jsx`.
- **Reuso/contratos existentes:** revokeAssignment→`revoke_program_assignment`; programPage({archived}), updateProgramMetadata, deleteProgram; revokeInvite/deleteInvite; savePlanDraft/studentPlanDraft/sendPlan e leitura da versão já enviada.
- **Comportamento/restrições:** encerrar assignment confirma efeito futuro e conserva histórico/versão. Restaurar rascunho confirma a substituição das alterações atuais, copia a última versão enviada pelo servidor e usa savePlanDraft com revisão atual; não apaga assignments/versões nem finge excluir draft limpando workspace. Modelos exibem arquivo/restauração e delete bloqueado por uso oferece Arquivar. Convite delete somente gerado/revogado/nunca usado. Cancelar pedido só próprio/pending.
- **Depende:** G-02,G-03,A-03.
- **Aceite:** fluxo completo por entidade sem botões inválidos; após confirmação remota UI reflete estado real; erro/revisão preservam rascunho e oferecem reler; nenhum encerramento apaga treinos ou vínculo histórico.

**Contrato futuro I-07:** `cancel_professional_link_request(p_request_id uuid) returns public.professional_link_requests`. Acrescentar método `cancelLinkRequest(requestId)` no repo. Backend exige conta ativa e auth.uid igual ao aluno solicitante, lock da linha e status pending; altera para cancelled, preenche `resolved_at=clock_timestamp()`, `resolved_by=auth.uid()` e mantém `relationship_id=null`, conforme CHECK existente, preservando linha/histórico. Repetir cancelled do mesmo autor retorna a linha atual sem alterar resolução; pedido já aceito/recusado/outro encerramento→`55000`, sem encerrar vínculo nem apagar solicitação; outro ator→`42501`. Usar mecanismo de evento/auditoria já utilizado em accept/reject, sem notificação nova comercial. Não permitir cancelamento offline sem ACK. UI confirma profissional/nome do pedido, desabilita durante request e mantém linha na falha.

### I-08 — tornar ações sociais e operacionais honestas

- [x] Implementado; cleanup confirmado ACTIVE v3 no projeto bgqavxoxwgheloeubbpf em 2026-12-07 com token autorizado do .env; testes de confirmação/rollback/clipboard direcionados. Nenhuma foto real utilizada.
- **Objetivo/alteração:** confirmar exclusões/ocultação, resolver identidades autorizadas e não anunciar clipboard falho.
- **Arquivos:** `frontend/src/views/Community.jsx`, `frontend/src/views/CommunityMessages.jsx`, `frontend/src/components/community/CommunityComments.jsx`, `UserBlockActions.jsx` no mesmo diretório; `frontend/src/features/console/ConsoleSprites.jsx`.
- **Reuso/contratos:** posts próprios/cleanup atual; community_comments C/R/U/D; repository de mensagens update/delete/hide/block; `profiles.select('id,display_name,avatar_ref').in('id',blockedIds)` em lote; clipboard atual. Sem migration.
- **Comportamento/restrições:** excluir comentário informa remoção de respostas descendentes; excluir post/mensagem confirma escopo; ocultar conversa diz que só some para o próprio usuário. Manter rollback/draft e identidade do dono. Bloqueados usam um batch de profiles autorizado, com fallback “Perfil indisponível”+ID acessível, sem forçar acesso negado. Clipboard só confirma após writeText resolver ou execCommand retornar true; falha oferece copiar manualmente. “Concluído” de sprite diz “Marcado neste dispositivo”, não asset publicado.
- **Depende:** H-03,H-04,H-06,A-03.
- **Aceite:** cancelar não muta; operação falha restaura conteúdo; identidade privada não é buscada por permissão ampliada; clipboard rejeitado não mostra copiado. Verificar disponibilidade da Edge Function de cleanup em ambiente autorizado antes de certificar delete de mídia; não concluir inexistência só porque seu código não apareceu tracked.

## 10. J — movimento, mobile, acessibilidade e idiomas

### J-01 — alinhar animações ao tempo da ação

- [x] Implementado; verificações automatizadas e amostras de navegador registradas no relatório. Limites de dispositivo/zoom/revisão individual permanecem explícitos em K.
- **Objetivo/alteração:** DS-09 em inserção/remoção/ordem/expansão/filtro/sheet/timer/gráfico/feedback.
- **Arquivos:** `frontend/src/components/PageTransition.jsx`, `AnimatedDetails.jsx`, `ui.jsx`, `NavigationIcon.jsx`, `TabBar.jsx` em `frontend/src/components/`; `frontend/src/components/navigation-icon.css`, `tabbar-motion.css`, `tabbar-morphs.css`; `frontend/src/motion-feedback.css`, `frontend/src/index.css`, `frontend/src/training-periodization.css`, `frontend/src/professional-insights.css`.
- **Reuso:** PageTransition atual sem transform; Framer Motion/CSS presentes, AnimatedDetails e Section.
- **Comportamento/restrições:** unificar expansão180, sheet200/140, elementos180/120 e deslocamento4–8; reduzir simultaneidade de morph/entrada do dock. Seção/saída não deixam conteúdo focável invisível. Gráfico muda só série afetada; timer atualiza dígito sem pulso. Teclado/reduced motion imediatos. Não refatorar lançamento/boot por estética, não animar cada série ou mensagem nem usar delay de ação.
- **Depende:** A-03,B-03,F,H.
- **Aceite:** estados finais iguais com movimento ligado/desligado; nenhuma transformação global quebra fixed; interação repetida não espera transição; não há loops decorativos ou transition:all novo.

### J-02 — fechar geometria mobile, safe areas e teclado

- [x] Implementado; verificações automatizadas e amostras de navegador registradas no relatório. Limites de dispositivo/zoom/revisão individual permanecem explícitos em K.
- **Objetivo/alteração:** aplicar DS-10 e corrigir os riscos reais encontrados na implementação, sem matriz combinatória.
- **Arquivos:** `frontend/src/index.css`, `fpp-ui-foundations.css`, `management-workspace.css`, `professional.css`, `workout-player.css`, `weekly-progress.css`, `training-comparison.css`, `training-checkin.css`, `training-periodization.css`, `professional-insights.css`, `body-progress.css`, `support.css`, `landing.css`, `account-journey.css` em `frontend/src/`; `frontend/src/views/community.css`, `direct-messages.css`; `frontend/src/features/console/console-base.css`, `console.css`, `console-sprites.css`; componentes de header/sheet/timer/chat alterados nas etapas anteriores.
- **Reuso:** shell/insets/tokens/visualViewport já definidos; detector PWA existente.
- **Comportamento/restrições:** verificar320/360/390/430 e amostras tablet/desktop. Ajustar min-width/grid/wrap, não esconder overflow. Último campo/série/linha deve ficar acessível acima de dock+timer; foto/BodyMap mantêm proporção. Scroll horizontal só em região identificada. Não duplicar safe area nem reconfigurar Capacitor/PWA por hipótese.
- **Depende:** todas etapas de UI A–H e I correspondentes.
- **Aceite:** nenhuma largura tem botão cortado, scroll horizontal global, header duplo ou campo sob teclado; scroll de modal/menu/timeline funciona;200% zoom e paisagem mantêm acesso às ações.

### J-03 — concluir semântica e internacionalização

- [x] Implementado; verificações automatizadas e amostras de navegador registradas no relatório. Limites de dispositivo/zoom/revisão individual permanecem explícitos em K.
- **Objetivo/alteração:** DS-03/10 em labels, foco, estados e strings alteradas; preservar os12 códigos reais/11 traduções.
- **Arquivos:** `frontend/src/App.jsx`, `frontend/src/components/ui.jsx`, `TabBar.jsx`, `AppHeader.jsx` no mesmo diretório de componentes; views/componentes alterados A–I; `frontend/src/locales/pt.js`, `de.js`, `es.js`, `fr.js`, `it.js`, `pl.js`, `tr.js`, `ru.js`, `zh.js`, `ko.js`, `hi.js` no mesmo diretório; `frontend/src/lib/training-checkin-locales.js`, `training-periodization-locales.js`, `professional-insights-locales.js`, `account-journey-locales.js`, `professional-english.js` no diretório lib conforme família da chave.
- **Reuso:** t/dateLocale/fmtNum/Intl, checkers atuais, Icon1.7, dialog-focus e nomes DS.
- **Comportamento/restrições:** corrigir IMC/title/aria fixos, labels de dock, Follow-up→Acompanhamento, Semanas12–12, pt-BR fixo em formato de dados e novas strings. Não traduzir nomes próprios/dados do usuário. Labels persistentes, erro associado, selected/expanded/pressed, ordem DOM, foco e alvo44; resumo textual dos gráficos. Não trocar idioma ou sistema de chaves.
- **Depende:** J-01,J-02,I.
- **Aceite:** textos de usuário passam pelos catálogos existentes; de/pt longos cabem sem reduzir fontes; leitores anunciam estado e erro; contraste final medido AA, incluindo todos pares de botão accent; navegação por teclado completa.

## 11. K — validação direcionada e entrega

### K-01 — verificar somente contratos alterados e cobertura

- [x] Executado: verificações direcionadas aprovadas, zero omissões de rotas, lint/typecheck/i18n e SQL; evidências e limites no relatório.
- **Objetivo/alteração:** provas pequenas para regressões reais, sem milhares de testes nem nova auditoria geral.
- **Arquivos:** `frontend/src/lib/navigation-contexts.test.js`, `frontend/src/components/FppPerformanceButton.test.jsx`, `frontend/src/components/ui.test.jsx`, `frontend/src/components/Modals.test.jsx`, `frontend/src/components/Modals.focus.test.jsx`, `frontend/src/lib/reload-safety.test.js`, `frontend/src/sheets.professional.test.jsx`, `frontend/src/sheets.saves.feedback.test.jsx`, `frontend/src/sheets.training-comparison.test.jsx`, `frontend/src/views/BodyProgress.test.jsx`, `frontend/src/lib/support.test.js`; acrescentar casos aos arquivos existentes. Novos arquivos focados: `frontend/src/lib/training-cycle-navigation.test.js`, `frontend/src/views/ProfessionalInsights.pagination.test.jsx`, `supabase/tests/training_cycle_lifecycle.test.sql`, `supabase/tests/ops_support_patch_ticket.test.sql`, `supabase/tests/cancel_professional_link_request.test.sql`; usar harness SQL já disponível, sem instalar ferramenta nova por rotina.
- **Reuso:** fixtures sintéticas de sessão/conta/permissão existentes; resultados da auditoria anterior, sem repeti-los automaticamente.
- **Comportamento/restrições:** selecionar apenas testes pertinentes aos arquivos realmente alterados. Casos obrigatórios: mapa de todas as rotas incluindo quatro correções; duplo clique/imediatismo/throw/false; dirty/Voltar/scope; AddToRoutine protegido após abrir; meta inválida/data antiga; conclusão falha local/retry único; Insights página2/escopo; editor de bloco isolado; archive/delete/cancel/patch com ator/revisão/concorrência. SQL cobre só novos contratos, RLS e idempotência relacionados, sem varrer backend inteiro.
- **Depende:** A–J concluídos.
- **Aceite:** testes selecionados passam; nenhum teste espelha CSS/markup trivial; atualizar o inventário com estado real por R/S e link do caso visual/fluxo que o cobre. Conferência automática da lista de rotas extraída de App contra inventário deve resultar em zero omissões.

Comandos futuros, a partir de `frontend`: `npx vitest run <arquivos pertinentes acima>`; `npm run lint`; `npm run typecheck`; `npm run check:i18n`. Rodar cada verificação de qualidade uma vez ao fechar o conjunto, repetindo somente se houve mudança/falha relacionada. Não executar test:e2e:pwa só para obter outro build; usar o artefato final de K-02 para a revisão offline.

### K-02 — revisar navegador por família, validar fluxos e entregar

- [x] Entrega publicada e verificada:build/PWA, prévia e produção READY no commit ba7e5ca60e40773ad398a69e0e39ca43e1e2343a;47 tarefas encerradas com as limitações explícitas do relatório.
- **Objetivo/alteração:** validar a interface real e a entrega sem confundir código estático com experiência comprovada.
- **Arquivos:** os três documentos deste planejamento para atualização de estado; configuração existente de testes/preview somente se exigir ajuste justificado; nenhum documento adicional obrigatório.
- **Reuso:** servidor/preview, fixtures e Playwright/DevTools existentes. Um único `npm run build:vercel` final, local, após lint/typecheck/i18n/testes pertinentes; não significa publicar na Vercel.
- **Comportamento/restrições:** revisão visual cobrindo todas famílias e variantes R/S com compartilhamento de componentes.320 e390 para amostras de cada família;360/430 em shells/editores de maior risco;768/1280 em gestão/console/gráficos. Tema escuro/claro e2 accents representativos na amostra; conferir pares de contraste dos demais por estilos computados. Não exigir screenshot por combinação ou por rota equivalente. Capturas só de diferenças/riscos relevantes. Profissional/aluno/admin exigem contas de teste autorizadas ou fixtures sintéticas gated; sem dados privados reais.
- **Depende:** K-01.
- **Aceite:** os fluxos abaixo passam em navegador real, Console sem erros novos; todas linhas R/S marcadas verificado/limitação explícita; um build final passa. Sem deploy/merge/migration em produção nesta tarefa. Entregar branch/arquivos/diff e limitações; distribuição nativa não é certificada por preview web.

Fluxos integrados mínimos:

1. **Entrada/conta:** visitante→cadastro/associação/onboarding sintético→Home; recuperação/reset em fixture; convite preservado; trocar conta e confirmar ausência de draft/dado anterior. Revisar consentimento e configuração sem excluir conta real.
2. **Treino:** plano pessoal→rotina/custom/Flex→série convencional+tempo+aquecimento/superset→timer±15/pular→navegar/retomar→concluir→check-in opcional→BodyMap→semana/histórico. Exercitar uma falha local/retry por teste, sem refazer todos motores no browser.
3. **Profissional/aluno:** vínculo sintético→modelo/plano draft/enviar/aplicar→ciclo/template/bloco/revisão→proposta/aceite→Insights de evidência autorizada→revisar/adiar→encerrar assignment; negação com vínculo/consentimento ausente em fixture.
4. **Social/atendimento/admin:** post/comentário/DM com teclado e histórico; report→chamado51→resposta; admin altera status conservando responsável, publica/exclui FAQ sintética, verifica sprites/clipboard. Separar sucesso e falha de lote.

Como shell, lazy routes e overlays serão alterados, **um cenário PWA offline é necessário**: servir o build final com SW, visitar rotas pessoais novas, iniciar treino, ficar offline, recarregar/retomar com timer e série, concluir/ler histórico e reconectar conferindo ausência de duplicação. Incluir follower→writer em fixture apenas se os arquivos de propriedade/persistência forem realmente alterados; caso contrário reutilizar evidência anterior e registrar o limite. Não repetir builds mobile/Android/iOS. Revisar iOS/Android nativo só no ambiente/dispositivo próprio quando houver trabalho nativo futuro.

## Mapa de repositórios e fronteiras históricas

| Objeto | Caminho/contrato que continua dono | Preservação obrigatória |
|---|---|---|
| Plano pessoal/rotina | `frontend/src/lib/training-repository.js`, `account-domain-sync.js`; `save_athlete_plan` | Plano assigned protegido, rotinas pessoais e agenda por conta. |
| Custom/prefs/metas | Mesmo domínio de preferências; `save_account_preferences` | ID de custom e cópias n/muscleSnapshot no histórico. |
| Corpo/peso/medida | body sync; `save_athlete_body`/`load_athlete_body` | Data/semana original, outros valores e unidade canônica. |
| Sessão | training-repository; start/append/takeover/complete/abandon atuais | Journal/ID/revisão, durationMs, snapshots original/ajustado/realizado e recovery. |
| Treino excluído | deleteCompletedWorkout→`delete_completed_workout` | Tombstone por conta e fila offline até ACK. |
| Fotos | `frontend/src/lib/progress-photo-repository.js`: list/url/upload/saveTransform/remove/cleanIncomplete/dispose | Bucket privado, URL900s, owner antes/depois e cleanup; sem link público novo. |
| Check-in | `training-checkin-data/state/repository.js`, `save_training_checkin` | Operação estável/revisão, removed, conflitos e motivos consentidos; nota nunca compartilhada. |
| Insights | `professional-insights-repository.js`, `get_professional_insights_context`/`save_professional_insight_state` | Dez regras, janela/fuso/cobertura/fingerprint, memória por conta e invalidadores atuais. |
| Ciclo | `training-periodization-repository.js`, `training_cycles_context`/`save_training_cycle` | Freeze do iniciado, confirmação do aluno, proposedVersion e calendário efetivo. |
| Plano profissional/modelos | `professional-workflow.js`; save_student_plan_draft/send_student_plan/apply_library_plan; create/update/publish/duplicate/delete_professional_program existentes | Rascunho não é versão publicada; assignment não é plano em uso; histórico não some por revogar. |
| Convite/vínculo | professional-workflow e RPCs já usados pelas views | Participante/estado real e ciclo histórico; delete só convite elegível. |
| Social/DM | `direct-messages.js`, código Community/Comments e RPCs existentes | Propriedade, bloqueios, nonce, limites, paginação e rollback. |
| Chamado/FAQ | `support.js`, RPCs support_/ops_support_ | Mensagem histórica; atribuição atômica I-06; delete real e autorização admin. |

**Não fazer:** migrar CSS para outra biblioteca; criar dashboards/cards em toda tela; adicionar mocks ao produto; editar snapshots/consentimento para acomodar UI; consultar banco por série/tick; armazenar evidência profissional persistentemente; fazer nova auditoria geral de segurança; instalar dependências para refino; executar builds para medir números históricos; publicar sem pedido posterior.

## Limitações herdadas que a entrega deve declarar

O relatório `docs/superpowers/reports/fpp-final-audit.md` permanece intacto e é a referência de integridade. Precisa de ambiente Auth autorizado para prova real profissional/aluno; fixture não certifica Auth de produção. Web Locks entre versões atualizadas não garante exclusividade com cliente antigo/sem API. Android/iOS e Live Activities continuam sem certificação de dispositivo nesta inspeção. Precache56,87MB e bundle~316KB gzip são históricos. A Edge Function de cleanup é chamada pelo código, mas sua implementação/disponibilidade implantada não foi confirmada nesta leitura. Busca de Insights declara o conjunto carregado; mensagens de suporte ainda são carregadas integralmente pelo contrato atual. Nada disso será escondido por um redesenho.

Ruling 2026-12-07: pedido posterior do usuário preserva Home e ProfileHeader originais (avatar e mensagens no topo); substitui a compactação de B-01/C-01 apenas nessa tela. Código e cenário de perfil original restaurados; demais etapas permanecem.
