
24/11/2026 — Segurança: RLS habilitado em stock_local_purchase_checks e stock_restored_suggestion_ignored; acesso direto anon/authenticated/public revogado; cinco RPCs administrativas mantidas para authenticated, com checagem interna de admin. Não desabilitar RLS para corrigir erros de interface.


Histórico de contagens: seção administrativa separada, somente leitura, consulta stock_counts enviados e stock_count_items, filtros loja/data, paginação e detalhe incluindo zeros. Nomes/unidades/categorias vêm do cadastro atual, não de snapshot histórico.


**[CÓDIGO — 23/11/2026]** Na área Compras em Joinville, produtos das listas de supermercado e fornecedores podem ser selecionados por caixas individuais e confirmados em grupo com botão `Já comprei (N)`, com `Selecionar todos` e `Desmarcar todos`. A confirmação única usa a RPC existente `stock_local_purchase_mark` com IDs de todos os itens selecionados, preservando previsão de recebimento e separação de carga. Commit `82bff39`; validação funcional pendente.


**[CÓDIGO — 23/11/2026]** A tela de compras sugeridas preserva rascunhos de fornecedores, datas, quantidades, seleção e origem/fornecedor CARGAJOI no `localStorage` do navegador, com chave `cde_purchase_drafts_v1` e identificação por loja/contagem/item/produto. O salvamento ocorre em alterações de campos, saída da página e antes de reconstruir a lista. Não sincroniza entre dispositivos. Após confirmação de compra, os itens confirmados são removidos do rascunho. Commit `ea7ae118`; teste funcional pendente.


**[REGRA/CÓDIGO — 18/11/2026]** Compras sugeridas: cada categoria possui seletores gerais de origem CARGAJOI e fornecedor JOI. Eles atualizam somente os itens da categoria cujo fornecedor logístico é CARGAJOI, preservando edição individual. Selecionar fornecedor aplica origem FORNECEDOR_JOINVILLE; supermercado e estoque disponível dispensam fornecedor comercial. As escolhas permanecem no rascunho até confirmação da compra. Commit `cfc6782`; validação funcional pendente.


**[CADASTROS — 18/11/2026]** VINAGRE (Mercearia) e PAPEL HIGIÊNICO (Descartáveis) integram a lista semanal de contagem de todas as unidades, ambos em UN, sem pedido de compra imediato. PIMENTA DO REINO foi ocultada das contagens JOI/JAR/FLN/CWB por `stock_count_visibility`, preservando cadastro e histórico; PIMENTA EM GRÃO permanece visível. Alteração direta no Supabase, sem mudança de código.


**[REGRA/CÓDIGO/BD — 18/11/2026]** Origem `ESTOQUE_JOINVILLE` significa produto já disponível em Joinville, sem nova compra/encomenda, mas ainda incluído na separação CARGAJOI. Campo `stock_purchase_order_items.cargajoi_purchase_source` aceita essa opção; RPC `stock_set_cargajoi_item_source` foi ajustada, mantendo restrição de admin. Tela `lista-semanal/index.html` permite selecionar a origem e exibe no grupo de produção/estoque disponível. Commit `3303b11`.


**[REGRA — 18/11/2026]** Os cinco ESTROGONOFES e TIKKA MASALA são produção própria da cozinha Joinville. Nas compras CARGAJOI não devem exigir fornecedor comercial nem entrar em lista de supermercado/encomendas; devem continuar na separação de carga. A interface os identifica pelo cadastro de produto e os apresenta em grupo Produção própria. Commit `a4589a7`; validação funcional pendente.


**[REGRA — 18/11/2026]** CARGAJOI indica transporte/separação, não forma de aquisição. Cada item deve ter origem SUPERMERCADO ou FORNECEDOR_JOINVILLE com fornecedor real; compras de supermercado não exigem identificar Fort/Giassi. As listas de aquisição devem permanecer separadas, e todos os itens seguem na separação da carga. Classificação deve poder variar por compra, preservando padrões de cadastro. Commit `16be314b`, ajuste `b15d95e`. Não atribuir origem a pedidos existentes por suposição.


**[REGRA/CÓDIGO — 18/11/2026]** Na seção Compras sugeridas pelas lojas, o botão `Excluir selecionados` ignora em lote as sugestões marcadas, respeitando filtro de loja. Usa RPC `stock_ignore_restored_item` para recuperadas e `stock_ignore_purchase_suggestion` para contagens, com confirmação, processamento individual e relatório de falhas. Não apaga cadastros, pedidos confirmados nem estoque. Commit `626a68c`; validação funcional pendente.


