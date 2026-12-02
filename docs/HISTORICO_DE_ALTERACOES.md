
24/11/2026 — Correção crítica Supabase: migration secure_local_purchase_and_restored_suggestion_tables aplicada com sucesso. Duas tabelas anteriormente abertas protegidas; consulta pós-migração confirma RLS true e permissões anon SELECT/INSERT/UPDATE/DELETE false. Security Advisor sem ERROR. Nenhum dado excluído. Validação funcional de compras pendente.


24/11/2026 — Histórico de contagens enviadas: adicionada seção administrativa independente de compras em lista-semanal/index.html, commit c0be52e. Sintaxe dos scripts validada. IMPLEMENTADO — AGUARDANDO VALIDAÇÃO FUNCIONAL. Sem alteração de dados ou banco.


### 23/11/2026 — Confirmar itens comprados em grupo
- **Problema:** cada botão `Já comprei` exigia confirmação individual, tornando o processo demorado.
- **Implementação:** substituir botões por checkboxes, acrescentar selecionar/desmarcar todos, contador e botão de confirmação em lote; enviar todos os IDs selecionados à RPC existente numa única operação.
- **Arquivo:** `lista-semanal/index.html`; commit `82bff39`.
- **Teste:** sintaxe JavaScript válida; **IMPLEMENTADO — AGUARDANDO VALIDAÇÃO FUNCIONAL**. Nenhum registro de compra foi alterado durante a implementação.


### 23/11/2026 — Persistência de rascunhos de compras sugeridas
- **Problema:** alterações de fornecedores, datas e quantidades desapareciam ao navegar para outra tela ou recarregar.
- **Causa:** `suggestedDraft` era mantido apenas na memória da página e reconstruído a partir de contagens.
- **Solução:** salvar/recuperar rascunhos por item no `localStorage`, preservar alterações em recarregamentos e remover rascunhos de itens confirmados.
- **Arquivo:** `lista-semanal/index.html`; commits `51ee90d` e `ea7ae118` (ajuste de inicialização para não apagar rascunho existente).
- **Validação:** sintaxe JavaScript aprovada; **IMPLEMENTADO — AGUARDANDO VALIDAÇÃO FUNCIONAL**. Limitação: persistência local por navegador, não entre dispositivos.


### 23/11/2026 — COCA ZERO 350ML de Curitiba permanece nas sugestões após compra
- **Solicitação:** item continuava em Compras sugeridas apesar dos demais terem ido para Recebimento.
- **Banco confirmado:** pedido previsto Curitiba, COCA ZERO 350ML, 84 UN, fornecedor Coca Cola (FEMSA), previsão 24/11/2026; produto já vinculado à contagem enviada.
- **Correção:** filtro de sugestões passou a excluir qualquer produto da unidade que já tenha item em pedido ativo, além da verificação por contagem. Evita sugestão duplicada.
- **Arquivo:** `lista-semanal/index.html`; commit `5be53f3`.
- **Teste:** sintaxe JavaScript válida; **IMPLEMENTADO — AGUARDANDO VALIDAÇÃO NA INTERFACE**. Não criou ou alterou pedido no banco.


### 18/11/2026 — Preservar fornecedor individual após aplicação por categoria
- **Solicitação:** seletor geral de fornecedor JOI não pode eliminar a possibilidade de escolher outro fornecedor por produto.
- **Causa no código:** eventos `onchange` individuais eram sobrescritos após a renderização; a aplicação por categoria também alterava apenas valores visuais, sem atualizar a visibilidade do seletor individual.
- **Correção:** remover sobrescrita e reconstruir cada célula individual via `updateCargaPurchaseCell` após aplicação em massa, preservando edição posterior por item.
- **Arquivo:** `lista-semanal/index.html`; commit `2e23415`.
- **Teste:** scripts sintaticamente válidos; **IMPLEMENTADO — AGUARDANDO VALIDAÇÃO FUNCIONAL**.


### 18/11/2026 — Seletores de origem e fornecedor CARGAJOI por categoria
- **Solicitação:** aplicar uma mesma origem CARGAJOI e fornecedor JOI a todos os itens de uma categoria de compras sugeridas.
- **Solução:** adicionar dois seletores ao lado de fornecedor/data da categoria, sincronizando os campos individuais apenas dos itens CARGAJOI daquela categoria. Não grava no banco antes de confirmar compra.
- **Arquivo:** `lista-semanal/index.html`; commit `cfc6782`.
- **Teste:** scripts validados sintaticamente; **IMPLEMENTADO — AGUARDANDO VALIDAÇÃO FUNCIONAL**.


### 18/11/2026 — Atualizar portfólio de contagem semanal
- **Solicitação:** incluir VINAGRE e PAPEL HIGIÊNICO para equipes considerarem nas próximas contagens (UN), e retirar PIMENTA DO REINO porque já há PIMENTA EM GRÃO.
- **Implementação:** inserir dois produtos ativos e ocultar PIMENTA DO REINO nas quatro unidades via `stock_count_visibility`; preservar cadastro e PIMENTA EM GRÃO. Sem gerar compras.
- **Teste:** consulta Supabase confirmou produtos ativos e unidades; **BANCO VALIDADO — EXIBIÇÃO NA TELA AGUARDANDO VALIDAÇÃO**.


### 18/11/2026 — Classificar cinco itens já disponíveis em Joinville
- **Confirmação da usuária:** os cinco itens remanescentes da tela já estão disponíveis em Joinville, sem necessidade de comprar ou encomendar.
- **Alterações:** incluir `ESTOQUE_JOINVILLE` no CHECK da tabela de itens de compra, na RPC administrativa de classificação e na interface; atualizar somente cinco IDs de itens previstos CARGAJOI, sem modificar quantidades, status, estoque ou recebimentos.
- **Itens:** SAL C/ PIMENTA MOÍDA (FLN 2 UN e JAR 1 UN), SACO VÁCUO ARROZ (JAR 2 MILHEIRO), LOURO (JAR 1 SACO), KRAFT 10KG PERSONALIZADO (JAR 5 FD).
- **Código:** `lista-semanal/index.html`, commit `3303b11`.
- **Validação:** SQL confirmou `updated_count=5` e cinco registros com `ESTOQUE_JOINVILLE`; scripts passaram validação de sintaxe. **BANCO VALIDADO — INTERFACE AGUARDANDO VALIDAÇÃO VISUAL**.


