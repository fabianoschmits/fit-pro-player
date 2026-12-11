# FPP — design system definitivo

Data: 2026-12-01. **Planejamento; nenhuma alteração de produto autorizada nesta etapa.** Base: `main` remota `f191eadd2a4d8efb751f55fb8ce850abfbc7c9b6`, confirmada com `git ls-remote`. Destino futuro: `feat/fpp-design-system-refinement`.

Este manual decide a linguagem compartilhada. Particularidades e evidências ficam no [inventário](../plans/fpp-screen-inventory.md); execução e contratos, no [plano](../plans/fpp-design-system-refinement.md). Referências visuais mencionadas no pedido não estavam anexadas nesta sessão; seguir a hierarquia descrita, sem alegar comparação visual.

## DS-01 — identidade e propriedade dos estilos

Aplicativo de treino comercial, móvel, com fundo preto, superfícies discretas, métricas legíveis e poucas ações simultâneas. Preservar React, CSS próprio, Framer Motion, `Icon`, componentes e motores existentes. Não adicionar biblioteca de UI, fonte, gráficos, assets ou animação.

Responsabilidades definitivas:

| Arquivo | Responsabilidade futura |
|---|---|
| `frontend/src/index.css` | Única definição dos tokens, reset, tipografia, controles básicos, shell, header, lista, sheet e timer. Substituir regras antigas conflitantes no local; não acrescentar outra camada de correções ao final. |
| `frontend/src/fpp-ui-foundations.css` | Composição: grupos de ações, formulários, fluxo de seções e avisos. Aliases `--fpp-ui-*` apontam aos tokens canônicos; não definem outra geometria. |
| `frontend/src/motion-feedback.css` | Feedback compartilhado de ação/estado. Não altera medidas dos controles. |
| `frontend/src/professional.css` | Prescrição, vínculos e conteúdo profissional. Remover daqui definições concorrentes de controles/layout compartilhados. |
| `frontend/src/management-workspace.css` | Responsividade e composição de `ManagementLayout`; utiliza os mesmos controles e superfícies. |
| CSS específico de tela | Somente particularidades da família; não redefinir tokens globais nem seletores genéricos sem escopo. |

Manter ordem dos imports de `main.jsx` durante a migração, eliminando conflitos nas regras proprietárias. Não introduzir `@layer` parcialmente sobre CSS legado: regras fora de layer continuariam vencendo. Inline é permitido apenas para valores calculados — progresso, proporção de blocos, coordenadas de gesto, cores semânticas de dados e variáveis de gráficos. Dimensões, cores de interface, margens e alinhamentos estáticos passam a classes locais.

Desativar imagens de cenário nas telas operacionais de treino, evolução, gestão, conta e comunidade; a superfície principal deve resultar em `--bg`. Preservar sprites, BodyMap, fotografias e imagens de publicações. Não apagar os arquivos de cenário nem reorganizar o catálogo/precache nesta entrega; retirar os preloads globais de cenários que deixarem de ser usados. Landing e experimentos conservam suas identidades, com controles acessíveis.

## DS-02 — cores e contraste

Preservar os nomes dos tokens solicitados. Valores definitivos:

| Token | Escuro | Claro |
|---|---|---|
| `--bg` | `#000000` | `#eef2f6` |
| `--bg-el` | `#0e0e10` | `#f6f8fb` |
| `--surface` | `#1c1c1e` | `#ffffff` |
| `--surface-2` | `#2c2c2e` | `#e2e8f0` |
| `--surface-3` | `#3a3a3c` | `#cbd5e1` |
| `--label` | `#ffffff` | `#0f172a` |
| `--label-2` | `#b8b8c2` | `#475569` |
| `--label-3` | `#b0b0ba` | `#526174` |
| `--sep` | `#4b4b50` | `#c1cad6` |
| `--sep-op` | `rgba(255,255,255,.12)` | `rgba(15,23,42,.10)` |
| `--surface-border` | `rgba(255,255,255,.08)` | `rgba(15,23,42,.08)` |
| `--acc`, padrão | `#0F8B8D` | `#0F8B8D` |
| `--acc-2`, padrão | `#0a6466` | `#0a6466` |
| `--on-acc`, padrão | `#000000` | `#000000` |