**[REGRA/CÓDIGO — 18/11/2026]** Após envio confirmado de contagem semanal (`stock_counts.status='enviado'`), o login da loja deve ocultar a lista preenchida e os botões de edição, exibindo confirmação clara de sucesso, inclusive após recarregar. Isso é somente apresentação: contagem e itens permanecem preservados no Supabase para histórico e sugestões de compra. Commit `5a2190a`; validação de interface pendente.


**[REGRA — 18/11/2026]** Toda compra com fornecedor CARGAJOI usa obrigatoriamente origem `FORNECEDOR_JOINVILLE` (exibida como FORNECEDOR JOI) e fornecedor de origem cadastrado `JOINVILLE`, inclusive sugestões restauradas. Destino permanece independente. Interface bloqueia esses campos. Commit `74f9444`; validação no navegador pendente.

# CONTEXTO DO PROJETO — CASA DO ESTROGONOFE
Atualizado em 18/11/2026. Repositório: `jaimejoaoferreirafilho-tech/strogosite`, branch `main`.

## INSTRUÇÕES PARA NOVAS CONVERSAS DO CHATGPT
1. **Antes de qualquer alteração**, ler integralmente `docs/CONTEXTO_DO_PROJETO.md`, `docs/HISTORICO_DE_ALTERACOES.md` e `docs/PENDENCIAS.md`.
2. Consultar **o código atual** da branch `main` no GitHub, nunca presumir que o resumo documentado seja a implementação vigente.
3. Inspecionar os commits recentes e verificar se houve reversões; conferir SHA do arquivo e commit antes de gravar.
4. Consultar a implantação **de produção** do projeto `strogosite` na Vercel, seu estado e, quando disponível, o commit publicado.
5. Consultar somente a estrutura e os dados **relevantes** do Supabase, com queries de leitura inicialmente.
6. Retomar prioridades e pendências em `docs/PENDENCIAS.md` e confirmar qual tela/URL o usuário está vendo.
7. Não repetir tentativas que falharam sem diagnosticar a causa, conferir o arquivo certo e testar sintaxe e comportamento.
8. Preservar funcionalidades, autenticação, dados e histórico; não tocar em finanças/contas a pagar no Bling.
9. Não executar operações destrutivas em banco, cadastros ou produção sem autorização explícita. Não expor senhas, chaves, dados pessoais nem tokens.
10. Atualizar estes três documentos após cada alteração relevante, registrando resultados **observados** e o próximo passo. Documentação não é prova de funcionamento.
11. Para alteração de UI: confirmar tela real, modificar o menor trecho possível, verificar sintaxe dos scripts (inclusive módulos), revisar diff, verificar Vercel e pedir teste funcional quando não houver teste autenticado. **READY não significa funcionalidade validada**.
12. No encerramento de uma sessão longa, atualizar `PENDENCIAS.md` antes de prosseguir.

## Legenda de evidência
- **[CÓDIGO]**: observado nos arquivos atuais do GitHub em 18/11/2026.
- **[BANCO]**: confirmado em consultas somente de leitura ao Supabase.
- **[REGRA]**: definido pelo usuário em conversas; pode exigir confirmação no código.
- **[RELATO]**: comportamento confirmado ou relatado pelo usuário; não equivale a teste automatizado.
- **[A VERIFICAR]**: não comprovado; nunca presumir que já esteja implementado.

## Objetivo e infraestrutura
**[REGRA]** Portal operacional para quatro unidades: Joinville (JOI), Jaraguá do Sul (JAR), Florianópolis (FLN) e Curitiba (CWB), integrando contagem periódica, compras, cotações, previsões de recebimento, separação de cargas, estoque, fichas técnicas e ordens de produção. Substituir listas manuais, reduzir erros de unidade e preservar rastreabilidade.

**[CÓDIGO]** Repositório `strogosite` contém páginas HTML/JavaScript com cliente `@supabase/supabase-js`. Arquivos verificados:
- `index.html`: site público institucional, distinto do portal operacional.
- `lista-semanal/index.html`: contagens, compras sugeridas/avulsas, cadastro, movimentações, fornecedores, listas de supermercado e CARGAJOI, administração de acessos e telas de separação.
- `op/index.html`: recebimentos, produção, fichas técnicas e estoque.
- `equipe/index.html`: área de equipe/intermitentes; lógica distinta do portal de estoque.
Outros caminhos do repositório devem ser inventariados antes de alterações; não pressupor que esta lista seja exaustiva. `README.md` e `vercel.json` não foram localizados nos caminhos testados.

