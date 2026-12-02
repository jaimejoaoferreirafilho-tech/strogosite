
24/11/2026 — Segurança: verificar funcionamento de Já comprei e sugestões ignoradas após proteção RLS. Auditar 11 RPCs SECURITY DEFINER acessíveis a anon, 39 a authenticated (podem ser intencionais), proteção de senhas vazadas desabilitada e logs de acesso. Dez avisos INFO RLS sem políticas, incluindo tabelas internas protegidas via RPC; não criar políticas permissivas automaticamente.


24/11/2026 — Validar histórico de contagens (c0be52e): abrir seção admin, filtrar loja/data, consultar contagem com compras já confirmadas, conferir zeros e paginação. Aguardar validação visual e deploy. Nomes/unidades são do cadastro atual.


## P1 — Validar marcação de compras em lote
**Estado:** IMPLEMENTADO — AGUARDANDO VALIDAÇÃO FUNCIONAL. Commit `82bff39`, `lista-semanal/index.html`. Selecionar alguns itens de supermercado/fornecedores, clicar `Já comprei (N)` e confirmar uma vez. Verificar remoção somente dos selecionados, preservação dos demais e continuidade das previsões de recebimento/cargas. Conferir mensagens de erro e atualização do contador.


## P1 — Validar persistência dos rascunhos de compras
**Estado:** IMPLEMENTADO — AGUARDANDO VALIDAÇÃO FUNCIONAL. Commit `ea7ae118`, `lista-semanal/index.html`. Testar fornecedor, data, quantidade, origem e fornecedor individual CARGAJOI; navegar para Recebimento, voltar, recarregar e conferir. Testar confirmação de compra e retirada dos itens confirmados do rascunho. **Limitação conhecida:** `localStorage` não sincroniza entre navegadores ou dispositivos; avaliar persistência no Supabase se necessária.


## P1 — Confirmar retirada de COCA ZERO 350ML das sugestões de Curitiba
**Estado:** IMPLEMENTADO — AGUARDANDO VALIDAÇÃO VISUAL. Commit `5be53f3`. Pedido de 84 UN já existe, previsto para 24/11/2026 com Coca Cola (FEMSA). Filtro de compras sugeridas agora verifica pedidos ativos da loja para evitar duplicação. Conferir após recarregar se item some da sugestão e permanece no Recebimento; não enviar compra novamente.


## P1 — Validar fornecedor individual após seleção geral da categoria
**Estado:** IMPLEMENTADO — AGUARDANDO VALIDAÇÃO FUNCIONAL. Commit `2e23415`, `lista-semanal/index.html`. Testar fornecedor geral, depois trocar fornecedor de um único item, confirmando que os outros mantêm o fornecedor geral e que a escolha individual persiste até confirmação da compra.


## P1 — Validar seletores gerais de origem e fornecedor CARGAJOI
**Estado:** IMPLEMENTADO — AGUARDANDO VALIDAÇÃO FUNCIONAL. Commit `cfc6782`, `lista-semanal/index.html`. Testar categoria com itens CARGAJOI: selecionar SUPERMERCADO e verificar campos individuais; selecionar fornecedor JOI e verificar origem FORNECEDOR_JOINVILLE; confirmar que outras categorias e fornecedores logísticos não são alterados. Confirmar compra somente após conferir itens.


## P2 — Validar novos produtos na próxima contagem
**Estado:** BANCO VALIDADO — INTERFACE AGUARDANDO VALIDAÇÃO. VINAGRE e PAPEL HIGIÊNICO cadastrados em UN; PIMENTA DO REINO oculta nas quatro unidades, PIMENTA EM GRÃO preservada. Conferir na próxima lista semanal aberta; contagens já enviadas permanecem imutáveis. Nenhum pedido foi gerado.


## P1 — Validar visualmente cinco itens CARGAJOI classificados como estoque Joinville
**Estado:** BANCO VALIDADO — INTERFACE AGUARDANDO VALIDAÇÃO. Os cinco itens indicados pela usuária foram atualizados e conferidos no Supabase como `ESTOQUE_JOINVILLE`; commit `3303b11` no código. Verificar após atualização da página que contador de classificação cai em cinco, que itens aparecem na seção produção/estoque disponível e continuam nas listas de separação das cargas, sem aparecer em compras externas.


## P1 — Validar classificação automática de produção própria CARGAJOI
**Estado:** IMPLEMENTADO — AGUARDANDO VALIDAÇÃO FUNCIONAL. Commit `a4589a7`, `lista-semanal/index.html`. Estrogonofes e Tikka Masala devem desaparecer da tabela de classificação, aparecer em Produção própria de Joinville e continuar nas listas de carga. Verificar novo contador e que itens de compra externa permanecem pendentes quando sem fornecedor específico. Não houve mutação de pedidos.


## P0 — Validar redução de pendências após classificar CARGAJOI
**Estado:** IMPLEMENTADO — AGUARDANDO VALIDAÇÃO FUNCIONAL. Commit `0d202cc`, `lista-semanal/index.html`. Causa identificada: tabela apresentava todos os pedidos, não só itens sem classificação. Agora deve diminuir ao salvar SUPERMERCADO ou fornecedor real; conferir persistência após recarregar. Dados Supabase antes da correção: 26 genéricos Joinville, 6 supermercado, 1 fornecedor específico. Não classificar automaticamente os 26 restantes.


## P0 — Classificar itens atuais CARGAJOI antes de sair para compras
**Estado:** IMPLEMENTADO — AGUARDANDO VALIDAÇÃO. Commits `16be314b` e `b15d95e`, `lista-semanal/index.html`. Consulta Supabase mostrou 5 itens supermercado e 28 itens FORNECEDOR_JOINVILLE com fornecedor genérico Joinville. Usuário precisa escolher supermercado ou fornecedor real na tabela de classificação dos pedidos atuais; não supor origem. Confirmar listas consolidadas, datas e quantidades; validar comportamento no navegador. Não modificar estoque/recebimentos/despacho.


## P1 — Validar lixeira em lote das compras sugeridas
**Estado:** IMPLEMENTADO — AGUARDANDO VALIDAÇÃO FUNCIONAL. Commit `626a68c`, `lista-semanal/index.html`. Testar selecionar itens de uma loja, clicar Excluir selecionados, confirmar desaparecimento e persistência após atualizar; testar itens restaurados de pedidos cancelados e relatório de falhas. Não alterar compras já confirmadas.