`--sep-op` e `--surface-border` são separadores decorativos; campos cuja identificação depende da borda usam `--control-border`: `#8e8e98` no escuro e `#64748b` no claro. `--label-4` permanece apenas para decoração/disabled, nunca informação necessária.

Manter IDs de preferência e paletas existentes de `ACCENTS`/`data-accent`, inclusive o ID legado `lime`, que já significa teal padrão. Não renomear a preferência persistida nem substituir escolhas do usuário. `--acc-soft` = mistura de 12% de `--acc` com a superfície; `--acc-line` = 38%. Nenhum hexadecimal teal em um botão específico.

Contraste do preenchimento padrão: branco sobre `#0F8B8D` resulta aproximadamente **4,12:1**, insuficiente para texto normal; preto resulta **5,10:1**. Portanto usar preto no primário padrão. Para os accents existentes, `--on-acc` é preto em todos os accents escuros; no claro, branco somente em `violet`, `pink` e `red`, preto nos demais. Confirmar os pares efetivamente renderizados na validação futura.

Adicionar `--acc-text` para links/texto pequeno: no escuro, misturar 35% de branco ao accent; no claro usar `--label` e sublinhado/indicador de accent. `--focus-ring` usa `--acc-text` no escuro e `--label` no claro. O accent bruto continua em preenchimentos, progresso, seleção e gráficos. Pressionar primário aplica overlay preto de 4%; não trocar seu preenchimento por `--acc-2` mantendo automaticamente o mesmo foreground. Não depender de cor para comunicar estado.

| Estado | Token | Escuro | Claro | Aplicação |
|---|---|---|---|---|
| Erro/destruição | `--status-error` | `#ff6961` | `#b91c1c` | Mensagem e ação destrutiva; não decoração. |
| Sucesso | `--status-success` | `#63d6b0` | `#166534` | Confirmação acompanhada de texto/ícone. Independente do accent. |
| Atenção | `--status-warning` | `#f4bf62` | `#92400e` | Conflito, dado incompleto, confirmação pendente. |
| Informação/neutro | `--status-info` | `#b8c4d4` | `#475569` | Offline, leitura, aguardando sincronização. |

Fundo semântico: 10% do token sobre `--surface`; texto no token, demais textos em `--label`. Na confirmação destrutiva preenchida, usar `--status-error` com `--on-error=#000000` no escuro e `#ffffff` no claro. `--red` e demais cores de domínio existentes não são apagadas: gráficos anatômicos, esforço e legenda mantêm suas escalas oficiais. Não converter o mapa muscular inteiro para teal nem mudar significado dos dados.

## DS-03 — tipografia, números e nomenclatura

Fonte oficial é a pilha existente: `-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'SF Pro Display', 'Segoe UI', Roboto, system-ui, sans-serif`. Nenhum download de fonte.

| Papel | Tamanho / entrelinha | Peso |
|---|---|---|
| Página mobile / desktop | 24/29 px / 28/34 px | 700 |
| Título secundário | 22/28 px | 650 |
| Seção | 18/24 px | 650 |
| Subtítulo de grupo | 16/22 px | 600 |
| Corpo | 16/24 px | 400 |
| Linha compacta | 14/20 px | 400; título 600 |
| Auxiliar | 13/18 px | 400 |
| Legenda | 12/16 px | 400 |
| Métrica principal / secundária | 32/36 px / 28/32 px | 700 |
| Timer flutuante | 28/32 px | 700 |

