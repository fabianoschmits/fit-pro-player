# FPP — execução do refinamento de design system

Branch: feat/fpp-design-system-refinement. Base: f191eadd. Execução em andamento; checklist oficial no plano.

## Registro de execução

- A em implementação: tokens/contraste, medidas de controles, semântica de busca/Row, ações imediatas e ActionMenu compartilhado. Não certificado visualmente ainda.
- Teste inicial dirigido reproduziu 3 falhas esperadas (ativação, Row aninhada, search); os 3 casos passaram após correção. Nenhuma suíte integral/build executado.
- Ruling: usar o plano como ledger e este único relatório; não gerar briefs/relatórios adicionais. Executar testes por grupo de contratos conforme pedido, sem o ciclo de suíte integral recomendado genericamente pela skill.
- Checkout original e seus arquivos index.css/training-dto.js/output preservados. Worktree nativo separado, dependências existentes compartilhadas por junction; nenhuma instalação.
- Oito referências visuais fornecidas na execução: preto/teal, métricas claras, timeline proporcional e hierarquia compacta, sem copiar dados ilustrativos.

## Entrega e validação

Ainda pendentes: etapas subsequentes, revisão visual, validação direcionada final, migrations incrementais, build Vercel único, commit final/push e prévia READY. Nenhuma migration aplicada e nenhuma alteração de produção.

## Etapa A
Tokens canônicos, accents e contraste de controles consolidados. Preload e camada de cenários operacionais desativados, preservando assets. Controles com alvos de 44px, busca semântica, Row sem botão aninhado e ManagementPanel plain/grouped. ActionMenu reutiliza Button e host existente; menu desktop usa setas/Escape/foco e altura limitada à viewport. Estados e avisos existentes foram preservados.

Validação direcionada: 32 testes aprovados em controls.refinement.test.jsx, FppPerformanceButton.test.jsx e ui.test.jsx. Sete expectativas antigas foram adaptadas porque exigiam atrasos removidos por A-03; agora verificam início imediato, lock real, submit nativo e desmontagem. Ainda não há aprovação visual: a página local permaneceu no carregamento e está em diagnóstico. Sem build, migration aplicada ou produção.

## Etapa B
Header de perfil compactado; informações corporais passam aos owners de Home/dados pessoais em C/E. Gestão mobile usa AppHeader e dock contextual únicos, desktop conserva sidebar/topbar. Resolver contempla periodização, Insights, filhos de aluno e páginas de evolução; páginas sem dock retornam lista vazia. Retomar direto no chat/Console/gestão desktop. Logout removido do menu inferior redundante.

Sheets e Dialog recebem beforeClose com motivo e guard sem chamadas duplicadas. Fechamento vetado mantém conteúdo; histórico de Back continua contabilizado; gesto começa no handle/cabeçalho. Teclado ajusta viewport do sheet. useFormDraft conserva edição em memória após desmontagem, mantém blocker de atualização e limpa dados na troca de scope.

Verificações: 39 testes de navegação; 12 testes de Modals/header/draft aprovados. ESLint direcionado aos arquivos de A/B aprovou. Cache de otimização do dev server isolado pela configuração existente FPP_E2E_PORT=8091; browser local está em diagnóstico, sem aprovação visual. Nenhum build executado.

## Etapa C
Home mantém seis estados de treino e calendário; ação principal precede progresso de configuração. Motivação opcional tornou-se texto expansível estático. Peso/meta mantidos, IMC abre BmiModal existente junto ao peso. Plano ganhou criação no header e menu de perfil/ferramentas; estilo expandido, atribuição de dia com botões semânticos. Biblioteca conta allExercises, usa sprite estático, criação no header e limpar filtros no vazio. Rotinas agrupam duplicação/exclusão no menu e ações por exercício (editar/duplicar/substituir/superset/mover/remover), mantendo Organizar acessível e proteção de rotina atribuída no callback de edição. Aquecimento não possui prescrição de rotina neste código: sua gestão existente permanece no player, tratada em D.

