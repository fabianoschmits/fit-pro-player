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

Autorização adicional recebida em 2026-12-07: aplicar alterações e migrations em produção após concluir implementação e validação. Substitui a restrição anterior de apenas prévia. Nada aplicado até este registro.

## Etapa I — implementação e evidências
I-01–07 implementados: destino de rotina revalidado no commit, exclusão de custom restrita ao próprio catálogo, metas inválidas preservadas, correção corporal na data original, confirmação de remoção e durabilidade de importação/exclusão. Conclusão reutiliza operação estável de D. Cópias pessoais de ciclos retiram referências profissionais; fontes autorizadas conservam assignment/version. Proposta usa scheduled e aceite do aluno.

Ruling: o servidor exige snapshot exatamente igual à versão publicada no ciclo profissional do aluno. Essa fonte e sua semana ficam somente leitura; para alterar prescrição, atualizar o plano autorizado e selecionar a nova versão. Cópias pessoais continuam editáveis. Não afrouxar autorização SQL para acomodar o editor.

Lifecycle: arquivo por ator com revisão própria e Desfazer; exclusão somente do autor de draft nunca confirmado/usado, com tombstone e versões preservadas. ACK reconcilia lista; retry conserva operationId. SQL novo: 202612010003, 004 e 005. Patch de chamados envia apenas chaves presentes, lote conserva falhas selecionadas, FAQ tem exclusão real e retorno aos filtros. Aluno cancela pedido pendente; profissional encerra assignment ativo; restaurar rascunho relê última entrega da mesma relação e usa revisão esperada, sem aplicar ao aluno.

Social: confirmação informa respostas descendentes; ocultar conversa explicita efeito somente para si; bloqueados usam uma consulta de perfis sujeita ao RLS com fallback. Clipboard só confirma após sucesso, oferecendo cópia manual na falha; marcação de sprite é explicitamente local.

Provas: 24 testes de suporte/cópia/metas/proteção; 55 testes de contratos sociais/profissionais (2 inicialmente falharam porque a nova confirmação não tinha stub; corrigidos); 20 casos comentário/cancelamento/repository; 47 casos finais direcionados incluindo correção de data antiga e retry de importação sem duplicação. Rodadas sobrepostas. SQL: replay das migrations em PostgreSQL/WASM já instalado, cenário anterior de periodização passou (26 statements), mais três cenários novos (9/11/10 statements) passaram: autorização, revisões, idempotência, tombstone, audit e null explícito. Isso não certifica concorrência de sessões remotas.

A instalação nativa PostgreSQL não possui postgres.bki; reutilizado PGlite existente, sem instalação. CLI Supabase retorna 403 para o projeto vinculado e lista outros três projetos, sem FPP: nenhuma migration aplicada e cleanup não certificado. Solicitado ajuste da conta autenticada sem transmitir credenciais. Vercel connector confirma projeto fit-pro-player prj_bejmesJhwu9utmJ3XHcpcHGimPCY na equipe team_URe2ZDESVAjHW8A1Ef2yr8Iw; nenhuma publicação realizada.

Navegador via ferramenta: IAB indisponível; Chrome bloqueado por requisito de atualização do aplicativo/política de rede. Validação automatizada Playwright existente será usada como fallback de teste com fixtures sintéticas; não declarar observação visual que não ocorreu.

## Ajustes finais e revisão independente
Token autorizado lido do .env sem exposição. Projeto Supabase bgqavxoxwgheloeubbpf confirmado; cleanup ACTIVE v3. Link local do worktree e dry-run remoto apontam somente as três migrations desta entrega; nenhuma aplicada neste ponto. O bloqueio anterior de conta foi resolvido.

Revisão independente (escopo registrado, sem nova auditoria): corrigido callback de conclusão de sheets locked; fechamento por backdrop/Escape continua protegido. ACK do envio profissional passa a limpar baseline e campos ficam bloqueados durante a operação. Rascunhos restaurados oferecem Continuar/Descartar; cancelamento explícito confirma descarte. Testes direcionados dos três contratos passaram.

Pedido posterior do usuário: Home e cabeçalho voltaram à composição original, com avatar, informações, metas/IMC e mensagens no topo. A exceção foi registrada no manual; não será publicado o redesign compacto da Home. Demais telas seguem o refino.

