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
