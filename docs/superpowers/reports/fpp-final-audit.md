# FPP — auditoria final direcionada

Base: `feat/fpp-live-timer`, `97bc5ab7d87ee972892b9e644f0a109ba91682d8`.
Branch: `audit/fpp-final-readiness`. Implementações anteriores preservadas; sem publicação, migrations ou alterações na main.

## Correções
- stopRest/stopWork validam identidade e revisão antes de qualquer limpeza ou cancelamento. Cancelamento válido de timer finalizado também passa pelo commit idempotente.
- Uma aba mantém o Web Lock de propriedade durante sua conexão. Todas as gravações do cache compartilhado, inclusive normalização de leitura e preferências, respeitam essa propriedade. Operações de recuperação/conclusão/início também são bloqueadas nas seguidoras. Antes de gravar sessão, o proprietário compara o estado persistido para rejeitar estado obsoleto.
- Abas seguidoras exibem aviso e ficam somente leitura; recebem o estado canônico e assumem após fechamento da proprietária. Callbacks e efeitos de conclusão ficam na proprietária. Não basta bloquear somente comandos de timer.
- Heartbeat existe somente com sessão e timer válido em execução; estado vazio não provoca renderizações por segundo.
- Controles nativos externos continuam somente leitura.

## Evidências
- 6 testes unitários direcionados aprovados: ações antigas de descanso/exercício, heartbeat ocioso, escrita seguidora, escrita obsoleta e transferência de propriedade. Os 10 casos existentes fora do filtro não foram executados; nenhum skip acrescentado.
- 2 fluxos Chromium mobile com build PWA/Service Worker real aprovados: reload totalmente offline; duas abas com ajuste, transferência de controle, séries e duração preservadas.
- ESLint dos arquivos alterados, TypeScript e check:i18n aprovados (11 idiomas).
- build:vercel aprovado. A revisão final remove apenas uma limpeza duplicada já protegida; build automático da prévia valida o commit final.

## Android
JBR 21.0.6: conexões TCP IPv4/IPv6 de loopback passam. Pipe.open passa; Selector.open reproduz o IOException antes de compilar o app, com causa `UnixDomainSockets.connect0: Invalid argument: connect`. O Gradle falha no mesmo seletor durante transporte do daemon. Alterar apenas o provider do seletor no processo não resolveu. Evidência aponta para NIO/AF_UNIX do JBR no ambiente Windows/executor, não para bloqueio genérico TCP ou código do app. Para distinguir host de executor é necessário repetir o pequeno probe fora do executor ou em JDK existente compatível. Firewall e segurança não alterados; nenhuma ferramenta instalada. Android não compilado nem testado em dispositivo.

## iOS
Inspeção estrutural confirmou target WidgetKit, dependência do app, embedding da extensão, atributos compartilhados, bridge Capacitor e configuração Live Activities. Plists válidos; app mantém mínimo iOS 14 e extensão usa 16.2. Código contém tela bloqueada e apresentações Dynamic Island. Sem App Intents de mutação. Windows sem Xcode: compilação, signing e execução em dispositivo continuam pendentes; inspeção não comprova runtime.

## Validação autenticada 04/05
Token do .env original confirmou acesso ao projeto Fpp `bgqavxoxwgheloeubbpf`, exclusivamente produção. Nenhum projeto FPP de teste autorizado ou credenciais sintéticas encontrados; Auth local nas portas 54321/54323 indisponível. Nenhuma conta real utilizada e nenhum dado de produção modificado. Fluxo autenticado permanece pendente. Recurso necessário: ambiente Supabase Auth de teste autorizado com schema 01–05 e contas sintéticas vinculadas de aluno/profissional, ou autorização para provisioná-las nesse ambiente. Testes SQL anteriores não equivalem a autenticação de navegador.

## Limitações e decisão
Garantia entre abas depende de Web Locks; navegador sem essa capacidade mantém fallback local sem garantia exclusiva entre abas. Aba proprietária suspensa conserva o lock; usuário deve fechá-la para transferir controle. Escritas de preferências de seguidoras são recusadas, evitando sobrescrita da sessão. Integrações nativas e fluxo autenticado pendentes impedem afirmar prontidão completa para publicação. Sem auditoria geral das implementações 01–05 e sem repetição das suítes completas.

Prévia e commit: consultar o commit desta branch e o deployment Git correspondente; referência verificável entregue na resposta final.