## Etapa J e validação K em andamento
Expansão180/saída120, morphs e ícones180 sem delays em cascata; sheet200/140 existente, teclado e reduced motion imediatos. Section recolhida fica inert; menu informa expanded também no sheet mobile. Rascunhos privados têm ação explícita de continuar/descartar e confirmação de cancelamento. Sem animação bloqueando persistência ou registro.

Reutilizados catálogos existentes para101 labels estáticos; vocabulário adicional traduzido nos11 packs existentes. Verificador final:11 idiomas,2130 chaves por pack,1255 chamadas literais presentes,1324 exercícios pt-BR. Essa ferramenta não certifica todos textos dinâmicos nem revisão linguística humana de cada tela. Home original é exceção explícita.

Navegador automatizado Chromium:18 rotas pessoais em320/390,11 shells profissionais/Console em360/430/1280,18 pares tema/accent de botão com contrasteAA. Corrigido teste para medir cor final sem transição. Capturas inspecionadas:Home, semana e BodyMap (estados vazios); dados sintéticos autorizados nos testes. A URL /console/messages usada na primeira matriz era fallback; matriz corrigida para /console/support e verifica permanência da rota.

Fluxos adicionais aprovados: movimento reduzido/teclado; comentários com paginação10; Home→Flex→conclusão preservando referências e reload; métricas/semana equivalentes; ciclo periodizado com cópia congelada, timer/série e recuperação; vínculo/decisão/plano/enviar/aplicar/trocar/encerrar/nova relação com SQL real descartável. Dois testes antigos foram adaptados para Gerenciar plano e página de Revisar, conforme reorganização prevista, e passaram.

Qualidade: ESLint e TypeScript finais aprovados após corrigir inferências JS/props e mocks antigos. Rodada K selecionada:120/121 passaram inicialmente (mock antigo sem requestCloseSheet); correção e rechecagem de foco/perfil:12 aprovados. Não executada suíte completa. Validação nativa, zoom200% real, teclado físico iOS e revisão visual individual de todas combinações não foram certificados. Nenhum dado privado real foi consultado.

## Build, PWA e rollout — 2026-12-11
Um único build local build:vercel aprovado:2412 módulos; bundle principal321,53KB gzip; precache362 entradas/~22,78MB. Comparação histórica é apenas referência, não medição idêntica de todos assets. Avisos de import dinâmico ineficaz de sheets e tempo de plugins, sem erro de build.

O mesmo dist final passou no cenário PWA de timer/rest/deadline/snapshots e conclusão após reload totalmente offline, sem duplicação. Segundo caso confirmou as quatro rotas novas de análise após reload offline; incorporado à suíte PWA existente, sem novo build.

Código final420a0bbcf3a72da20c7abdaef0ffac157bcaaca2 enviado à branch. Prévia inicial READY dpl_Gps8VBayuwgUpAeV2StKFAekkp1C. Verificação de configuração encontrou variáveis preview restritas à master: adicionadas somente VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY para esta branch com valores públicos existentes; nenhuma variável de produção alterada. Próxima prévia deve usar a configuração corrigida.

Migrations202612010003/004/005 aplicadas com sucesso ao projeto bgqavxoxwgheloeubbpf após autorização explícita, testes SQL e dry-run que listou somente essas três. Sem seeds, sem exclusão de dados históricos, sem ampliar grants de tabelas. Cleanup remoto ACTIVE v3 confirmado. Publicação do frontend ainda pendente neste checkpoint.

Workspace original preservado: hashes de index.css e training-dto.js iguais aos registrados na abertura; nenhuma alteração não relacionada transferida. Sem merge/main/force push, sem instalação de dependências. Relatório de auditoria anterior intacto.

## Entrega confirmada — 2026-12-11
47 tarefas encerradas em11 etapas; conclusão de revisão por família não significa certificação visual individual de todas combinações. Cobertura estrutural84 entradas/71 grupos de rota e72 superfícies; zero omissões no teste do inventário.

Commit publicado:ba7e5ca60e40773ad398a69e0e39ca43e1e2343a (código da aplicação idêntico a420a0bb; commit seguinte contém apenas documentação da entrega). Branch feat/fpp-design-system-refinement enviada, main permanece f191eadd2a4d8efb751f55fb8ce850abfbc7c9b6; produção anterior conferida na mesma base antes do rollout.

Prévia configurada e READY: https://fit-pro-player-p4rkjsl0a-fabianoschmits-9996s-projects.vercel.app — dpl_63EFzZncGA5VYYMSMWctkrgTiStM, commit ba7e5ca; HTTP200 via acesso autenticado da Vercel. A proteção SSO existente foi mantida.

