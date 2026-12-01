# FPP — auditoria consolidada das implementações 01–06

Branch: `audit/fpp-final-readiness`. Bases: Live Timer `97bc5ab7d87ee972892b9e644f0a109ba91682d8`; revisão anterior `277334a36d6730a7d4c86001f7071a76129f19b6`. Na auditoria não houve publicação, migration nova ou escrita em dados de produção. A publicação web posteriormente autorizada está registrada ao final. Alterações locais do checkout original preservadas.

## Escopo efetivamente revisado

| Etapa | Contratos e evidências revisados | Resultado / limite |
|---|---|---|
| 01 BodyMap | training-comparison, training-dto, finish-workout e projeção persistida; snapshots original/ajustado, músculo histórico, aquecimento, entradas repetidas e metadados | Referência ajustada confirmada preservada; snapshot original não reconstruído a partir do plano atual. Exercícios repetidos continuam ocorrências independentes no snapshot; detecção de contexto agrega IDs e confere quantidade de ocorrências. Fluxo integrado validou a identidade dos snapshots. |
| 02 Resumo Semanal | weekly-progress-core/calendar/performance, use-weekly-history/clock, disponibilidade e integração da Home | Datas locais e intervalos exclusivos; deduplicação por ID/revisão; dados parciais suprimem ausência, comparação e recorde definitivo. Duração mantém durationMs, não inclui todo o tempo de parede. Agregação de contexto e ciclo verificada no navegador. |
| 03 Check-in | training-checkin/data/state/repository, componentes de resposta/compartilhamento, fila, tombstones e migração incremental | Resposta opcional posterior à gravação; referência ajustada impede falso desvio do Flex/Deload. Compartilhamento e notas separados. Conflitos isolam treinos, mantêm revisão local e exigem decisão explícita; escolha local não restaura consentimento. Contratos remotos conferidos sem consultar respostas reais. |
| 04 Professional Insights | motor, repositório, hook, invalidação de vínculo e RPCs | Dez tipos: sete por evidência disponível e três condicionais à cobertura comprovada. Escopo exclusivamente profissional, nunca todo histórico pessoal. Backend confere papel, vínculo ativo, consentimento e motivos atuais; fingerprints não recuperam motivos retirados. Leitura limitada/paginada, sem cache persistente profissional. Fluxo real autenticado continua pendente. |
| 05 Periodização | core, history/effectiveRoutine, revisão, hook/repositório, snapshots e RPCs finais | Datas inclusivas/exclusivas e pausas usam contrato equivalente; início efetivo exige confirmação. Blocos iniciados/calendário congelados; mudanças futuras versionadas e proposta profissional requer aceite. Ciclos consecutivos não equivalem a cumprimento de treinos. Locks por ID/operação/aluno e revisão no backend. Deload é prescrição própria antes do Flex. |
| 06 Live Timer | identidade/revisão, persistência, duração, ações, heartbeat, recuperação e propriedade entre abas | Correções anteriores mantidas. A proteção agora cobre o documento completo e sincronizadores. Resultados anteriores de reload PWA offline reutilizados; integrações nativas não certificadas em dispositivo. |

A revisão foi dos contratos e integrações acima, não uma declaração de cobertura exaustiva de todas as telas/contas/dispositivos.

## Problemas comprovados e correções

| Gravidade | Problema | Correção e evidência |
|---|---|---|
| P1 | Nova proprietária adotava somente active/deviceTimer e podia apagar outros domínios na próxima gravação. | Hidratação integral pelo leitor/migrador/normalizador oficial, sob lock e antes de liberar escrita. Histórico, rotinas, ciclos, check-ins, medições, filas e metadados vêm juntos do cache canônico. Comparação defensiva agora abrange toda a projeção persistida; flush explícito também respeita a verificação. Testes reproduziram a falha antes da correção. |
| P1 | Sincronizadores autenticados podiam iniciar na seguidora antes da autorização de escrita e ficar com bases/fila incompatíveis. | Estado inicial somente leitura; sincronização por domínio, check-ins, recuperação e outbox aguardam propriedade. Após transferência são recriados e releem o diário. Recuperador transitório antigo é descartado, sem apagar operações persistidas. Browser com transporte simulado confirmou inicialização e transferência sem leituras de preferências pela seguidora. |
| P2 | Outbox profissional podia reenviar indefinidamente evento cujo ACK local foi recusado. | update retorna resultado de persistência; fila para em falha de ACK/erro local e revalida propriedade antes/depois da RPC. Mantém evento pendente. Teste reproduziu dois envios antes da correção e confirmou um depois. |
| P2 | Leitura de envelope inválido podia remover cache sem propriedade de escrita. | Remoção condicionada à propriedade e ao mesmo conteúdo originalmente lido. Preparação inválida não libera escrita. |