## Concluído — Confirmação limpa após envio de contagem
**Estado:** VALIDADO PELO USUÁRIO (aparentemente funcionando em 18/11/2026). Commit `5a2190a`, `lista-semanal/index.html`. Testar login JAR após contagem enviada: lista e botões não devem aparecer; mensagem de sucesso deve permanecer após recarga. Verificar que admin continua vendo contagem e sugestões sem perda de dados.


## P1 — Validar botões completamente imóveis durante rolagem
**Estado:** IMPLEMENTADO — AGUARDANDO VALIDAÇÃO VISUAL. Commit `1eeb68c`, `lista-semanal/index.html`. A gravação mostrou movimento residual do contêiner sticky; alterado para fixed e reservado espaço com `#adminNavPlaceholder`. Testar início e fim da rolagem, distância das linhas e cabeçalho, ausência de sobreposição em desktop e telas menores.


## P1 — Validar barra unificada sem rolagem independente
**Estado:** IMPLEMENTADO — AGUARDANDO VALIDAÇÃO VISUAL. Commit `9126110`, `lista-semanal/index.html`. A segunda linha foi movida para dentro da primeira como filha posicionada absolutamente; ambas compartilham um único contêiner sticky. Conferir que botões permanecem totalmente visíveis, sem sobreposição, sem rolagem relativa e sem conteúdo visível na fresta. Não marcar resolvido antes da confirmação.


## P1 — Validar navegação sem fresta e sem sobreposição
**Estado:** IMPLEMENTADO — AGUARDANDO VALIDAÇÃO VISUAL. Commit `fae4876`, `lista-semanal/index.html`. Após `417bee6`, usuário comprovou sobreposição de botões na segunda linha. Restaurado offset de 14px e cobertura opaca da fresta. Verificar rolagem real: duas linhas completamente visíveis e nenhum produto aparecendo entre elas. Não marcar resolvido sem confirmação.


## P2 — Validar eliminação da fresta na navegação congelada
**Estado:** IMPLEMENTADO — AGUARDANDO VALIDAÇÃO VISUAL. Commit `417bee6`, `lista-semanal/index.html`. Usuário mostrou conteúdo de compras rolando entre as duas linhas fixas. Corrigidos margem inferior e cálculo de altura da primeira barra, com junção opaca. Próxima ação: verificar rolagem real e ausência de conteúdo visível na junção em desktop e celular.


## P2 — Validar alinhamento final da barra de navegação e cargas
**Estado:** IMPLEMENTADO — AGUARDANDO VALIDAÇÃO VISUAL. Commit `1009a50`, `lista-semanal/index.html`. Confirmar que botões Carga estão à direita e na mesma linha de Compras/Cadastros/Movimentações, sem conteúdo rolando visível por trás; testar largura reduzida. A equipe JOI mantém botões próprios.


## P2 — Validar posição dos botões de carga
**Estado:** IMPLEMENTADO — AGUARDANDO VALIDAÇÃO VISUAL. Commit `d02fe77`, `lista-semanal/index.html`. Usuário esclareceu por imagem que a sobreposição afeta Carga Jaraguá / Curitiba / Floripa, não os botões de categoria. Verificar desktop e mobile com menus fixos e durante rolagem. Não alterar checklists nem pedidos.


## P2 — Validar posicionamento dos botões de categoria
**Estado:** IMPLEMENTADO — AGUARDANDO VALIDAÇÃO VISUAL. Commit `284750a`, `lista-semanal/index.html`. Verificar rolagem na tela de compras com menus fixos, especialmente Selecionar todos / Desmarcar todos em desktop e celular, sem sobreposição. Se houver problema, solicitar print da região afetada antes de alterar outras telas.


## P1 — Validar origem automática de todas as compras CARGAJOI
**Estado:** IMPLEMENTADO — AGUARDANDO VALIDAÇÃO. Commit `74f9444`, `lista-semanal/index.html`. Verificar sugestões FLN restauradas e compras avulsas: origem FORNECEDOR JOI, fornecedor Joinville, campos bloqueados, destino preservado e confirmação correta no recebimento. Não há teste autenticado.


## P0 — Validar reenvio de compras após desfazer recebimento FLN
**Estado:** IMPLEMENTADO — AGUARDANDO VALIDAÇÃO. Erro exibido: `Compra sugerida sem contagem válida`. A função `stock_approve_suggested_purchases` exige contagem válida, mas pedidos cancelados podem conter itens com `canceled_source_count_id` e `source_count_id` nulos (comprovado em FLN, produtos acabados). Ajustado o envio destes itens restaurados como compra sem contagem (`ad_hoc=true` apenas na chamada RPC), preservadas quantidades editadas e suprimida reapresentação quando já houver compra ativa para mesmo produto/loja. **Commits:** `f9108b1`, `9c59dc1`; arquivo `lista-semanal/index.html`. Scripts validados sintaticamente; nenhum pedido/estoque foi alterado nesta intervenção. **Próxima ação:** confirmar deploy, reenviar uma única vez, verificar em OP/Recebimentos e confirmar que não há duplicidade. Se persistir, coletar mensagem e inspecionar registros antes de nova tentativa.

# PENDÊNCIAS E ESTADO ATUAL — CASA DO ESTROGONOFE
Atualizado em 18/11/2026. Este é o ponto de retomada obrigatório para novos chats.