Aliar `.t-title`, `.t-title2`, `.t-head`, `.t-body`, `.t-foot`, `.t-cap` a esta escala; `.t-large` fica para métrica. Inputs, inclusive numéricos, têm **16 px**, evitando zoom do iOS. Não reduzir texto para acomodar traduções. `font-variant-numeric: tabular-nums` em números, cargas, repetições, séries, duração, tabelas e métricas. Unidade permanece próxima do valor e menor, sem separar semanticamente o anúncio.

Português consistente: “Início”, “Plano”, “Treinar”/“Retomar”, “Evolução”, “Biblioteca”, “Modelos”, “Alunos”, “Acompanhamento”, “Ciclos”, “Check-in de treino”, “Rascunho”, “Aguarda aceite”, “Em uso”, “Histórico”, “Agora não”. Ação “Remover” retira associação; “Excluir” elimina entidade autorizada; “Arquivar” só organiza visibilidade. Títulos em sentence case, sem caixa alta decorativa.

## DS-04 — espaçamento, geometria e elevação

Escala única: `--space-1..7` = **4, 8, 12, 16, 20, 24, 32 px**. `--pad=16px`, `--control-min=44px`. Distância entre label/campo/ajuda: 8 px; campos: 16 px; seções: 24 px; blocos de uma seção: 12 px; conteúdo de card: 16 px; linha: 12 px vertical/16 px horizontal.

| Elemento | Raio |
|---|---|
| Campo, botão, stepper, segmented | 10 px (`--r`) |
| Card, menu, dialog | 12 px (`--r-lg`, `--r-card`) |
| Sheet superior | 18 px (`--r-xl`) |
| Badge discreto | 6 px (`--r-sm`) |
| Avatar/switch | Circular/cápsula por função |

Aliases `--fpp-ui-control-radius` e `--fpp-ui-card-radius` passam a 10 e 12 px via tokens. Bordas de 1 px; separadores de lista podem usar `--hair=.5px`. Cards sem sombra no fluxo normal; menu/dialog usam `--toast-shadow` existente. Não criar gradientes ou brilho decorativo.

## DS-05 — controles e formulários

`ui.jsx` continua a fachada; `Button` continua alias de `FppPerformanceButton`. `NumField.jsx` e `Stepper.jsx` já são reexports, não duplicações de implementação. Não criar outra família de botão profissional ou administrativo; links de navegação continuam links.

| Controle | Regra |
|---|---|
| Primário (`variant="primary"`) | Preenchido em accent; 44 px, 48 px em submit principal de formulário; uma ação principal por região. |
| Secundário (`plain`) | Superfície secundária, texto principal, borda discreta; 44 px. |
| Terciário (`ghost`, acrescentar à API existente) | Transparente; texto de ação via `--acc-text`; 44 px. |
| Destrutivo (`danger`) | Texto/ícone semântico; preenchido vermelho apenas na confirmação final e com contraste próprio verificado. |
| Ícone | Caixa de 44×44 px, ícone 20 px; aparência menor pode usar desenho de 32–36 px dentro da mesma caixa. |
| Compacto (`sm`) | Mantém alvo mínimo de 44 px; apenas padding horizontal/texto mudam. |
| Loading | Trava só durante operação real; indicador após 220 ms evita flash. Não aumenta largura. |
| Disabled | Não interativo, explica pré-requisito no contexto; não usado como único indicador de erro. |
| Sucesso/erro | Estado real do callback; mensagem acessível. Falha preserva formulário e oferece tentativa. Sucesso visual não segura a operação/navegação. |

Não aguardar animação para chamar `onClick`, `onAction`, submit ou `onSuccess`. Preservar o lock contra clique duplo da operação, inclusive sem rerender; eliminar a fase de atraso de `useFppActivation` e a espera de confirmação de `useFppAction`. `intent="quick"` continua compatível e imediato para treino/timer. Não modificar a ordem de persistência por causa do feedback.