Produção READY: https://www.fitpp.com.br — dpl_7xYvec3fArErpZZLdbMKtxFbJadD, commit ba7e5ca. Aliases www.fitpp.com.br/fitpp.com.br confirmados, HTTP200 no HTML e SW; SW com Cache-Control public,must-revalidate,max-age=0. O deploy de produção usa as variáveis existentes de produção, sem promover artefato com configuração de preview. Builds remotos naturais de preview/produção separados; apenas um build local final foi executado.

Banco:as versões202612010003/004/005 constam no histórico remoto. Conferência de pg_proc confirmou EXECUTE authenticated nos quatro comandos novos e negado nos helpers training_cycle_lifecycle_command/save_training_cycle_before_lifecycle. Nenhuma consulta a registros privados reais.

Smoke em produção com browser isolado, fixture somente local e todas requisições Supabase abortadas:Home original, avatar efetivamente decodificado/opacidade final, mensagem, quatro análises e lista de periodização aprovados, sem erros JavaScript. Primeira captura ocorreu durante carregamento; captura refeita após Home e avatar concluírem. Não foi usado login de usuário real. A captura final está no artefato local de testes release-home.png.

Pendências de certificação (não funcionalidades falsas):Android/iOS/Live Activities, teclado físico/iOS e zoom200% real não verificados em dispositivo; revisão linguística humana e inspeção visual individual de cada R/S/combinação não executadas. Paginação do conteúdo de conversa continua sob o contrato existente; laboratório preserva seus temas. Auditoria anterior e limites conhecidos de clientes antigos/Web Locks permanecem válidos. Sem migrations adicionais ou nova auditoria geral.


## Revisão mobile e compartilhamento — 2026-12-12

Pedido posterior concluído no código: revisão tela por tela e de superfícies mobile; Home original preservada; somente o primeiro modelo de compartilhamento redesenhado. Esta seção registra a rodada posterior às 47 tarefas, sem substituir as evidências históricas acima.

### Cobertura e evidências

Conferência automatizada e independente: App.jsx possui 83 declarações únicas, sendo 82 paths explícitos e fallback `*`; landing `/` fica fora de Routes. Os 82 paths têm evidência de navegador, incluindo 11 aliases (seis redirects e cinco aliases profissionais). O fallback também foi verificado com rota desconhecida → Home. Cobertura não equivale a todas combinações possíveis de dados, permissões, temas e dispositivos.

| Família | Revisão efetiva e artefatos locais |
| --- | --- |
| Pessoal | Home, Plano, rotina/editor, Biblioteca, execução, Flex, timer, conclusão, Evolução e suas análises, BodyMap, semanal, histórico, medidas, peso, fotografias e ciclos. `output/mobile-review/personal/coverage.json`: 77 capturas, 81 entradas incluindo quatro verificações de aliases. Estados populados, vazios, erro, edição, privacidade e somente leitura. |
| Profissional, aluno e Console | Dashboard, perfil/edição, convites, alunos/resumo/plano/rotina/histórico/anotações/vínculo, solicitações, modelos/programs, materiais, conexão/convite; Insights; ciclos profissionais e de aluno; todas famílias Console, FAQ, suporte, sistema, sprites, laboratórios e experimentos. `frontend/test-results-management/mobile-review/management/manifest.json`: 63 capturas e seis aliases; `test-results-management-details/mobile-review/management-details/`: cinco manifests e 28 capturas adicionais de detalhes, revisões, tabelas e seções compactas. |
| Conta, público, comunidade e suporte | Landing, autenticação e recuperação, onboarding aluno/profissional, restauração de conta, conta/More, dados pessoais, grupos de Settings, privacidade/jurídico, FAQ/chamados; feed, perfis, notificações, comentários, denúncia, compositor, inbox e conversa. `output/mobile-review/social/coverage-manifest.json`; matriz principal de 44 capturas, incluindo viewport de teclado simulado, mais duas de entry/recovery_sent: os oito estados AuthSheet estão representados. |
| Experimentos e gates finais | `/tests/home-glass` com URL e componente reais e cinco painéis de `/motion-feedback`: seis capturas em `output/mobile-review/experiments/`. Root: seletor, exportação PNG, todos os 11 modelos sem cortes, privacidade, duração da Home, tema claro de Plano/Evolução/Biblioteca/Conta e fallback; `frontend/test-results-final-mobile/` e `test-results-final-light/`. |