**[CÓDIGO/BANCO]** Backend Supabase do projeto Casa do Estrogonofe, projeto identificado por ref `xbpzjvxocnnqefajsnto`, região `sa-east-1`, consultado como `ACTIVE_HEALTHY` em 18/11/2026. Não inserir credenciais na documentação. Há autenticação por Supabase e funções RPC `stock_*`.

**[VERCEL]** Projeto `strogosite`, domínio `www.casadoestrogonofe.com.br` e `casadoestrogonofe.com.br`; última implantação de produção consultada antes da criação da documentação: `dpl_D9sBfNJzYb7UbY6KjwvWDACEwkQ2`, `READY`. Verificar novamente em novos chats: documentação cria novos commits e pode acionar deploy sem alterar aplicação.

**[REGRA/A VERIFICAR]** Resend para e-mails de confirmações e notificações; não foi localizada uma implementação Resend nos três arquivos operacionais examinados. Verificar Edge Functions, configuração externa e serviços conectados antes de descrever comportamento. Não acessar ou publicar segredos.

## Usuários e permissões
**[REGRA]** Administração pode confirmar/editar compras, realizar entradas justificadas e cancelar OPs; não deve executar contagem semanal. Equipes das lojas acessam contagem, previsões de recebimento e OPs conforme permissão; saldos de estoque não devem ficar expostos às lojas. A equipe de Joinville separa CARGAJOI. Lideranças possuem acesso próprio à área OP.

**[CÓDIGO]** A página Lista Semanal verifica `admin()` e `profile.unit_code` para mostrar botões de carga apenas a admin/JOI; botões para JAR/CWB/FLN dependem de linhas retornadas por `stock_cargajoi_picking_list`. A página OP distingue autenticação de equipe e liderança. **[A VERIFICAR]** Revisar políticas RLS, grants, permissões efetivas e papéis antes de alterações de acesso; a presença de controle na interface não garante isolamento no banco.

## Fluxos operacionais e dependências
### Contagens e compras
**[REGRA]** Contagens duas vezes por semana, segunda e quinta após almoço; todos os itens devem ter número (zero permitido); histórico de contagem imutável. Unidades e embalagens por produto são explícitas; mínimos podem ser decimais. As sugestões dependem de contagens e mínimos. Administração escolhe fornecedores, quantidades, datas de entrega e confirma compra. Itens ignorados não devem reaparecer indevidamente.

**[CÓDIGO/BANCO]** `stock_counts`, `stock_count_items`, `stock_targets`, `stock_purchase_suggestion_ignored`, `stock_purchase_orders`, `stock_purchase_order_items`, `stock_suppliers`, `stock_supplier_products`. `lista-semanal/index.html` contém `purchases()`, compra avulsa, fluxo de sugestões restauradas de pedidos cancelados e funções de confirmação/ignorados. RPCs presentes: `stock_approve_suggested_purchases`, `stock_ignore_purchase_suggestion`, `stock_cancel_pending_purchase`, `stock_ignore_restored_item`, `stock_ignored_restored_suggestions`.

**[REGRA]** Compras avulsas podem ocorrer sem contagem; fornecedor CARGAJOI usado para abastecer outras lojas. Produtos em cadastros sempre em **MAIÚSCULAS**. Padronizar insumos produtivos em KG conforme fichas técnicas, mas respeitar unidade de compra/embalagem (UN, FD, CX etc.) e conversões efetivamente cadastradas.


**[REGRA/CÓDIGO — 18/11/2026]** Na compra avulsa, o administrador pode escolher uma data e aplicar a todos os itens da loja selecionada. Para os seis produtos acabados (ESTROGONOFE DE FRANGO, DEFUMADO, CARNE, MIGNON, TRIFOLATI e TIKKA MASALA), os campos são preenchidos automaticamente com fornecedor CARGAJOI, origem FORNECEDOR JOI e fornecedor de origem Joinville (cadastro de fornecedor), mantendo a loja de destino escolhida. Implementação em `lista-semanal/index.html`, commit `cf1874a`. **[A VERIFICAR]** Funcionamento completo no navegador e confirmação de compra.

**[REGRA/CÓDIGO — 18/11/2026]** Na compra avulsa, lixeira individual e ação em lote removem apenas itens em preparação da unidade exibida, sem chamadas de exclusão ao banco. Botões Selecionar todos, Desmarcar todos e Excluir selecionados operam sobre itens da loja selecionada. Não afetam pedidos confirmados nem sugestões de contagem. Commit `82f298b`; confirmação em navegador pendente.