`ActionGroup`: largura natural, gap 8/12 px, wrap. `equal` somente para duas decisões equivalentes; nunca botões gigantes empilhados para editar/duplicar/remover. Largura total reservada ao submit de um fluxo mobile e a linhas de seleção, não a toda ação.

Todos os campos usam label persistente associado por `id`/`htmlFor`, ajuda/erro em `aria-describedby`, `aria-invalid` na falha e erro junto ao campo. Placeholder não substitui label. Campo padrão 44 px; textarea mínimo 96 px e expansível. `SearchField` utiliza `type=search`, label acessível e limpar com alvo 44 px. Manter `NumberField` como texto com `inputMode=decimal/numeric`, vírgula e draft parcial; não voltar a `type=number`. Email, senha, telefone e autocomplete preservam seus teclados/autofill apropriados.

`Stepper`: diminuir/aumentar 44 px cada, entrada central flexível e limites explícitos. `Switch`: desenho existente de 51×31 dentro de alvo 51×44; label externa clicável sem botão aninhado. `Check`: desenho 24 px dentro de alvo 44 px. `Segmented`: grupo de botões com nome e `aria-pressed`, altura mínima 44 px, 2–3 escolhas; para mais escolhas usar seletor/busca ou trilha horizontal local. Não comprimir sete rótulos em 320 px. `SelectRow` abre o sheet compartilhado; preservar semântica de seleção e retorno de foco. Opções curtas podem conservar select nativo já existente, com estilo e label do DS, sem novo componente paralelo.

Rascunhos: editores mantêm seu draft atual e o bloqueador existente de atualização `acquireUpdateBlocker`. Para formulários que ainda perdem conteúdo, um único adaptador `useFormDraft` guarda draft **em memória**, chaveado por conta/rota/entidade, em `useUI`, com limpeza na troca de scope/logout. Voltar/navegação interna conserva o draft; retornar oferece “Continuar edição”/“Descartar”. Cancelar/fechar com dirty pede confirmação. `beforeunload` protege recarga/fechamento; nenhum storage adicional de notas, mensagens ou imagens privadas. Salvar limpa draft somente após confirmação de durabilidade. Não migrar o Router para obter blockers.

## DS-06 — headers e navegação

`AppHeader` é o cabeçalho de todas as telas operacionais. Altura mínima visual **52 px**, sem safe area própria quando dentro do shell. Título alinhado à esquerda; duas linhas permitidas sem corte de informação. Ícones de voltar/mais: 44 px. Subtítulo extenso fica no conteúdo. Uma ação principal; ações secundárias em menu de três pontos com `ActionMenu` compartilhado na fachada `ui.jsx`.

| Família | Composição |
|---|---|
| Principal | Título, uma ação contextual; sem voltar. Home usa identidade compacta como seu único header. |
| Secundária | Voltar ao pai, título e uma ação; retorno com filtros/search/scroll anteriores. |
| Editor | Voltar/cancelar, título, Salvar; status e etapas ficam abaixo. |
| Profissional/aluno | Mesmo `AppHeader`; no mobile ocultar topbar de marca e navegação lateral horizontal redundante. Desktop ≥960 mantém topbar e sidebar. |
| Chat | Voltar à caixa, identidade, menu; header e compositor pertencem ao fullscreen do chat. |
| Treino | Nome compacto, progresso de exercícios/séries, menu; CTA real junto à série, não no header. |
| Console | `ConsoleLayout` preserva sidebar/topbar desktop; no mobile uma linha com menu, título e ação. Sem TabBar do app. |

`ProfileHeader`: avatar 40 px, nome até duas linhas e acesso a `/personal-data`; data na Home logo abaixo. Peso/IMC/meta saem do hero: ficam numa linha “Peso e meta” da Home que abre peso/meta/IMC existentes, e completos em `/progress/weight` e `/personal-data`. Motivação, se habilitada, ocupa uma linha auxiliar expansível após o treino de hoje; sem balão ou rotação automática. Preferência “off” respeitada. Não eliminar cálculos nem edição.