## Estado da sessão e continuidade
- **Última tarefa solicitada**: implementar memória permanente do projeto no próprio GitHub; não interrompe o desenvolvimento operacional.
- **Última alteração funcional**: corrigir consulta de sugestões restauradas para incluir `stock_purchase_order_items.id` e respeitar itens ignorados, commit `510d072` (**VALIDADO PELO USUÁRIO** em 18/11/2026: item desapareceu da lista de Curitiba). Anteriormente: separar estrogonofes e Tikka Masala no recebimento CARGAJOI, validado pelo usuário.
- **Arquivo e commit funcional**: `op/index.html`, [5f09c21](https://github.com/jaimejoaoferreirafilho-tech/strogosite/commit/5f09c21be85d15486e6bb5222075afd72310995e).
- **Resultado efetivamente verificado**: validação sintática dos scripts e confirmação explícita do usuário: **“Ficou ótimo.”** Não há teste E2E automatizado comprovado.
- **Deploy funcional conhecido antes da documentação**: Vercel `strogosite`, produção `dpl_D9sBfNJzYb7UbY6KjwvWDACEwkQ2`, estado `READY` consultado em 18/11/2026. **A documentação pode acionar novo deploy; verificar estado novamente.**
- **Última alteração documental**: criação destes três arquivos em `docs/` em commits sucessivos; verificar os commits mais recentes do `main`.
- **Próximo passo exato**: validar despacho de carga pela equipe JOI (commit `8e3ed4c`), depois validar no navegador as melhorias de compra avulsa do commit `cf1874a` (data em lote e defaults CARGAJOI/JOI/Joinville), depois retomar a validação das listas consolidadas de supermercado e fornecedores; não repetir correções já revertidas.

## P0 — Preservação e integridade
**Situação**: CONTÍNUA. Nas tentativas anteriores, uma mudança de `op/index.html` resultou em tela de acesso sem os dados visíveis; rollback restaurou funcionamento.
- **Arquivos**: `op/index.html`, `lista-semanal/index.html`.
- **Tentativas anteriores**: alterações extensas em concatenação HTML, algumas com erro sintático; revertidas em `f948f89` e `4c746d1`.
- **Próxima ação**: mudanças mínimas, revisar diff, validar todos os scripts antes de commit, testar sessão/autenticação, manter rollback. Nunca publicar erro de sintaxe.
- **Estado**: PROTOCOLO PERMANENTE.

## CONCLUÍDO — Exclusão da sugestão BANDEJA ISOPOR RASA
**Situação**: **VALIDADO PELO USUÁRIO** em 18/11/2026 após commit `510d072`: usuário confirmou **“saiu”** ao verificar BANDEJA ISOPOR RASA em Curitiba. Causa: consulta de itens cancelados omitia `id`, inviabilizando `ignoredRestored.has(it.id)`. O `select` agora inclui `id`; scripts passaram na validação sintática. Não houve exclusão de dados ou movimentação de estoque.
- **Evidência no banco**: em consulta de 18/11/2026, item BANDEJA ISOPOR RASA de Curitiba em pedido cancelado aparece com `ignored=true` na tabela `stock_restored_suggestion_ignored`. Existem itens BANDEJA ISOPOR FUNDA distintos; não os apagar por engano.
- **Componentes**: `lista-semanal/index.html`, `purchases()`, `stock_purchase_order_items`, `stock_restored_suggestion_ignored`, `stock_ignore_restored_item`, `stock_ignored_restored_suggestions`, `stock_purchase_suggestion_ignored`.
- **Tentativas**: ignorar por contagem (falhou em sugestões recuperadas), por pedido+produto, por ID de item e marcação direta no banco; o usuário ainda relatou falha visual antes da última verificação.
- **Próxima ação**: nenhuma para este item; manter como teste de regressão ao modificar sugestões restauradas. Não extrapolar a confirmação para outros itens. **Não excluir registros diretamente do banco sem confirmação e autorização do usuário.**
- **Prioridade**: alta, salvo nova orientação.


## P1 — Validar conclusão e despacho de cargas pela equipe Joinville
**Situação**: **IMPLEMENTADO — AGUARDANDO VALIDAÇÃO**. Commit UI `8e3ed4c`, banco com `stock_cargajoi_dispatched`, RPC `stock_cargajoi_dispatch` e filtro na `stock_cargajoi_picking_list`. A conclusão é por destino/data, exige todos os itens marcados e retira os despachados dos afazeres JOI sem alterar recebimentos.
- **Próxima ação**: equipe JOI marcar todos, clicar Concluir e despachar carga, confirmar que desapareceu mesmo após recarregar, e verificar que a loja destinatária ainda pode receber. Não simular despacho em dados reais.

## P1 — Validar exclusão individual e em lote na compra avulsa
**Situação**: **IMPLEMENTADO — AGUARDANDO VALIDAÇÃO**. Commit `82f298b` corrige a lixeira que antes tentava ignorar uma contagem inexistente e acrescenta Selecionar todos, Desmarcar todos e Excluir selecionados por loja. A exclusão é apenas de rascunhos, não de pedidos confirmados.
- **Próxima ação**: testar na tela da loja errada, apagar individualmente e em lote, trocar de loja e verificar que rascunhos de outras lojas não foram apagados. Confirmar publicação Vercel e registrar resultado do usuário.

## P1 — Validar data em lote e preenchimento automático na compra avulsa
**Situação**: **IMPLEMENTADO — AGUARDANDO VALIDAÇÃO**. Em 18/11/2026, commit `cf1874a` adicionou data única aplicável a todos os itens da loja e defaults para os seis produtos acabados (CARGAJOI / FORNECEDOR JOI / Joinville).
- **Arquivo**: `lista-semanal/index.html`.
- **Testes feitos**: sintaxe dos dois scripts validada. Não houve teste autenticado de UI nem confirmação do usuário.
- **Próxima ação**: conferir deploy e abrir Compra avulsa, adicionar os seis produtos, verificar campos preenchidos e data aplicada em todos, testar confirmação sem alterar destino. Se houver falha, investigar antes de editar.

## P1 — Testar compras consolidadas de supermercado e fornecedores
**Situação**: **IMPLEMENTADO — AGUARDANDO VALIDAÇÃO**.
- **Regras**: agrupar iguais; incluir compras JOI via Fort e Giassi; separar fornecedores como Mercado das Embalagens; retirar lista redundante de Joinville; `Já comprei` remove apenas da lista de compra, preservando recebimento e carga.
- **Componentes**: `renderCargaJoi()`, `stock_local_purchase_checks`, `stock_local_purchase_mark`, `stock_purchase_orders`.
- **Tentativas anteriores**: seção de classificação redundante foi reexibida em uma alteração e posteriormente ocultada.
- **Próxima ação**: conferir visualização real, totais por produto, destino, data, persistência de compra e ausência de movimentação prematura de estoque.
- **Prioridade**: alta para uso diário.

## P2 — Validar separação CARGAJOI para todas as lojas
**Situação**: **IMPLEMENTADO — AGUARDANDO VALIDAÇÃO** de todos os destinos e cenários.
- **Componentes**: `lista-semanal/index.html` (`refreshCargaButtons`, `renderCargaScreen`), `stock_cargajoi_picking_list`, `stock_cargajoi_picking_set`.
- **Próxima ação**: testar botões só quando houver carga, datas, checklists persistentes, separação pela equipe JOI e agrupamento de estrogonofes em JAR/CWB/FLN.
- **Não confundir**: tela de **separação** (`lista-semanal`) e tela de **recebimento** (`op`).

## P2 — Recebimentos CARGAJOI: regressão preventiva
**Situação**: **VALIDADO PELO USUÁRIO** para a separação visual implementada em `5f09c21`.
- **Próxima ação**: apenas testar em novos pedidos/destinos, sem reescrever a rotina que já foi aprovada. Garantir que os campos de quantidade e o botão de confirmação continuam funcionais.
- **Arquivo**: `op/index.html`.

## P2 — Checklist supermercado em celular
**Situação**: **IMPLEMENTADO — AGUARDANDO VALIDAÇÃO**.
- **Sintoma histórico**: popup/lista pequena no celular; CSS inicial não resolveu, houve segunda implementação de tela mais ampla.
- **Próxima ação**: abrir em dispositivo móvel real, verificar escala, tamanho de fonte, checkbox, copiar/WhatsApp, fechamento e persistência esperada.

## P2 — Compra avulsa dos seis produtos acabados
**Situação**: **IMPLEMENTADO — AGUARDANDO VALIDAÇÃO** de compra e recebimento.
- **Produtos**: ESTROGONOFE DE FRANGO; ESTROGONOFE DEFUMADO; ESTROGONOFE DE CARNE; ESTROGONOFE DE MIGNON; ESTROGONOFE TRIFOLATI; TIKKA MASALA.
- **Componentes**: `stock_products`, `stock_supplier_products`, seletor de compra avulsa em `lista-semanal/index.html`.
- **Próxima ação**: conferir seleção por loja, vínculo CARGAJOI, quantidade, previsão e geração de pedido sem duplicar cadastro.

## P3 — Auditoria funcional e técnica para continuidade
**Situação**: A VERIFICAR.
- Inventariar demais arquivos do repositório e funções/Edge Functions relevantes; não presumir ausência por falta de busca.
- Confirmar integração Resend e mensagens; não incluir segredos em docs.
- Revisar permissões reais/RLS de admin, loja e liderança.
- Conferir fichas técnicas e conversões KG/UN, validações de estoque, OP, reversões e rendimentos, sem alterar dados.
- Verificar logs/testes automatizados e possibilidade de validação de interface autenticada.
- Consultar estado do deploy **após commits de documentação** e distinguir publicação de teste de funcionamento.

## Protocolo de atualização
- Toda tarefa nova: registrar objetivo, tela, prioridade e resultado em `PENDENCIAS.md`.
- Toda alteração de código: registrar commit, teste, resultado e status em `HISTORICO_DE_ALTERACOES.md`.
- Toda decisão de regra: atualizar `CONTEXTO_DO_PROJETO.md`.
- Ao final de sessão: atualizar última tarefa, último commit funcional, estado do deploy, resultado real e próximo passo.
- **Nunca marcar como concluído por commit ou deploy apenas.** Usar `IMPLEMENTADO — AGUARDANDO VALIDAÇÃO` quando necessário.


### 25/11/2026 — Sugestões recorrentes de compra
Corrigido em `lista-semanal/index.html` (commit 2898c2e): pedidos recebidos não bloqueiam novas sugestões de contagens; pedidos previstos bloqueiam duplicidade por unidade/produto; pedidos já vinculados à mesma contagem e descartes continuam protegidos. Recuperação de cancelados mantém filtro histórico anterior. Vercel READY produção confirmado; teste visual autenticado pendente. CREME CULINÁRIO JOI: 5 caixas, mínimo 15; nova compra avulsa de 20 caixas prevista para 26/11 já existente, sem duplicar. Conferir sugestões recuperadas antes de confirmar compras. Próximas etapas: navegação e visualização das listas, automação de compras e depois adoção das OPs.


25/11/2026: por solicitação da administração, ciclo até 23/11 encerrado para sugestões (sem apagar contagens). A partir de 26/11, somente última contagem enviada por unidade, com mínimo do respectivo dia. Cancelados vinculados a contagens antigas não reaparecem. Commit f75b118. Validação visual pendente.


25/11/2026 — Compras: navegação separada por ação (2ad11fa), CARGAJOI interno aceito no RPC e fora das listas de compra; checklist independente da compra. Sugestões futuras recuperam último fornecedor não cancelado por unidade/produto, origem e fornecedor CARGAJOI; rascunhos manuais prevalecem, fornecedor histórico deve continuar habilitado. Histórico paginado (cc0a46d). Pendente validação visual e funcional, indicação item não recebido no checklist e unificação pedidos diretos/Joinville.


25/11/2026 — Importador Analytics agregado publicado (bed83e36, Vercel READY produção). Quatro CSVs: vendas 15 colunas, controle, cancelamentos e conciliação de tamanhos. Validação local e pendências por produto-dia; chave loja/produto/opção. Sem persistência ou baixa. Pendente teste autenticado com ZIP extraído, cobertura completa, mapeamento e composição, persistência admin com RLS, cancelamentos complementares, idempotência e simulação antes do inventário. Não agendar Toqan ainda.


25/11/2026 — Tolerâncias aprovadas e cadastradas no Supabase: acabados e bebidas 0/0; proteínas 2/5; frios 3/7; mercearia 3/10; hortifruti e descartáveis 5/10; limpeza 5/15. Tabelas stock_count_category_tolerances e stock_count_product_tolerances com RLS admin. RPC stock_count_audit_preview calcula saldo registrado até envio da contagem, sempre PENDENTE_BASE_E_VENDAS até inventário e cobertura temporal validada; não é conciliação definitiva, unidades ainda precisam validação. Sem movimentações. Pendente UI, histórico imutável, classificação final, ZIP e composição de venda.


## 27/11/2026 — Diretriz estratégica: planejamento integrado de produção e capacidade
Meta expressa pela administração: após validar OPs e integrar estoque, automatizar previsão de demanda por loja, necessidade e data de CARGAJOI, compras e criação/sequenciamento de OPs. Planejamento deve respeitar estoque, trânsito, validade, capacidade de equipamentos, precedências entre fichas, escalas, pausas, habilidades, tempos de trabalho ativo versus espera/cocção e tarefas simultâneas viáveis. Registrar dados reais de execução, rendimento, responsáveis/equipe, motivos de atraso e não realização; preservar histórico e versões das fichas. Evoluir para análise agregada de capacidade de mão de obra, gargalos, ociosidade e cenários de contratação/redimensionamento, com revisão humana e sem decisões automáticas individuais de desligamento. Separar falhas de planejamento, falta de insumos/equipamentos e fatores de execução. Sugestões de OPs e cargas inicialmente sujeitas à aprovação administrativa; não gerar tarefas inviáveis. Fase atual: validar OPs sem movimentar estoque; integração e automação somente após validação e inventário. A mudança de modo sem estoque ainda não teve confirmação técnica nesta conversa. A granularidade diária do Analytics impede conciliação exata intradiária; manter pendência sem estimativas tratadas como fatos. Esta diretriz não autoriza alterações de estoque ou RH agora.


## 29/11/2026 — Conferência de inventário antes da abertura
Decisão administrativa: contagens físicas segunda e quinta, antes das 09h e antes de qualquer venda, nas quatro unidades. Substitui a regra anterior após almoço. Criar tela administrativa CONFERÊNCIA DE INVENTÁRIO por unidade, data e contagem, agrupada por categoria e item, físico versus teórico na referência da contagem, diferença absoluta e percentual, cores conforme tolerâncias aprovadas (incluindo zero para acabados e bebidas). Excluir vendas do próprio dia; incluir vendas validadas até D-1, recebimentos, produção e transferências efetivos até a contagem, sem dupla baixa. Registrar corte temporal e unidades de medida, preservar contagem e versões de auditoria. Sem base inicial, cobertura completa das duas marcas, mapeamento de consumo ou movimentações confiáveis, indicar PENDENTE, nunca classificar divergência como perda. Recalcular após importações tardias e correções, sem alterar contagem original. Toqan relata rotina 09h ativa, ZIP privado no Drive, POST e tentativas condicionais ainda em avaliação; não ativar baixa automática antes de testes e inventário inicial. Tela e cálculo definitivo pendentes de implementação; esta entrada documenta a decisão, não uma entrega funcional.

## 30/11/2026 — Maestro Core e conferência iFood

Apurar as diferenças entre as duas extrações. Comparar o próximo arquivo privado da mesma janela e manter a versão original como referência. O ZIP aponta 12 divergências de tamanho em 106 produto-dias e quatro cancelamentos parciais. Analytics por status não resolve itens e opções por pedido. Avaliar Order e Events para auditoria prospectiva, com homologação e permissões próprias. Manter Toqan, baixa de estoque bloqueada, inventário e aprovações já previstos. Não iniciar polling ou reconhecimento de eventos nesta fase.


## P0 — Maestro Core: autorização Order e Events e conferência por item
**Status 30/11/2026:** Analytics iFood direto já disponível nas oito operações; consulta real do detalhe Order devolveu HTTP 403; Events não testado. É necessário verificar no Portal do Desenvolvedor os módulos que podem ser adicionados ao app centralizado `maestro-jamall` e os critérios de homologação aplicáveis. Solicitar ao iFood, mediante autorização da administração, acesso a **Order** e **Events** com foco em leitura segura dos itens, adicionais e cancelamentos, esclarecendo se a homologação exige recebimento/acknowledgment e operações de PDV. Não prometer que liberação é automática. Não ativar processamento nem baixas de estoque sem validação, mapeamento e inventário inicial.

## P1 — Validar a auditoria Maestro de sete dias com dados reais
**Estado:** IMPLEMENTADO — AGUARDANDO VALIDAÇÃO AUTENTICADA. Commits `bf8ea148`, `8c9f630`, teste `9730552`; Vercel do commit da tela observado READY. O botão lê o controle Toqan no navegador e gera CSV com as 56 conferências por período. Simulação 53/1/1/1 aprovada; falta execução do teste automatizado em CI e sessão admin real.
**Próximas ações:** selecionar CSV `CONTROLE_COLETA_IFOOD.csv` do ZIP mais recente, data final, clicar `Auditar 7 dias`, baixar CSV; confirmar quantidade de lojas/dias, classificação de PRELIMINAR, zero SEM_VENDAS, diferenças e falhas. Arquivar os dois relatórios originais; nunca corrigir diferenças somando/compensando lojas. Examinar 12 divergências históricas e +10 pedidos (18–24/11) por dia e loja quando detalhe por pedido for autorizado.


## P0 — Corrigenda: Order/Events não é homologável como simples leitura no aplicativo BI
**Atualização fundamentada em 30/11/2026:** conforme https://developer.ifood.com.br/en-US/docs/getting-started/homologation/categories, a categoria BI do `maestro-jamall` dispõe de Analytics; o módulo Order é exclusivo de PDV em tempo real e não pode ser homologado para aplicação BI somente de leitura. **Substitui a orientação anterior para apenas habilitar Order e Events no app BI.** Homologar aplicativo PDV exige cumprir o fluxo operacional e administrar pedidos (https://developer.ifood.com.br/en-US/docs/food/guides/modules/order/homologation), com risco de duplicar a gestão atual. Não executar sem aprovação específica. Consultar formalmente o suporte iFood sobre exportação oficial de itens/adicionais ou outro meio autorizado que não assuma controle operacional. Manter Toqan, Analytics e bloqueio de baixa automática.


## 30/11/2026 — Dashboard gerencial iFood exclusivo da administração
Nova área `dashboard` em Lista Semanal, com filtros cidade, marca, múltiplas lojas/rede e mês atual, anterior, ano ou datas personalizadas (até ontem, máximo 366 dias). Usa GET /api/maestro com sessão e perfil admin aprovado ativo, merchant cadastrado e intervalos de até 31 dias, divididos por mês, três consultas simultâneas. GMV produto, total, entrega (diferença), ticket ponderado, pedidos concluídos e cancelados, média de GMV dos meses completos encerrados. Valores apenas canal iFood; não confundir GMV com receita líquida. Falha de cobertura bloqueia totais; dados sujeitos a revisão. CMV e percentual, CLE, lucro e margem aparecem indisponíveis até integração futura; recebimentos confirmados alimentam custo de aquisição, CMV exige consumo/estoque e critérios de custeio. Sem alteração de estoque, Toqan ou permissões. Usuário informou envio do ticket pelo Portal Developer; número não informado. Commits 2617b62, 8eb4163, 1e4c88e, 1e76f0d. Deploy 1e76f0d READY; sintaxe e teste de cálculo/divisão mensal aprovados em simulação. Consulta real de intervalo mensal/anual e navegador admin ainda não validados; API pode limitar histórico/intervalo, não assumir cobertura. Próximo passo: testar com sessão administrativa, comparar mês com fonte iFood e confirmar semântica de entrega. Sem cache persistente ou rotina agendada nesta etapa.


## 01/12/2026 — Maestro Orders: homologação PDV
Suporte iFood informou ao usuário que PDV separado pode coexistir sem atuar no fluxo real, mas exige homologação integral Order/Events. Aplicativo de teste centralizado autorizado em Merchant, Order, Events; loja fictícia exclusiva c641c6cd-d481-4d51-a038-babd4eb74b97. Variáveis TEST separadas na Vercel. API GET administrativa isolada (78bb370), painel Vendas (e00988b), sem comandos operacionais. Sintaxe validada; autenticação real e status pendentes de clique admin. Webhook, evidências e demais etapas ainda pendentes. Preservar Analytics, Toqan e estoque.


## 01/12/2026 — Cancelamento e expedição na loja fictícia
Na loja fictícia, usar pedido ativo, selecionar motivo atual e observar aceite e evento CAN do mesmo pedido ou CARF em caso de recusa. Registrar número e horários para evidência. Em outro pedido confirmado, validar pronto para retirada e, em entrega própria, despacho após RTP. Registrar resultado no roteiro oficial do portal. Sem evidência de aprovação iFood até esta atualização.


## 01/12/2026 — Retomada da homologação após correção do Work
Verificado commit `7255511` publicado na Vercel (READY), com 14 casos simulados no repositório; não equivale a teste real autenticado. Supabase contém eventos PLC, CFM, CAR, CAN, CON para pedidos fictícios, mas sem vínculo comprovado com o último acionamento do painel. Commit complementar `b0e6c2a` filtra merchant no painel e melhora diagnóstico de resposta/eventos. Próximo passo: administração entrar em `/lista-semanal/`, abrir seção Vendas e consultar pedidos fictícios; em pedido novo ativo, executar cancelamento com motivo válido e registrar HTTP + evento específico do mesmo order_id. Em pedido diferente, validar confirmação, pronto e despacho se modalidade permitir. Evidências devem ser associadas a pedidos/horários; não declarar homologação concluída ou desativar Toqan. Verificar publicação do commit complementar e corrigir erros reais observados antes de repetir tentativas.


## 01/12/2026 — Diagnóstico de cancelamento HTTP 400
Após publicação de 01d1778, atualizar painel e testar imediatamente pedido fictício novo, registrar número, HTTP e diagnóstico. Se 202, aguardar CAN; se 400, investigar código/estado sem repetição automática. Homologação permanece pendente.


## 01/12/2026 — InvalidParameter no pedido 9661
Obter mensagem detalhada InvalidParameter após deploy b06c2aa em pedido novo; se não esclarecedora, encaminhar evidência ao suporte iFood. Não declarar cancelamento validado sem 202 e CAN correlacionado.


## 01/12/2026 — Campo cancellationCode exigido pela API real
Retestar pedido fictício ativo após publicação da correção cancellationCode. Registrar HTTP 202 e CAN do mesmo pedido; ainda não comprovados. Não repetir alteração de payload sem evidência.


## 01/12/2026 — Cancelamento validado no pedido 8031
Cancelamento pelo painel validado com pedido 8031; falta conferir eventual aceite no roteiro oficial iFood Developer. Próxima etapa: pedido fictício novo, confirmar se PLC, marcar pronto após CFM e verificar RTP; despacho somente entrega própria após RTP. Registrar evidências. Testes automatizados atualizados mas ainda sem nova execução.


## 01/12/2026 — Pronto para retirada validado
Pronto para retirada validado na prática. Próximo: atualizar lista, despachar pedido com RTP se entrega própria e botão disponível; caso contrário selecionar pedido de entrega própria. Confirmar DSP e roteiro oficial.


## 01/12/2026 — Despacho validado
Despacho validado na prática. Próximo passo: conferir roteiro e status de homologação no portal iFood Developer, identificar etapas restantes e acompanhar CON quando aplicável. Não declarar homologação integral aprovada antes do portal. Reexecutar testes automatizados pendentes.


## 01/12/2026 — Etapa final do portal iFood
Etapa 5 bloqueada pelo pedido de referência 3821 cancelado. Solicitar novo pedido de referência/reinício apenas da etapa se disponível no portal; confirmar e seguir fluxo exigido antes de expiração. Se não houver opção, suporte iFood. Enviar captura de Concluído somente para referência correta.


## 01/12/2026 — Reinício da homologação
Iniciar nova homologação EVENTS/ORDER do maestro-orders. Repetir evidências das cinco etapas; na última, acompanhar imediatamente o UUID de referência, confirmar quando necessário e verificar CON antes do prazo. Não alterar dados reais ou simular evidências.


## 01/12/2026 — Ciclo completo na nova homologação
Etapa 5 tecnicamente comprovada para referência correta 8260. Usuária orientada a anexar captura e finalizar; aguardar status oficial do portal antes de declarar homologação aprovada. Testes automatizados ainda pendentes; preservar Toqan e bloqueio de baixas automáticas.


## 01/12/2026 — Relatório oficial 50/60 e estratégia de confirmação
Reiniciar homologação após rejeição 50/60. Na etapa 2 confirmar todos os pedidos novos elegíveis conforme instruções do portal e comprovar CFM individual; identificar referências específicas antes de cancelar/despachar. Se falhar novamente, investigar logs e solicitar UUID do cenário ao suporte. Não ativar estoque nem desativar Toqan.


## 01/12/2026 — Integração da visão cognitiva original
Receber dois documentos adicionais, reconciliar com dossiê e código existente, recuperar contratos integrais IO/Diretor e modelagem Comercial, então modelar Produção com caso real e critérios de encerramento. Não criar CEO Cognitivo preventivamente. Homologação iFood continua prioritária e independente.


## 01/12/2026 — Arquitetura visual
Inventariar interface atual e prototipar navegação isolada para validação antes de migração; preservar homologação e fluxos existentes.


## 01/12/2026 — Protótipo visual orgânico
Validar protótipo maestro-preview/index.html na branch design/maestro-preview em desktop/mobile e revisar navegação antes de integrar indicadores ou mesclar. Preservar homologação.


## Preview Vercel
Publicação experimental READY, commit 047969a, URL https://strogosite-qqbyjejsg-jaimejoaoferreirafilho-4583s-projects.vercel.app/maestro-preview/ . Validação visual e navegação em navegador pendentes; sem promoção à produção.


## Aprovação visual — 01/12/2026
Evoluir dashboard executivo com indicadores prioritários reais e confiáveis, aprofundamento por painel, validação de navegação e melhorias iterativas. Manter preview isolado até validação; homologação independente.


## Identidade da empresa — 01/12/2026
Preview d355c1d: logo original assets/logo.png com tratamento monocromático cobre via CSS, cabeçalho sticky compartilhado entre ambientes; preservar original e identidade Maestro. Painéis executivos ampliados, sem dados inventados. Validar contraste, transparência da logo, responsividade e navegação em browser; integração real pendente. Main intacta.


## Transição de usuários — 01/12/2026
Preview 0.3 commit 20074d6: navegação operacional por intenção, simulação explícita Administração/Lojas, atalhos para fluxos existentes. Não é autenticação nem controle de acesso; destino mantém permissões atuais. Preview 0.2 READY (3932c66). Próximo: validar visual, links e navegação em browser, inventariar permissões reais, testar piloto antes de migração. Main e dados não alterados.


## Entrada Maestro 0.4 — 01/12/2026
Commit bc4b218: entrada visual requintada, marfim, linhas curvas finas, marca Maestro e logo empresarial; acesso real encaminhado ao portal atual, demonstração sem credenciais, aviso de expediente. Não é login integrado. Validar browser, acessibilidade e autenticação/perfis antes da migração. Main intacta.


## Conforto visual — 01/12/2026
Usuária aprovou entrada 0.4 e solicitou logo original no lugar da identificação textual e linhas orgânicas em toda navegação. Princípio: trabalho digital pode proporcionar conforto e bem-estar. Commit 5340d66 amplia logo original já presente em login/cabeçalho e adiciona SVG ambiental fixo, estático, discreto, sem interceptar cliques, com painéis opacos e ocultação na impressão. Aplicado apenas ao preview; validar visual e contraste no navegador antes de estender às telas operacionais reais. Main e dados intactos.


## Logomarca vetorial oficial Maestro — 01/12/2026
Usuária aprovou SVG original adaptado em cobre #94694F. Arquivo maestro-preview/logo-casa-maestro.svg (2699c2c), aplicado na entrada e cabeçalho compartilhado de todos os ambientes (5f3644b), sem filtro CSS. Preservar geometria e proporções; usar este ativo em materiais futuros do Maestro. Não substituir marca institucional fora do Maestro. Validação visual em navegador pendente; main intacta.


## Revisão cromática da logomarca — 01/12/2026
Por solicitação da usuária, substituir cobre da logomarca empresarial pelo grafite orgânico #303832 (commit 9e2aaa6). Esta diretriz substitui a anterior exclusivamente para a logomarca; linhas e demais elementos em cobre permanecem. SVG compartilhado entre login e navegação; validação visual pendente. Main intacta.


## Navegação 0.8 — 01/12/2026
Commit def77a5: rótulos visíveis junto aos ícones, identificação do ambiente no cabeçalho, retorno à entrada, foco de teclado no retorno, rolagem ao topo na troca de seção e navegação móvel fixa. Preservados SVG grafite, linhas orgânicas, links e simulação de perfis. Sem alterações em autenticação, banco, integrações ou produção. Testes de navegador e responsividade pendentes antes de migração.


## 02/12/2026 — Navegação operacional integrada
Commits 26bb32b e b39fca7: página experimental maestro-preview/operacao.html agrupa atalhos existentes de abastecimento, produção e pessoas, com identidade aprovada. Não altera telas reais nem autenticação. Próximo passo: aplicar tema visual às páginas operacionais em cópia atualizada de main, validar navegação e permissões antes de migrar. Portal iFood indisponível segundo usuária; API TEST conectada.


## 02/12/2026 — Navegação administrativa orgânica
Diretriz da usuária: visão integral rica em indicadores cruciais, ramificações tipo árvore em vez de listas sequenciais, transições suaves com rastro orgânico e Pessoas incluindo gestor de escalas HTML existente. Commit f0d47ac prototipa seis áreas e ramificações animadas, respeitando redução de movimento; folhas conceituais, sem dados reais. Biblioteca retornou múltiplas versões do gestor (incluindo v15); confirmar versão final e persistência antes de integrar. Validar navegador, manter main e operação intactas.


## 02/12/2026 — Três perspectivas de acesso
Commit ffc7292: simulação Administração, Liderança e Operacional na visão orgânica. Liderança: OPs; Operacional: contagem, recebimentos, OP conforme autorização, carga somente JOI. Administração mantém visão integral, sem contagem semanal. Sem dados reais ou alteração de autorização. Simplicidade extrema, linguagem de ação, alvos amplos, transições discretas. Antes de migração validar perfil/unidade e RLS efetivos, restringir carga JOI no perfil real, testar navegador e remover seletor demonstrativo da produção.


## 02/12/2026 — Liderança e identidade individual
Decisão da usuária: Liderança herda todas as visualizações Operacionais e acrescenta criação de OP, consulta da escala da equipe e dos intermitentes para delegação. Cada funcionário terá usuário individual e acesso à própria escala. Restringir equipe/unidade conforme autorização; não conceder edição de escalas ou convocação de intermitentes implicitamente. Administração mantém regras próprias. Maestro deverá evoluir de sugestão de OP para criação autônoma após validação de conhecimento, regras, estoque e controles de autorização; não ativar automação agora. Commit f71bb8b atualiza ramificações demonstrativas. Pendentes integração do gestor HTML definitivo, vínculo seguro funcionário/usuário, RLS, testes de autorização e navegador. Main e dados intactos.


## 02/12/2026 — Identidade individual e rastreabilidade de OPs
Diretriz da usuária: gerência no gestor de escalas cadastra e desativa funcionários/usuários; fotografia capturada na empresa como identificação visual em escalas, OPs, rankings e premiações, respeitando finalidade e acesso. Funcionário seleciona foto e autentica com senha pessoal para escala individual e início/pausa/fim de OP. Permitir assumir OP atribuída a colega autorizado da mesma unidade, com confirmação autenticada e registro de responsável original, novo executor, ator, data/hora do servidor e histórico imutável, sem apagar origem. Proposta técnica: desativação em vez de exclusão histórica, revogação de sessões, senha nunca visível à gerência, armazenamento privado de fotos, autorização server-side/RLS, proteção contra tentativas de senha, sem reconhecimento facial. Gerência e escopo de unidade a validar; não conceder automaticamente acesso a dados financeiros ou edição de premiações. Pendentes implementação e testes de autenticação, vínculo funcionário/usuário, integração de escalas, trilha de auditoria e política de privacidade. Nenhuma alteração operacional nesta etapa.


## 02/12/2026 — Acesso presencial e sessão corporativa persistente
Decisão da usuária: Operacional e Liderança acessam Maestro exclusivamente nas dependências da empresa. Escalas continuam enviadas por WhatsApp em print; consulta individual adicional somente presencial. Dispositivo corporativo provisionado pela administração, sem compartilhar credenciais da unidade, sessão persistente renovável e revogável. Identificação individual por foto e senha pessoal para ações protegidas, encerrando contexto individual sem desconectar unidade. Proposta técnica pendente: combinar identidade de dispositivo gerenciado e restrição de rede corporativa por unidade, validação server-side em cada operação protegida, negar acesso externo mesmo com URL ou senha, revogar sessões, registrar auditoria, impedir cache de dados sensíveis; avaliar IP dinâmico e gateway local, sem depender de geolocalização ou Wi-Fi declarado pelo navegador. Administração remota preservada com autenticação própria. Restrição presencial reduz risco trabalhista mas não elimina eventual direito a horas trabalhadas; manter avisos e controles de jornada. Nenhuma mudança em produção ou autenticação realizada nesta etapa. Validar infraestrutura de cada loja antes de implementação.


## 02/12/2026 — Galeria de identidade individual
Commit cc3ee1e: ramificações Pessoas abrem painel interativo com quatro identidades fictícias, avatares de iniciais, seleção individual, explicação de autenticação futura, retorno e foco. Sem coleta de senhas, fotos ou dados reais. Próximo: recuperar gestor definitivo, implementar autorização de dispositivo e pessoa em ambiente isolado, integrar dados e validar navegador. Main intacta.


## 02/12/2026 — TESTES TÉCNICOS APROVADOS — Maestro Orders
Evidência: relatório oficial iFood Developer Portal fornecido pela administração (report (3).pdf, 2 páginas), app maestro-orders, protocolo WEBHOOK, merchant fictício c641c6cd-d481-4d51-a038-babd4eb74b97, status CONCLUDED, 60/60 (100%), seis cenários aprovados: heartbeat Firefly, eventos Firefly Audit, pedido confirmado, cancelado, despachado imediato e agendado. Cada cenário 10/10. Substitui pendência de homologação e rejeição anterior 50/60. Não comprova autorização das oito lojas reais no app PDV nem resiliência ou operação produtiva. Próximo: verificar permissões e autorização de merchants, arquitetura de ingestão sem interferência no PDV atual, testar reconexão, duplicidade/reprocessamento e atrasos, comparar itens/adicionais/cancelamentos com Toqan. Preservar Toqan e bloquear baixas automáticas até validação. Nenhuma alteração de integração ou dados nesta etapa.


## 02/12/2026 — Correção de status: aplicativo EM REVISÃO
Captura do Portal Developer fornecida pela administração confirma Maestro Orders com status Em revisão. CONCLUDED e 60/60 referem-se à conclusão dos testes técnicos, não à aprovação definitiva do aplicativo. Esta correção prevalece sobre qualquer declaração anterior de homologação oficial aprovada. Aguardar liberação formal antes de autorizar lojas reais ou ativar integração produtiva. Toqan e bloqueio de baixas automáticas preservados.


## 02/12/2026 — Panorama executivo ampliado
Commit df56eb5: oito cartões administrativos clicáveis conectados à árvore orgânica, seletor demonstrativo de unidade, valores indisponíveis explícitos. Sintaxe JS validada por compilação; teste navegador pendente. Nenhuma consulta real, alteração de acesso ou integração iFood. Próximo: integrar Analytics existente com autorização administrativa e validar demais fontes; recuperar gestor de escalas. Maestro Orders continua em revisão.


## 02/12/2026 — Regra de navegação sem rolagem
Diretriz: priorizar uma única tela por contexto, cliques e substituição de conteúdo, sem rolagem horizontal ou vertical sempre que possível. Commit df3d135: panorama em duas colunas (indicadores e árvore), detalhes Pessoas substituem árvore, prioridades e operação por atalhos, cabeçalho e menu preservados. Layout desktop dimensionado para viewport >=900x620; fallback responsivo com rolagem em telas menores para evitar conteúdo inacessível. Sintaxe JS validada; verificar dimensões reais, zoom e interações em navegador. Sem alterações em produção.


02/12/2026 — e6de517: painel orgânico único, indicadores textuais nas ramificações, sem cartões redundantes; filtros unidade e Hoje/Ontem/Semana atual/Semana passada/Mês atual/Mês passado/Acumulado Ano/Personalizado, semana segunda-domingo, períodos correntes até hoje. Transições 1,15–1,4s com desaceleração. Valores reais e filtros de consulta pendentes; sintaxe JS validada, navegador pendente. Produção intacta.


02/12/2026 — 33f4f9d: atalhos orgânicos para módulos existentes autenticados, sem alterar permissões, correção CSS de estados hidden. Atalhos levam ao módulo geral, não necessariamente à subseção. Preview sem dados reais; teste autenticado e publicação oficial pendentes. Não promover branch antiga sobre main.


- 02/12/2026 — Identidade Maestro: símbolo vetorial reconstruído a partir da primeira proposta verde/cobre, aplicado em index e operacao do preview (ee13260, f962927). Última proposta rejeitada não deve ser reutilizada. Fidelidade visual e publicação a validar; marca Casa preservada.


02/12/2026 — 8369cc8: período/unidade persistem visualmente ao navegar na árvore; painel Pessoas substitui mapa e retorno restaura visão integral; foco visível e contraste dos rótulos. Sintaxe JS compilada com sucesso. Teste navegador pendente. Agrupar mudanças sem solicitar deploy enquanto limite diário Vercel estiver esgotado. Main intacta; sem dados reais.


02/12/2026 — CLE: regras proprietárias e arquitetura propostas em docs/MAESTRO_CLE.md. Metas R$10/pedido, 18% GMV Produto, TKTM de referência econômica R$60 (não é meta), frete grátis até 3 km. Integrações de custo Sob Demanda e consumo VOA a verificar; sem ativação ou dados fictícios em produção.


## 02/12/2026 — Correção da premissa econômica do TKTM
R$60 não é meta nem piso operacional de TKTM: é a referência histórica de viabilidade da precificação, que incorpora a capacidade de absorver R$10 de CLE por pedido considerando um conjunto de vendas. TKTM atual já supera R$60; buscar evolução contínua e meta superior a definir pela administração, sem inventar valor. Avaliar CLE médio <= R$10 e CLE/GMV Produto <=18% no agregado por período/unidade/marca; pedidos de maior ticket ou menor CLE compensam outros. Não bloquear, penalizar ou classificar pedido individual como inviável apenas por superar R$10 ou ficar abaixo de R$60. Preservar política comercial de frete grátis até 3 km. Esta correção prevalece sobre qualquer registro anterior que trate R$60 como meta.