### Listas supermercado e fornecedores
**[REGRA]** Manter lista consolidada de supermercado e listas por fornecedores de Joinville (ex.: Mercado das Embalagens). Não criar lista geral redundante de Joinville. Buscar itens de compras JOI com fornecedores **Fort** e **Giassi** e agregar produtos idênticos para compra e distribuição, mantendo destino/data. Classificação da origem da CARGAJOI ocorre na confirmação da compra, sem tela duplicada de classificação.

**[CÓDIGO]** `renderCargaJoi()` em `lista-semanal/index.html` monta consolidações e permite marcar `Já comprei` por produto; `stock_local_purchase_checks`, `stock_local_purchase_checked_ids` e `stock_local_purchase_mark` persistem marcações. **[A VERIFICAR]** Testar fluxo real de agrupamento, exclusão da lista após marcação e integridade das datas/destinos. Marcar compra não deve registrar entrada em estoque.

### CARGAJOI e recebimentos
**[REGRA]** A equipe de JOI separa as cargas para JAR, CWB e FLN. Botões `Carga Jaraguá`, `Carga Curitiba`, `Carga Floripa` devem aparecer apenas havendo compras CARGAJOI correspondentes. Checklist individual, persistência de separação e data prevista de recebimento.

**[CÓDIGO/BANCO]** `renderCargaScreen()` e `refreshCargaButtons()` em `lista-semanal/index.html`; RPCs `stock_cargajoi_picking_list` e `stock_cargajoi_picking_set`; tabela `stock_cargajoi_picking`.

**[REGRA]** Na **tela Recebimento** de `op/index.html`, dentro do mesmo pedido CARGAJOI, exibir primeiro grupo `ESTROGONOFES E TIKKA MASALA` (ESTROGONOFE DE FRANGO, ESTROGONOFE DEFUMADO, ESTROGONOFE DE CARNE, ESTROGONOFE DE MIGNON, ESTROGONOFE TRIFOLATI, TIKKA MASALA) e segundo grupo `DEMAIS INGREDIENTES E PRODUTOS`. Não separar em pedidos distintos nem alterar as quantidades recebidas.

**[CÓDIGO/RELATO]** Commit `5f09c21` alterou `op/index.html` para ordenar e inserir cabeçalhos dentro de `renderOrders()`; scripts passaram em validação sintática. Usuário confirmou `Ficou ótimo` em 18/11/2026. **[A VERIFICAR]** Não há teste E2E automatizado comprovado; validar com novos pedidos e diferentes lojas.

**[CÓDIGO]** Recebimento de pedido utiliza `stock_receive_purchase` e campos de quantidade recebida; confirmações alimentam movimentações de estoque. Histórico de recebimento e diferenças entre previsto e recebido aparecem em `op/index.html`. Não confundir tela de separação de carga em `lista-semanal/` com tela de recebimento em `op/?area=recebimento`.

**[CÓDIGO/BANCO — 18/11/2026]** A equipe JOI pode concluir despacho CARGAJOI por destino (JAR/CWB/FLN) e data prevista, apenas após todos os itens estarem marcados como separados. O botão `Concluir e despachar carga` chama `stock_cargajoi_dispatch`; a tabela `stock_cargajoi_dispatched` registra cada item e o responsável/horário, e `stock_cargajoi_picking_list` deixa de listar itens despachados. A compra e o recebimento no destino não são alterados. Commit de UI `8e3ed4c`; validação autenticada pendente. Itens novos posteriores permanecem disponíveis, mesmo para mesma data.

### Fichas técnicas, OP e estoque
**[REGRA]** OPs por receitas, rendimentos previstos e reais, estados planejada/em andamento/finalizada/cancelada; controle de insumos, produtos transformados, embalagens, perdas, rendimento e tempo. Produção deve verificar disponibilidade de estoque antes de baixar insumos; cancelamento deve respeitar reversão de movimentos. Lojas não veem saldos; admin gerencia ajustes manuais com motivo.

**[CÓDIGO/BANCO]** Tabelas `stock_products`, `stock_product_kg_conversions`, `stock_recipes`, `stock_recipe_items`, `stock_production_orders`, `stock_movements`, `stock_manual_adjustments`. RPCs incluem `stock_create_recipe_with_output`, `stock_edit_recipe`, `stock_check_production_supply`, `stock_prepare_production_order`, `stock_start_production`, `stock_finish_production`, `stock_cancel_production`, `stock_register_manual_adjustment`. `op/index.html` contém telas de receitas e OPs. **[A VERIFICAR]** Verificar fórmulas de rendimento e reversões caso a caso; não presumir testes concluídos.