Uma única `TabBar`, contextual, com o comportamento de posição salvo existente. Em gestão mobile ela deve voltar a aparecer; remover o ocultamento global por `:has(.management-layout)` e limitá-lo ao desktop com sidebar. Nenhuma barra inferior extra para ciclos, BodyMap, fotos ou editores. Com treino ativo, uma ação Retomar visível leva a `/workout` em um toque, preservando o item da tela atual. Chat, console e gestão desktop sem dock mostram Retomar diretamente no header/topbar quando há sessão ativa; ações menos frequentes passam ao menu. O compositor do chat fica livre de navegação inferior.

Classificação exata e composição dos itens ficam na tarefa B-02; princípio obrigatório: rotas filhas herdam contexto do pai, nunca Home por omissão. `/plan/periodization` = treino/Plano; insights e ciclos profissionais têm item próprio; plano e ciclo do aluno = contexto daquele aluno. Convites públicos, onboarding e páginas legais públicas não mostram navegação de conta logada.

## DS-07 — cards, listas, ícones e gráficos

`Section`/`Row` são o padrão de coleções homogêneas: configurações, exercícios, alunos, convites, chamados, histórico e materiais. Uma superfície agrupada com divisores, sem um card por linha. `ManagementPanel` passa a suportar a mesma composição de seção; `ManagementEmpty` e `ManagementStatus` usam os estados deste manual. Não aninhar card dentro de card só para criar espaçamento.

Cards ficam no treino de hoje, numa análise/gráfico independente, numa prévia de plano, no resumo de conclusão e em conteúdo visual social. Quatro métricas podem dividir uma única superfície em duas colunas; não exigem quatro cards. Em tabelas desktop, manter cabeçalhos, colunas e ações por linha; no mobile usar lista e detalhe, sem esconder dados essenciais.

`Icon.jsx`: viewBox 24, traço `--icon-stroke=1.7`, `currentColor`; 16 px em metadados, 20 px em controles, 24 px na navegação. Não usar emoji como controle e não alterar o catálogo de ícones/sprites. `NavigationIcon` pode permanecer como adaptador, com movimento reduzido e sem animações simultâneas redundantes.

Reutilizar `LineChart`, `Heatmap`, `BodyMap` e gráficos semanais/console. Métrica sem evidência mostra “Sem dados”, nunca zero fictício. Dados parciais têm estado textual. Uma unidade/escala/legenda por gráfico; preservar fórmulas, cores anatômicas, datas locais e normalização de unidades. Gráfico precisa de resumo textual e controles acessíveis, sem carregar biblioteca nova.

## DS-08 — sheets, menus e estados

`Modals` + `useUI.openSheet` continuam o host de sheets. `Dialog` continua confirmação/detalhe pontual em portal; os dois compartilham `useDialogFocus`, tokens, política de fechamento e scroll. Não unificar reescrevendo a pilha de histórico já validada.

Sheet mobile: topo com handle decorativo, título 20 px, fechar 44 px; padding 16 px; conteúdo rolável; rodapé com uma ação principal e uma secundária. Máximo = menor entre 90dvh e altura do viewport visual menos safe top/16 px. Desktop: largura máxima 640 px; confirmação curta, máximo 400 px. Teclado usa `visualViewport`, sem somar safe area duas vezes. O rodapé fica dentro da superfície rolável ou sticky interno; nunca fixo na página atrás do sheet.

Usar sheet para escolher exercício, motivo, filtro, configuração curta e check-in opcional; menu para ações de entidade; dialog para confirmação destrutiva/conflito. Editor de rotina, plano, modelo, ciclo, perfil extenso e chamado novo são página/etapas existentes. Nenhum editor extenso novo em modal.

