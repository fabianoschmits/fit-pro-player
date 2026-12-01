# FPP Training Periodization — implementação 05

## Entrega e arquitetura

Base: main `261164a02012bd4e1bb5a9a1a56f02ac0b1350da`, contendo as etapas 01–04 e a integração semanal da Home. Branch: `feat/fpp-training-periodization`.

- Ciclos opcionais, modelos de 8/12 semanas, blocos configuráveis, cópia congelada de rotinas, descanso explícito, progressão manual/repetições/carga/volume, rascunho, agendamento, ativação, pausa, retomada, conclusão e cancelamento.
- Motor leve `training-periodization-core.js` compartilha a resolução com `history.js`, Home, calendário, Plano e início do treino. Intervalos locais de sete dias, início inclusivo/fim exclusivo, fuso congelado e pausas registradas. Overrides novos pertencem ao ciclo e bloco; os antigos não substituem a prescrição silenciosamente. Durante a pausa, vale o planejamento convencional.
- A sessão congela a rotina antes do Flex. Metadados versionados seguem pela recuperação, DTO, conclusão, histórico e execução profissional. Original, ajustado e realizado conservam seus contratos e fórmulas.
- Acesso em Plano → Ciclos de treino (`/plan/periodization`), dashboard profissional e planejamento/detalhes do aluno. Home recebe somente identificação contextual; BodyMap e resumo semanal reutilizam o contexto histórico.
- Revisões de bloco/ciclo: registros reais, execução ponderada do ajustado, duração conhecida, anatomia existente, desempenho comparável, recordes somente com histórico completo, motivos de check-in e avaliação opcional. Comparação de dois ciclos inclui totais, médias semanais, duração conhecida, execução, músculos normalizados por semana e cargas de exercícios comparáveis. Sugestões de revisão exigem evidência repetida e confirmação; não alteram cargas automaticamente.

## Persistência e segurança

Migration aditiva: `supabase/migrations/202612010001_training_periodization.sql`.

Cria `training_cycles`, `training_cycle_versions` imutáveis e `training_cycle_operations`; usa versões publicadas/assignments existentes, sem duplicar execuções nem armazenar ciclos nas preferências. RPCs `training_cycles_context` e `save_training_cycle` validam propriedade, vínculo, revisão esperada, operação idempotente, prescrições autorizadas, limites e calendário. RLS habilitada, tabelas sem acesso direto pelos clientes, funções com search_path explícito e grants mínimos.

Ativação/agendamento são serializados por aluno, com unicidade de ciclo em execução e impedimento de períodos confirmados sobrepostos. Blocos iniciados não mudam. Revisões são append-only, com autor/data/versão definidos pelo servidor. Alterações futuras profissionais ficam em versão pendente: o aluno continua com o plano confirmado até aceitar explicitamente. Encerramento do vínculo revoga acesso profissional, preservando o histórico do aluno.

O contexto profissional usa somente execuções autorizadas e motivos explicitamente compartilhados pelo contrato existente; observações privadas nunca entram na projeção. A evidência mínima de descanso/frequência planejados contextualiza os alertas existentes, sem desligar suas dez regras. Não há IA externa, dependências novas, notificações ou implementação 06.

## Offline e cobertura

Cache existente isolado por conta preserva ciclo, prescrição e sessão. Visitantes trabalham localmente; contas autenticadas podem consultar/executar o ciclo sincronizado e salvar rascunhos locais. Publicar/atribuir/ativar exige conexão e CAS. Não foi criada outra fila de sincronização. Resultados tardios são descartados após troca de conta. A interface profissional limpa os dados ao perder conexão ou invalidar o vínculo.

Revisões profissionais são explicitamente parciais: até 100 execuções autorizadas, planos de até 20 versões atribuídas e motivos compartilhados disponíveis na janela da RPC existente. Não representam o histórico pessoal completo, nem confirmam recordes históricos/aderência global. Sem cobertura, ausência de registros não vira conclusão definitiva.

## Validação efetivamente executada