Sem P0 ou P1 reproduzido ainda aberto no escopo revisado. Não houve alteração de fórmulas, snapshots históricos, prescrições, permissões, design ou funcionalidades novas.

## Segurança Supabase — somente metadados

Token do .env original confirmou acesso ao projeto **Fpp / bgqavxoxwgheloeubbpf**; credenciais não registradas. Histórico remoto confirma as cinco migrations:

- 202611250001_training_checkins_professional_insights
- 202611250002_professional_coverage_checkin_conflicts
- 202611250003_checkin_ended_share_rejection
- 202612010001_training_periodization
- 202612010002_periodization_effective_calendar

RLS habilitada nas sete tabelas novas (check-ins, compartilhamentos, operações, estados profissionais, ciclos, versões e operações de ciclo). Proprietário lê check-in/shares; operações/ciclos não possuem acesso direto de cliente, usando RPC. Nenhum grant direto anon/PUBLIC encontrado nessas tabelas. Funções SECURITY DEFINER usam search_path explícito; helpers internos não estão expostos a authenticated. As oito funções principais conferidas em produção têm corpo equivalente à última migration revisada. O wrapper de insights delega autorização à função interna, não ao frontend.

Políticas de account_preferences, account_snapshots, athlete_schedules e sessões continuam de proprietário. Vínculos/assignments são por participantes; execução profissional exige relação ativa. A política adicional active_account_required é RESTRICTIVE: não amplia acesso de outras contas. RPC profissional projeta somente escalar de fuso e motivos autorizados, sem preferências completas/notas privadas. Revogação filtra motivos e fingerprints na próxima consulta; encerramento de vínculo impede nova leitura. Cache profissional é somente memória e invalidado por conta, foco, refresh, offline e eventos de vínculo; não se afirma apagamento instantâneo de informação já recebida por uma tela aberta antes de nova invalidação/leitura.

Não foram acessadas linhas privadas, criadas contas ou executadas mutations em produção. As provas SQL de autorização anteriores foram reutilizadas; nenhuma migration foi aplicada nesta auditoria. Fluxo real Auth profissional/aluno não executado: falta ambiente Auth de teste autorizado e duas contas sintéticas vinculadas. A simulação de transporte abaixo não substitui essa prova.

## Integridade, concorrência e desempenho

O cache local é um documento único. Seguidoras não escrevem nem preferências isoladas; recebem hidratação integral em storage events. A nova proprietária prepara o estado antes de callbacks/gravações; não mescla motivos/notas nem elimina filas válidas. Registro de recuperação de sessão é relido do armazenamento dedicado ao recriar o recuperador. Revisões/operações dos domínios permanecem responsáveis pelos conflitos entre dispositivos.

Web Locks coordena versões atualizadas do app. Navegador sem Web Locks mantém fallback local sem exclusividade entre abas; uma PWA antiga que não respeite o lock não participa dessa garantia. A comparação integral reduz sobrescritas obsoletas, mas não é transação entre código arbitrário e localStorage. São limitações P2 conhecidas, não perdas de dados reproduzidas após a correção. Não se promete solução distribuída entre versões antigas/dispositivos.

Verificados carregamento lazy das páginas, ausência de consultas por série/segundo, coalescência do refresh por domínio, invalidação por conta e canais de revisão sem payload privado. Abas seguidoras deixam de duplicar sincronização de conta. Heartbeat sem sessão/timer continua desativado; relógio semanal agenda fronteira do dia, sem polling frequente. Service Worker não guarda respostas Supabase privadas; caches de mídia/runtime são limitados.

Achados não bloqueantes: **P2** precache de 376 entradas / ~56,87 MB (custo real de instalação offline); **P3** entrada principal ~1.145 kB / 316 kB gzip e import dinâmico de sheets sem separação efetiva por também ser estático. Não foram reorganizados assets/bundles nesta correção. Hook de ciclos pode consultar tanto no Shell quanto em telas que o utilizam; não foi quantificado impacto de egress em contas reais nem introduzido cache profissional persistente.

## Validação efetivamente executada nesta continuação