### 18/11/2026 — Remover produtos fabricados da classificação de fornecedores
- **Problema:** estrogonofes e Tikka Masala apareciam como pendentes com fornecedor genérico Joinville; Salvar exibia contorno vermelho e exigia fornecedor comercial.
- **Causa:** filtro de pendências tratava produção própria como compra de fornecedor externo.
- **Correção:** reconhecer seis produtos acabados como `PRODUCAO_JOINVILLE` na apresentação, excluí-los das pendências e listas de encomendas, e exibir seção de produção própria para separação. Sem alterações no banco.
- **Arquivo:** `lista-semanal/index.html`; commit `a4589a7`.
- **Teste:** sintaxe válida; **IMPLEMENTADO — AGUARDANDO VALIDAÇÃO FUNCIONAL**.


### 18/11/2026 — Corrigir contador e permanência de itens após classificar CARGAJOI
- **Problema confirmado:** tabela exibia `allItems` em vez de `unclassified`, portanto itens salvos continuavam aparecendo; contagem visual não refletia os itens restantes.
- **Banco consultado antes da correção:** 26 itens com fornecedor genérico Joinville, 6 supermercado, 1 com fornecedor real Mercado das Embalagens JOI.
- **Correção:** renderizar somente `unclassified`, mostrar contagem correta, exigir fornecedor real quando origem for fornecedor e indicar conclusão quando não houver pendências.
- **Arquivo:** `lista-semanal/index.html`; commit `0d202cc`.
- **Validação:** scripts sintaticamente válidos; **IMPLEMENTADO — AGUARDANDO VALIDAÇÃO FUNCIONAL**. Nenhum pedido foi alterado diretamente.


### 18/11/2026 — Separar aquisição de logística CARGAJOI na lista atual
- **Solicitação:** usuário precisa sair para comprar; diferenciar supermercado e fornecedores sem escolher qual supermercado, preservando separação de cargas.
- **Verificado no Supabase:** 33 itens CARGAJOI previstos; 5 SUPERMERCADO, 28 FORNECEDOR_JOINVILLE com fornecedor genérico Joinville.
- **Solução:** remover origem fixa automática, liberar campos de aquisição na compra e mostrar tabela de classificação de pedidos atuais; origem com fornecedor genérico entra como pendência e não como encomenda confiável.
- **Arquivo:** `lista-semanal/index.html`; commits `16be314b` e `b15d95e`.
- **Teste:** scripts sintaticamente válidos. **IMPLEMENTADO — AGUARDANDO VALIDAÇÃO FUNCIONAL**. Nenhum pedido foi reclassificado automaticamente.


### 18/11/2026 — Lixeira para sugestões de compras selecionadas
- **Solicitação:** adicionar botão de lixeira para todos os itens marcados em `Compras sugeridas pelas lojas`.
- **Solução:** botão `Excluir selecionados` ao lado de seleção geral; confirmação; chamadas RPC de ignorar sugestões por item; relatório de falhas e atualização da lista. Respeita filtro de loja.
- **Arquivo:** `lista-semanal/index.html`; commit `626a68c`.
- **Teste:** sintaxe de ambos os scripts validada; **IMPLEMENTADO — AGUARDANDO VALIDAÇÃO FUNCIONAL**. Nenhuma sugestão real foi excluída pelo assistente.


### 18/11/2026 — Recolher lista de contagem após envio confirmado
- **Solicitação:** após Jaraguá enviar contagem, tela continuava exibindo todos os itens preenchidos e botões desativados, causando impressão de tarefa não concluída.
- **Solução:** ao carregar contagem com status `enviado`, ocultar área de preenchimento e mostrar confirmação visual; persistência após recarga por leitura do status. Não zerar dados armazenados.
- **Arquivo:** `lista-semanal/index.html`; commit `5a2190a`.
- **Teste:** scripts validados sintaticamente; - **Confirmação:** usuário informou “Aparentemente deu certo”; não houve teste independente de navegador.
**VALIDADO PELO USUÁRIO — confirmação visual aparente em 18/11/2026** em login de loja.


### 18/11/2026 — Fixar navegação administrativa sem qualquer deslocamento ao rolar
- **Solicitação:** gravação do usuário mostrou que as duas linhas ainda percorriam pequena distância vertical ao iniciar a rolagem; deseja botões completamente imóveis.
- **Causa:** contêiner principal continuava `position:sticky`, que se desloca até alcançar o limite de fixação.
- **Solução:** aplicar `position:fixed` ao bloco administrativo, ancorado imediatamente abaixo do cabeçalho, com placeholder para reservar espaço no fluxo e manter a subnavegação vinculada à primeira linha.
- **Arquivo:** `lista-semanal/index.html`; commit `1eeb68c`.
- **Teste:** ambos scripts sintaticamente válidos; **IMPLEMENTADO — AGUARDANDO VALIDAÇÃO VISUAL**. Não altera dados ou regras operacionais.


### 18/11/2026 — Unificar navegação para evitar deslocamento relativo
- **Problema observado:** usuário confirmou que as duas linhas de botões ainda se sobrepunham e pareciam ter pequena rolagem independente.
- **Causa estrutural:** navegação principal `sticky` e subnavegação `fixed` com cálculo de posição separado; sucessivas compensações de 14px e pseudo-elementos não resolveram.
- **Correção:** mover `#adminSubnav` para dentro de `.main-area-nav` no login admin e posicioná-lo de forma absoluta em relação ao único contêiner sticky; criar espaço e cobertura opaca. Sem alteração em pedidos/estoque.
- **Arquivo:** `lista-semanal/index.html`; commit `9126110`.
- **Testes:** sintaxe JavaScript validada; **IMPLEMENTADO — AGUARDANDO VALIDAÇÃO VISUAL** no navegador.


### 18/11/2026 — Corrigir sobreposição causada pelo ajuste da fresta
- **Problema:** após commit `417bee6`, o usuário mostrou botões da segunda linha parcialmente encobertos pela primeira.
- **Causa:** remoção dos 14px no cálculo da altura deslocou a subnavegação para cima, embora a margem superior de 14px da primeira barra continuasse presente.
- **Correção:** restaurar os 14px no cálculo e usar fundo opaco de 16px acima da segunda barra para cobrir a fresta, sem mover os botões para baixo do conteúdo.
- **Arquivo:** `lista-semanal/index.html`; commit `fae4876`.
- **Estado:** IMPLEMENTADO — AGUARDANDO VALIDAÇÃO VISUAL. Sintaxe validada; sem teste de navegador autenticado.