- 16 testes novos de periodização; 20 testes do motor de desempenho afetado; 6 regressões pontuais de modos de plano e fingerprints: **42 testes distintos aprovados**, sem suíte integral.
- PostgreSQL descartável/PGlite: **1 cenário SQL, 15 statements**, com asserções de propriedade, outro usuário, vínculo, proposta/aceitação, CAS, idempotência, sobreposição, versões imutáveis, descanso explícito, progressão de volume, revisão e revogação. Nenhuma conexão de produção.
- **1 fluxo Chromium mobile aprovado**, visitante sintético: criar três blocos, associar plano, ativar, conferir Home, iniciar, registrar série offline, reconectar/recarregar, concluir sem duplicação e consultar revisão. Captura local: `frontend/test-results/training-periodization-per-67380-and-survives-session-reload-mobile-chromium/periodization-mobile.png` (não versionada).
- TypeScript aprovado; ESLint dos arquivos alterados aprovado; i18n aprovado nos 11 idiomas, 2.067 chaves por idioma.
- Build Vercel final aprovado. Precache gerado: 376 entradas, aproximadamente 56,85 MB. Sem alteração de estratégia de cache, novos sprites ou assets anatômicos. Chunks próprios da interface: cerca de 28 KB JS da tela, 4 KB JS profissional e 6 KB CSS, antes de gzip; sem comparação de baseline por build redundante.
- A revisão visual foi do fluxo mobile escuro. Não foram executadas suítes integrais, outros navegadores, build mobile ou auditoria geral. O reload foi após reconexão; cold reload sem rede/atualização de PWA instalada e fluxo profissional autenticado no navegador não foram comprovados nesta etapa. Temas usam os tokens existentes.

## Publicação para revisão

Migration preparada e validada somente no banco descartável; **não aplicada em produção**. A prévia autenticada depende dessa migration em ambiente de teste autorizado. A implantação futura deve aplicar a migration aditiva aprovada antes do frontend. As versões anteriores permanecem compatíveis.

Implementação enviada no commit `09bb7d18e2c93f373c75e5f065915e1c93ed8391`. Prévia criada: https://fit-pro-player-m95b0v2zb-fabianoschmits-9996s-projects.vercel.app (deployment `dpl_GShJMnAhnec2BoFbGgYXvAJk1bWD`, inicialmente BUILDING; estado final informado na entrega). Sem integração à main, publicação em produção ou alterações em DNS/configurações externas. As alterações locais preexistentes de `index.css`, `training-dto.js` e `output/` ficaram preservadas no checkout original.

## Correções finais da revisão de c021a33

- Ciclos agendados confirmados passam a ter estado efetivo em andamento pela data no fuso congelado, sem cron. Propostas não aceitas continuam inativas. Calendário e blocos iniciados ficam protegidos; IDs de blocos já iniciados são conservados nas revisões para que uma pausa não os libere para edição. A interface profissional considera a versão confirmada ao proteger blocos de uma proposta futura.
- O término exclusivo do período produz a indicação “Período do ciclo encerrado”, sem declarar treinos cumpridos ou alterar automaticamente o estado histórico para concluído. Ciclos consecutivos são permitidos. O lock por aluno e a verificação atômica de intervalos confirmados substituem a exclusividade baseada somente no status persistido.
- Fronteiras de pausa usam início inclusivo/fim exclusivo: pausa exatamente na transição adia o próximo início, sem estender o bloco anterior. Timeline, progresso, proteção SQL e evidências profissionais usam esse contrato. Pausas abertas projetam datas até o dia corrente e bloqueiam sobreposições futuras até confirmação da retomada.
- A criação agora obtém lock pelo identificador antes de consultar propriedade. Isso fecha a corrida entre primeiras inserções com o mesmo ID por atores diferentes; permanecem CAS, idempotência e lock por aluno. O teste SQL cobre propriedade e revisão antiga, mas não foi executado um teste com duas conexões PostgreSQL simultâneas.
- A interface distingue séries semanais previamente prescritas de carga/repetições como orientação de revisão. Incrementos de carga em kg/percentual aparecem nas sugestões elegíveis, exigindo confirmação. Controles de incremento sem efeito nos modos repetições/volume foram removidos. Não há aumento automático.
- Migration final **incremental**: `202612010002_periodization_effective_calendar.sql`, após `202612010001_training_periodization.sql`. A migration original permanece intacta, evitando depender de comprovação sobre instalações em ambientes persistentes. Nenhuma foi aplicada em produção nesta tarefa.