- **11 testes unitários direcionados aprovados:** 5 do contrato de escrita/transferência (2 novos) e 6 da outbox profissional (1 novo). Casos novos falharam antes das correções. Nenhuma suíte integral ou repetição dos 42 testes do Live Timer.
- **3 cenários Chromium mobile aprovados**, executados seletivamente: (1) treino convencional concluído na aba A, alterações de rotinas/ciclo/check-in/medições/filas/bases e nova gravação na B sem perda; (2) ciclo confirmado com Deload + Flex real reduzindo prescrição, timer +15/pular, conclusão, resposta privada, BodyMap e resumo semanal, sem duplicação e com snapshots idênticos; (3) boot autenticado e transferência com transporte Supabase sintético, isolando sincronização na proprietária. Cenário integrado verifica ausência de erro JS, temas claro/escuro e ausência de overflow mobile. Sem novas capturas/vídeos.
- Browser desta rodada usa servidor Vite, sem SW, e movimento reduzido para estabilizar transições. Ajustes de seletores/espera dos formulários foram necessários; não representam correções de regras do produto. Reload totalmente offline com SW real foi aprovado na revisão anterior e não foi repetido. Animações de toque, outros navegadores e dispositivos não foram certificados nesta rodada.
- ESLint nos arquivos alterados, TypeScript e i18n aprovados: 11 idiomas / 2.079 chaves, 1.194 referências traduzidas.
- **Um build:vercel local final aprovado**. Sem builds mobile/web adicionais. Build automático do commit final deve ser conferido na prévia Git.

## Pendências nativas reutilizadas

Android: diagnóstico anterior reproduziu falha Selector.open/NIO AF_UNIX no JBR 21.0.6 antes do javac; TCP IPv4/IPv6 funcionou. Não repetido, sem mudança de firewall/segurança ou instalação. Falta compilação em ambiente JDK funcional e teste em dispositivo.

iOS: target WidgetKit, embedding/dependência, atributos compartilhados, bridge, ActivityKit e apresentações Dynamic Island foram inspecionados estruturalmente na revisão anterior. Sem macOS/Xcode, signing, compilação e execução não comprovados. Controles externos continuam somente leitura. Publicação Vercel não habilita Live Activities em PWA.

## Recomendação e entrega

Recomenda-se revisão final da prévia para publicação **web**, com aceitação explícita das limitações de Auth real, versões antigas/sem Web Locks e desempenho documentadas. Não há aprovação de distribuição nativa nem afirmação de auditoria autenticada ponta a ponta. A ausência do ambiente sintético continua sendo a lacuna de validação profissional, não foi contornada com produção.

## Publicação web autorizada — 01/12/2026

- **Main:** `f191eadd2a4d8efb751f55fb8ce850abfbc7c9b6`, fast-forward de `e719c9bccc4780d6910ad49cf76ac698a157020a`, push confirmado. Contém as seis implementações e correções; nenhuma migration adicional.
- **Produção:** `dpl_6CLtEzDbXHHoKqrMkpdsV3KTsxN2`, branch main, target production, **READY**, SHA correspondente, aliasError:null. Domínio confirmado: https://www.fitpp.com.br. URL imutável: https://fit-pro-player-k2rbci2iq-fabianoschmits-9996s-projects.vercel.app.
- **PWA: PASS.** Um cenário Chromium com Service Workers reais e mesma origem local alternando os arquivos públicos da produção anterior pelo build final, sem limpar armazenamento. Histórico, rotinas e sessão iniciada na versão anterior preservados. No build novo, descanso ajustado para 105s foi recuperado após reload totalmente offline; reconexão sem duplicação e sem erros JS. O timer foi iniciado após atualizar: não se promete recuperar um timer transitório sem deadline persistido pela antiga versão 05.
- **Smoke em produção: PASS.** Visitante sintético isolado, Chromium mobile 390×844: Home/calendário, Plano, Ciclos de treino, início, descanso +15s, reload/recuperação, conclusão, check-in privado, Histórico, BodyMap e Resumo Semanal. Um único treino, zero erros críticos de JavaScript e zero respostas de assets com erro. API de dados bloqueada nesse contexto sintético; nenhum dado de usuário real ou conta autenticada utilizado.
- **Rollback registrado:** `dpl_AUDxJXfuxeCvvw4CcSpHstxGdj4t`, produção anterior e719c9b, https://fit-pro-player-h8i9i7abl-fabianoschmits-9996s-projects.vercel.app. Não necessário acionar. Dados e cinco migrations existentes preservados; nenhuma consulta/alteração SQL foi necessária nesta publicação.
- Build automático de produção aprovado. Sem builds locais, novas suítes ou investigações nativas nesta etapa. Nenhum erro de integridade encontrado nos dois cenários essenciais.
- Limitações aceitas permanecem: Auth real profissional/aluno pendente; compilação iOS/Android e dispositivos físicos pendentes; exclusividade limitada por Web Locks/versões antigas; otimização futura de bundles/precache. PWA suspensa não garante aviso exato e não oferece ActivityKit/Dynamic Island. Nenhuma distribuição App Store/Google Play.

Este adendo documental é mantido na branch de auditoria para registrar o resultado posterior sem alterar o SHA web revisado e publicado na main. Ciclo de desenvolvimento encerrado; nenhuma nova implementação iniciada.