Capturas foram inspecionadas por família, com novas capturas dos achados corrigidos. Não foram apenas rotas resolvidas para fallback. As fixtures são sintéticas e as requisições externas de dados pessoais são interceptadas; nenhum usuário real foi acessado. Artefatos grandes permanecem locais; os specs reproduzem a inspeção e não adicionam imagens ao bundle.

### Alterações entregues

- **Compartilhamento:** Premium preto 1080×1920, anilhas vetoriais discretas, identidade FPP, hierarquia de título/métricas, séries e cargas efetivamente concluídas, BodyMap oficial, cinco exercícios e destaque com sprite existente. PNG final exportado e inspecionado, inclusive pixels do BodyMap. Outros dez modelos conservam o ramo e os estilos originais. Transporte, adapters nativos/web, captura e composição de logo não foram substituídos.
- **Seletor:** sheet ocupa a largura mobile e respeita visualViewport/safe areas; prévia proporcional, Fechar explícito e ações alcançáveis em tela curta. Modelos com nomes, alvos44, teclado e seleção visível também após swipes. Reutiliza o feedback existente; sem animação que atrase exportação.
- **Plano/Evolução/execução:** sete dias sempre acessíveis em rail local; nomes e métricas legíveis; visão geral em duas colunas mobile; editor de rotina recupera o sublinhado intencional. Séries expandidas recebem labels e controles44/campos16. Conversão kg/lb do gráfico fica restrita a métricas de massa, sem converter minutos/repetições de modalidades de tempo/cardio.
- **Fotos e check-in:** prévia usa alinhamento salvo, sem overlay de edição nem perder draft ao voltar. Check-in confirma descarte quando alterado e bloqueia fechamento durante gravação/retry; preserva consentimento, escopo e sincronização. Linha de privacidade não sobrepõe textos. Datas, correção de medidas e campos ficam legíveis.
- **Profissional/aluno:** cabeçalhos24 e fatos em duas colunas; seções secundárias usam identidade compacta com Expandir para dados completos. Preview de exercício separa nome/prescrição/músculos; formulários/seletores16 e ações44. Ciclos mantêm cards de bloco e steps com accent; correções de tradução de Rascunhos/Ciclo atual. Insights mantém evidência individual e ganha contraste adequado e ação Arquivar traduzida.
- **Console:** sete dias preservados a320; tabelas de Sistema rolam no próprio contêiner; seletores responsivos de sprites corrigidos; notificações/ações em lote atingíveis. Sexo/objetivo usam labels traduzidos existentes, sem expor enums crus.
- **Conta/social/suporte:** contraste do CTA real de landing/auth, links/controles44 e campos16; dias de onboarding rolam localmente. FAQ/filtros/consentimento de diagnóstico legíveis. Comentários, denúncia e compositor usam o hook existente de viewport; ações DM acessíveis por toque e nomes extensos limitados. Privacidade tem scroll, foco contido e Escape conforme consentimento prévio; jurídico com alvos44.
- **Home:** única alteração funcional formata `durationMs` histórico pelo helper existente, corrigindo “NaN min”. Nenhuma alteração visual no avatar, mensagens, metas, IMC ou calendário original.

Sem novas dependências, rotas comerciais, requests adicionais, migrations ou alterações de motor/contratos de backend nesta rodada. Persistência, Web Locks, snapshots, timer/deadline e histórico foram preservados. Revisão independente não encontrou regressão importante; o achado menor do tab selecionado fora da área visível foi corrigido e coberto por swipes repetidos.

### Validação desta rodada

- Rodada final: **82 testes unitários em dez arquivos aprovados**; sete casos de check-in/tradução rechecados após o ajuste de assinatura e tradução, sem novas falhas. Rodadas intermediárias sobrepõem casos e não foram somadas.
- Browser: sete cenários pessoais e regressão BodyMap; sete sociais mais um de entry/recovery_sent; dois de matriz management e seis de detalhes; dez gates finais root (nove mobile/exportação/contraste e um light/fallback), todos aprovados. Evidências e seleções exatas estão nos specs `mobile-polish*.spec.js`, `training-comparison.spec.js`, `modal-dismissal.spec.js` e `design-refinement.spec.js`. Matrizes são dirigidas, sem suíte indiscriminada.
- **ESLint completo aprovado**; arquivos finais alterados rechecados. **TypeScript aprovado** após corrigir a inferência de callback sem alterar sua semântica. **i18n aprovado:** 11 packs, 2133 chaves por pack, 1258 chamadas literais e 1324 exercícios pt-BR.
- **Um único build local `build:vercel` aprovado:** 2413 módulos; bundle principal322,47KB gzip; precache362 entradas/~22,79MB. Avisos conhecidos de import dinâmico de sheets e tempo de plugins, sem erro.
- **Mesmo dist aprovado no PWA offline:** reload totalmente offline recupera deadline ajustado, mantém referências/snapshots e conclui sem duplicar treino ou duração.