Validação desta revisão: **6 testes unitários novos aprovados**; cenário SQL existente ampliado, **26 statements aprovados** em PGlite descartável; **1 fluxo Chromium mobile com Service Worker real aprovado** sobre o build Vercel. O fluxo registra uma série, desliga a rede, recarrega ainda offline, recupera ID/bloco/rotina/séries/snapshots, conclui offline e reconecta sem duplicação. Uma asserção inicial de igualdade entre DTO ativo e concluído foi corrigida para respeitar a normalização oficial de campos auxiliares; os dados de execução e prescrição são comparados integralmente nos seus contratos.

ESLint dos arquivos alterados, TypeScript e i18n passaram (11 idiomas, 2.070 chaves). Build Vercel final aprovado; houve uma repetição após o fechamento da proteção histórica e da confirmação do ciclo, sem builds web/mobile separados. Precache permanece com 376 entradas, ~56,85 MB, sem mudança de estratégia ou assets. Não foram repetidos os 42 testes anteriores, suítes integrais ou matriz de navegadores.

**Pendência de publicação:** o fluxo profissional com autenticação real no navegador não foi executado: não há Supabase local com Auth nem credenciais de teste autorizadas disponíveis. O cenário SQL usa papel authenticated e identidades sintéticas em auth.uid(), comprovando proposta, preservação da versão anterior, aceitação, alteração futura pendente, leitura autorizada e revogação; isso não equivale a login real integrado. É necessário aplicar as duas migrations em ambiente de teste autorizado e concluir esse fluxo antes de publicar. Main e produção permanecem inalteradas.

Código final das correções: `3d35612d5b924756188028f7226a554aa0233c33`, com push confirmado. Prévia desse código: https://fit-pro-player-jq2xtayyf-fabianoschmits-9996s-projects.vercel.app — **READY**, deployment `dpl_7nCjFSd3gz32q4vBUydtuShoNxcq`. O commit posterior deste registro altera somente o relatório; seu HEAD e deployment são informados na entrega. Nenhuma integração à main ou migration de produção foi realizada.

## Tentativa de finalização/publicação — 2026-12-01

Base revisada mantida: `04f5032d04f91f3d6dc7d2429c3cc4185ff238dc`. Nenhuma alteração de aplicação ou migration nesta etapa.

Verificações de disponibilidade: `supabase projects list --output json` funcionou, mas a identidade autenticada lista somente três projetos alheios ao FPP, nenhum ambiente de homologação autorizado nem o projeto Fpp. `supabase status --output json` falhou porque Docker e Podman não estão disponíveis. Auth/API local em `127.0.0.1:54321` e Studio em `127.0.0.1:54323` não responderam. As configurações do checkout original apontam para `bgqavxoxwgheloeubbpf.supabase.co`, produção; nenhuma credencial foi impressa e nenhum dado remoto foi alterado.

**Fluxo profissional autenticado não executado; publicação bloqueada.** Não foram substituídos autenticação real por fixtures ou testes SQL, nem utilizado o banco de produção para validar. Nenhum teste anterior ou build foi repetido. Nenhuma migration aplicada; main permanece em `261164a02012bd4e1bb5a9a1a56f02ac0b1350da`, sem novo deployment de produção ou smoke test pós-publicação.

Recurso necessário: instância Supabase local completa (Docker/Podman operacional) ou projeto de homologação FPP separado da produção, com Auth e API funcionais e schema-base das etapas 01–04; acesso autorizado para aplicar as migrations `202612010001` e `202612010002` e preparar dados sintéticos; URL/chave pública desse ambiente e duas contas sintéticas de profissional/aluno, ou permissão administrativa para criá-las. Credenciais devem ser disponibilizadas por mecanismo seguro. Para a publicação posterior, também será necessário acesso de gerenciamento ao projeto correto Fpp `bgqavxoxwgheloeubbpf`, atualmente ausente da lista da CLI. Não utilizar os outros projetos como substitutos.