### 18/11/2026 — Eliminar fresta entre as duas barras congeladas
- **Problema observado:** imagem do usuário mostra itens da lista visíveis no espaço entre navegação principal e subnavegação.
- **Causa no código:** cálculo da altura da navegação principal somava 14px e mantinha margem inferior, gerando fresta sem fundo opaco; sombra anterior não corrigia a origem.
- **Correção:** margem inferior zero, cálculo de posição da segunda barra com altura real da primeira, cobertura opaca de 2px nas junções e retirada da sombra de preenchimento artificial.
- **Arquivo:** `lista-semanal/index.html`; commit `417bee6`.
- **Estado:** IMPLEMENTADO — AGUARDANDO VALIDAÇÃO VISUAL. Scripts validados sintaticamente; não houve teste autenticado de rolagem.


### 18/11/2026 — Alinhar botões de carga à direita da subnavegação
- **Solicitação:** colocar Carga Jaraguá/Curitiba/Floripa na mesma altura de Compras/Cadastros/Movimentações, à direita, e impedir conteúdo rolando visível por trás da barra congelada.
- **Solução:** mover `#cargaButtons` para slot à direita de `#adminSubnav` quando administração; remover sticky independente e tornar o fundo da barra fixa opaco. Login de equipe mantém botões no local original.
- **Arquivo:** `lista-semanal/index.html`; **commit:** `1009a50`.
- **Testes:** sintaxe dos scripts validada; **IMPLEMENTADO — AGUARDANDO VALIDAÇÃO VISUAL**.


### 18/11/2026 — Corrigir sobreposição dos botões de carga
- **Solicitação:** botões Carga Jaraguá, Carga Curitiba e Carga Floripa estavam atrás da navegação fixa de Compras / Cadastros / Movimentações (print do usuário).
- **Causa:** a barra de subnavegação fixa sobrepunha a linha de botões de carga durante a rolagem.
- **Solução:** CSS de posicionamento sticky de `#cargaButtons` abaixo dos menus, com espaçamento e adaptação para telas menores.
- **Arquivo:** `lista-semanal/index.html`; **commit:** `d02fe77`.
- **Teste:** scripts sintaticamente válidos; **IMPLEMENTADO — AGUARDANDO VALIDAÇÃO VISUAL**. Nenhum dado operacional alterado.


### 18/11/2026 — Ajuste de botões das categorias sob menus fixos
- **Solicitação:** impedir que Selecionar todos / Desmarcar todos fiquem atrás da navegação congelada ao rolar a tela de compras.
- **Solução:** linha de ações de categoria com posicionamento sticky abaixo dos menus, espaçamento e adaptação responsiva. Sem mudanças em dados ou regras de compras.
- **Arquivo:** `lista-semanal/index.html`; **commit:** `284750a`.
- **Teste:** scripts passaram na validação sintática; **IMPLEMENTADO — AGUARDANDO VALIDAÇÃO VISUAL**.


### 18/11/2026 — Origem automática para todas as compras CARGAJOI
- **Solicitação:** preencher FORNECEDOR JOI e Joinville sem seleção manual, inclusive em sugestões restauradas FLN.
- **Solução:** defaults automáticos para qualquer item com fornecedor CARGAJOI, campos de origem bloqueados; preservação do destino. Arquivo `lista-semanal/index.html`, commit `74f9444`.
- **Teste:** scripts sintaticamente válidos; **IMPLEMENTADO — AGUARDANDO VALIDAÇÃO** no navegador.

# HISTÓRICO DE ALTERAÇÕES — CASA DO ESTROGONOFE
Atualizado em 18/11/2026. Fonte: commits consultados no GitHub e relatos desta conversa. **Este registro não substitui os diffs e testes reais.**

## Critérios obrigatórios
- **VALIDADO PELO USUÁRIO**: usuário confirmou visualmente/funcionalmente o resultado específico; não implica cobertura de testes automatizados.
- **IMPLEMENTADO — AGUARDANDO VALIDAÇÃO**: código e/ou deploy presentes, sem prova de funcionamento em uso.
- **NÃO RESOLVIDO**: usuário relatou persistência do problema ou tentativa foi revertida.
- **REVERTIDO**: código voltou a versão anterior.
- **INVESTIGAR**: não há evidência suficiente para classificar.
- Commit e deploy `READY` **não comprovam funcionamento**. Registrar data, causa, arquivo, teste e eventual efeito colateral. Nunca inventar datas ou testes ausentes.

## Alterações verificadas no histórico recente