**[REGRA]** Exemplos de decisões de ficha técnica informadas em conversas anteriores (verificar cadastro atual antes de usar): MOLHO ESTROGONOFE com rendimento 38 KG e água removida; CEBOLA BATIDA rendimento 0,653 KG por KG com casca; FRANGO NAT fator de cocção 0,81; OP de produto final usa MOLHO PRONTO + PROTEÍNA PRONTA + CHAMPIGNON + POUCH; arroz cozido rendimento aproximado 3x. Embalagens podem ser UN; ingredientes padronizados em KG, incluindo líquidos após conversão apropriada.

## Restrições e cautelas
- **[REGRA]** Não tocar contas a pagar, caixa, conciliação bancária ou repasses iFood já geridos manualmente no Bling. Este portal é projeto operacional distinto; integração Bling/iFood não foi confirmada nestes arquivos.
- Não duplicar produtos (especialmente `OVOS` e produtos acabados), não apagar registros históricos, não modificar saldos nem movimentações sem autorização.
- Diferenciar **sugestão ignorada**, **pedido cancelado**, **compra confirmada**, **carga separada** e **recebimento efetivado**: são estados e consequências distintos.
- Não confundir mudança visual com mudança de banco. Usar mudanças pequenas e revisão de diff; nunca afirmar `resolvido` só por commit/READY.
- Não gravar segredos, identificadores pessoais de funcionários, contatos privados ou credenciais.

## Protocolo de testes e manutenção
1. Ler documentação, recuperar SHA atual do arquivo e histórico dos commits.
2. Reproduzir a falha no caminho e perfil corretos; distinguir `/lista-semanal/` de `/op/?area=recebimento`.
3. Conferir dados reais relevantes com SQL **somente de leitura** e RPCs, sem modificar dados produtivos durante diagnóstico.
4. Revisar escopo, efeitos e autorização; preparar reversão de arquivo.
5. Validar JavaScript e fluxo de UI, especialmente concatenação de HTML em `renderOrders()` (tentativas anteriores quebraram sintaxe e acesso).
6. Publicar somente alteração revisada; verificar status do deploy e executar teste funcional quando possível.
7. Registrar em `HISTORICO_DE_ALTERACOES.md` o que de fato foi testado; em `PENDENCIAS.md` o que permanece.
8. Atualizar CONTEXTO para decisões novas; manter documentação sincronizada no mesmo commit ou no commit de documentação imediatamente seguinte.

## Serviços e pontos ainda não recuperados
**[A VERIFICAR]** Inventário completo do repositório e demais funções; implantação exata do commit pós-documentação; implementação de Resend/Edge Functions; testes automatizados e observabilidade; matriz completa de RLS; regras atuais de todas as fichas técnicas; validação real do fluxo de `Já comprei`, listas de fornecedores e exclusão de sugestões recuperadas. Consultar `PENDENCIAS.md` para prioridade e próximo passo.


### 25/11/2026 — Sugestões recorrentes de compra
Corrigido em `lista-semanal/index.html` (commit 2898c2e): pedidos recebidos não bloqueiam novas sugestões de contagens; pedidos previstos bloqueiam duplicidade por unidade/produto; pedidos já vinculados à mesma contagem e descartes continuam protegidos. Recuperação de cancelados mantém filtro histórico anterior. Vercel READY produção confirmado; teste visual autenticado pendente. CREME CULINÁRIO JOI: 5 caixas, mínimo 15; nova compra avulsa de 20 caixas prevista para 26/11 já existente, sem duplicar. Conferir sugestões recuperadas antes de confirmar compras. Próximas etapas: navegação e visualização das listas, automação de compras e depois adoção das OPs.


25/11/2026 — Compras: navegação separada por ação (2ad11fa), CARGAJOI interno aceito no RPC e fora das listas de compra; checklist independente da compra. Sugestões futuras recuperam último fornecedor não cancelado por unidade/produto, origem e fornecedor CARGAJOI; rascunhos manuais prevalecem, fornecedor histórico deve continuar habilitado. Histórico paginado (cc0a46d). Pendente validação visual e funcional, indicação item não recebido no checklist e unificação pedidos diretos/Joinville.


25/11/2026 — Importador Analytics agregado publicado (bed83e36, Vercel READY produção). Quatro CSVs: vendas 15 colunas, controle, cancelamentos e conciliação de tamanhos. Validação local e pendências por produto-dia; chave loja/produto/opção. Sem persistência ou baixa. Pendente teste autenticado com ZIP extraído, cobertura completa, mapeamento e composição, persistência admin com RLS, cancelamentos complementares, idempotência e simulação antes do inventário. Não agendar Toqan ainda.