## Publicação autorizada — 2026-12-01

A autorização posterior do usuário permite publicação sem o fluxo profissional autenticado, mantendo essa limitação explícita. O token `SUPABASE_ACCESS_TOKEN` do `.env` original confirmou pela Management API o projeto **Fpp / bgqavxoxwgheloeubbpf**, ACTIVE_HEALTHY, sa-east-1; a identidade anterior da CLI não foi usada.

As migrations `202612010001_training_periodization.sql` e `202612010002_periodization_effective_calendar.sql` foram aplicadas nessa ordem pela Management API oficial, em uma transação, junto aos respectivos registros em `supabase_migrations.schema_migrations` (versões originais, nomes e SQL armazenados). Eram as únicas migrations locais pendentes. Nenhuma migration anterior, histórico, preferência ou snapshot foi alterado.

Verificação básica remota: três tabelas presentes com RLS habilitada e nenhum grant direto de SELECT/INSERT/UPDATE/DELETE a anon/authenticated; duas RPCs públicas executáveis somente por authenticated; funções internas sem grant a esses papéis; SECURITY DEFINER com search_path explícito. Conferidas no corpo instalado as proteções de auth.uid(), proprietário, vínculo ativo, lock de identificador antes da busca, revisão esperada e intervalos sobrepostos. As estruturas-base 01–04 continuam presentes. Sem execução de suítes SQL ou escrita de dados de usuários.

Rollback preparado antes da integração: deployment anterior **dpl_CKr3xJkRfVkuqS2SXnXQLdzZiDPC**, READY/production, main `261164a02012bd4e1bb5a9a1a56f02ac0b1350da`, URL https://fit-pro-player-i6hsg3yxx-fabianoschmits-9996s-projects.vercel.app, domínios www.fitpp.com.br e fitpp.com.br associados, sem erro de alias. Em falha crítica, restaurar esse frontend e preservar as migrations aditivas.

Resultado da publicação: integração fast-forward `261164a` → `63ba4a463504beac114739942749713c60e1b4fc`, push da main confirmado. Deployment **dpl_2q5oZyzGcZNrQ8qdUUqNhPV9jtpS**, projeto fit-pro-player, main, production, **READY**, www.fitpp.com.br e fitpp.com.br associados, aliasError null. URL: https://www.fitpp.com.br/#/plan/periodization. O commit posterior deste relatório altera somente documentação; o HEAD final e seu deployment são informados na entrega.

Smoke no domínio oficial, Chromium mobile com visitante sintético isolado: **PASS** para Home/calendário e acesso semanal integrado, Plano, criação/ativação de ciclo de três blocos com exercício real 0025, identificação do bloco na Home, início, registro de série, confirmação da carga, conclusão, histórico e BodyMap visível com contexto de periodização. Nenhuma conta real acessada, nenhuma escrita de treino em usuário de produção. Zero pageerrors e zero respostas de erro de assets JS/CSS no fluxo final. As tentativas iniciais ajustaram somente esperas e seletores do script temporário aos diálogos normais e ao mapa ativo mobile; não exigiram correção da aplicação.

HTTP 200 para o domínio oficial, manifesto `/manifest.json` e `/sw.js`; fitpp.com.br redireciona para www.fitpp.com.br. As duas RPCs respondem pelo REST, negando chamadas anônimas com 401/42501 conforme seus grants, sem erro de RPC inexistente. Não houve necessidade de rollback.

Limitações mantidas: não realizado fluxo profissional com login real, por ausência de contas sintéticas autorizadas com credenciais disponibilizadas; publicação expressamente autorizada mesmo assim. A autenticação da Management API não equivale à validação do fluxo profissional. Não repetidos testes anteriores, suítes integrais, SQL completo, PWA ou builds locais. O build de publicação foi exclusivamente o automático da Vercel. Alterações locais do checkout original preservadas; nenhuma implementação 06 iniciada.