31 testes direcionados de Home, troca de planos, rotinas pessoais/profissionais e falha/retry de persistência aprovados. Expectativas de posicionamento foram atualizadas para os novos headers/menus, conservando a verificação de criação e proteção do plano profissional. ESLint direcionado aprovado. Revisão real no navegador permanece pendente; nenhuma alteração de motor ou catálogo.

## Etapa D
Player conserva seu relógio interno e elimina relógio externo duplicado. Chrome usa tokens e raios compartilhados; seleção de duração só fecha após confirmação. Live Timer conserva controller/deadline/persistência; apresentação mede reserva real, limita descrição a duas linhas e recolhe durante teclado/sheets sem cancelar contagem.

Conclusão mantém nota até a gravação local. Journal é persistido antes da mutação, com ID de operação estável; erro de quota preserva sessão. Após mutação, retry grava novamente o mesmo estado, sem criar outro treino. Resumo usa métricas e acessos a mapa/semana/check-in/compartilhamento, sem BodyMap duplicado embutido. ConfirmDialog também detecta falha de persistência antes de tratar retorno false, impedindo repetir exclusão por índice (parte necessária do gate I-03).

Validação: Workout.test.jsx passou com 41 casos na rodada representativa; RestTimer/sheets feedback concluíram com 12 casos aprovados, incluindo falha de journal e retry de gravação sem duplicação. Os testes de timer foram adaptados ao contrato assíncrono existente e receberam sessão sintética válida; nenhum motor do timer foi modificado. Expectativas antigas de atrasos e falso sucesso em quota foram substituídas pelos contratos do plano. Nenhum build executado.

## Etapa E
Stats tornou-se overview com acessos a exercícios, músculos, atividade e peso. As quatro rotas lazy e preload reaproveitam ProgressSections, sem duplicar cálculos; exports antigos de recuperação continuam compatíveis. Legado ?exercise faz replace. Heatmap mensal soma quantidade real de treinos por dia. Peso ganhou lista por data; comparação de fotografias tem rota própria de estado, separada do editor, com pipeline privado preservado. Medidas usam view=checkin|history|compare.

Semana preserva demais parâmetros ao selecionar/normalizar data, mantém métricas oficiais e organiza músculos antes de análises; planejamento/check-ins/ciclo ficam expansíveis. BodyMap aparece antes das explicações, padrão Realizado; comparação simultânea é expansão explícita, com os mesmos thresholds e 18 grupos. Histórico abre ID exato por query e conserva outros filtros ao fechar; ID inexistente não abre outro treino. Detalhes profissionais usam apenas a página de execuções autorizadas já carregada, com estado de indisponibilidade/carregar mais.

Validação direcionada acumulada de E: 36 casos aprovados entre recuperação muscular, histórico/deep-link, BodyMap e medidas; ESLint dos arquivos de E aprovado. Testes de layout antigo foram atualizados aos novos destinos sem eliminar testes das análises. Revisão visual, traduções novas e gates de operações I-02 permanecem pendentes.

## Etapa F
Check-in separa resposta e privacidade, com ações contextuais de editar, remover e revogar; fila explícita distingue compartilhamento/revogação pendente. A nota permanece privada. Retry de falha local mantém a mutação e tenta persistência, sem enfileirar outra operação.

Periodização dividida em seis componentes, com query para ciclo/etapa/bloco/rotina e filtros. Rascunho em memória por conta permanece recuperável ao sair; não há save no mount. RoutineEditor atua em workspace isolado do bloco, com trava para blocos iniciados. Timeline proporcional conserva 2/4/5/1 e mostra Semana 12. Lifecycle e fontes profissionais seguem nos gates I-04/I-05.

Insights carrega páginas cumulativas de 20 alunos, conserva lista ao visitar detalhe individual autorizado, explicita escopo carregado e mantém filtros na URL. Links de treino usam execution exato; preview usa listStudent. Nenhuma regra ou permissão foi alterada.