25/11/2026 — Tolerâncias aprovadas e cadastradas no Supabase: acabados e bebidas 0/0; proteínas 2/5; frios 3/7; mercearia 3/10; hortifruti e descartáveis 5/10; limpeza 5/15. Tabelas stock_count_category_tolerances e stock_count_product_tolerances com RLS admin. RPC stock_count_audit_preview calcula saldo registrado até envio da contagem, sempre PENDENTE_BASE_E_VENDAS até inventário e cobertura temporal validada; não é conciliação definitiva, unidades ainda precisam validação. Sem movimentações. Pendente UI, histórico imutável, classificação final, ZIP e composição de venda.


## 27/11/2026 — Diretriz estratégica: planejamento integrado de produção e capacidade
Meta expressa pela administração: após validar OPs e integrar estoque, automatizar previsão de demanda por loja, necessidade e data de CARGAJOI, compras e criação/sequenciamento de OPs. Planejamento deve respeitar estoque, trânsito, validade, capacidade de equipamentos, precedências entre fichas, escalas, pausas, habilidades, tempos de trabalho ativo versus espera/cocção e tarefas simultâneas viáveis. Registrar dados reais de execução, rendimento, responsáveis/equipe, motivos de atraso e não realização; preservar histórico e versões das fichas. Evoluir para análise agregada de capacidade de mão de obra, gargalos, ociosidade e cenários de contratação/redimensionamento, com revisão humana e sem decisões automáticas individuais de desligamento. Separar falhas de planejamento, falta de insumos/equipamentos e fatores de execução. Sugestões de OPs e cargas inicialmente sujeitas à aprovação administrativa; não gerar tarefas inviáveis. Fase atual: validar OPs sem movimentar estoque; integração e automação somente após validação e inventário. A mudança de modo sem estoque ainda não teve confirmação técnica nesta conversa. A granularidade diária do Analytics impede conciliação exata intradiária; manter pendência sem estimativas tratadas como fatos. Esta diretriz não autoriza alterações de estoque ou RH agora.


## 29/11/2026 — Conferência de inventário antes da abertura
Decisão administrativa: contagens físicas segunda e quinta, antes das 09h e antes de qualquer venda, nas quatro unidades. Substitui a regra anterior após almoço. Criar tela administrativa CONFERÊNCIA DE INVENTÁRIO por unidade, data e contagem, agrupada por categoria e item, físico versus teórico na referência da contagem, diferença absoluta e percentual, cores conforme tolerâncias aprovadas (incluindo zero para acabados e bebidas). Excluir vendas do próprio dia; incluir vendas validadas até D-1, recebimentos, produção e transferências efetivos até a contagem, sem dupla baixa. Registrar corte temporal e unidades de medida, preservar contagem e versões de auditoria. Sem base inicial, cobertura completa das duas marcas, mapeamento de consumo ou movimentações confiáveis, indicar PENDENTE, nunca classificar divergência como perda. Recalcular após importações tardias e correções, sem alterar contagem original. Toqan relata rotina 09h ativa, ZIP privado no Drive, POST e tentativas condicionais ainda em avaliação; não ativar baixa automática antes de testes e inventário inicial. Tela e cálculo definitivo pendentes de implementação; esta entrada documenta a decisão, não uma entrega funcional.

## 30/11/2026 — Maestro Core e conferência iFood

Maestro Core usa o aplicativo centralizado `maestro-jamall`. Na seção administrativa Vendas, a rota GET `/api/maestro` valida a sessão Supabase e o perfil admin aprovado e ativo. Consulta Analytics por merchantId cadastrado em `maestro_merchants` com RLS, canal IFOOD e data encerrada. Os identificadores vieram do controle Toqan. As duas credenciais OAuth permanecem somente no servidor. A conferência é de leitura e o CSV fica no navegador. Preservar Toqan e a etapa de inventário inicial.