Backdrop, Escape, gesto, botão fechar e Voltar do sistema passam pela **mesma decisão de fechamento**. Não basta proteger o botão Cancelar: `closeSheet`, `closeAll` e gesto precisam respeitar dirty/locked. Confirmação de descarte não descarta até a escolha explícita; concluir operação real libera o lock. Apenas a camada superior recebe foco/interação, devolvendo foco ao acionador. Arrasto começa no handle/cabeçalho, não em campos ou texto selecionável. Topo tem nome acessível e handle não finge ser botão.

Estados reutilizados: `FppSkeleton`, `FppSpinner`, `FppProgress`, `FppActionFeedback`, `FppToast`/`Toast`, `ManagementEmpty`, `ManagementStatus`, `ErrorBoundary`, `AppStatus`. Loading inicial reserva layout; atualização conserva conteúdo. Vazio informa causa e uma ação autorizada; erro preserva dados e oferece retry; offline distingue leitura disponível, fila pendente e ação remota indisponível; somente leitura explica por que e bloqueia mutação. Não mostrar sincronização persistente como sucesso definitivo nem apresentar dado privado após mudança de conta. Alertas críticos não dependem de toast temporário.

## DS-09 — movimento

Usar somente CSS, Framer Motion e infraestrutura já instalada. Easing de entrada `cubic-bezier(.32,.72,0,1)`; saída `cubic-bezier(.4,0,1,1)`. Tokens: `--fast=160ms`, `--med=200ms`, `--page=180ms`.

| Interação | Duração e efeito |
|---|---|
| Página | Opacidade 180 ms; preservar `PageTransition` sem transform no ancestral de fixed. Chat não recebe fade global. |
| Inserção de bloco | Opacidade + deslocamento 4 px, 180 ms; sem cascata em toda lista. |
| Remoção/reordenação | Saída 120 ms; layout local 180 ms; botões de mover também disponíveis. |
| Expansão | 180 ms no wrapper local; conteúdo/foco ficam coerentes com `aria-expanded`. |
| Filtro | Resultados atualizam imediatamente, fade único 140 ms; seleção não aguarda. |
| Sheet | Entrada 200 ms; saída 140 ms; deslocamento local de até 8 px, sem animação longa desde fora do viewport. |
| Toque | Até 100 ms, escala máxima de redução .98; teclado sem escala/espera. |
| Timer | Dígitos atualizam diretamente; progresso 160 ms; sem piscar/pulsar a cada segundo. |
| Gráfico | Atualização 180 ms somente na série afetada; sem reconstrução animada geral. |
| Confirmação | Ícone/opacidade 160 ms; não adia callback nem navegação. |

Não animar cada linha de busca, série registrada ou mensagem de chat. Proibir blur de texto, animação em loop decorativa, stagger global, morph+entrada+pulso no mesmo item e `transition:all`. `AnimatedDetails` e `Section` devem seguir a mesma duração, sem seus atuais waits independentes de 240 ms. `prefers-reduced-motion` remove deslocamento/escala e usa estado final imediato; progresso/loading permanecem compreensíveis em texto. Animação de lançamento existente fica fora da refatoração estética: não alterar boot/recuperação para uniformizar sua duração.

## DS-10 — shell, mobile e acessibilidade

Um proprietário por inset: `--sat`/`--sab` continuam calculados pela infraestrutura existente de PWA/nativo; corrigir soma de consumidores, sem recalibrar o detector de plataforma por suposição. Shell operacional aplica topo `--sat + 16px`, laterais 16 px e rodapé `--nav-reserve + --sab + 16px`. `--nav-reserve` = 68 px abaixo de 768, 52 px a partir de 768, zero quando dock ausente. Filhos `.narrow` não acrescentam outra margem lateral. Gestão usa laterais do próprio shell interno e zera as externas, explicitamente. Chat/landing/onboarding/console possuem shell dedicado e não herdam padding do app comum.

