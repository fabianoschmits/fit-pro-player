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

Validação: Workout.test.jsx passou com 43 casos na rodada representativa; RestTimer/sheets feedback concluíram com 12 casos aprovados, incluindo falha de journal e retry de gravação sem duplicação. Os testes de timer foram adaptados ao contrato assíncrono existente e receberam sessão sintética válida; nenhum motor do timer foi modificado. Expectativas antigas de atrasos e falso sucesso em quota foram substituídas pelos contratos do plano. Nenhum build executado.