## 30/11/2026 — Maestro Core: auditoria reutilizável de sete dias
**[CÓDIGO]** Em Vendas, a administração dispõe de `Auditar 7 dias` e `Baixar auditoria CSV`. A partir da data final escolhida e do CSV `CONTROLE_COLETA_IFOOD.csv` selecionado no navegador, consulta os oito merchants cadastrados na tabela protegida `maestro_merchants` para os sete dias (56 consultas) com concorrência limitada a 3. Compara pedidos concluídos por padrão; opção de todos os status apenas com critério explicitamente escolhido. Classifica CONCORDANTE, DIVERGENTE, PENDENTE (controle ausente/duplicado, PRELIMINAR, outros estados ou invalidade) e ERRO_API. CSV gerado exclusivamente no navegador; não há inserções no banco, webhook, Orders, baixa ou movimentação de estoque. Preserva Toqan.
**[TESTE]** Módulo passou validação sintática e simulação controlada com 56 consultas: 53 concordantes, 1 divergente, 1 preliminar pendente e 1 erro de API; nova regressão automatizada registrada em `test/maestro.cjs`, execução em CI e navegador administrativo real ainda não comprovadas. A implantação Vercel do commit `8c9f630` foi observada READY, sem garantia de E2E. Não usar ausência de dados como zero validado. A discrepância histórica de +10 pedidos (18–24/11) não foi resolvida nesta entrega.
**[BLOQUEIO]** iFood Order devolveu HTTP 403 com credenciais atuais; Events não testado. Seguir homologação e autorização de módulos exclusivamente por canais oficiais iFood, verificando critérios de categoria e necessidade de acknowledgment; nenhum processamento/acknowledgment de pedidos deve ser ativado antes disso. Sem provas de cobertura de produtos/adicionais e cancelamentos parciais, não executar baixas automáticas.


## 30/11/2026 — Regra oficial iFood: BI não pode homologar Order só para leitura
**[DOCUMENTAÇÃO EXTERNA VERIFICADA]** Política oficial https://developer.ifood.com.br/en-US/docs/getting-started/homologation/categories : categoria `BI` tem **Analytics**; `Order` é exclusivo de PDVs em tempo real e aplicativos BI não são homologados com esse módulo. Regra explícita: módulos operacionais não são aceitos para uso exclusivamente read-only, exceto Financial e Analytics. Critérios de Order/Events (https://developer.ifood.com.br/en-US/docs/food/guides/modules/order/homologation) exigem gerenciar confirmação, eventos/acknowledgment, cancelamento, despacho e conclusão de pedidos, não uma simples consulta a detalhes. **Esta constatação substitui a hipótese anterior de apenas solicitar liberação de Order e Events no app BI.** Não alterar categoria, abrir segundo PDV operacional, ativar Events/Order ou assumir processamento/acknowledgment de pedidos sem decisão administrativa específica. Consultar suporte iFood sobre via oficial de relatório de produtos/opções em BI ou integração de dados, mantendo Toqan até comprovar substituto válido. HTTP 403 da consulta pontual não prova por si só a causa, mas a restrição de categoria é documentada.


## 30/11/2026 — Dashboard gerencial iFood exclusivo da administração
Nova área `dashboard` em Lista Semanal, com filtros cidade, marca, múltiplas lojas/rede e mês atual, anterior, ano ou datas personalizadas (até ontem, máximo 366 dias). Usa GET /api/maestro com sessão e perfil admin aprovado ativo, merchant cadastrado e intervalos de até 31 dias, divididos por mês, três consultas simultâneas. GMV produto, total, entrega (diferença), ticket ponderado, pedidos concluídos e cancelados, média de GMV dos meses completos encerrados. Valores apenas canal iFood; não confundir GMV com receita líquida. Falha de cobertura bloqueia totais; dados sujeitos a revisão. CMV e percentual, CLE, lucro e margem aparecem indisponíveis até integração futura; recebimentos confirmados alimentam custo de aquisição, CMV exige consumo/estoque e critérios de custeio. Sem alteração de estoque, Toqan ou permissões. Usuário informou envio do ticket pelo Portal Developer; número não informado. Commits 2617b62, 8eb4163, 1e4c88e, 1e76f0d. Deploy 1e76f0d READY; sintaxe e teste de cálculo/divisão mensal aprovados em simulação. Consulta real de intervalo mensal/anual e navegador admin ainda não validados; API pode limitar histórico/intervalo, não assumir cobertura. Próximo passo: testar com sessão administrativa, comparar mês com fonte iFood e confirmar semântica de entrega. Sem cache persistente ou rotina agendada nesta etapa.


## 01/12/2026 — Maestro Orders: homologação PDV
Suporte iFood informou ao usuário que PDV separado pode coexistir sem atuar no fluxo real, mas exige homologação integral Order/Events. Aplicativo de teste centralizado autorizado em Merchant, Order, Events; loja fictícia exclusiva c641c6cd-d481-4d51-a038-babd4eb74b97. Variáveis TEST separadas na Vercel. API GET administrativa isolada (78bb370), painel Vendas (e00988b), sem comandos operacionais. Sintaxe validada; autenticação real e status pendentes de clique admin. Webhook, evidências e demais etapas ainda pendentes. Preservar Analytics, Toqan e estoque.