Quando timer de descanso aparece, conteúdo reserva sua altura efetiva mais 12 px; timer fica 12 px acima de dock + safe bottom, ou acima da base segura sem dock. Medir altura real para nomes longos, sem constante mágica. Sheet cobre timer/dock e mantém a contagem; teclado oculta/recolhe apenas a apresentação flutuante do timer, sem pausar ou recriar temporizador. Ordem de camadas: conteúdo 0; sticky/header 20; dock 50; timer 60; backdrop/sheet 100; popover do sheet 120; toast 140. Modal de consentimento/launch pode conservar isolamento específico superior, sem competir com editor aberto.

| Largura | Regra obrigatória |
|---|---|
| 320 px | Conteúdo útil 288 px; header com voltar+título+uma ação; métricas 2×2; formulários uma coluna; botões secundários em menu. |
| 360 px | Mesmo contrato; não usar wrap como justificativa para três CTAs empilhados. |
| 390 px | Padrão de revisão mobile; gráficos/BodyMap ocupam largura útil; controles acessíveis sem scroll horizontal da página. |
| 430 px | Sem aumento de header/hero; aproveitar largura para rótulos, não mais cards. |
| 768–959 px | Conteúdo central 720 px para análises; duas colunas somente para conteúdo independente. |
| ≥960 px | Gestão/console até 1200 px com sidebar 224 px; páginas comuns até 640 px; análises até 1080 px. |

Aplicar `min-width:0`, `minmax(0,1fr)`, quebra de texto e `max-width:100%`; overflow horizontal apenas em tabela/timeline/trilha explicitamente identificada. Não usar `overflow-x:clip` para esconder defeito. Preservar 200% de zoom, teclado iOS, orientação e safe areas. Edição multiline não pode deslocar compositor ou dock sobre o campo.

Contraste WCAG AA: texto normal ≥4,5:1, grande ≥3:1, controles/foco ≥3:1. Foco visível de 2 px com offset 3 px; label, nome e estado acessíveis para todo controle. Alvo de toque ≥44×44 px. Uma hierarquia h1→h2→h3, ordem DOM lógica, erro anunciado e foco levado ao primeiro campo inválido após submit. Não criar botões aninhados nem linha clicável com switch dentro de outro botão.

Preservar todos os idiomas realmente expostos. O código contém **12 códigos em `LANGS`: pt, en, de, es, fr, it, pl, tr, ru, zh, ko, hi**; o número histórico de 11 corresponde aos dicionários traduzidos além do inglês de origem. Não retirar idioma para coincidir com o número do briefing. Novas strings passam por `t()` e pelos catálogos/checkers existentes. Usar `dateLocale`, `fmtNum`, unidades e singular/plural; corrigir hardcodes comprovados, incluindo IMC em `App.jsx`, rótulos do dock e “Semanas 12–12”. Validar expansão de rótulos em alemão e português, sem esconder informação em reticências essenciais.

## DS-11 — contratos invioláveis

Preservar [auditoria consolidada anterior](../reports/fpp-final-audit.md): Web Locks, hidratação integral ao transferir propriedade, cache por conta, filas/ACK, revisão e idempotência, consentimento, RLS, snapshots original/ajustado/realizado, motores de treino/Flex/Deload/ciclos, datas locais, disponibilidade parcial e recuperação offline. O DS não autoriza reescrever esses mecanismos.

Precache de **56,87 MB** e entrada principal de aproximadamente **316 KB gzip** são referências históricas, não medições desta etapa. Não adicionar polling por segundo/série, cache profissional persistente ou consulta por card. Estado de UI não vira evidência clínica/de treino nem concede permissão. Integração PWA não certifica Android ou iOS Live Activities.

## Exceção aprovada — Home
Em 2026-12-07, o usuário determinou preservar a tela inicial como estava. Home e ProfileHeader mantêm avatar grande, informações pessoais, metas/IMC e mensagens motivacionais no topo, ordem e calendário originais, incluindo preferência de mensagens. A identidade compacta não se aplica à Home. Demais telas continuam seguindo este manual.