Limites: Chromium automatizado e fixtures não certificam teclado físico iOS/Android, Live Activities, share nativo real nem todos leitores de tela/traduções humanas. Viewport de teclado é simulado. Tema claro recebeu amostra de quatro telas e contraste de18 pares; não se declara matriz completa. Resultados intermediários vermelhos em diretórios antigos foram substituídos por rodadas finais identificadas, não tratados como aprovação.

### Rollout confirmado — 2026-12-12

Código final: **0a96e3b5107382c6b89530bc740372f47d54196e**, enviado à `feat/fpp-design-system-refinement`. Nenhum merge, force push ou alteração de main; main remota permanece `f191eadd2a4d8efb751f55fb8ce850abfbc7c9b6`. Workspace original mantém os dois hashes registrados na abertura. Capturas locais continuam fora dos commits.

Prévia **READY**, SHA confirmado: https://fit-pro-player-e6rfibbty-fabianoschmits-9996s-projects.vercel.app — `dpl_6U1hjYzP4otKN2yRLAQDRMh32zQq`. HTTP200 por acesso autenticado Vercel, proteção existente preservada.

Produção **READY**, mesmo SHA confirmado: https://www.fitpp.com.br — `dpl_3sxpS3cgaop1UMBicqVteh4NNWJV`, URL imutável https://fit-pro-player-69a9iduff-fabianoschmits-9996s-projects.vercel.app. Aliases www.fitpp.com.br/fitpp.com.br confirmados. Deploy de produção usa a configuração existente de produção; nenhuma variável ou migration alterada nesta rodada. Builds remotos naturais de preview/produção; um único build local final.

Smoke real após publicação: HTTP200; Home original com avatar decodificado e mensagem, sete dias do Plano, Evolução em duas colunas, Premium preto e 11 modelos no seletor. Zero erros JavaScript. Browser isolado, fixture local e todas requisições Supabase abortadas; nenhum login ou dado de usuário real. Capturas Home/compartilhamento e resultado em `output/mobile-review/release/`. SW HTTP200, precache presente e `Cache-Control: public, max-age=0, must-revalidate`. Limites de certificação acima permanecem explícitos. Commit posterior deste relatório contém somente documentação, sem novo código de aplicação.

## Compartilhamento com modelo único — 2026-12-12

Pedido posterior substitui a disponibilidade dos onze modelos: somente o Premium refinado permanece. Removidos registro dos dez modelos anteriores, renderer legado, exports alternativos, importações de seus temas/skins e seletor com navegação por toque/teclado/swipe. Modal abre diretamente a prévia principal com Fechar e Compartilhar; a imagem e o transporte permanecem os mesmos. CSS compartilhado necessário à composição foi conservado.

Validação: teste de ausência de seletor falhou antes da mudança e passou depois;15 testes unitários de resumo/exportação/ação aprovados; cinco cenários Chromium aprovados (320/390 e tela horizontal curta, swipe sem trocar modelo, elementos contidos e exportação PNG1080×1920 com sprite/BodyMap). ESLint dos arquivos alterados e TypeScript aprovados. Um build final aprovado:2410 módulos, bundle principal321,07KB gzip, precache362/~22,77MB. Sem alterações de backend ou Home.

Código publicado: `a79b5f14e2a35fc8924dc242c4971141d62f9277`. Prévia READY/HTTP200: https://fit-pro-player-ge5ehdxi9-fabianoschmits-9996s-projects.vercel.app (`dpl_CNTtxmTcvYxHCKWPbo55rTGNmhzz`). Produção READY, mesmo SHA: https://www.fitpp.com.br (`dpl_ALVCTLhgeKdbKNivdtwrq1F5m779`), aliases www/raiz confirmados. Smoke após publicação confirmou Premium preto sem tabs/seletor, Home original/avatar/mensagem, Plano e Evolução, HTTP200 e zero erros JavaScript; browser sintético isolado com Supabase bloqueado. Branch enviada, main preservada. Próximo commit contém somente este registro.