### 18/11/2026 — Separar produtos acabados nos recebimentos CARGAJOI
- **Solicitação**: dentro do mesmo pedido, separar seis produtos (cinco estrogonofes e Tikka Masala) dos demais ingredientes, com cabeçalhos.
- **Causa**: `renderOrders()` em `op/index.html` renderizava todos os itens misturados; tentativas anteriores alteraram tela errada ou quebraram a sintaxe.
- **Solução**: ordenar itens CARGAJOI e inserir cabeçalhos na própria renderização de recebimentos; manter campos e confirmação do pedido.
- **Arquivo**: `op/index.html`.
- **Commit**: [5f09c21](https://github.com/jaimejoaoferreirafilho-tech/strogosite/commit/5f09c21be85d15486e6bb5222075afd72310995e).
- **Teste**: scripts da página passaram por verificação sintática na sessão; usuário respondeu **“Ficou ótimo”** após visualizar o resultado.
- **Estado**: **VALIDADO PELO USUÁRIO** para organização visual mostrada. Sem prova de E2E automatizado.
- **Risco**: conferir novos pedidos, todos os destinos, outros fornecedores e recebimento parcial.

### 17/11/2026 — Tentativas malsucedidas em recebimentos
- **Solicitação**: mesma separação dos estrogonofes.
- **Problema observado**: itens permaneceram misturados; uma tentativa fez a página mostrar tela de acesso sem informações, segundo relato e captura do usuário.
- **Causa técnica confirmada em tentativa posterior**: alterações de concatenação HTML/JavaScript em `op/index.html` falharam em validação sintática; em tentativa anterior a tela de acesso foi restaurada após rollback. Não afirmar causa única da tela de login sem logs.
- **Commits**: [04129e0](https://github.com/jaimejoaoferreirafilho-tech/strogosite/commit/04129e09fee09aedf50d81ebc17e28fcb522d07a), [f948f89](https://github.com/jaimejoaoferreirafilho-tech/strogosite/commit/f948f8964f4f779e01529786c834a382338be7bf), [6b3cd04](https://github.com/jaimejoaoferreirafilho-tech/strogosite/commit/6b3cd04b2568d868b0c23d3855b877526c34626c), [658a141](https://github.com/jaimejoaoferreirafilho-tech/strogosite/commit/658a14176ee4f623b10e8a3778f9a1c8a55655e7), [4c746d1](https://github.com/jaimejoaoferreirafilho-tech/strogosite/commit/4c746d1c5dea624dd30a6249b2bccfe3a853ed4f).
- **Estado histórico**: **NÃO RESOLVIDO/REVERTIDO** até a implementação posterior `5f09c21`.
- **Lição**: sempre identificar `/op/` como tela de recebimento; testar sintaxe **antes** do commit; manter reversão disponível.

### 17/11/2026 — Exclusão de sugestão BANDEJA ISOPOR RASA de Curitiba
- **Solicitação**: lixeira deve ignorar sugestão restaurada de pedido cancelado, sem apagar cadastro ou histórico.
- **Causa identificada**: sugestão restaurada não possui necessariamente contagem de origem, mas rotina antiga de exclusão dependia da contagem.
- **Solução tentada**: `stock_ignore_restored_item` por ID de item, tabela `stock_restored_suggestion_ignored`, filtro em `purchases()`.
- **Arquivo**: `lista-semanal/index.html`; Supabase RPC/tabela.
- **Commit relacionado**: [c196739](https://github.com/jaimejoaoferreirafilho-tech/strogosite/commit/c19673901e4937d403cdffc32326f125f6c6e069). Outras tentativas de ajuste por ID foram feitas posteriormente.
- **Banco**: consulta em 18/11/2026 confirmou item de BANDEJA ISOPOR RASA de CWB em pedido `cancelado`, com `ignored=true`; também existe BANDEJA ISOPOR FUNDA em outros pedidos, que não deve ser confundida.
- **Teste**: persistência de flag confirmada por SQL de leitura. **Não há comprovação de que a lixeira tenha sido testada de ponta a ponta no navegador após a última correção.**
- **Estado**: **IMPLEMENTADO — AGUARDANDO VALIDAÇÃO** do fluxo completo. Histórico anterior de tentativas: **NÃO RESOLVIDO** até confirmação de UI.
- **Risco**: uma sugestão pode ser reconstituída por outra origem/contagem; não excluir diretamente dados produtivos sem identificar o registro e obter autorização.

### 17/11/2026 — Listas de supermercado e confirmação de compra
- **Solicitação**: retirar classificação duplicada, manter supermercado e outros fornecedores, agregar Fort/Giassi, botão `Já comprei` para sumir da lista.
- **Arquivo**: `lista-semanal/index.html`; tabela/RPC `stock_local_purchase_checks`, `stock_local_purchase_checked_ids`, `stock_local_purchase_mark`.
- **Commits**: [f5476e7](https://github.com/jaimejoaoferreirafilho-tech/strogosite/commit/f5476e78c690276c474d321e44cbade0033e9153), [7631505](https://github.com/jaimejoaoferreirafilho-tech/strogosite/commit/763150599702f4f4ff97325c52b0b6146dc15037).
- **Teste**: arquivos e funções presentes; relatos de seção redundante reaparecendo em tentativas anteriores.
- **Estado**: **IMPLEMENTADO — AGUARDANDO VALIDAÇÃO** de consolidação, retirada visual e persistência. Não confundir compra com recebimento/entrada de estoque.

### 17/11/2026 — CARGAJOI separação e checklist
- **Solicitação**: telas Carga Jaraguá/Curitiba/Floripa com separação pela equipe de Joinville, checklists e data.
- **Arquivo**: `lista-semanal/index.html`; RPCs `stock_cargajoi_picking_list` e `stock_cargajoi_picking_set`.
- **Commit relacionado**: [e51f39d](https://github.com/jaimejoaoferreirafilho-tech/strogosite/commit/e51f39d6404f9ff358afe5a1e3b63d29ebf73d5d), com separação visual de produtos acabados **na tela de carga**, não na de recebimentos.
- **Estado**: **IMPLEMENTADO — AGUARDANDO VALIDAÇÃO** de todos os destinos e persistência.

### 17/11/2026 — Checklist de supermercado no celular
- **Solicitação**: ampliar leitura e área de toque em mobile.
- **Arquivo**: `lista-semanal/index.html`.
- **Histórico**: primeiro ajuste de CSS não resolveu, segundo ajuste mudou abertura para painel/tela ampla. A correção foi anunciada, mas não há confirmação posterior explícita de uso satisfatório.
- **Estado**: **IMPLEMENTADO — AGUARDANDO VALIDAÇÃO**. Não presumir sucesso apenas pela presença do código.

### 17/11/2026 — Produtos acabados na compra avulsa CARGAJOI
- **Solicitação**: disponibilizar ESTROGONOFE DE FRANGO, DEFUMADO, CARNE, MIGNON, TRIFOLATI e TIKKA MASALA.
- **Mudança relatada**: vínculo de produtos já cadastrados ao fornecedor CARGAJOI no Supabase e prioridade na seleção de compra avulsa.
- **Arquivo**: `lista-semanal/index.html`; `stock_supplier_products`.
- **Estado**: **IMPLEMENTADO — AGUARDANDO VALIDAÇÃO** de compra real e geração da previsão.

### 18/11/2026 — Documentação permanente do projeto
- **Solicitação**: criar `docs/CONTEXTO_DO_PROJETO.md`, `docs/HISTORICO_DE_ALTERACOES.md`, `docs/PENDENCIAS.md` e protocolo de continuidade.
- **Arquivos**: somente `docs/*.md`; nenhum arquivo da aplicação, esquema do banco ou configuração de produção alterado para esta tarefa.
- **Validação**: confirmar os três arquivos lendo-os novamente no GitHub. Commit(s) de criação podem ser separados pela API de conteúdos do GitHub.
- **Estado**: **IMPLEMENTADO — AGUARDANDO VALIDAÇÃO** até releitura dos três arquivos.


### 18/11/2026 — Corrigir ID ausente na recuperação de sugestões canceladas
- **Solicitação**: BANDEJA ISOPOR RASA de Curitiba continuava visível após clicar na lixeira, confirmar e atualizar sem cache.
- **Causa comprovada no código**: `purchases()` consultava `stock_purchase_order_items` sem selecionar a coluna `id`, mas o filtro `ignoredRestored.has(it.id)` dependia dela. Logo, a sugestão cancelada ignorada continuava sendo reconstituída na interface.
- **Solução**: incluir `id` no `select` de `priorItems` em `lista-semanal/index.html`, sem mudar dados nem RPCs.
- **Commit**: [510d072](https://github.com/jaimejoaoferreirafilho-tech/strogosite/commit/510d072774d4c6bcee54f7a64db97dfc693aba79).
- **Testes**: sintaxe dos dois scripts validada; banco já apresentava `ignored=true` para a sugestão de contagem e a restaurada. Usuário confirmou em 18/11/2026 que, após a correção e atualização da página, **a BANDEJA ISOPOR RASA saiu da lista**. Teste E2E automatizado não executado.
- **Estado**: **VALIDADO PELO USUÁRIO** para a retirada da BANDEJA ISOPOR RASA da lista de sugestões de Curitiba. Não extrapolar essa confirmação para todas as sugestões.
- **Impacto**: corrige a identificação de itens restaurados em todos os pedidos cancelados; preserva dados de compras, histórico e estoque.


### 18/11/2026 — Compra avulsa: data em lote e origem de produtos acabados
- **Solicitação**: escolher uma única data para todos os itens da compra avulsa e evitar repetir CARGAJOI / FORNECEDOR JOI / Joinville para os seis estrogonofes/Tikka Masala.
- **Causa**: tela não tinha aplicação de data em lote e não preenchia os três campos de origem na inclusão dos produtos acabados.
- **Solução**: campo de data e botão `Aplicar data a todos` por loja; novos itens usam a data informada; defaults automáticos por nome exato dos seis produtos, buscando fornecedores cadastrados CARGAJOI e Joinville. A loja de destino não é alterada.
- **Arquivo**: `lista-semanal/index.html`.
- **Commit**: [cf1874a](https://github.com/jaimejoaoferreirafilho-tech/strogosite/commit/cf1874af49161f85e4ee0cd2202bcab4ff160800).
- **Testes**: os dois scripts passaram em validação sintática; sem teste de navegador autenticado ou confirmação do usuário.
- **Estado**: **IMPLEMENTADO — AGUARDANDO VALIDAÇÃO**.
- **Próximo passo**: testar data em lote, preenchimento automático dos três campos, confirmação de compra e preservação da loja de destino.

### 18/11/2026 — Corrigir exclusão de itens avulsos e seleção em lote
- **Solicitação**: lixeira não removia itens da compra avulsa cadastrados na loja errada; adicionar seleção geral e exclusão dos selecionados.
- **Causa**: botão reutilizava RPC de ignorar sugestão de contagem, mas itens avulsos não têm `count_id`.
- **Solução**: remover itens avulsos apenas do array de rascunho, com confirmação; adicionar Selecionar todos, Desmarcar todos e Excluir selecionados na loja exibida; preservar fluxo de sugestões de contagem.
- **Arquivo**: `lista-semanal/index.html`.
- **Commit**: [82f298b](https://github.com/jaimejoaoferreirafilho-tech/strogosite/commit/82f298b22db78c397e65ad022db151810cd0800e).
- **Testes**: scripts sintaticamente válidos; sem teste de interface autenticada.
- **Estado**: **IMPLEMENTADO — AGUARDANDO VALIDAÇÃO**. Não altera registros no banco.

### 18/11/2026 — Concluir despacho da carga na equipe Joinville
- **Solicitação**: botão para concluir carga após despacho e retirá-la dos afazeres da equipe JOI.
- **Solução**: por destino e data, exigir checklist 100% marcado; confirmar despacho; registrar por item em `stock_cargajoi_dispatched` via RPC `stock_cargajoi_dispatch`; filtrar despachados na RPC `stock_cargajoi_picking_list` sem mudar pedido ou recebimento.
- **Arquivos**: `lista-semanal/index.html`; banco: tabela nova e duas funções RPC (uma nova e uma atualizada).
- **Commit UI**: [8e3ed4c](https://github.com/jaimejoaoferreirafilho-tech/strogosite/commit/8e3ed4ca5226285d39c90501bf9e7692a8e74999).
- **Testes**: scripts sintaticamente válidos; consultas SQL confirmaram tabela e RPCs, sem despachos executados (`0` registros). **Sem teste autenticado de despacho**.
- **Estado**: **IMPLEMENTADO — AGUARDANDO VALIDAÇÃO**.
- **Riscos/limites**: verificar permissão JOI, conclusão e sumiço do botão, persistência após recarga, e recebimento normal na loja.


### 18/11/2026 — Reenvio de compras FLN após cancelamento de recebimento
- **Problema**: mensagem `Compra sugerida sem contagem válida` ao reenviar produtos restaurados.
- **Causa verificada**: RPC de aprovação exige `count_id` para compra sugerida; pedidos cancelados FLN continham itens com referências de contagem nulas (inclusive estrogonofes).
- **Correção**: reenviar item restaurado sem contagem como `ad_hoc` apenas no payload, manter quantidade alterada no rascunho e ocultar item restaurado se houver compra ativa para produto/loja.
- **Arquivo**: `lista-semanal/index.html`.
- **Commits**: `f9108b1` e `9c59dc1`.
- **Testes**: validação sintática dos scripts. Sem teste autenticado de confirmação de compra, sem mutação de pedidos pelo assistente.
- **Status**: **IMPLEMENTADO — AGUARDANDO VALIDAÇÃO**. Confirmar envio e presença correta no recebimento sem duplicações.

## Modelo obrigatório para próximos registros
```md
### AAAA-MM-DD — Título
- Solicitação original:
- Sintoma/causa confirmada (se conhecida):
- Solução e escopo:
- Arquivos/tabelas alterados:
- Commit e deploy:
- Testes executados (separar sintaxe, banco, E2E e confirmação do usuário):
- Resultado observado:
- Estado: VALIDADO PELO USUÁRIO | IMPLEMENTADO — AGUARDANDO VALIDAÇÃO | NÃO RESOLVIDO | REVERTIDO | INVESTIGAR
- Possíveis impactos e próximo passo:
```


### 25/11/2026 — Sugestões recorrentes de compra
Corrigido em `lista-semanal/index.html` (commit 2898c2e): pedidos recebidos não bloqueiam novas sugestões de contagens; pedidos previstos bloqueiam duplicidade por unidade/produto; pedidos já vinculados à mesma contagem e descartes continuam protegidos. Recuperação de cancelados mantém filtro histórico anterior. Vercel READY produção confirmado; teste visual autenticado pendente. CREME CULINÁRIO JOI: 5 caixas, mínimo 15; nova compra avulsa de 20 caixas prevista para 26/11 já existente, sem duplicar. Conferir sugestões recuperadas antes de confirmar compras. Próximas etapas: navegação e visualização das listas, automação de compras e depois adoção das OPs.


25/11/2026: por solicitação da administração, ciclo até 23/11 encerrado para sugestões (sem apagar contagens). A partir de 26/11, somente última contagem enviada por unidade, com mínimo do respectivo dia. Cancelados vinculados a contagens antigas não reaparecem. Commit f75b118. Validação visual pendente.


25/11/2026 — Compras: navegação separada por ação (2ad11fa), CARGAJOI interno aceito no RPC e fora das listas de compra; checklist independente da compra. Sugestões futuras recuperam último fornecedor não cancelado por unidade/produto, origem e fornecedor CARGAJOI; rascunhos manuais prevalecem, fornecedor histórico deve continuar habilitado. Histórico paginado (cc0a46d). Pendente validação visual e funcional, indicação item não recebido no checklist e unificação pedidos diretos/Joinville.


25/11/2026: removida categoria COMPRA EXCLUSIVA ADMINISTRAÇÃO, nove produtos reclassificados em Proteínas, Frios e Hortifruti, mantendo IDs e manual_purchase_only. Cadastro avulso exige categoria real (3327611). Estoques administrativos publicados (0173d1b), despacho CARGAJOI gera saída, recebimento exige despacho; testes e integração de entradas externas em JOI pendentes.


25/11/2026 — Desativados BATATA PALITO ADM, MUSSARELA ADM, COXÃO MOLE IN NATURA e MIGNON IN NATURA, sem vínculos com fichas técnicas ou pedidos pendentes; históricos preservados. ÁGUA mantida por vínculo com ARROZ FORNO, aguardando decisão administrativa.


25/11/2026 — ÁGUA preservada na ficha ARROZ FORNO, categoria sem estoque excluída do RPC de saldos. Importar vendas iFood (58fb8ec): menu admin, CSV UTF-8 ponto e vírgula, cabeçalho de 13 campos, validação local de datas, IDs, status, duplicidade e vínculo de complementos, modelo CSV. Não persiste vendas nem movimenta estoque. Pendente amostra Toqan, mapeamento SKU/composições, persistência idempotente, tratamento de cancelamento e testes.


25/11/2026 — Importador Analytics agregado publicado (bed83e36, Vercel READY produção). Quatro CSVs: vendas 15 colunas, controle, cancelamentos e conciliação de tamanhos. Validação local e pendências por produto-dia; chave loja/produto/opção. Sem persistência ou baixa. Pendente teste autenticado com ZIP extraído, cobertura completa, mapeamento e composição, persistência admin com RLS, cancelamentos complementares, idempotência e simulação antes do inventário. Não agendar Toqan ainda.


25/11/2026 — Tolerâncias aprovadas e cadastradas no Supabase: acabados e bebidas 0/0; proteínas 2/5; frios 3/7; mercearia 3/10; hortifruti e descartáveis 5/10; limpeza 5/15. Tabelas stock_count_category_tolerances e stock_count_product_tolerances com RLS admin. RPC stock_count_audit_preview calcula saldo registrado até envio da contagem, sempre PENDENTE_BASE_E_VENDAS até inventário e cobertura temporal validada; não é conciliação definitiva, unidades ainda precisam validação. Sem movimentações. Pendente UI, histórico imutável, classificação final, ZIP e composição de venda.


## 27/11/2026 — Diretriz estratégica: planejamento integrado de produção e capacidade
Meta expressa pela administração: após validar OPs e integrar estoque, automatizar previsão de demanda por loja, necessidade e data de CARGAJOI, compras e criação/sequenciamento de OPs. Planejamento deve respeitar estoque, trânsito, validade, capacidade de equipamentos, precedências entre fichas, escalas, pausas, habilidades, tempos de trabalho ativo versus espera/cocção e tarefas simultâneas viáveis. Registrar dados reais de execução, rendimento, responsáveis/equipe, motivos de atraso e não realização; preservar histórico e versões das fichas. Evoluir para análise agregada de capacidade de mão de obra, gargalos, ociosidade e cenários de contratação/redimensionamento, com revisão humana e sem decisões automáticas individuais de desligamento. Separar falhas de planejamento, falta de insumos/equipamentos e fatores de execução. Sugestões de OPs e cargas inicialmente sujeitas à aprovação administrativa; não gerar tarefas inviáveis. Fase atual: validar OPs sem movimentar estoque; integração e automação somente após validação e inventário. A mudança de modo sem estoque ainda não teve confirmação técnica nesta conversa. A granularidade diária do Analytics impede conciliação exata intradiária; manter pendência sem estimativas tratadas como fatos. Esta diretriz não autoriza alterações de estoque ou RH agora.


## 29/11/2026 — Conferência de inventário antes da abertura
Decisão administrativa: contagens físicas segunda e quinta, antes das 09h e antes de qualquer venda, nas quatro unidades. Substitui a regra anterior após almoço. Criar tela administrativa CONFERÊNCIA DE INVENTÁRIO por unidade, data e contagem, agrupada por categoria e item, físico versus teórico na referência da contagem, diferença absoluta e percentual, cores conforme tolerâncias aprovadas (incluindo zero para acabados e bebidas). Excluir vendas do próprio dia; incluir vendas validadas até D-1, recebimentos, produção e transferências efetivos até a contagem, sem dupla baixa. Registrar corte temporal e unidades de medida, preservar contagem e versões de auditoria. Sem base inicial, cobertura completa das duas marcas, mapeamento de consumo ou movimentações confiáveis, indicar PENDENTE, nunca classificar divergência como perda. Recalcular após importações tardias e correções, sem alterar contagem original. Toqan relata rotina 09h ativa, ZIP privado no Drive, POST e tentativas condicionais ainda em avaliação; não ativar baixa automática antes de testes e inventário inicial. Tela e cálculo definitivo pendentes de implementação; esta entrada documenta a decisão, não uma entrega funcional.

## 30/11/2026 — Maestro Core e conferência iFood

Publicado o Maestro Core na seção Vendas. OAuth de produção e Analytics validados com 56 respostas nas oito operações, de 18 a 24/11/2026. Toqan comparado por loja/data com a versão de teste exportada em 25/11. Foram 44 coincidências e 12 divergências de pedidos concluídos, incluindo uma divergência preliminar. Cancelamentos integrais divergiram em uma loja/data. Volumes e detalhes ficam no relatório privado da administração. O endpoint Merchant de listagem respondeu 403. O cadastro protegido permite a consulta Analytics sem usar essa listagem.

Teste adicional em produção: uma consulta de leitura `GET /order/v1.0/orders/{id}` com um pedido real do pacote devolveu HTTP 403. A credencial atual não demonstrou acesso ao detalhe. Nenhum dado de cliente foi registrado. Não se testou Events em produção. Cinco testes locais passaram, e a rota de produção recusou acesso sem sessão com HTTP 401. O fluxo visual completo com sessão administrativa não foi exercitado nesta execução.


### 30/11/2026 — Auditoria Maestro Core de sete dias, somente leitura
- **Solicitação original:** continuar projeto Maestro após conclusão parcial no Work e permitir validação repetível das oito operações sem substituir o Toqan.
- **Solução:** novos botões de auditoria semanal e exportação na seção Vendas; comparação cruzada por data/merchant, 56 consultas, limite 3 simultâneas, separação entre divergências, controles preliminares/ausentes e erros. Relatório CSV gerado localmente, sem persistência ou estoque.
- **Arquivos:** `lista-semanal/maestro.mjs`, `lista-semanal/index.html`, `test/maestro.cjs`.
- **Commits:** `bf8ea148` (módulo), `8c9f630` (tela), `9730552` (teste de regressão).
- **Verificações comprovadas:** sintaxe JS validada; simulação executada com 56 respostas, resultado 53 concordantes, 1 divergente, 1 pendente preliminar, 1 falha de API; commit de tela `8c9f630` READY na Vercel. Teste de regressão versionado, execução Node em CI não comprovada; acesso autenticado real e download em navegador real ainda não testados.
- **Restrições:** APIs iFood somente leitura; nenhum token exposto; nenhuma gravação de vendas ou alteração de estoque; Toqan preservado. Divergências da conferência original permanecem abertas.
- **Estado:** **IMPLEMENTADO — AGUARDANDO VALIDAÇÃO AUTENTICADA**.
- **Próximo passo:** testar com CSV real e sessão administrativa, conferir os 56 registros e o download; solicitar autorização dos módulos Order e Events por via oficial antes de criar ingestão de produtos e opcionais.


### 30/11/2026 — Revisão da estratégia de autorização iFood (somente documentação)
- **Fonte oficial:** https://developer.ifood.com.br/en-US/docs/getting-started/homologation/categories e https://developer.ifood.com.br/en-US/docs/food/guides/modules/order/homologation .
- **Constatação:** Order reservado a PDVs operacionais; BI homologado somente para Analytics. Homologação Order/Events exige fluxos reais de gestão dos pedidos, incompatíveis com a diretriz atual de consulta somente leitura sem interferir no iFood/Toqan.
- **Decisão técnica preventiva:** não criar/reativar homologação PDV, não ativar polling, webhooks, acknowledgments nem comandos de confirmação/cancelamento de pedido. Manter Analytics e Toqan; buscar esclarecimento formal do iFood sobre alternativa legítima de dados por item.
- **Estado:** RESTRIÇÃO CONFIRMADA NA DOCUMENTAÇÃO — SOLICITAÇÃO AO SUPORTE PENDENTE DE AUTORIZAÇÃO DA ADMINISTRAÇÃO.


## 30/11/2026 — Dashboard gerencial iFood exclusivo da administração
Nova área `dashboard` em Lista Semanal, com filtros cidade, marca, múltiplas lojas/rede e mês atual, anterior, ano ou datas personalizadas (até ontem, máximo 366 dias). Usa GET /api/maestro com sessão e perfil admin aprovado ativo, merchant cadastrado e intervalos de até 31 dias, divididos por mês, três consultas simultâneas. GMV produto, total, entrega (diferença), ticket ponderado, pedidos concluídos e cancelados, média de GMV dos meses completos encerrados. Valores apenas canal iFood; não confundir GMV com receita líquida. Falha de cobertura bloqueia totais; dados sujeitos a revisão. CMV e percentual, CLE, lucro e margem aparecem indisponíveis até integração futura; recebimentos confirmados alimentam custo de aquisição, CMV exige consumo/estoque e critérios de custeio. Sem alteração de estoque, Toqan ou permissões. Usuário informou envio do ticket pelo Portal Developer; número não informado. Commits 2617b62, 8eb4163, 1e4c88e, 1e76f0d. Deploy 1e76f0d READY; sintaxe e teste de cálculo/divisão mensal aprovados em simulação. Consulta real de intervalo mensal/anual e navegador admin ainda não validados; API pode limitar histórico/intervalo, não assumir cobertura. Próximo passo: testar com sessão administrativa, comparar mês com fonte iFood e confirmar semântica de entrega. Sem cache persistente ou rotina agendada nesta etapa.


### 30/11/2026 — Atualização automática do dashboard
Corrigido comportamento observado no print administrativo: filtros limpavam cartões e aguardavam botão manual. Agora mudanças disparam consulta após 350 ms, cancelam requisições obsoletas e exibem progresso e detalhes HTTP. Commit b884942; sintaxe validada. Acumulado anual de oito lojas requer 88 consultas mensais para janeiro a novembro; disponibilidade real do histórico ainda depende de teste autenticado. Não substituir dados ausentes por zero.


### 01/12/2026 — Pedidos por fornecedor
Cotações regeneram pedidos a partir do rascunho atual, incluindo fornecedor histórico sem clique individual; texto inicial Pedido, todas as cidades, somente selecionados (18f0733). Formatação comercial usa pack_qty e pack_unit do produto, preserva quantidade de estoque entre parênteses; fração de embalagem sinalizada sem arredondamento (ce04c72). Sintaxe e exemplos de conversão testados; sessão administrativa real pendente.


## 01/12/2026 — Maestro Orders: homologação PDV
Suporte iFood informou ao usuário que PDV separado pode coexistir sem atuar no fluxo real, mas exige homologação integral Order/Events. Aplicativo de teste centralizado autorizado em Merchant, Order, Events; loja fictícia exclusiva c641c6cd-d481-4d51-a038-babd4eb74b97. Variáveis TEST separadas na Vercel. API GET administrativa isolada (78bb370), painel Vendas (e00988b), sem comandos operacionais. Sintaxe validada; autenticação real e status pendentes de clique admin. Webhook, evidências e demais etapas ainda pendentes. Preservar Analytics, Toqan e estoque.


## 01/12/2026 — Cancelamento e expedição na loja fictícia
A captura do teste mostrava descrição preenchida e reason igual a undefined. O snapshot anterior já bloqueava esse literal, mas descartava motivos em formato de string e um campo inválido podia ocultar outro código válido. Corrigidos o tratamento por pedido, a mensagem para lista vazia e o acompanhamento de eventos. Implementados comandos de pronto e despacho por modalidade. Sintaxe e 14 cenários simulados aprovados. Evidência histórica de CAN no webhook não associa o evento à solicitação do painel. Validação ponta a ponta pendente.


## 01/12/2026 — Correção complementar do painel de homologação Orders
Commit `b0e6c2a`: a consulta de eventos do painel passou a filtrar explicitamente o merchant fictício; após o comando o painel mostra o status HTTP do iFood; evento esperado é distinguido de CAN/CON/CARF não correspondente à ação. Código alterado somente na tela `lista-semanal/index.html`. Esta alteração ainda aguarda validação autenticada e confirmação de deploy; não foi efetuado novo POST ao iFood nem alterado pedido ou estoque nesta sessão.


## 01/12/2026 — Diagnóstico de cancelamento HTTP 400
Usuária confirmou que não iniciou cancelamento 4589. Novo teste com motivo 502 retornou HTTP 400 sem detalhe. Commit 01d1778 preserva payload reason string conforme documentação oficial, reconhece códigos de erro inclusive aninhados e relê eventos após rejeição. Não foi executado novo POST nem teste automatizado nesta sessão.


## 01/12/2026 — InvalidParameter no pedido 9661
Pedido 9661, motivo 503, HTTP 400 InvalidParameter confirmado pela usuária. Commit b06c2aa acrescenta mensagem sanitizada do iFood ao diagnóstico; não altera payload. Causa específica ainda desconhecida; novo teste não executado.


## 01/12/2026 — Campo cancellationCode exigido pela API real
Pedido 4438, motivo 503: HTTP 400 Invalid cancellation request: Field 'cancellationCode' is required. Causa comprovada pelo retorno real. Commit 692f356 troca reason por cancellationCode; 236caba atualiza asserção do teste simulado. Testes não executados nesta sessão.


## 01/12/2026 — Cancelamento validado no pedido 8031
Usuária apresentou captura do pedido 8031 após comando de cancelamento: Etapa confirmada · Evento: Cancelado. Supabase confirma novos eventos CAN/CAR às 14h31 (Brasília), mas o UUID do displayId 8031 não foi verificado independentemente. O painel só entra no acompanhamento após HTTP 202. Correção cancellationCode validada na prática.


## 01/12/2026 — Pronto para retirada validado
Captura do pedido 9661 mostra Etapa confirmada · Evento: Pronto para retirada. Supabase registra RTP às 14:34:34 de Brasília, UUID 178d2f1a-10bf-48a0-9d4a-0d4cc5a1bb15; associação independente ao displayId não verificada. Nenhuma alteração de código necessária.


## 01/12/2026 — Despacho validado
Captura do pedido 9661 confirma despacho. Supabase registra sequência PLC, CFM, DDCR, RTP, DSP para UUID 178d2f1a-10bf-48a0-9d4a-0d4cc5a1bb15, DSP às 14:36:31 Brasília. Associação independente do displayId ao UUID não verificada; sequência e horários corroboram captura. Sem mudança de código.


## 01/12/2026 — Etapa final do portal iFood
Captura do portal mostra quatro etapas verdes e etapa 5 ativa. Pedido 3821 UUID c78467f9-5f83-48bf-b8db-c99f870d8517: Supabase registra PLC às 14:29:26, CAN e CAR às 14:37:25 Brasília, sem CON. Não adulterar status nem evidências.


## 01/12/2026 — Reinício da homologação
Portal exibiu homologação Cancelado, última etapa Pedido concluído, em captura de 01/12/2026 às 19h23. Usuária relata demora no retorno. Causa formal do cancelamento não confirmada. Quatro etapas anteriores haviam sido concluídas no portal.


## 01/12/2026 — Ciclo completo na nova homologação
Nova sessão: conectividade validada, 8260 confirmado, 8509 cancelado conforme capturas; portal mostra quatro etapas verdes. Supabase comprova para UUID 63580cda-df69-49c6-a6f6-02de57c6c4f1 sequência PLC 19:26:50, CFM 19:28:18, DDCR 19:28:19, RTP 19:30:19, DSP 19:30:42, CON 19:31:03 (Brasília). Captura do painel exibe Concluído para referência 8260. Sem alterações de código.


## 01/12/2026 — Relatório oficial 50/60 e estratégia de confirmação
Relatório oficial da segunda tentativa: REJECTED 50/60, cinco cenários aprovados (heartbeat, Firefly Audit, cancelamento, despacho imediato e agendado), Pedido Confirmado 0/10. Supabase registra quatro PLC simultâneos às 19:26:50, dois com CFM e dois apenas PLC/CAN. Hipótese principal: cenário específico não confirmado; relatório não identifica UUID do cenário reprovado. Pedido 8260 teve CON antes de CAN posterior. Orientação anterior de confirmar apenas um pedido foi insuficiente. Sem alteração de código.


## 01/12/2026 — Integração da visão cognitiva original
Recebido dossiê de continuidade original; criada síntese de integração docs/MAESTRO_VISAO_COGNITIVA.md (dd275d4). Nenhuma mudança de código, banco ou credenciais. Dois documentos adicionais aguardados.


## 01/12/2026 — Arquitetura visual
Registrada proposta de identidade visual e navegação Maestro; sem alterações operacionais.


## 01/12/2026 — Protótipo visual orgânico
Criado maestro-preview/index.html no commit bcd7335, protótipo estático navegável, sem dados reais ou chamadas de API. Main não alterada. Teste visual e deploy pendentes.


## Preview Vercel
Publicação experimental READY, commit 047969a, URL https://strogosite-qqbyjejsg-jaimejoaoferreirafilho-4583s-projects.vercel.app/maestro-preview/ . Validação visual e navegação em navegador pendentes; sem promoção à produção.


## Aprovação visual — 01/12/2026
01/12/2026 20:25: aprovação explícita da identidade visual do protótipo 0.1 pela usuária. Sem alteração operacional.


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