Verificação: 46 testes de check-in/periodização; 18 de navegação/regras de Insights; três novos casos de timeline, editor isolado e paginação/detalhe; nove casos de draft/navegação na rodada final (inclui seis já contados). ESLint direcionado aprovado. Teste de timeline usa tolerância para serialização CSS com seis casas. Textos novos normalizados para UTF-8. Navegador e traduções ficam em K/J; nenhum build ou migration aplicada.

## Etapa G
Dashboard prioriza solicitações/Hoje, com acompanhamento resumido depois. Alunos usam q/status/offset na URL e retorno com filtros/posição. Páginas recuperam lotes de 20 sem ultrapassar o limite por consulta; plano e histórico deixam de repetir conteúdo no resumo. Gerenciar plano permanece ação principal.

Editores de plano/modelo e perfil reutilizam draft privado por conta; cancelar perfil descarta explicitamente, navegação conserva alterações. Modelos distinguem detalhe/publicado/rascunho/arquivo e edição, com Ativos/Arquivados, preservando a família programs ou templates. Duração aparece junto à rotina. Uma entrada de ciclo no plano do aluno. Publicar/enviar continuam usando contratos existentes, sem aplicar plano automaticamente.

Convites ativos vêm primeiro; QR e ações secundárias passam ao menu, com confirmações existentes. Solicitações encerradas ficam no histórico separado das pendentes. Materiais conservam links individuais e o fluxo de aplicação autorizado; nenhum upload adicionado.

Validação: 32 casos iniciais de alunos/modelos/dashboard/perfil de aluno/editor (três expectativas antigas ajustadas para limit20 e alias); 17 casos de convites/vínculos aprovados; 31 de vínculos/editor/detalhe/workspace; rodada final de alunos/modelos/editor com12 casos; perfil/onboarding com12 aprovados. Totais de rodadas sobrepõem arquivos e não representam testes únicos. Testes de perfil usavam atraso artificial, substituído por Promise real pendente e troca de conta. Bloqueio de SVG externo pela junction foi resolvido com config temporária local de fs.allow, sem mudar configuração entregue. Happy-dom registrou abort de fetch de localização no teardown, sem falha de asserção. ESLint direcionado aprovado. Navegador continua pendente K.

## Etapa H
Jornadas de conta usam tokens/inputs16 e removem painel decorativo anterior ao formulário no mobile. Estados Auth, associação e helpers duráveis de onboarding preservados. Settings recebe section=account|preferences|training|notifications|appearance|data|diagnostics; grupos abrem e recebem foco. Logout permanece somente em More; link jurídico recebeu nome correto e versão virou rodapé. Opções de dados/importação/instalação/telefone continuam.

Feed informa Para você, com notificações/perfil em menu contextual e indicação de novas notificações. Chat e suporte compartilham hook de visualViewport, sem mexer em polling, nonce, paginação ou âncora. Chamados carregam lotes50 por ID, com retry da página falha e retorno de filtro/posição/lotes. Formulário usa draft privado; mensagens continuam histórico sem edição. RPC da conversa ainda devolve todas mensagens e a UI mostra10 por vez.

Console preserva gates, sidebar desktop e listas/detalhes mobile; campos16/targets44, métricas tabulares e tabelas/grid comparáveis no desktop. Usuários têm tabela com acesso a detalhes; filtros de usuários/profissionais/FAQ usam query. Tab Alertas foi exposta. Laboratório mantém temas e motores demonstrativos, com targets/foco/reduced motion no chrome. Bugs de status/atribuição/FAQ/clipboard continuam explicitamente em I-06/I-08.

Verificação: rodada de sete famílias executou40 casos (oito falhas iniciais em fixtures/expectativas de UI); correções passaram20 casos, incluindo novo teste chamado51/retry50. Console/viewport executou17 (três expectativas antigas de atraso falharam); rechecagem11 passou após exigir atualização imediata. Autenticação/onboarding: seis casos selecionados passaram,41 não selecionados. ESLint direcionado aprovado; sem build. Rodadas têm sobreposição. Navegador, responsividade real e offline continuam K.