## 01/12/2026 — Cancelamento e expedição na loja fictícia
O painel administrativo consulta os motivos do pedido, revalida o código escolhido e acompanha o evento após a solicitação. Aceite HTTP 202 deixa o resultado pendente. A loja fictícia dispõe também de pronto para retirada após confirmação e despacho de entrega própria após o evento RTP. Credenciais TEST e conferência do merchant continuam obrigatórias.


## 01/12/2026 — Segurança e estados na homologação Orders
O painel administrativo de pedidos fictícios deve restringir a listagem ao merchant de testes e diferenciar resposta HTTP de confirmação pelo evento correspondente. Uma resposta 202 indica solicitação aceita para processamento, não conclusão de cancelamento, confirmação ou expedição. Preservar exclusividade da loja fictícia, Toqan, Analytics e bloqueio de movimentações de estoque.


## 01/12/2026 — Diagnóstico de cancelamento HTTP 400
Em rejeição HTTP 400 de cancelamento, consultar novamente eventos do mesmo merchant/pedido e distinguir códigos de erro documentados; não repetir POST automaticamente.


## 01/12/2026 — InvalidParameter no pedido 9661
Manter reason como string conforme guia e referência oficial; exibir mensagem de validação sanitizada apenas na rota administrativa de teste.


## 01/12/2026 — Campo cancellationCode exigido pela API real
Substitui orientação anterior de payload reason: a API real de homologação exige cancellationCode no corpo JSON de requestCancellation. O valor continua sendo o código retornado pela consulta de motivos.


## 01/12/2026 — Cancelamento validado no pedido 8031
Cancelamento via cancellationCode validado na interface administrativa em pedido fictício 8031, com evento CAN confirmado. Manter isolamento do merchant TEST.


## 01/12/2026 — Pronto para retirada validado
Comando pronto para retirada validado na interface de homologação no pedido 9661; evento RTP recebido.


## 01/12/2026 — Despacho validado
Despacho de entrega própria validado no painel no pedido fictício 9661 após RTP; evento DSP recebido. Preservar restrição à loja TEST.


## 01/12/2026 — Etapa final do portal iFood
Portal iFood Developer etapa 5/5 exige exibir Concluído para o pedido de referência específico; conclusão automática, sem comando adicional.


## 01/12/2026 — Reinício da homologação
Reiniciar homologação do mesmo aplicativo maestro-orders, módulos EVENTS e ORDER, preservando código e credenciais TEST existentes.


## 01/12/2026 — Ciclo completo na nova homologação
Nova homologação: ciclo completo do pedido fictício 8260 validado, incluindo CON automático e exibição Concluído; UUID coincide com referência oficial.


## 01/12/2026 — Relatório oficial 50/60 e estratégia de confirmação
Homologação avalia seis cenários técnicos apesar de cinco etapas visuais. Na etapa 2, identificar todos os pedidos gerados e confirmar os quatro quando não houver instrução específica em contrário; preservar referência de cada cenário.


## 01/12/2026 — Integração da visão cognitiva original
A visão original de Organização Cognitiva passa a orientar a evolução do Maestro Core. Consultar docs/MAESTRO_VISAO_COGNITIVA.md junto aos três documentos permanentes. Contratos IO e Diretor v1.1 preservados conceitualmente; textos integrais ainda não recebidos.


## 01/12/2026 — Arquitetura visual
Nova diretriz de experiência: orgânica, intuitiva, clean e futurista; consultar docs/MAESTRO_DESIGN_E_NAVEGACAO.md.


## 01/12/2026 — Protótipo visual orgânico
Diretriz aprovada: organicidade, linhas finas, tons naturais e visão integrada. Desenvolvimento isolado na branch design/maestro-preview.


## Preview Vercel
Publicação experimental READY, commit 047969a, URL https://strogosite-qqbyjejsg-jaimejoaoferreirafilho-4583s-projects.vercel.app/maestro-preview/ . Validação visual e navegação em navegador pendentes; sem promoção à produção.


## Aprovação visual — 01/12/2026
Usuária aprovou visual do preview 0.1: delicado, profissional, transmite confiança e simplicidade. Evolução iterativa por navegação real; página inicial deve reunir informações prioritárias mais ricas sem poluição.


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
