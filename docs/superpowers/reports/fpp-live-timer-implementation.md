# FPP Live Timer — implementação 06

## Arquitetura e recuperação

Reutiliza `useUI`, a sessão confirmada, a persistência privada por conta de `useStore`/Capacitor e os alarmes locais 2001/2002. Um registro local `deviceTimer` contém deadline, identidade do dispositivo/conta/sessão, revisão e referências de exercício/série. Não entra nos DTOs de treino nem nas preferências enviadas ao servidor. Nenhuma migration ou dependência foi adicionada.

Somente transições e ajustes são persistidos; ticks usam memória. A duração e a transição são gravadas juntas antes dos efeitos. Web Locks serializa operações entre abas, e revisões rejeitam ações antigas. A conclusão aguarda a contabilização do descanso. Troca de conta, descarte e substituição da sessão invalidam as superfícies anteriores. Callbacks de recuperação, conclusão e descanso zero também conferem o escopo após operações assíncronas; o teste de descanso zero cobre substituição da sessão antes da execução do callback.

Descanso válido recupera o mesmo deadline. Descanso expirado credita somente o intervalo elegível, sem reproduzir avisos perdidos. Referências da próxima série permitem retornar à posição confirmada, sem iniciar uma série. Exercício cronometrado recuperado exige segundos efetivamente realizados e confirmação; um crédito já persistido não é duplicado se o processo terminar antes de registrar a série. Callbacks não são serializados.

## Capacidades e comprovação

| Área | Implementado | Compilado | Testado em navegador | Testado em dispositivo | Pendente |
|---|---|---|---|---|---|
| Deadline, ajustes e recuperação PWA | Sim | Build Vercel | Chromium mobile + SW real, offline | Não | Validação física |
| Alertas PWA | Permissão, tag e abertura do treino | Web | Testes direcionados de integração | Não | Entrega depende da execução permitida pelo navegador |
| iOS Live Activity / Dynamic Island | Bridge, WidgetKit, apresentações compacta/mínima/expandida | Não | Não aplicável | Não | macOS/Xcode, signing e dispositivo iOS 16.2+ |
| Android notificação regressiva | NotificationCompat, timeout nativo, acesso ao treino | Bloqueado antes do javac | Não aplicável | Não | Gradle/ambiente e dispositivo Android 8+ |
| Controles externos | Somente leitura + abrir treino | Conforme linhas acima | Não aplicável | Não | Ajustes continuam no aplicativo |

`LiveTimerPlugin.java` e registro em `MainActivity` adicionam a superfície Android 2003, silenciosa, sem serviço em primeiro plano. O aviso sonoro continua no plugin existente. No iOS, `LiveTimerAttributes.swift`, `LiveTimerPlugin.swift`, `LiveTimerWidget/`, storyboard, Info.plist e target/embedding no projeto Xcode compõem a integração. O mínimo do app permanece iOS 14; a extensão exige 16.2. Não há App Group ou ações que alterem séries na tela bloqueada.

Exibição nativa é opcional e começa desativada; detalhes do exercício também começam desativados. O payload nativo não contém conta, autenticação ou check-ins. As permissões Android existentes são preservadas; nenhuma permissão de alarme exato é solicitada automaticamente. A interface informa possível atraso quando esse acesso está desativado. O iOS declara `NSSupportsLiveActivities` e recebe textos localizados do aplicativo.

## Verificações realizadas

- 12 testes novos do motor: deadlines, ajustes, recuperação, isolamento, contabilização, revisão, concorrência, falha de persistência e exclusão da sincronização remota.
- 30 casos existentes diretamente afetados aprovados: 4 selecionados de notificações nativas, 13 de integração de alertas e 13 selecionados de execução/duração. Filtros `-t` deixam os demais casos fora da execução; nenhum skip foi adicionado. O caso de confirmação recuperada também verifica desmontagem do callback e ausência de crédito duplicado.
- Um cenário Chromium mobile no build com Service Worker real: treino sintético, primeira série, +15 s, rede completamente desativada, reload, recuperação do timer e snapshots, pular, próxima série, conclusão e reconexão sem duplicação. Sem erros de JavaScript. A primeira tentativa encontrou um seletor antigo da confirmação de peso; o seletor foi corrigido e o cenário passou.
- ESLint dos arquivos alterados, TypeScript e i18n aprovados (11 idiomas, 2.078 chaves). `npm run build:vercel` final aprovado; houve recompilação após correções direcionadas.
- XML nativo e referências do target WidgetKit verificados estruturalmente. Isso não equivale a compilação nativa.
- Compilação Android tentada com JDK/SDK existentes, também sem daemon: Gradle falhou antes do javac com `java.io.IOException: Unable to establish loopback connection`. Nenhuma ferramenta pesada foi instalada. iOS não foi compilado: ambiente Windows, sem Xcode.

## Limitações

PWA não garante aviso exato com JavaScript suspenso e não oferece Live Activities. O sistema operacional pode manter uma Live Activity em zero até autorizar reconciliação/encerramento; não há APNs remota. Agendamento nativo indica responsabilidade de entrega, não comprovação de notificação recebida. Não houve teste em aparelho físico ou emulador.

Mudanças significativas do relógio durante o processo são tratadas conservadoramente com referência monotônica; após encerramento do processo não existe uma fonte externa para comprovar mudanças no relógio do dispositivo. Web Locks fornece a exclusão entre abas nas plataformas compatíveis; navegadores antigos sem essa API permanecem limitados à serialização da instância e validação de revisões.

## Git e prévia

Branch: `feat/fpp-live-timer`, baseada em `e719c9bccc4780d6910ad49cf76ac698a157020a`. Commit inicial de implementação: `73f0db72201a4b246ca0480289402392e3fb6d89`. A versão final inclui a guarda assíncrona de escopo no HEAD da branch; o hash final é informado na entrega.

Prévia do código: https://fit-pro-player-4jrjrj4l4-fabianoschmits-9996s-projects.vercel.app — **READY**, deployment `dpl_EfMtCAn5bjvxB1CqoVNU5MvQnke5`, confirmado pela API Vercel para a branch e o commit acima. O alias da branch acompanha também o commit posterior deste relatório: https://fit-pro-player-git-feat-fp-08b5d3-fabianoschmits-9996s-projects.vercel.app.

 Main, produção, banco, certificados e contas de distribuição não foram alterados.
