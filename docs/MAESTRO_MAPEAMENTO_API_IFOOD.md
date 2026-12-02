# Maestro · Mapeamento técnico do iFood Developer

**Referência de 2 de dezembro de 2026.** Este documento responde a três perguntas de desenvolvimento: qual contrato usar, que autorização ele pressupõe e qual evidência permite confiar no resultado. O primeiro candidato para ampliar os relatórios financeiros é Financial v3. Para itens, quantidades, adicionais e cancelamentos, a fonte operacional é Order com Events. A escolha desta segunda via envolve assumir responsabilidades de PDV em tempo real.

**Como consultar.** A matriz de categorias orienta a escolha do aplicativo. Os roteiros por módulo explicam a sequência e a homologação. O inventário ao final discrimina método, versão, parâmetros, corpos, respostas e limites publicados. As diferenças do Postman aparecem antes das fichas de contrato. Os links levam às fontes para revalidar um campo antes de programar.

## Ponto de partida do Maestro

| Evidência do projeto | Consequência |
|---|---|
| O app centralizado de BI `maestro-jamall` tem Analytics para as oito operações das duas marcas. A rota administrativa consulta merchants cadastrados e datas encerradas. | Comparar loja, marca, período, status e canal idênticos. A agregação por rede exige autorização específica. |
| O app PDV `maestro-orders` concluiu os testes técnicos Food de Order + Events via webhook, com 60/60. O último registro indica **Em revisão**. | O resultado cobre heartbeat, eventos de auditoria, confirmação, cancelamento, despacho imediato e agendado em merchant fictício. A liberação final e a autorização de cada loja real são evidências distintas. |
| O histórico registra 403 no detalhe Order com o contexto de BI, divergências de tamanho e cancelamentos parciais na comparação com o Toqan. | A investigação deve correlacionar UUID do pedido, parâmetros da extração, composição original e alterações posteriores. Totais D-1 não resolvem divergências de composição. |
| A contagem física, o mapeamento de consumo e a validação das movimentações condicionam o uso do estoque. | Manter a comparação paralela com o Toqan e o bloqueio de baixa automática. Um evento duplicado, um cancelamento parcial ou um período sem cobertura não pode virar consumo. |

Base do projeto consultada em `acf85a8608b2543446f59e94bac7b03711ffa3b7`. Os estados acima são registros do projeto. Esta pesquisa não efetuou autenticação operacional, polling, acknowledgment, teste de pedido ou consulta a dados reais. [Contexto](CONTEXTO_DO_PROJETO.md) · [Histórico](HISTORICO_DE_ALTERACOES.md) · [Pendências](PENDENCIAS.md) · [Rota administrativa](../api/maestro.js)

## Categoria, identidade e autorização

| Categoria do aplicativo | Módulos que a política lista para homologação |
|---|---|
| PDV | Merchant, Events, Order, Catalog, Review, Shipping, Analytics |
| Groceries | Merchant, Events, Order, Catalog, Item, Picking, Shipping, Financial, Analytics |
| Catálogo | Merchant, Catalog |
| Logística | Merchant, Events, Logistics |
| Avaliações | Merchant, Review |
| Finanças | Merchant, Events, Financial |
| BI | Analytics |

Food é a vertical dos restaurantes. A vertical multicategorias abrange mercados, farmácias, pet shops e shoppings. O guia de escopos inclui Promotion nas jornadas de varejo, embora a tabela de categorias não o enumere na linha Groceries. Registrar a categoria oferecida pelo portal e esclarecer essa combinação antes de planejar a homologação. Aplicativos exclusivamente consultivos encontram previsão em Financial e Analytics. Para Order, o iFood exige operação de PDV em tempo real. [Política](https://developer.ifood.com.br/pt-BR/docs/getting-started/homologation/categories) · [Escopos](https://developer.ifood.com.br/pt-BR/docs/food/guides/solutions/integration-scopes)

**Authentication.** Aplicativos centralizados usam OAuth com `grantType=client_credentials`. Para o distribuído, `POST /oauth/userCode` inicia o vínculo, o lojista autoriza, o aplicativo troca `authorizationCode` e `authorizationCodeVerifier` por token e usa `refresh_token` quando aplicável. O token é solicitado como formulário e enviado às APIs no cabeçalho `Authorization: Bearer …`. Reutilizar até a renovação indicada por `expiresIn`, com uma renovação coordenada por contexto de credencial. Diante de 401, renovar conforme o fluxo. Para 403, apurar categoria, módulo, ambiente, autorização e merchant ou rede solicitada. Um token válido por si só não comprova nenhuma dessas permissões. [Centralizado](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/authentication/centralized) · [Distribuído](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/authentication/distributed)

**Homologação.** O portal exige conta profissional com CNPJ e demonstração do aplicativo completo. Order + Events em Food dispõem de homologação automática. Os demais módulos seguem o fluxo por chamado indicado pelo portal. Financial requer chamado separado e Analytics exige chamado exclusivo. Food e multicategorias usam processos separados. A referência técnica de um endpoint e o exemplo Postman não concedem acesso a ele. [Critérios](https://developer.ifood.com.br/pt-BR/docs/getting-started/homologation/criteria) · [Fluxo de acesso](https://developer.ifood.com.br/pt-BR/docs/getting-started/first-steps/request-access)

## Roteiros de implementação e homologação

### Merchant e tempo de preparo

Listar lojas com paginação (`page`, `size`), associar o UUID à cidade e marca e obter detalhes, operações, horário e interrupções. Em status, preservar `state` e as validações que explicam a disponibilidade por operação. Uma loja fechada por horário requer interpretação diferente de uma falha de comunicação. O contrato inclui criar e remover pausas, substituir horários, gerar QR de check-in e consultar ou configurar `myPreparationTime`. A referência publica este último recurso também sob Logistics Time Manager, na mesma base Merchant. Homologação inclui demonstrar listagem, detalhe, status, interrupção criada e removida e horários. [Endpoints](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/merchant/endpoints) · [Critérios](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/merchant/homologacao)

### Events e presença

| Aspecto | Polling | Webhook |
|---|---|---|
| Transporte | Consultar `GET /events:polling` no ciclo de 30 s. 200 traz eventos e 204 informa ausência de pendências. `x-polling-merchants` limita o conjunto. | Uma URL HTTPS por aplicativo. Verificar `X-IFood-Signature` usando HMAC-SHA256 hexadecimal do corpo bruto com o segredo do aplicativo, com comparação em tempo constante. |
| Confirmação | Registrar duravelmente os eventos e enviar seus IDs no acknowledgment imediatamente. Se a confirmação falhar, a repetição precisa ser inofensiva. | Assinatura inválida recebe 401. Para evento aceito, persistir e responder 202 em até 5 s. Processar em segundo plano. Sem confirmação posterior pelo endpoint de acknowledgment. |
| Presença | Polling pode colocar o merchant online. Para integradora logística o guia exige `excludeHeartbeat=true`. | Tratar KEEPALIVE separadamente dos pedidos. Responder pelo conjunto de merchants efetivamente atendidos. O ciclo documentado de presença é de 30 s. |
| Falhas | Separar falta de eventos, token vencido e indisponibilidade. Não usar polling como exportação histórica. | Entrega pode repetir ou chegar fora de ordem. O guia indica retentativas por até 15 min. Preservar horário de criação e de recepção, ID do evento e resultado do processamento. |

O KEEPALIVE global considera todos os merchants online ao receber 202 e ignora o corpo. No modo por merchant, o iFood envia uma lista e espera a seleção em `merchantIds`. No polling, os filtros `types` e `groups` têm efeito de confirmação automática sobre eventos excluídos. Ampliar o filtro depois não recupera esses eventos. Isso é decisivo antes de compartilhar uma integração com o operador atual.

O guia de webhook menciona polling de contingência e o de presença veda os dois mecanismos de presença simultâneos para o mesmo merchant. Qualquer contingência no Maestro depende de definir quem mantém presença e quem opera o PDV. A retomada deve medir a lacuna real. Para homologação, comprovar recebimento, tratamento de assinatura inválida, prazo de resposta e, no caminho polling, filtros e acknowledgment. [Recepção](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/events/webhook-request) · [Assinatura](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/events/webhook-signature) · [Presença](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/events/presence) · [Polling](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/events/polling-overview)

### Order, agendados, retirada e negociação

Correlacionar `event.id`, `orderId` e `merchantId`. O número curto exibido ao atendente serve para localização humana. Ao receber um novo pedido, obter o detalhe por UUID e conservar o retrato inicial de itens, opções, quantidades, valores, benefícios e modalidade. Usar os campos de agendamento para liberar a preparação no horário correto. Confirmar, iniciar preparo, sinalizar pronto para retirada e despachar são comandos distintos e dependem do fluxo da modalidade. O contrato também contempla sacola virtual, rastreamento, validação de códigos e prescrições para verticais aplicáveis. [Detalhes](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/order/details) · [Agendados](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/order/scheduled-orders) · [Retirada](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/order/takeout)

Para a comparação com o Toqan, a chave deve incluir o merchant e o UUID do pedido. Registrar a posição da linha no retrato original, o ID de catálogo, `uniqueId`, `externalCode` quando presente, os grupos e opções e as quantidades de cada nível. O guia de Food admite repetição de `uniqueId` no pedido. Uma ausência de código externo ou duas linhas iguais exige manter ambas e sinalizar a ambiguidade. Para um prato com Palha padrão e Crispy extra, conferir separadamente o que acompanha o prato e o que foi vendido como adicional.

Para cancelar, consultar os motivos elegíveis daquele pedido, solicitar o cancelamento e aguardar o evento conclusivo. `ORDER_PATCHED` pode representar cancelamento parcial. Relacionar a alteração às linhas afetadas e guardar a versão anterior. Handshake Platform distingue abertura da disputa, resposta ou contraproposta e desfecho. O prazo, a justificativa e as alternativas vêm do caso. O guia também descreve consulta autenticada às evidências pelo endereço recebido em `metadata.evidences`. Para o Maestro, acompanhar disputas em fila por prazo sem enviar decisão automática. Homologação Food inclui pedidos imediatos e agendados, cancelamento, confirmação, despacho e saúde de Events. [Cancelamento](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/order/cancellation) · [Negociação](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/order/handshake-platform-guide) · [Critérios](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/order/homologation)

### Logistics e Shipping

| Necessidade | Fluxo técnico | Evidência final |
|---|---|---|
| Entrega por frota própria ou integradora logística | Logistics recebe o evento e consulta o pedido. Vincula entregador e comunica ida à origem, chegada, despacho, chegada ao destino e validação de código conforme a modalidade. | Linha do tempo associada ao pedido e tratamento do evento que solicita código de entrega. |
| Pedir entregador iFood para pedido que já está no marketplace | Shipping **inside** usa o UUID existente. Consultar disponibilidade do pedido, conferir cotação e `expirationAt`, solicitar com `quoteId` e observar sucesso ou falha nos eventos. Cancelar a solicitação somente no estado permitido. | 202 confirma recebimento da solicitação. A alocação exige o desfecho posterior. |
| Entregar pedido originado em canal próprio | Shipping **outside** começa pela disponibilidade por merchant e destino. Registrar pedido externo com cotação, acompanhar tracking, alterações de endereço, cancelamento e dados de entrega segura. | Vínculo entre referência externa e UUID iFood, com frete e estado final verificáveis. |

Na homologação Logistics, demonstrar o fluxo do entregador até o código, interface, logs, tratamento de erros e presença apropriada. Shipping exige consumo de eventos, deduplicação, fluxo Sob Demanda, tracking e tratamento de endereços e cancelamentos conforme escopo. Solicitar um entregador tem efeito operacional e potencial custo. Uma nova cotação não justifica emitir um segundo pedido. [Logistics](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/logistics/homologation) · [Shipping dentro](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/shipping/inside) · [Shipping fora](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/shipping/outside) · [Critérios Shipping](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/shipping/homologacao)

### Catalog e varejo

Para restaurante, usar Catalog v2 nas novas integrações. O guia registra que a v1 foi descontinuada em 2024. Mapear catálogo, categoria, produto, item de venda, grupo de opções e opção. Preservar IDs e códigos externos por loja e contexto. `contextModifiers` permite sobrescrever preço ou disponibilidade por canal. Combos, pizza, grupos aninhados, limites de escolha, inventário e lotes têm contratos próprios. A contagem física em kg e a disponibilidade comercial de um prato são grandezas distintas. Para homologar, demonstrar categorias, item simples, preço, disponibilidade, consulta, complementos e multicontexto conforme o catálogo real. [Versões](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/catalog/versioning) · [Complementos](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/catalog/guides/modifiers-management) · [Critérios](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/catalog/homologation)

Item, Promotion e Picking atendem outras jornadas. Em Item, a ingestão completa e a alteração parcial têm efeitos diferentes. O parâmetro de reset exige compreender o impacto sobre o catálogo existente. Em Promotion, registrar ID da promoção e verificar itens aceitos e rejeitados mesmo com 206. Em Picking, iniciar separação, adicionar, modificar ou excluir linhas por identificador e encerrar antes de consultar o resultado. Com o App Separador, parte da jornada é executada na solução iFood. A Maquinona possui requisitos próprios de integração Android e distribuição. Estes recursos só entram no planejamento quando existir a operação correspondente. [Item](https://developer.ifood.com.br/pt-BR/docs/groceries/guides/modules/item/homologation) · [Promotion](https://developer.ifood.com.br/pt-BR/docs/groceries/guides/modules/promotion/homologation) · [Picking](https://developer.ifood.com.br/pt-BR/docs/groceries/guides/modules/picking/homologation) · [App Separador](https://developer.ifood.com.br/pt-BR/docs/groceries/guides/solutions/app-separador) · [Maquinona](https://developer.ifood.com.br/pt-BR/docs/groceries/guides/solutions/maquinona)

### Financial

| Pergunta do financeiro | Fonte v3 e granularidade | Aplicação no Maestro |
|---|---|---|
| Quanto se vendeu e quem financiou os benefícios? | `sales` por loja, venda e período, com composição e benefícios. | Cruzar identificador e composição do pedido com o recebível esperado. Parametrizar contratos por loja e vigência. |
| Quais taxas, estornos e ajustes afetaram o líquido? | `financial-events` por lançamento, com `hasTransferImpact`. O guia limita a janela a 33 dias e prevê paginação. | Separar lançamento informativo, débito e crédito. Ajustes de um pedido podem ocorrer em outra competência. |
| Quanto foi liquidado e antecipado? | `settlements` consolida períodos e títulos. `anticipations` detalha antecipações. | Conferir competência, data de pagamento, valor e destino contra extrato e Bling. Guardar vínculos de uma transferência com múltiplos lançamentos. |
| Como reconstituir um fechamento? | Solicitar arquivo por competência em `reconciliation/on-demand`, guardar `requestId` e consultar andamento. CSV compactado em gzip, delimitado por ponto e vírgula, com link temporário. | Arquivar versão, data de extração e hash. Comparar reemissões antes de propor alteração contábil. |

Na geração do arquivo, o guia documenta conflito 409 quando já houve solicitação recente para a mesma competência e loja (janela de seis horas). Reutilizar o identificador devolvido e acompanhar o processamento em vez de pedir outro arquivo.

As famílias v2.0 e v2.1 têm contratos próprios no inventário, inclusive por `periodId`. Migrar conferindo semântica e chaves por período. A comissão contratada em Joinville não deve ser extrapolada para as demais lojas. Para Financial, a homologação é separada e usa dados de teste com `x-request-homologation: true`, questionário e demonstração da conciliação. No fluxo Food o guia pede vídeos dos cenários. [Mapa financeiro](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/financial/api-mapping) · [Campos](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/financial/field-reference) · [Arquivo](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/financial/api-reconciliation-ondemand) · [Critérios](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/financial/homologation)

### Analytics

Os dois POST de Analytics são consultas a indicadores agregados D-1, por merchant ou chain. Informar `filter.referenceDate` e agregação em `agg`. Manter filtros explícitos de canal e situação, controlar `page` e `size`, registrar referência temporal e guardar cobertura por loja. O changelog limita `agg.dateIntervals`, quando usado, a 2–31 intervalos. Não confundir quantidade de intervalos com dias por consulta. O fluxo por rede exige contexto autorizado de `chain_id`, escopo analytics e `chain_scope` em lugar de `merchant_scope`. Calcular ticket da rede a partir da soma dos valores e da quantidade correspondente. Uma resposta 200 sem linhas exige distinguir ausência de movimento, filtro e cobertura.

A homologação usa merchant de teste, header de homologação e demonstração dos KPIs no aplicativo com período, pagamentos e distribuição logística. A expansão mais próxima ao painel existente é medir preparo e entrega por modalidade e dia da semana, preservando as definições das métricas. [Contrato](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/analytics/endpoints) · [Autorização por rede](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/analytics/workflow) · [Critérios](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/analytics/homologation) · [Changelog](https://developer.ifood.com.br/pt-BR/docs/changelog)

### Review e Widget

Review v2 permite listar por loja e período, paginar, detalhar, responder e consultar `summary`. A fila de resposta deve considerar `NOT_REPLIED` e o prazo de cinco dias. Na homologação v2, demonstrar resposta válida (201), texto entre 10 e 300 caracteres, rejeição para estado inválido, resumo e política de avaliações visível ao usuário. Separar `totalReviewsCount`, `validReviewsCount` e `score` no relatório e registrar o horário da extração. No Maestro, a resposta pública pode partir de um rascunho revisado pelo gestor. [Fluxo](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/review/flow) · [Critérios](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/review/homologation)

Widget é uma integração JavaScript incorporada à interface. O script inicializa com `widgetId` e `merchantIds` (até dez por inicialização no exemplo oficial). Oferece chat loja–consumidor, notificações, tracking e indicador de status. A sessão do Widget é autorizada pelo usuário e tem renovação própria. Usar apenas lojas permitidas à sessão interna, especialmente em dispositivos compartilhados. Avaliar `init`, `ready`, `show` e `hide`, sobreposição dos botões fixos, uso em celular e troca de operador. O guia descreve cadastro e instalação próprios. Não foi identificado contrato REST de exportação de chat na referência examinada. [Guia e API JavaScript](https://developer.ifood.com.br/pt-BR/docs/food/guides/solutions/widget)

## Oportunidades para decisão

| Prioridade | Proposta além do fluxo já registrado | Pré-condição | Como comprovar resultado |
|---|---|---|---|
| 1 | Relatório de diferenças entre comissão esperada, subsídio da loja, verba iFood, estornos tardios e depósito efetivo. | Financial aprovado e merchant autorizado. | Fechar uma competência por cidade contra arquivo de conciliação, banco e Bling, identificando diferenças por lançamento. |
| 2 | Alerta de mudança no cardápio que afete a ficha técnica. Ex.: opção Crispy ganha outro ID, passa a ser obrigatória ou muda de contexto. | Fonte de catálogo autorizada e versão aprovada da regra Palha/Crispy. | Reconstituir as opções de um pedido antigo e de outro após a mudança, sem recalcular o passado com o cadastro novo. |
| 3 | Identificar lojas dentro do horário previsto que deixaram de vender por interrupção, indisponibilidade ou presença. | Merchant dentro de uma integração operacional homologável ou Widget autorizado. | Cada alerta informar causa retornada, operação, duração e loja, deduplicando uma mesma ocorrência. |
| 4 | Comparar prazo de preparo configurado e indicadores D-1 de preparo e entrega por loja e modalidade. | Cobertura Analytics e acesso específico ao tempo de preparo, quando necessário. | Distinguir atraso na cozinha de espera pelo entregador, com contagem de pedidos por faixa e confirmação da cobertura. |
| 5 | Fila de exceções de pós-venda unindo disputa, cancelamento parcial e avaliação, quando houver chave autorizada. | Acesso operacional próprio e Review conforme a finalidade. | Mostrar prazo e responsável. Sem chave de pedido, manter o vínculo somente no nível de loja e período. |
| 6 | Cotação assistida de entregador de apoio para pedido marketplace em pico de demanda. | Shipping homologado, cotação válida e decisão operacional sobre custo. | Medir cotação, custo líquido e tempo até alocação. Distinguir solicitação aceita, alocação confirmada e falha. |

## Operação confiável e manutenção

Separar dados por aplicativo, ambiente, merchant e marca. Persistir uma identificação estável para reprocessamento, restringir o acesso a dados de cliente e manter tokens, conteúdo do chat e códigos de entrega fora dos logs. Nos webhooks, autenticar o corpo antes de confiar no conteúdo. Observar latência de resposta, repetição por ID, tempo de fila, falhas na obtenção do detalhe, merchants sem cobertura e itens sem mapeamento. Em comandos com timeout, consultar o estado antes de reenviar. Para paginação, seguir o contrato da versão e registrar a última página confirmada. Um 204 de polling é resultado esperado.

Em 429, reduzir a taxa, aplicar recuo exponencial com dispersão e observar os cabeçalhos disponíveis: `X-RateLimit-Limit`, `X-RateLimit-Remaining` e `X-RateLimit-Reset`. 400/422 pedem revisão de parâmetros ou regra de negócio. Em 409 conferir conflito/estado. Para 5xx, usar tentativas limitadas, com cuidado adicional em comandos. O portal diferencia cotas por endpoint, aplicativo e janela. O teto não é frequência recomendada. [Limites](https://developer.ifood.com.br/pt-BR/docs/getting-started/documentation/rate-limit) · [Boas práticas](https://developer.ifood.com.br/pt-BR/docs/getting-started/documentation/best-practices)

Para atualizar esta base, comparar o changelog, os contratos por versão e os arquivos Postman com a data de corte. Conferir métodos adicionados, tipos alterados, enumerações, limites, códigos de resposta e critérios do módulo. Registrar divergências entre guia e especificação e a evidência usada para resolver cada uma. A confirmação de acesso produtivo deve indicar aplicativo, ambiente e merchant, sem registrar segredo. [Política de mudanças](https://developer.ifood.com.br/pt-BR/docs/changelog/change-policy) · [Referência oficial](https://developer.ifood.com.br/pt-BR/docs/references) · [Coleções oficiais](https://developer.ifood.com.br/pt-BR/docs/getting-started/documentation/collections)

## Conferência das coleções Postman

As 14 coleções de restaurante anteriormente fornecidas foram comparadas byte a byte com os downloads públicos da data de corte. Todas coincidiram. O portal também disponibiliza três coleções específicas de varejo. O quadro compara o par método e caminho dentro da base de cada versão. Normalizamos variáveis de rota, separamos a query e contamos cada par uma vez. Uma diferença indica onde consultar o contrato oficial. A presença na coleção sozinha não valida uma rota.

| Contrato | Operações OpenAPI | Pares Postman | Presentes apenas na referência | Presentes apenas na coleção |
|---|---|---|---|---|
| analytics | 2 | 2 | — | — |
| authentication | 2 | 2 | — | — |
| catalog-v1 | 48 | 56 | — | `DELETE /merchants/{merchantId}/pizzas/{pizzaId}/categories/{categoryId}`<br>`GET /merchants/{merchantId}/pizzas`<br>`PATCH /merchants/{merchantId}/pizzas/pricesByExternalCode`<br>`PATCH /merchants/{merchantId}/pizzas/{pizzaId}`<br>`POST /merchants/{merchantId}/pizzas`<br>`POST /merchants/{merchantId}/pizzas/prices`<br>`POST /merchants/{merchantId}/pizzas/{pizzaId}/categories/{categoryId}`<br>`PUT /merchants/{merchantId}/pizzas/{pizzaId}` |
| catalog-v2 | 44 | 40 | `PATCH /merchants/{merchantId}/items/{itemId}`<br>`PATCH /merchants/{merchantId}/products/{productId}`<br>`POST /merchants/{merchantId}/inventory/batchFetch`<br>`POST /merchants/{merchantId}/optionGroups/{optionGroupId}/options` | — |
| events | 2 | 2 | — | — |
| financial-v2 | 12 | 12 | — | — |
| financial-v21 | 1 | 1 | — | — |
| financial-v3 | 6 | 5 | `GET /merchants/{merchantId}/financial-events` | — |
| item | 2 | 2 | — | — |
| logistics-time-manager | 4 | sem coleção própria | ver ficha | — |
| logistics | 7 | 7 | — | — |
| merchant | 14 | 9 | `DELETE /merchants/{merchantId}/myPreparationTime`<br>`GET /merchants/{merchantId}/myPreparationTime`<br>`POST /merchants/checkin-qrcode`<br>`POST /merchants/{merchantId}/myPreparationTime`<br>`PUT /merchants/{merchantId}/myPreparationTime` | — |
| order | 15 | 16 | `GET /orders/{id}/prescriptions/{prescriptionId}` | `POST /orders/{id}/cancelRequestDriver`<br>`POST /orders/{id}/requestDriver` |
| picking | 6 | 6 | — | — |
| promotion-v1 | 2 | sem coleção própria | ver ficha | — |
| promotion-v2 | 8 | 10 | — | `POST /authentication/v1.0/oauth/token`<br>`POST /authentication/v1.0/oauth/userCode` |
| review-v1 | 4 | 4 | — | — |
| review-v2 | 4 | 4 | — | — |
| shipping | 13 | 13 | — | — |

A diferença de maior impacto financeiro é `GET /merchants/{merchantId}/financial-events` na v3. Em Catalog v2, há operações de lote e de edição ausentes no Postman. A coleção Order inclui comandos de entregador que requerem consulta ao fluxo Shipping aplicável. Promotion v2 também inclui duas requisições auxiliares de autenticação. As operações de tempo de preparo aparecem tanto em Merchant quanto em Logistics Time Manager na mesma URL absoluta.

## Limites publicados

O quadro conserva o módulo, método e unidade da tabela geral do portal. Algumas entradas não coincidem com o Swagger, por exemplo tracking de Order aparece como POST na tabela de cotas e GET no contrato. Para implementação, usar o método da especificação e verificar a cota efetiva pelos cabeçalhos. Não transferir uma cota entre métodos ou versões por analogia. Os guias específicos acrescentam **500 requisições/minuto para Analytics** e **1.000/minuto para Financial**. [Analytics](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/analytics/errors-and-troubleshooting) · [Financial](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/financial/best-practices-and-troubleshooting) · [Tabela geral](https://developer.ifood.com.br/pt-BR/docs/getting-started/documentation/rate-limit)

| Módulo | Limite | Método e caminho |
|---|---|---|
| Authentication | 100/min | `POST /oauth/token`<br>`POST /oauth/userCode` |
| Order | 6000/min | `GET /events:polling`<br>`POST /events/acknowledgment` |
| Order | 3000/min | `GET /orders/{id}`<br>`POST /orders/{id}/confirm`<br>`POST /orders/{id}/startPreparation`<br>`POST /orders/{id}/readyToPickup`<br>`POST /orders/{id}/dispatch` |
| Order | 1000/min | `GET /orders/{id}/virtual-bag`<br>`POST /order/v1.0/disputes/{disputeId}/accept`<br>`POST /order/v1.0/disputes/{disputeId}/reject`<br>`POST /order/v1.0/disputes/{disputeId}/alternatives/{alternativeId}` |
| Order | 300/min | `POST /orders/{id}/requestCancellation` |
| Order | 5000/min | `POST /orders/{id}/tracking` |
| Shipping | 4000/min | `GET /merchants/{merchantId}/deliveryAvailabilities`<br>`GET /orders/{orderId}/deliveryAvailabilities`<br>`POST /merchants/{merchantId}/order`<br>`POST /orders/{orderId}/requestDriver` |
| Shipping | 600/min | `POST /orders/{orderId}/cancel`<br>`POST /orders/{orderId}/cancelRequestDriver` |
| Shipping | 500/min | `POST /orders/{orderId}/userConfirmAddress`<br>`POST /orders/{orderId}/deliveryAddressChangeRequest`<br>`POST /orders/{orderId}/acceptDeliveryAddressChange`<br>`POST /orders/{orderId}/denyDeliveryAddressChange`<br>`GET /orders/{orderId}/safeDelivery` |
| Merchant | 100/min | `GET /merchants`<br>`GET /merchants/{merchantId}/interruptions`<br>`DELETE /merchants/{merchantId}/interruptions/{interruptionId}`<br>`GET /merchants/{merchantId}/opening-hours`<br>`PUT /merchants/{merchantId}/opening-hours` |
| Merchant | 300/min | `GET /merchants/{merchantId}` |
| Merchant | 20000/min | `GET /merchants/{merchantId}/status` |
| Merchant | 200/min | `POST /merchants/{merchantId}/interruptions` |
| Reviews | 2000/min | `GET /merchants/{merchantId}/reviews`<br>`GET /merchants/{merchantId}/reviews/{reviewId}`<br>`POST /merchants/{merchantId}/reviews/{reviewId}/answers`<br>`GET /merchants/{merchantId}/summary` |
| Financial | 1000/min | `GET /merchants/{merchantId}/sales`<br>`GET /merchants/{merchantId}/payments`<br>`GET /merchants/{merchantId}/paymentDetails`<br>`GET /merchants/{merchantId}/occurrences`<br>`GET /merchants/{merchantId}/maintenanceFees`<br>`GET /merchants/{merchantId}/incomeTaxes`<br>`GET /merchants/{merchantId}/periods?competence={competence}`<br>`GET /merchants/{merchantId}/chargeCancellations`<br>`GET /merchants/{merchantId}/cancellations`<br>`GET /merchants/{merchantId}/receivableRecords`<br>`GET /merchants/{merchantId}/salesAdjustments`<br>`GET /merchants/{merchantId}/salesBenefits`<br>`GET /merchants/{merchantId}/adjustmentsBenefits` |
| Catalog v1 | 15.000/min | todas as operações da versão |
| Catalog v2 | 3000/min | `GET /merchants/{merchantId}/catalogs/{catalogId}/categories`<br>`POST /merchants/{merchantId}/catalogs/{catalogId}/categories`<br>`GET /merchants/{merchantId}/catalogs/{catalogId}/categories/{categoryId}`<br>`PATCH /merchants/{merchantId}/catalogs/{catalogId}/categories/{categoryId}`<br>`GET /merchants/{merchantId}/categories/{categoryId}/items`<br>`DELETE /merchants/{merchantId}/categories/{categoryId}`<br>`GET /merchants/{merchantId}/catalogs`<br>`GET /merchants/{merchantId}/catalogs/{catalogId}/unsellableItems`<br>`GET /merchants/{merchantId}/catalogs/{groupId}/sellableItems`<br>`GET /merchants/{merchantId}/catalogs/{catalogId}/changelog`<br>`GET /merchants/{merchantId}/catalog/version`<br>`GET /merchants/{merchantId}/products`<br>`POST /merchants/{merchantId}/products`<br>`PUT /merchants/{merchantId}/products/{productId}`<br>`DELETE /merchants/{merchantId}/products/{productId}`<br>`GET /merchants/{merchantId}/product/{productId}`<br>`GET /merchants/{merchantId}/products/externalCode/{externalCode}`<br>`DELETE /merchants/{merchantId}/categories/{categoryId}/products/{productId}`<br>`GET /merchants/{merchantId}/items/{itemId}/flat`<br>`PATCH /merchants/{merchantId}/item/externalCode`<br>`PUT /merchants/{merchantId}/items`<br>`DELETE /merchants/{merchantId}/optionGroups/{optionGroupId}`<br>`POST /merchants/{merchantId}/version/upgrade`<br>`POST /merchants/{merchantId}/version/downgrade` |
| Catalog v2 | 5000/min | `PATCH /merchants/{merchantId}/products/status`<br>`PATCH /merchants/{merchantId}/products/price`<br>`PATCH /merchants/{merchantId}/item/price`<br>`PATCH /merchants/{merchantId}/item/status`<br>`GET /merchants/{merchantId}/optionGroups`<br>`PATCH /merchants/{merchantId}/optionGroups/{optionGroupId}`<br>`DELETE /merchants/{merchantId}/optionGroups/{optionGroupId}/products/{productId}`<br>`PATCH /merchants/{merchantId}/optionGroups/{optionGroupId}/status`<br>`DELETE /merchants/{merchantId}/optionGroups/{optionGroupId}/products/{productId}/option`<br>`PATCH /merchants/{merchantId}/options/price`<br>`PATCH /merchants/{merchantId}/options/status`<br>`PATCH /merchants/{merchantId}/options/externalCode`<br>`GET /merchants/{merchantId}/batch/{batchId}`<br>`POST /merchants/{merchantId}/inventory`<br>`GET /merchants/{merchantId}/inventory/{productId}`<br>`POST /merchants/{merchantId}/inventory/batchDelete` |
| Item | 1000/min | `POST /ingestion/{merchantId}`<br>`PATCH /ingestion/{merchantId}` |
| Logistics | 3000/min | `POST /logistics/v1.0/orders/{id}/assignDriver`<br>`POST /logistics/v1.0/orders/{id}/goingToOrigin`<br>`POST /logistics/v1.0/orders/{id}/arrivedAtOrigin`<br>`POST /logistics/v1.0/orders/{id}/dispatch`<br>`POST /logistics/v1.0/orders/{id}/arrivedAtDestination`<br>`POST /logistics/v1.0/orders/{id}/verifyDeliveryCode` |
| Picking | 1000/s | `POST /orders/{id}/startSeparation`<br>`POST /orders/{id}/endSeparation`<br>`POST /orders/{id}/items`<br>`PATCH /orders/{id}/items/{uniqueId}`<br>`DELETE /orders/{id}/items/{uniqueId}` |

## Inventário de contratos e esquemas

São **19 especificações versionadas e 196 operações** contadas dentro de cada especificação. As quatro operações de tempo de preparo repetem URLs de Merchant. Cada caminho abaixo é relativo à base indicada. Os parâmetros preservam localização e tipo. O sinal `!` indica obrigatoriedade explícita, colchetes indicam lista. Nomes de modelos remetem ao dicionário da respectiva ficha. O traço indica ausência de detalhe formal naquele nível. Em respostas sem modelo, verificar também a descrição e os exemplos no Swagger. As restrições do guia complementam o contrato. A autorização por loja continua necessária independentemente do nome do esquema de segurança. [Swagger interativo](https://developer.ifood.com.br/pt-BR/docs/references)

### analytics · v1.0

Base `https://merchant-api.ifood.com.br/analytics/v1.0`.

| Operação | Parâmetros e corpo | HTTP e modelo da resposta | Segurança declarada |
|---|---|---|---|
| `POST /chain/{chainId}/orders/kpis` | path `chainId!` string<br>corpo application/json `V1SearchRequest` | 200 `V1SearchResponse`<br>400, 404, 500 `ServerAppError` | BearerToken |
| `POST /merchants/{merchantId}/orders/kpis` | path `merchantId!` string<br>corpo application/json `V1MerchantOpenAPIRequest` | 200 `V1SearchResponse`<br>400, 404, 500 `ServerAppError` | BearerToken |

<details><summary>Dicionário de modelos · analytics</summary>

| Modelo | Estrutura publicada |
|---|---|
| `ModelAggRequest` | `{dateIntervals [ModelAggRequestDateInterval], groupBy V1GroupBy, metrics V1AggMetrics, terms V1AggTerms}` |
| `ModelAggRequestDateInterval` | `{from string, to string}` |
| `ModelFilterDateIntervalRequest` | `{gt string, gte string, lt string, lte string}` |
| `ModelGroupByField` | `{count integer, value V1GroupByKeys}` |
| `ModelIntervalAggResponse` | `{from string, to string}` |
| `ModelIntervalField` | `{count integer, value ModelIntervalAggResponse}` |
| `ModelMetricField` | `{avg number, max number, min number, sum number}` |
| `ModelTermField` | `{cardinality integer, value map<integer>}` |
| `ServerAppError` | `{code string, details [string], message string}` |
| `V1AggMetrics` | `{benefitByTypePartnerTotalValue [string], complementDelivery [string], distanceKm [string], distanceMeters [string], effectivePreparationTimeAtAssignInMin [string], feesCustomerGrossValue [string], feesCustomerNetValue [string], feesGrossValue [string], freightChargedFromMerchant [string], gmv [string], gmvWithoutDelivery [string], netDeliveryFee [string], originalPreparationTimeInMin [string], paymentGrossValue [string], paymentTotalValue [string], preparationTimeInMin [string], readyForDeliveryInMin [string], refundedTotalValue [string], routeToDestinationDistanceInKm [string], timeAtOriginGlobalInMin [string], timeAtOriginInMin [string], timeDelayedInMin [string], timeToAcceptInMin [string], timeToAssignInMin [string], timeToDeliveryExpectedInMin [string], timeToDeliveryInMin [string], timeToDestinationInMin [string], timeToOriginInMin [string]}` |
| `V1AggTerms` | `{cancellationCode [string], cancellationOrigin [string], cancellationReason [string], cancellationStage [string], category [string], customerFirstOrderInMerchant [string], dayOfWeek [string], deliveredBy [string], merchantId [string], merchantShortId [string], orderCreationHour [string], orderStatus [string], orderWithHits [string], paymentMethod [string], salesChannel [string]}` |
| `V1Filter` | `{cancellationCode [string], cancellationOrigin [string], cancellationStage [string], categories [string], deliveredBy [string], merchantIds [string], merchantShortIds [string], orderStatus [string], referenceDate ModelFilterDateIntervalRequest, salesChannels [string]}` |
| `V1GroupBy` | `{fields [string]}` |
| `V1GroupByKeys` | `{cancellationCode string, cancellationOrigin string, cancellationReason string, cancellationStage string, category string, customerFirstOrderInMerchant boolean, dayOfWeek string, deliveredBy string, merchantId string, merchantShortId string, orderCreationHour string, orderStatus string, paymentMethod string, salesChannel string}` |
| `V1MerchantFilter` | `{cancellationCode [string], cancellationOrigin [string], cancellationStage [string], categories [string], deliveredBy [string], orderStatus [string], referenceDate ModelFilterDateIntervalRequest, salesChannels [string]}` |
| `V1MerchantOpenAPIRequest` | `{agg ModelAggRequest, filter V1MerchantFilter, page integer, size integer, sort V1Sort}` |
| `V1ResponseData` | `{benefitByTypePartnerTotalValue ModelMetricField, cancellationCode ModelTermField, cancellationOrigin ModelTermField, cancellationReason ModelTermField, cancellationStage ModelTermField, category ModelTermField, complementDelivery ModelMetricField, customerFirstOrderInMerchant ModelTermField, dateRangeKey ModelIntervalField, dayOfWeek ModelTermField, deliveredBy ModelTermField, distanceKm ModelMetricField, distanceMeters ModelMetricField, effectivePreparationTimeAtAssignInMin ModelMetricField, feesCustomerGrossValue ModelMetricField, feesCustomerNetValue ModelMetricField, feesGrossValue ModelMetricField, freightChargedFromMerchant ModelMetricField, gmv ModelMetricField, gmvWithoutDelivery ModelMetricField, groupByKey ModelGroupByField, merchantId ModelTermField, merchantShortId ModelTermField, netDeliveryFee ModelMetricField, orderCreationHour ModelTermField, orderStatus ModelTermField, orderWithHits ModelTermField, originalPreparationTimeInMin ModelMetricField, paymentGrossValue ModelMetricField, paymentMethod ModelTermField, paymentTotalValue ModelMetricField, preparationTimeInMin ModelMetricField, readyForDeliveryInMin ModelMetricField, refundedTotalValue ModelMetricField, routeToDestinationDistanceInKm ModelMetricField, salesChannel ModelTermField, timeAtOriginGlobalInMin ModelMetricField, timeAtOriginInMin ModelMetricField, timeDelayedInMin ModelMetricField, timeToAcceptInMin ModelMetricField, timeToAssignInMin ModelMetricField, timeToDeliveryExpectedInMin ModelMetricField, timeToDeliveryInMin ModelMetricField, timeToDestinationInMin ModelMetricField, timeToOriginInMin ModelMetricField}` |
| `V1SearchRequest` | `{agg ModelAggRequest, filter V1Filter, page integer, size integer, sort V1Sort}` |
| `V1SearchResponse` | `{currentPage integer, data [V1ResponseData], size integer, totalItems integer, totalPages integer}` |
| `V1Sort` | `{groupByKey string}` |

</details>

### authentication · v1.0

Base `https://merchant-api.ifood.com.br/authentication/v1.0/`.

| Operação | Parâmetros e corpo | HTTP e modelo da resposta | Segurança declarada |
|---|---|---|---|
| `POST /oauth/userCode` | corpo application/x-www-form-urlencoded `{clientId! —}` | 200 `{userCode —, authorizationCodeVerifier —, verificationUrl —, verificationUrlComplete —, expiresIn —}` | fluxo OAuth |
| `POST /oauth/token` | corpo! application/x-www-form-urlencoded `{grantType! —, clientId! —, clientSecret! —, authorizationCode —, authorizationCodeVerifier —, refreshToken —}` | 200 `{accessToken —, type —, expiresIn number}`<br>401, 500 `{error {code —, message —}}` | fluxo OAuth |

### catalog-v1 · v1.0

Base `https://merchant-api.ifood.com.br/catalog/v1.0/`.

| Operação | Parâmetros e corpo | HTTP e modelo da resposta | Segurança declarada |
|---|---|---|---|
| `GET /merchants/{merchantId}/catalogs` | path `merchantId!` string | 200 `[GetCatalogDto]`<br>400 `ErrorResponseDto` | JWT |
| `GET /merchants/{merchantId}/catalogs/{catalogId}/unsellableItems` | path `merchantId!` string<br>path `catalogId!` string | 200 `UnsellableItemsListDto`<br>400 `ErrorResponseDto` | JWT |
| `GET /merchants/{merchantId}/catalogs/{groupId}/sellableItems` | path `merchantId!` string<br>path `groupId!` string | 200 `[SellableItemDTO]`<br>400 `ErrorResponseDto` | JWT |
| `PUT /merchants/{merchantId}/catalog/{catalogId}` | path `merchantId!` string<br>path `catalogId!` string<br>query `aisleGroupId!` string | 400 `ErrorResponseDto` | JWT |
| `PATCH /merchants/{merchantId}/catalog/item/{itemId}/status` | path `merchantId!` string<br>path `itemId!` string<br>corpo! application/json `PatchStatusItemDto` | 400, 404 | JWT |
| `PATCH /merchants/{merchantId}/catalog/item/{itemId}/option/{optionItemId}/status` | path `merchantId!` string<br>path `itemId!` string<br>path `optionItemId!` string<br>corpo! application/json `PatchStatusItemDto` | 400, 404 | JWT |
| `GET /merchants/{merchantId}/catalogs/{catalogId}/categories` | path `merchantId!` string<br>path `catalogId!` string<br>query `includeItems` boolean<br>query `include_items` boolean | 200 `GetCategoryDto` | JWT |
| `POST /merchants/{merchantId}/catalogs/{catalogId}/categories` | path `merchantId!` string<br>path `catalogId!` string<br>corpo! application/json `PostCategoryDto` | 201 `PostCategoryDto`<br>400 `ErrorResponseDto`<br>409 `ConflictingErrorResponseDto` | JWT |
| `GET /merchants/{merchantId}/catalogs/{catalogId}/categories/{categoryId}` | path `merchantId!` string<br>path `catalogId!` string<br>path `categoryId!` string<br>query `includeItems` boolean<br>query `include_items` boolean | 200 `GetCategoryDto`<br>400 `ErrorResponseDto` | JWT |
| `PATCH /merchants/{merchantId}/catalogs/{catalogId}/categories/{categoryId}` | path `merchantId!` string<br>path `catalogId!` string<br>path `categoryId!` string<br>corpo! application/json `PatchCategoryDto` | 200 `PatchCategoryDto`<br>400 `ErrorResponseDto`<br>404<br>409 `ConflictingErrorResponseDto` | JWT |
| `DELETE /merchants/{merchantId}/catalogs/{catalogId}/categories/{categoryId}` | path `merchantId!` string<br>path `catalogId!` string<br>path `categoryId!` string | 200<br>400, 404 `ErrorResponseDto` | JWT |
| `GET /merchants/{merchantId}/items/{itemId}` | path `merchantId!` string<br>path `itemId!` string<br>query `catalogId!` string | 200 `GetItemDto`<br>400, 404 `ErrorResponseDto` | JWT |
| `POST /merchants/{merchantId}/categories/{categoryId}/products/{productId}` | path `merchantId!` string<br>path `categoryId!` string<br>path `productId!` string<br>corpo! application/json `PostItemDto` | 201 `PostItemDto`<br>400, 404 `ErrorResponseDto`<br>409 `ConflictingErrorResponseDto` | JWT |
| `PATCH /merchants/{merchantId}/categories/{categoryId}/products/{productId}` | path `merchantId!` string<br>path `categoryId!` string<br>path `productId!` string<br>query `catalogId!` string<br>corpo! application/json `PatchItemDto` | 200 `PatchItemDto`<br>400 `ErrorResponseDto`<br>404 | JWT |
| `DELETE /merchants/{merchantId}/categories/{categoryId}/products/{productId}` | path `merchantId!` string<br>path `categoryId!` string<br>path `productId!` string | 200<br>400, 404 `ErrorResponseDto` | JWT |
| `PATCH /merchants/{merchantId}/items/{itemId}/status` | path `merchantId!` string<br>path `itemId!` string<br>corpo! application/json `PatchStatusItemDto` | 400, 404 | JWT |
| `POST /merchants/{merchantId}/optionGroups` | path `merchantId!` string<br>corpo! application/json `PostOptionGroupDto` | 201 `PostOptionGroupDto`<br>400 `ErrorResponseDto`<br>409 `ConflictingErrorResponseDto` | JWT |
| `GET /merchants/{merchantId}/optionGroups` | path `merchantId!` string<br>query `includeOptions` boolean<br>query `include_options` boolean | 201 `GetBaseOptionGroupDto`<br>400 `ErrorResponseDto` | JWT |
| `PATCH /merchants/{merchantId}/optionGroups/{optionGroupId}` | path `merchantId!` string<br>path `optionGroupId!` string<br>corpo! application/json `PatchOptionGroupDto` | 200 `PostOptionGroupDto`<br>400, 404 `ErrorResponseDto` | JWT |
| `DELETE /merchants/{merchantId}/optionGroups/{optionGroupId}` | path `merchantId!` string<br>path `optionGroupId!` string | 200<br>400, 404 `ErrorResponseDto` | JWT |
| `POST /merchants/{merchantId}/optionGroups/{optionGroupId}/products/{productId}` | path `merchantId!` string<br>path `optionGroupId!` string<br>path `productId!` string<br>corpo! application/json `PostOptionGroupToProductDto` | 200 `PostOptionGroupDto`<br>400, 404, 409 `ErrorResponseDto` | JWT |
| `PUT /merchants/{merchantId}/optionGroups/{optionGroupId}/products/{productId}` | path `merchantId!` string<br>path `optionGroupId!` string<br>path `productId!` string<br>corpo! application/json `PutOptionGroupToProductDto` | 200 `PostOptionGroupDto`<br>400<br>404 `ErrorResponseDto` | JWT |
| `DELETE /merchants/{merchantId}/optionGroups/{optionGroupId}/products/{productId}` | path `merchantId!` string<br>path `optionGroupId!` string<br>path `productId!` string | 200<br>400, 404 `ErrorResponseDto` | JWT |
| `PATCH /merchants/{merchantId}/optionGroups/{optionGroupId}/status` | path `merchantId!` string<br>path `optionGroupId!` string<br>corpo! application/json `PatchOptionGroupStatusDto` | 400, 404 `ErrorResponseDto` | JWT |
| `POST /merchants/{merchantId}/optionGroups/{optionGroupId}/products/{productId}/option` | path `merchantId!` string<br>path `optionGroupId!` string<br>path `productId!` string<br>corpo! application/json `PostOptionDto` | 201 `PostOptionDto`<br>400, 404 `ErrorResponseDto` | JWT |
| `PATCH /merchants/{merchantId}/optionGroups/{optionGroupId}/products/{productId}/option` | path `merchantId!` string<br>path `optionGroupId!` string<br>path `productId!` string<br>query `catalogId!` string<br>corpo! application/json `PatchOptionDto` | 200 `PatchOptionDto`<br>400, 404 `ErrorResponseDto` | JWT |
| `DELETE /merchants/{merchantId}/optionGroups/{optionGroupId}/products/{productId}/option` | path `merchantId!` string<br>path `optionGroupId!` string<br>path `productId!` string | 200, 404<br>400 `ErrorResponseDto` | JWT |
| `GET /merchants/{merchantId}/products` | path `merchantId!` string<br>query `limit!` number<br>query `page!` number | 200 `[PostProductResponseDto]`<br>400 `ErrorResponseDto` | JWT |
| `POST /merchants/{merchantId}/products` | path `merchantId!` string<br>corpo! application/json `PostProductDto` | 201 `PostProductResponseDto`<br>400 `ErrorResponseDto`<br>409 `ConflictingErrorResponseDto` | JWT |
| `PUT /merchants/{merchantId}/products/{productId}` | path `merchantId!` string<br>path `productId!` string<br>corpo! application/json `PutProductDto` | 200 `PutProductDto`<br>400 `ErrorResponseDto`<br>404 | JWT |
| `DELETE /merchants/{merchantId}/products/{productId}` | path `merchantId!` string<br>path `productId!` string | 200<br>404 `ErrorResponseDto` | JWT |
| `PATCH /merchants/{merchantId}/products/{productId}/status` | path `merchantId!` string<br>path `productId!` string<br>corpo! application/json `PatchStatusProductDto` | 400 `ErrorResponseDto`<br>404 | JWT |
| `PATCH /merchants/{merchantId}/products/status` | path `merchantId!` string<br>corpo! application/json `[ProductStatusDtoBatch]` | 202<br>400 `ErrorResponseDto` | JWT |
| `PATCH /merchants/{merchantId}/products/price` | path `merchantId!` string<br>corpo! application/json `[ProductPriceDtoBatch]` | 202 `BatchFollowUpDto`<br>400 `ErrorResponseDto` | JWT |
| `PATCH /merchants/{merchantId}/products/externalCode/{externalCode}/status` | path `merchantId!` string<br>path `externalCode!` string<br>corpo! application/json `BatchStatusProductDto` | 400 `ErrorResponseDto` | JWT |
| `GET /merchants/{merchantId}/products/externalCode/{externalCode}` | path `merchantId!` string<br>path `externalCode!` string | 200 `[PostProductResponseDto]`<br>400 `ErrorResponseDto` | JWT |
| `GET /merchants/{merchantId}/product/{productId}` | path `merchantId!` string<br>path `productId!` string | 200 `PostProductResponseDto`<br>400 `ErrorResponseDto` | JWT |
| `GET /merchants/{merchantId}/batch/{batchId}` | path `merchantId!` string<br>path `batchId!` string | 200 `BatchResultDto`<br>400 `ErrorResponseDto` | JWT |
| `POST /merchants/{merchantId}/inventory` | path `merchantId!` string<br>corpo! application/json `PostInventoryItemDTO` | 201 `PostInventoryItemResponseDTO`<br>400 `ErrorResponseDto` | JWT |
| `GET /merchants/{merchantId}/inventory/{productId}` | path `merchantId!` string<br>path `productId!` string | 200 `GetInventoryItemDTO`<br>400, 404 `ErrorResponseDto` | JWT |
| `POST /merchants/{merchantId}/inventory/batchDelete` | path `merchantId!` string<br>corpo! application/json `PostInventoryBatchDeleteDTO` | 200<br>400 `ErrorResponseDto` | JWT |
| `PUT /merchants/{merchantId}/multisetup/items` | path `merchantId!` string<br>corpo! application/json `PutItemDto` | 200 `PutItemDto`<br>400 `ErrorResponseDto` | JWT |
| `PATCH /merchants/{merchantId}/multisetup/options/price` | path `merchantId!` string<br>corpo! application/json `PatchOptionPriceDto` | 200 `PatchOptionPriceDto`<br>400 `ErrorResponseDto` | JWT |
| `PATCH /merchants/{merchantId}/multisetup/options/status` | path `merchantId!` string<br>corpo! application/json `PatchOptionStatusDto` | 400 `ErrorResponseDto` | JWT |
| `GET /merchants/{merchantId}/multisetup/categories/{categoryId}/items` | path `merchantId!` string<br>path `categoryId!` string | 200 `GetCategoryItemsDto`<br>400 `ErrorResponseDto` | JWT |
| `DELETE /merchants/{merchantId}/multisetup/categories/{categoryId}` | path `merchantId!` string<br>path `categoryId!` string | 200<br>400, 404 `ErrorResponseDto` | JWT |
| `DELETE /merchants/{merchantId}/multisetup/optionGroups/{optionGroupId}` | path `merchantId!` string<br>path `optionGroupId!` string | 200<br>400, 404 `ErrorResponseDto` | JWT |
| `GET /merchants/{merchantId}/multisetup/isMultisetup` | path `merchantId!` string | 200 `boolean`<br>400 `ErrorResponseDto` | JWT |

<details><summary>Dicionário de modelos · catalog-v1</summary>

| Modelo | Estrutura publicada |
|---|---|
| `BatchFollowUpDto` | `{url! string, batchId! string}` |
| `BatchResultDto` | `{batchStatus! string [COMPLETED, PROCESSING, NONEXISTENT_BATCH, WRONG_BATCH_SIZE], results! [GetBatchOperationDto]}` |
| `BatchStatusProductDto` | `{status! string [AVAILABLE, UNAVAILABLE, DELETED]}` |
| `ConflictingErrorResponseDto` | `{code! string [BAD_REQUEST, UNAUTHORIZED, FORBIDDEN, NOT_FOUND, METHOD_NOT_ALLOWED, CONFLICT, URI_TOO_LONG, UNSUPPORTED_MEDIA_TYPES, TOO_MANY_REQUESTS, INTERNAL_SERVER_ERROR, BAD_GATEWAY, SERVICE_UNAVAILABLE, GATEWAY_TIMEOUT, HTTP_VERSION_NOT_SUPPORTED], message! string, requestId! string, conflictingResources! [string]}` |
| `ErrorResponseDetailDto` | `{code! string [VALUE_BELOW_MINIMUM, VALUE_ABOVE_MAXIMUM, NOT_AN_INTEGER, INVALID_EMPTY_FIELD, INVALID_ARRAY_SIZE, INVALID_FIELD_LENGTH, INVALID_ENUM_VALUE, INVALID_SHIFT_TIME, NOT_A_NUMBER, NOT_A_STRING, NOT_AN_UUID, NOT_AN_ARRAY, NOT_A_BOOLEAN, NOT_AN_EAN, NOT_A_BASE64, INVALID_INPUT], field! string, message! string}` |
| `ErrorResponseDto` | `{code! string [BAD_REQUEST, UNAUTHORIZED, FORBIDDEN, NOT_FOUND, METHOD_NOT_ALLOWED, CONFLICT, URI_TOO_LONG, UNSUPPORTED_MEDIA_TYPES, TOO_MANY_REQUESTS, INTERNAL_SERVER_ERROR, BAD_GATEWAY, SERVICE_UNAVAILABLE, GATEWAY_TIMEOUT, HTTP_VERSION_NOT_SUPPORTED], message! string, requestId! string, details! ErrorResponseDetailDto}` |
| `GetBaseOptionGroupDto` | `{id! string, name! string, externalCode! string, status! string, index! number, options! GetOptionDto}` |
| `GetBatchOperationDto` | `{resourceId! string, result! string [SUCCESS, FAILURE], failureReason! string}` |
| `GetCatalogDto` | `{catalogId! string, status! string, context! [[—]], modifiedAt! date-time, groupId! string}` |
| `GetCategoryDto` | `{id! string, index! number, name! string, externalCode! string, status! string, items! [GetItemDto], template! string, pizza! GetPizzaDto}` |
| `GetCategoryItemsDto` | `{categoryId! string, items! [ItemDto], products [ProductDto], optionGroups [OptionGroupDto], options [OptionDto]}` |
| `GetCrustDto` | `{id string, name! string, status! string [AVAILABLE, UNAVAILABLE], externalCode string, index number, price! PizzaPriceDto}` |
| `GetEdgeDto` | `{id string, name! string, status! string [AVAILABLE, UNAVAILABLE], externalCode string, index number, price! PizzaPriceDto}` |
| `GetInventoryItemDTO` | `{ownerId string, productId! string, amount number}` |
| `GetItemDto` | `{id! string, name! string, description! string, additionalInformation! string, externalCode! string, status! string, productId! string, index! number, imagePath! string, price! PriceDto, shifts! [Shift], serving! string, dietaryRestrictions! [string [VEGETARIAN, VEGAN, ORGANIC, GLUTEN_FREE, SUGAR_FREE, LAC_FREE, ALCOHOLIC_DRINK, NATURAL, ZERO, DIET]], ean! string, optionGroups! [GetOptionGroupDto], sellingOption SellingOptionDto, tags! [string [FROSTY]], hasOptionGroups boolean}` |
| `GetOptionDto` | `{id! string, status! string, index! number, productId! string, name! string, description! string, externalCode! string, imagePath! string, price! PriceDto, ean! string}` |
| `GetOptionGroupDto` | `{id! string, name! string, externalCode! string, status! string, index! number, min! number, max! number, options! GetOptionDto}` |
| `GetPizzaDto` | `{id! string, sizes! [GetSizeDto], crusts! [GetCrustDto], edges! [GetEdgeDto], toppings! [GetToppingDto], shifts! [Shift]}` |
| `GetSizeDto` | `{id string, name! string, index number, status! string [AVAILABLE, UNAVAILABLE], externalCode string, slices! number, acceptedFractions! [string], price! PizzaPriceDto}` |
| `GetToppingDto` | `{id string, externalCode string, name! string, description string, image string, imagePath string, status string [AVAILABLE, UNAVAILABLE], dietaryRestrictions! [string [VEGETARIAN, VEGAN, ORGANIC, GLUTEN_FREE, SUGAR_FREE, LAC_FREE, ALCOHOLIC_DRINK, NATURAL, ZERO, DIET]], index number, prices! map<PizzaPriceDto>}` |
| `ItemContextModifierDto` | `{status! string [AVAILABLE, UNAVAILABLE], price! PriceDto, externalCode! string, catalogContext! string}` |
| `ItemCustomizationModifierDto` | `{id string, customizationOptionId! string, parentCustomizationOptionId string, catalogItemId string, status! string [AVAILABLE, UNAVAILABLE], externalCode string, price number, originalPrice number}` |
| `ItemDto` | `{id! string, type! string, categoryId! string, status! string [AVAILABLE, UNAVAILABLE], price! PriceDto, externalCode! string, index! number, productId! string, shifts! [Shift], tags! [string [FROSTY]], contextModifiers! [ItemContextModifierDto]}` |
| `OptionContextModifierDto` | `{status! string [AVAILABLE, UNAVAILABLE], price! PriceDto, externalCode! string, catalogContext! string, parentOptionId! string}` |
| `OptionDTO` | `{optionId! string, name! string, externalCode! string, description! string, logosUrls! [string], packaging! string, quantity! number, unit! string, price! PriceDTO}` |
| `OptionDto` | `{id! string, status! string [AVAILABLE, UNAVAILABLE], index! number, productId! string, price! PriceDto, fractions! [string], externalCode! string, contextModifiers! [OptionContextModifierDto]}` |
| `OptionGroupDTO` | `{optionGroupId! string, name! string, minQuantity! number, maxQuantity! number, optionGroupIndex! number, options! OptionDTO}` |
| `OptionGroupDto` | `{id! string, name! string, status! string, externalCode! string, index! number, min! number, max! number, optionGroupType! string, optionIds [string]}` |
| `PatchCategoryDto` | `{name string, externalCode string, status string [AVAILABLE, UNAVAILABLE], index number}` |
| `PatchItemDto` | `{status string [AVAILABLE, UNAVAILABLE], price PriceDto, externalCode string, index number, shifts! [Shift], tags [string [FROSTY]]}` |
| `PatchOptionDto` | `{status string [AVAILABLE, UNAVAILABLE], price PriceDto, externalCode string, index number}` |
| `PatchOptionGroupDto` | `{name! string}` |
| `PatchOptionGroupStatusDto` | `{status! string [AVAILABLE, UNAVAILABLE]}` |
| `PatchOptionPriceDto` | `{optionId! string, price! PriceDto, parentCustomizationOptionId! string, priceByCatalog! [PriceByCatalogDto]}` |
| `PatchOptionStatusDto` | `{optionId! string, status! string [AVAILABLE, UNAVAILABLE], parentCustomizationOptionId! string, statusByCatalog! [StatusByCatalogDto]}` |
| `PatchStatusItemDto` | `{status! string [AVAILABLE, UNAVAILABLE]}` |
| `PatchStatusProductDto` | `{status! string [AVAILABLE, UNAVAILABLE]}` |
| `PizzaPriceDto` | `{value! number, originalValue number}` |
| `PostCategoryDto` | `{id string, name! string, externalCode string, status! string [AVAILABLE, UNAVAILABLE], index number, template! string [DEFAULT, PIZZA]}` |
| `PostInventoryBatchDeleteDTO` | `{productIds! [string]}` |
| `PostInventoryItemDTO` | `{productId! string, amount number, globalStock boolean, allowNegativeStock boolean}` |
| `PostInventoryItemResponseDTO` | `{ownerId! string, productId! string, amount number, globalStock boolean, allowNegativeStock boolean, inStock! boolean}` |
| `PostItemDto` | `{id string, status! string [AVAILABLE, UNAVAILABLE], price! PriceDto, externalCode string, index number, shifts! [Shift], tags [string [FROSTY]]}` |
| `PostOptionDto` | `{status! string [AVAILABLE, UNAVAILABLE], price! PriceDto, externalCode string, index number}` |
| `PostOptionGroupDto` | `{id string, name! string}` |
| `PostOptionGroupToProductDto` | `{min! number, max! number, index! number}` |
| `PostProductDto` | `{id string, name! string, description string, additionalInformation string, externalCode string, image string, shifts! [Shift], serving! string [NOT_APPLICABLE, SERVES_1, SERVES_2, SERVES_3, SERVES_4], dietaryRestrictions [string [VEGETARIAN, VEGAN, ORGANIC, GLUTEN_FREE, SUGAR_FREE, LAC_FREE, ALCOHOLIC_DRINK, NATURAL, ZERO, DIET]], ean string, weight WeightProductDto, multipleImages [string]}` |
| `PostProductResponseDto` | `{id! string, name! string, description string, additionalInformation string, externalCode string, image string, shifts! Shift, serving! string [NOT_APPLICABLE, SERVES_1, SERVES_2, SERVES_3, SERVES_4], dietaryRestrictions [string [VEGETARIAN, VEGAN, ORGANIC, GLUTEN_FREE, SUGAR_FREE, LAC_FREE, ALCOHOLIC_DRINK, NATURAL, ZERO, DIET]], ean string, sellingOption! SellingOptionDto, weight WeightProductDto, multipleImages string, optionGroups GetOptionGroupDto}` |
| `PriceByCatalogDto` | `{value! number, originalValue number, catalogContext! string}` |
| `PriceDTO` | `{value! number, originalValue! number}` |
| `PriceDto` | `{value! number, originalValue number}` |
| `ProductDto` | `{id string, name! string, externalCode string, description string, additionalInformation string, image string, ean string, serving! string [NOT_APPLICABLE, SERVES_1, SERVES_2, SERVES_3, SERVES_4], dietaryRestrictions [string [VEGETARIAN, VEGAN, ORGANIC, GLUTEN_FREE, SUGAR_FREE, LAC_FREE, ALCOHOLIC_DRINK, NATURAL, ZERO, DIET]], quantity number, optionGroupIds [string]}` |
| `ProductPriceDtoBatch` | `{productId string, externalCode string, price! PriceDto, resources [string [ITEM, OPTION]]}` |
| `ProductStatusDtoBatch` | `{productId string, externalCode string, status! string [AVAILABLE, UNAVAILABLE, DELETED], resources [string [ITEM, OPTION]]}` |
| `PutItemDto` | `{item! ItemDto, products [ProductDto], optionGroups [OptionGroupDto], options [OptionDto]}` |
| `PutOptionGroupToProductDto` | `{min! number, max! number, index! number}` |
| `PutProductDto` | `{name! string, description string, additionalInformation string, externalCode string, image string, shifts! [Shift], serving! string [NOT_APPLICABLE, SERVES_1, SERVES_2, SERVES_3, SERVES_4], dietaryRestrictions [string [VEGETARIAN, VEGAN, ORGANIC, GLUTEN_FREE, SUGAR_FREE, LAC_FREE, ALCOHOLIC_DRINK, NATURAL, ZERO, DIET]], ean string, weight WeightProductDto, multipleImages [string]}` |
| `ScheduleDTO` | `{}` |
| `SellableItemDTO` | `{itemId! string, categoryId! string, itemEan! string, itemExternalCode! string, categoryName! string, categoryIndex! number, itemName! string, itemDescription! string, itemAdditionalInformation! string, logosUrls! [string], itemIndex! number, itemPrice! PriceDTO, itemMinSalePrice! number, itemSchedules! ScheduleDTO, itemPackaging! string, itemQuantity! number, itemUnit! string, itemOptionGroups! OptionGroupDTO, itemSellingOption! SellingOptionDTO, itemProductTags! [string]}` |
| `SellingOptionDTO` | `{minimum! number, incremental! number, availableUnits! [string]}` |
| `SellingOptionDto` | `{minimum! number, incremental! number, availableUnits! [string [ITEM, OPTION]], averageUnit! number}` |
| `Shift` | `{startTime! string, endTime! string, monday! boolean, tuesday! boolean, wednesday! boolean, thursday! boolean, friday! boolean, saturday! boolean, sunday! boolean}` |
| `StatusByCatalogDto` | `{status! string [AVAILABLE, UNAVAILABLE], catalogContext! string}` |
| `UnsellableItemCategoryDto` | `{id! string, status! string, template! string, restrictions! [[—]], unsellableItems! [UnsellableItemDto], unsellablePizzaItems! UnsellablePizzaItemsDto}` |
| `UnsellableItemDto` | `{id! string, productId! string, restrictions! [[—]]}` |
| `UnsellableItemsListDto` | `{categories! [UnsellableItemCategoryDto]}` |
| `UnsellablePizzaItemDto` | `{id! string, restrictions! [[—]]}` |
| `UnsellablePizzaItemsDto` | `{toppings! [UnsellablePizzaItemDto], crusts! [UnsellablePizzaItemDto], edges! [UnsellablePizzaItemDto], sizes! [UnsellablePizzaItemDto]}` |
| `WeightProductDto` | `{quantity! number, unit! string [kg, g]}` |

</details>

### catalog-v2 · v2.0

Base `https://merchant-api.ifood.com.br/catalog/v2.0/`.

| Operação | Parâmetros e corpo | HTTP e modelo da resposta | Segurança declarada |
|---|---|---|---|
| `GET /merchants/{merchantId}/catalogs` | path `merchantId!` string | 200 `[GetCatalogDto]`<br>400 `ErrorResponseDto` | JWT |
| `GET /merchants/{merchantId}/catalogs/{catalogId}/unsellableItems` | path `merchantId!` string<br>path `catalogId!` string | 200 `UnsellableItemsListDto`<br>400 `ErrorResponseDto` | JWT |
| `GET /merchants/{merchantId}/catalogs/{groupId}/sellableItems` | path `merchantId!` string<br>path `groupId!` string | 200 `[SellableItemDTO]`<br>400 `ErrorResponseDto` | JWT |
| `GET /merchants/{merchantId}/catalogs/{catalogId}/categories` | path `merchantId!` string<br>path `catalogId!` string<br>query `includeItems` boolean<br>query `include_items` boolean | 200 `GetCategoryDto` | JWT |
| `POST /merchants/{merchantId}/catalogs/{catalogId}/categories` | path `merchantId!` string<br>path `catalogId!` string<br>corpo! application/json `PostCategoryDto` | 201 `PostCategoryDto`<br>400 `ErrorResponseDto`<br>409 `ConflictingErrorResponseDto` | JWT |
| `GET /merchants/{merchantId}/catalogs/{catalogId}/categories/{categoryId}` | path `merchantId!` string<br>path `catalogId!` string<br>path `categoryId!` string<br>query `includeItems` boolean<br>query `include_items` boolean | 200 `GetCategoryDto`<br>400 `ErrorResponseDto` | JWT |
| `PATCH /merchants/{merchantId}/catalogs/{catalogId}/categories/{categoryId}` | path `merchantId!` string<br>path `catalogId!` string<br>path `categoryId!` string<br>corpo! application/json `PatchCategoryDto` | 200 `PatchCategoryDto`<br>400 `ErrorResponseDto`<br>404<br>409 `ConflictingErrorResponseDto` | JWT |
| `DELETE /merchants/{merchantId}/categories/{categoryId}/products/{productId}` | path `merchantId!` string<br>path `categoryId!` string<br>path `productId!` string<br>query `catalogContext` string | 200<br>400, 404 `ErrorResponseDto` | JWT |
| `GET /merchants/{merchantId}/optionGroups` | path `merchantId!` string<br>query `includeOptions` boolean<br>query `include_options` boolean<br>query `catalogContext` string | 201 `GetBaseOptionGroupDto`<br>400 `ErrorResponseDto` | JWT |
| `PATCH /merchants/{merchantId}/optionGroups/{optionGroupId}` | path `merchantId!` string<br>path `optionGroupId!` string<br>corpo! application/json `PatchOptionGroupDto` | 200 `PostOptionGroupDto`<br>400, 404 `ErrorResponseDto` | JWT |
| `DELETE /merchants/{merchantId}/optionGroups/{optionGroupId}` | path `merchantId!` string<br>path `optionGroupId!` string | 200<br>400, 404 `ErrorResponseDto` | JWT |
| `DELETE /merchants/{merchantId}/optionGroups/{optionGroupId}/products/{productId}` | path `merchantId!` string<br>path `optionGroupId!` string<br>path `productId!` string | 200<br>400, 404 `ErrorResponseDto` | JWT |
| `PATCH /merchants/{merchantId}/optionGroups/{optionGroupId}/status` | path `merchantId!` string<br>path `optionGroupId!` string<br>corpo! application/json `PatchOptionGroupStatusDto` | 400, 404 `ErrorResponseDto` | JWT |
| `DELETE /merchants/{merchantId}/optionGroups/{optionGroupId}/products/{productId}/option` | path `merchantId!` string<br>path `optionGroupId!` string<br>path `productId!` string<br>query `catalogContext` string | 200, 404<br>400 `ErrorResponseDto` | JWT |
| `GET /merchants/{merchantId}/products` | path `merchantId!` string<br>query `limit!` number<br>query `page!` number | 200 `[PostProductResponseDto]`<br>400 `ErrorResponseDto` | JWT |
| `POST /merchants/{merchantId}/products` | path `merchantId!` string<br>corpo! application/json `PostProductDto` | 201 `PostProductResponseDto`<br>400 `ErrorResponseDto`<br>409 `ConflictingErrorResponseDto` | JWT |
| `PUT /merchants/{merchantId}/products/{productId}` | path `merchantId!` string<br>path `productId!` string<br>corpo! application/json `PutProductDto` | 200 `PutProductDto`<br>400 `ErrorResponseDto`<br>404 | JWT |
| `DELETE /merchants/{merchantId}/products/{productId}` | path `merchantId!` string<br>path `productId!` string | 200<br>404 `ErrorResponseDto` | JWT |
| `PATCH /merchants/{merchantId}/products/{productId}` | path `merchantId!` string<br>path `productId!` string<br>corpo! application/json `PatchProductDto` | 200 | JWT |
| `PATCH /merchants/{merchantId}/products/status` | path `merchantId!` string<br>query `catalogContext` string<br>corpo! application/json `[ProductStatusDtoBatch]` | 202<br>400 `ErrorResponseDto` | JWT |
| `PATCH /merchants/{merchantId}/products/price` | path `merchantId!` string<br>query `catalogContext` string<br>corpo! application/json `[ProductPriceDtoBatch]` | 202 `BatchFollowUpDto`<br>400 `ErrorResponseDto` | JWT |
| `GET /merchants/{merchantId}/products/externalCode/{externalCode}` | path `merchantId!` string<br>path `externalCode!` string | 200 `[PostProductResponseDto]`<br>400 `ErrorResponseDto` | JWT |
| `GET /merchants/{merchantId}/product/{productId}` | path `merchantId!` string<br>path `productId!` string | 200 `PostProductResponseDto`<br>400 `ErrorResponseDto` | JWT |
| `GET /merchants/{merchantId}/batch/{batchId}` | path `merchantId!` string<br>path `batchId!` string | 200 `BatchResultDto`<br>400 `ErrorResponseDto` | JWT |
| `POST /merchants/{merchantId}/inventory` | path `merchantId!` string<br>corpo! application/json `PostInventoryItemDTO` | 201 `PostInventoryItemResponseDTO`<br>400 `ErrorResponseDto` | JWT |
| `GET /merchants/{merchantId}/inventory/{productId}` | path `merchantId!` string<br>path `productId!` string | 200 `GetInventoryItemDTO`<br>400, 404 `ErrorResponseDto` | JWT |
| `POST /merchants/{merchantId}/inventory/batchFetch` | path `merchantId!` string<br>corpo! application/json `FetchInventoryDTO` | 200 `[GetInventoryItemDTO]`<br>400 `ErrorResponseDto` | JWT |
| `POST /merchants/{merchantId}/inventory/batchDelete` | path `merchantId!` string<br>corpo! application/json `PostInventoryBatchDeleteDTO` | 200<br>400 `ErrorResponseDto` | JWT |
| `GET /merchants/{merchantId}/items/{itemId}/flat` | path `merchantId!` string<br>path `itemId!` string | 200 `FullItemDto`<br>400 `ErrorResponseDto` | JWT |
| `PUT /merchants/{merchantId}/items` | path `merchantId!` string<br>corpo! application/json `FullItemDto` | 200 `FullItemDto`<br>400 `ErrorResponseDto` | JWT |
| `PATCH /merchants/{merchantId}/items/price` (depreciada) | path `merchantId!` string<br>corpo! application/json `PatchItemPriceDto` | 200 `PatchItemPriceDto`<br>400 `ErrorResponseDto` | JWT |
| `PATCH /merchants/{merchantId}/items/status` (depreciada) | path `merchantId!` string<br>corpo! application/json `PatchItemStatusDto` | 400 `ErrorResponseDto` | JWT |
| `PATCH /merchants/{merchantId}/items/externalCode` (depreciada) | path `merchantId!` string<br>corpo! application/json `PatchItemExternalCodeDto` | 200 | JWT |
| `PATCH /merchants/{merchantId}/items/{itemId}` | path `merchantId!` string<br>path `itemId!` string<br>corpo! application/json `PatchItemDto` | 200 | JWT |
| `POST /merchants/{merchantId}/optionGroups/{optionGroupId}/options` | path `merchantId!` string<br>path `optionGroupId!` string<br>corpo! application/json `PostOptionDto` | 201 `PostOptionResponseDto`<br>400, 404 `ErrorResponseDto` | JWT |
| `PATCH /merchants/{merchantId}/options/price` | path `merchantId!` string<br>corpo! application/json `PatchOptionPriceDto` | 200 `PatchOptionPriceDto`<br>400 `ErrorResponseDto` | JWT |
| `PATCH /merchants/{merchantId}/options/externalCode` | path `merchantId!` string<br>corpo! application/json `PatchOptionExternalCodeDto` | 400 `ErrorResponseDto` | JWT |
| `PATCH /merchants/{merchantId}/options/status` | path `merchantId!` string<br>corpo! application/json `PatchOptionStatusDto` | 400 `ErrorResponseDto` | JWT |
| `GET /merchants/{merchantId}/categories/{categoryId}/items` | path `merchantId!` string<br>path `categoryId!` string | 200 `GetCategoryItemsDto`<br>400 `ErrorResponseDto` | JWT |
| `DELETE /merchants/{merchantId}/categories/{categoryId}` | path `merchantId!` string<br>path `categoryId!` string | 200<br>400, 404 `ErrorResponseDto` | JWT |
| `GET /merchants/{merchantId}/catalog/version` | path `merchantId!` string | 200 `string`<br>400 `ErrorResponseDto` | JWT |
| `POST /merchants/{merchantId}/version/upgrade` | path `merchantId!` string<br>query `cleanMigration` boolean<br>query `cleanFullMigration!` boolean | 201 | JWT |
| `POST /merchants/{merchantId}/version/downgrade` | path `merchantId!` string | 201 | JWT |
| `POST /merchants/{merchantId}/image/upload` | path `merchantId!` string<br>corpo! application/json `object` | 200 `object` | JWT |

<details><summary>Dicionário de modelos · catalog-v2</summary>

| Modelo | Estrutura publicada |
|---|---|
| `BatchFollowUpDto` | `{url! string, batchId! string}` |
| `BatchResultDto` | `{batchStatus! string [COMPLETED, PROCESSING, NONEXISTENT_BATCH, WRONG_BATCH_SIZE], results! [GetBatchOperationDto]}` |
| `ConflictingErrorResponseDto` | `{code! string [BAD_REQUEST, UNAUTHORIZED, FORBIDDEN, NOT_FOUND, METHOD_NOT_ALLOWED, CONFLICT, URI_TOO_LONG, UNSUPPORTED_MEDIA_TYPES, TOO_MANY_REQUESTS, INTERNAL_SERVER_ERROR, BAD_GATEWAY, SERVICE_UNAVAILABLE, GATEWAY_TIMEOUT, HTTP_VERSION_NOT_SUPPORTED, REQUEST_TIMEOUT], message! string, requestId! string, conflictingResources! [string]}` |
| `ErrorResponseDetailDto` | `{code! string [VALUE_BELOW_MINIMUM, VALUE_ABOVE_MAXIMUM, NOT_AN_INTEGER, INVALID_EMPTY_FIELD, INVALID_ARRAY_SIZE, INVALID_FIELD_LENGTH, INVALID_ENUM_VALUE, INVALID_SHIFT_TIME, NOT_A_NUMBER, NOT_A_STRING, NOT_AN_UUID, NOT_AN_ARRAY, NOT_A_BOOLEAN, NOT_AN_EAN, NOT_A_BASE64, INVALID_INPUT], field! string, message! string}` |
| `ErrorResponseDto` | `{code! string [BAD_REQUEST, UNAUTHORIZED, FORBIDDEN, NOT_FOUND, METHOD_NOT_ALLOWED, CONFLICT, URI_TOO_LONG, UNSUPPORTED_MEDIA_TYPES, TOO_MANY_REQUESTS, INTERNAL_SERVER_ERROR, BAD_GATEWAY, SERVICE_UNAVAILABLE, GATEWAY_TIMEOUT, HTTP_VERSION_NOT_SUPPORTED, REQUEST_TIMEOUT], message! string, requestId! string, details! ErrorResponseDetailDto}` |
| `ExternalCodeByCatalogDto` | `{externalCode string, catalogContext string}` |
| `FetchInventoryDTO` | `{productIds! [string]}` |
| `FullItemDto` | `{item! ItemDto, products [ProductDto], optionGroups [OptionGroupDto], options [OptionDto]}` |
| `GetBaseOptionGroupDto` | `{id! string, name! string, externalCode! string, status! string, index! number, options! GetOptionDto}` |
| `GetBatchOperationDto` | `{resourceId! string, result! string [SUCCESS, FAILURE], failureReason! string}` |
| `GetCatalogDto` | `{catalogId! string, status! string, context! [[—]], modifiedAt! date-time, groupId! string}` |
| `GetCategoryDto` | `{id! string, index! number, name! string, externalCode! string, status! string, items! [GetItemDto], template! string, pizza! GetPizzaDto}` |
| `GetCategoryItemsDto` | `{categoryId! string, items! [ItemDto], products [ProductDto], optionGroups [OptionGroupDto], options [OptionDto]}` |
| `GetCrustDto` | `{id string, name! string, status! string [AVAILABLE, UNAVAILABLE], externalCode string, index number, price! PizzaPriceDto}` |
| `GetEdgeDto` | `{id string, name! string, status! string [AVAILABLE, UNAVAILABLE], externalCode string, index number, price! PizzaPriceDto}` |
| `GetInventoryItemDTO` | `{ownerId string, productId! string, amount number}` |
| `GetItemDto` | `{id! string, name! string, description! string, additionalInformation! string, externalCode! string, status! string, productId! string, index! number, imagePath! string, price! PriceDto, shifts! [Shift], serving! string, dietaryRestrictions! [string [VEGETARIAN, VEGAN, ORGANIC, GLUTEN_FREE, SUGAR_FREE, LAC_FREE, ALCOHOLIC_DRINK, NATURAL, ZERO, DIET]], ean! string, optionGroups! [GetOptionGroupDto], sellingOption SellingOptionDto, tags! [string [FROSTY]], hasOptionGroups boolean, contextModifiers! [SimpleItemContextModifierDto], customizationModifiers! [ItemCustomizationModifierDto]}` |
| `GetOptionDto` | `{id! string, status! string, index! number, productId! string, name! string, description! string, externalCode! string, imagePath! string, price! PriceDto, ean! string, optionGroups! [[—]]}` |
| `GetOptionGroupDto` | `{id! string, name! string, externalCode! string, status! string, index! number, min! number, max! number, options! GetOptionDto}` |
| `GetPizzaDto` | `{id! string, sizes! [GetSizeDto], crusts! [GetCrustDto], edges! [GetEdgeDto], toppings! [GetToppingDto], shifts! [Shift]}` |
| `GetSizeDto` | `{id string, name! string, index number, status! string [AVAILABLE, UNAVAILABLE], externalCode string, slices! number, acceptedFractions! [string], price! PizzaPriceDto}` |
| `GetToppingDto` | `{id string, externalCode string, name! string, description string, image string, imagePath string, status string [AVAILABLE, UNAVAILABLE], dietaryRestrictions! [string [VEGETARIAN, VEGAN, ORGANIC, GLUTEN_FREE, SUGAR_FREE, LAC_FREE, ALCOHOLIC_DRINK, NATURAL, ZERO, DIET]], index number, prices! map<PizzaPriceDto>}` |
| `ItemContextModifierDto` | `{status! string [AVAILABLE, UNAVAILABLE], price PriceDto, externalCode string, catalogContext! string, itemContextId string}` |
| `ItemCustomizationModifierDto` | `{id! string, customizationOptionId! string, parentCustomizationOptionId! string, catalogItemId! string, status! string, externalCode! string, price! number, originalPrice number}` |
| `ItemDto` | `{id string, type! string [PIZZA, COMBO_V2, DEFAULT], categoryId string, status! string [AVAILABLE, UNAVAILABLE], price PriceDto, externalCode! string, index number, productId! string, shifts [Shift], tags [string [FROSTY]], contextModifiers [ItemContextModifierDto]}` |
| `OptionContextModifierDto` | `{status! string [AVAILABLE, UNAVAILABLE], price! PriceDto, externalCode! string, catalogContext! string, parentOptionId! string}` |
| `OptionDTO` | `{optionId! string, name! string, externalCode! string, description! string, logosUrls! [string], packaging! string, quantity! number, unit! string, price! PriceDTO}` |
| `OptionDto` | `{id! string, status! string [AVAILABLE, UNAVAILABLE], index! number, productId! string, price! PriceDto, fractions! [string], externalCode! string, contextModifiers! [OptionContextModifierDto]}` |
| `OptionGroupDTO` | `{optionGroupId! string, name! string, minQuantity! number, maxQuantity! number, optionGroupIndex! number, options! OptionDTO}` |
| `OptionGroupDto` | `{id! string, name! string (minLength=1, maxLength=150), status! string, externalCode! string (maxLength=100), index! number, min! number, max! number, optionGroupType! string, optionIds [string]}` |
| `OptionGroupRelationDto` | `{id! string, min number, max number, index! number}` |
| `PatchCategoryDto` | `{name string, externalCode string, status string [AVAILABLE, UNAVAILABLE], index number}` |
| `PatchItemDto` | `{status string [AVAILABLE, UNAVAILABLE], price PriceDto, externalCode string, index number, shifts [Shift]}` |
| `PatchItemExternalCodeDto` | `{itemId! string, externalCode string, externalCodeByCatalog! [ExternalCodeByCatalogDto]}` |
| `PatchItemPriceDto` | `{itemId! string, price! PriceDto, priceByCatalog! [PriceByCatalogDto]}` |
| `PatchItemStatusDto` | `{itemId! string, status! string [AVAILABLE, UNAVAILABLE], statusByCatalog! [StatusByCatalogDto]}` |
| `PatchOptionExternalCodeDto` | `{optionId! string, externalCode string, parentCustomizationOptionId string, externalCodeByCatalog [ExternalCodeByCatalogDto]}` |
| `PatchOptionGroupDto` | `{name! string}` |
| `PatchOptionGroupStatusDto` | `{status! string [AVAILABLE, UNAVAILABLE]}` |
| `PatchOptionPriceDto` | `{optionId! string, price! PriceDto, parentCustomizationOptionId! string, priceByCatalog! [PriceByCatalogDto]}` |
| `PatchOptionStatusDto` | `{optionId! string, status! string [AVAILABLE, UNAVAILABLE], parentCustomizationOptionId! string, statusByCatalog! [StatusByCatalogDto]}` |
| `PatchProductDto` | `{name! string, description string, additionalInformation string, externalCode string, imagePath string, serving string [NOT_APPLICABLE, SERVES_1, SERVES_2, SERVES_3, SERVES_4], dietaryRestrictions [string [VEGETARIAN, VEGAN, ORGANIC, GLUTEN_FREE, SUGAR_FREE, LAC_FREE, ALCOHOLIC_DRINK, NATURAL, ZERO, DIET]], weight WeightProductDto}` |
| `PizzaPriceDto` | `{value! number, originalValue number}` |
| `PostCategoryDto` | `{id string, name! string, externalCode string, status! string [AVAILABLE, UNAVAILABLE], index number, template! string [DEFAULT, PIZZA]}` |
| `PostInventoryBatchDeleteDTO` | `{productIds! [string]}` |
| `PostInventoryItemDTO` | `{productId! string, amount number}` |
| `PostInventoryItemResponseDTO` | `{ownerId! string, productId! string, amount number, globalStock boolean, allowNegativeStock boolean, inStock! boolean}` |
| `PostOptionContextModifierDto` | `{status! string [AVAILABLE, UNAVAILABLE], price PriceDto, externalCode string, catalogContext! string, parentOptionId string}` |
| `PostOptionDto` | `{status! string [AVAILABLE, UNAVAILABLE], productId string, product PostOptionProductDto, externalCode string, price PriceDto, index number, contextOptionModifiers [PostOptionContextModifierDto]}` |
| `PostOptionGroupDto` | `{id string, name! string}` |
| `PostOptionProductDto` | `{name! string, externalCode string, description string, additionalInformation string, imagePath string, ean string, serving string [NOT_APPLICABLE, SERVES_1, SERVES_2, SERVES_3, SERVES_4], dietaryRestrictions [string [VEGETARIAN, VEGAN, ORGANIC, GLUTEN_FREE, SUGAR_FREE, LAC_FREE, ALCOHOLIC_DRINK, NATURAL, ZERO, DIET]], tags [string [NOT_APPLICABLE, SERVES_1, SERVES_2, SERVES_3, SERVES_4, VEGETARIAN, VEGAN, ORGANIC, GLUTEN_FREE, SUGAR_FREE, LAC_FREE, ALCOHOLIC_DRINK, FROSTY, NATURAL, DIET, ZERO, MEDICAL_PRESCRIPTION, MEDICAL_RECIPE, UNKNOWN]], quantity number}` |
| `PostOptionResponseDto` | `{id string, status! string [AVAILABLE, UNAVAILABLE], index number, productId string, price PriceDto, externalCode string, contextOptionModifiers [PostOptionContextModifierDto]}` |
| `PostProductDto` | `{id string, name! string, description string, additionalInformation string, externalCode string, image string, imagePath string, shifts! [Shift], serving! string [NOT_APPLICABLE, SERVES_1, SERVES_2, SERVES_3, SERVES_4], dietaryRestrictions [string [VEGETARIAN, VEGAN, ORGANIC, GLUTEN_FREE, SUGAR_FREE, LAC_FREE, ALCOHOLIC_DRINK, NATURAL, ZERO, DIET]], ean string, weight WeightProductDto, multipleImages [string]}` |
| `PostProductResponseDto` | `{id! string, name! string, description string, additionalInformation string, externalCode string, image string, shifts! Shift, serving! string [NOT_APPLICABLE, SERVES_1, SERVES_2, SERVES_3, SERVES_4], dietaryRestrictions [string [VEGETARIAN, VEGAN, ORGANIC, GLUTEN_FREE, SUGAR_FREE, LAC_FREE, ALCOHOLIC_DRINK, NATURAL, ZERO, DIET]], ean string, sellingOption! SellingOptionDto, weight WeightProductDto, multipleImages string, optionGroups GetOptionGroupDto, industrialized! boolean}` |
| `PriceByCatalogDto` | `{value! number, originalValue number, catalogContext! string}` |
| `PriceDTO` | `{value! number, originalValue! number}` |
| `PriceDto` | `{value! number, originalValue number}` |
| `ProductDto` | `{id string, name! string (minLength=1, maxLength=150), externalCode string (maxLength=150), description string (maxLength=2000), additionalInformation string (maxLength=200), imagePath string (maxLength=120), ean string, serving! string [NOT_APPLICABLE, SERVES_1, SERVES_2, SERVES_3, SERVES_4], dietaryRestrictions [string [VEGETARIAN, VEGAN, ORGANIC, GLUTEN_FREE, SUGAR_FREE, LAC_FREE, ALCOHOLIC_DRINK, NATURAL, ZERO, DIET]], quantity number, weight ProductWeightDto, optionGroups [OptionGroupRelationDto], industrialized! boolean}` |
| `ProductPriceDtoBatch` | `{productId string, externalCode string, price! PriceDto, resources [string [ITEM, OPTION]], catalogId string}` |
| `ProductStatusDtoBatch` | `{productId string, externalCode string, status! string [AVAILABLE, UNAVAILABLE, DELETED], resources [string [ITEM, OPTION]], catalogId string}` |
| `ProductWeightDto` | `{quantity number, unit string [kg, g]}` |
| `PutProductDto` | `{name! string, description string, additionalInformation string, externalCode string, image string, imagePath string, shifts! [Shift], serving! string [NOT_APPLICABLE, SERVES_1, SERVES_2, SERVES_3, SERVES_4], dietaryRestrictions [string [VEGETARIAN, VEGAN, ORGANIC, GLUTEN_FREE, SUGAR_FREE, LAC_FREE, ALCOHOLIC_DRINK, NATURAL, ZERO, DIET]], ean string, weight WeightProductDto, multipleImages [string], industrialized! boolean}` |
| `ScheduleDTO` | `{}` |
| `SellableItemDTO` | `{itemId! string, categoryId! string, itemEan! string, itemExternalCode! string, categoryName! string, categoryIndex! number, itemName! string, itemDescription! string, itemAdditionalInformation! string, logosUrls! [string], itemIndex! number, itemPrice! PriceDTO, itemMinSalePrice! number, itemSchedules! ScheduleDTO, itemPackaging! string, itemQuantity! number, itemUnit! string, itemOptionGroups! OptionGroupDTO, itemSellingOption! SellingOptionDTO, itemProductTags! [string]}` |
| `SellingOptionDTO` | `{minimum! number, incremental! number, availableUnits! [string]}` |
| `SellingOptionDto` | `{minimum! number, incremental! number, availableUnits! [string [ITEM, OPTION]], averageUnit! number}` |
| `Shift` | `{startTime! string, endTime! string, monday! boolean, tuesday! boolean, wednesday! boolean, thursday! boolean, friday! boolean, saturday! boolean, sunday! boolean}` |
| `SimpleItemContextModifierDto` | `{catalogContext! string, itemContextId! string}` |
| `StatusByCatalogDto` | `{status! string [AVAILABLE, UNAVAILABLE], catalogContext! string}` |
| `UnsellableItemCategoryDto` | `{id! string, status! string, template! string, restrictions! [[—]], unsellableItems! [UnsellableItemDto], unsellablePizzaItems! UnsellablePizzaItemsDto}` |
| `UnsellableItemDto` | `{id! string, productId! string, restrictions! [[—]]}` |
| `UnsellableItemsListDto` | `{categories! [UnsellableItemCategoryDto]}` |
| `UnsellablePizzaItemDto` | `{id! string, restrictions! [[—]]}` |
| `UnsellablePizzaItemsDto` | `{toppings! [UnsellablePizzaItemDto], crusts! [UnsellablePizzaItemDto], edges! [UnsellablePizzaItemDto], sizes! [UnsellablePizzaItemDto]}` |
| `WeightProductDto` | `{quantity! number, unit! string [kg, g]}` |

</details>

### events · v1.0

Base `https://merchant-api.ifood.com.br/events/v1.0`.

| Operação | Parâmetros e corpo | HTTP e modelo da resposta | Segurança declarada |
|---|---|---|---|
| `GET /events:polling` | header `x-polling-merchants` string (minItems=1, maxItems=100)<br>query `types` string<br>query `groups` string<br>query `categories` string | 200 `[Event]`<br>204<br>400, 404, 413, 415, 500 `ErrorView`<br>403 `Error403PollingView` | JWT |
| `POST /events/acknowledgment` | corpo! application/json `[AckEvent]` | 202<br>400, 403, 404, 413, 415, 500 `ErrorView` | JWT |

<details><summary>Dicionário de modelos · events</summary>

| Modelo | Estrutura publicada |
|---|---|
| `AckEvent` | `{id! uuid}` |
| `AdditionalFee` | `{type! string, value! number, description! string, fullDescription! string, liabilities [Liability]}` |
| `Benefit` | `{targetId string, sponsorshipValues! [Sponsorship], value! number, target! string, campaign Campaign}` |
| `Campaign` | `{id uuid, name string}` |
| `CancellationReason` | `{description string, cancelCodeId string [501, 502, 503, 504, 505, 506, 507, 508, 509, 511, 512, 513]}` |
| `CancellationReasons` | `[CancellationReason]` |
| `CancellationRequest` | `{reason string, cancellationCode! string [501, 502, 503, 504, 505, 506, 507, 508, 509, 511, 512, 513]}` |
| `CancellationRequestDriverError` | `{error! {code! string, field string, details [string], message! string}}` |
| `CashInformation` | `{changeFor! number}` |
| `ChangePreparationTimeRequest` | `{changePreparationTimeInSeconds! number, reason string}` |
| `CommonOrderDetails` | `{benefits [Benefit], orderType string [DELIVERY, INDOOR, TAKEOUT], payments! Payments, merchant! Merchant, salesChannel string, picking Picking, orderTiming string [IMMEDIATE, SCHEDULED], createdAt! date-time, total! Total, preparationStartDateTime! date-time, id! uuid, displayId! string, items! [Item], customer! Customer, extraInfo string, additionalFees [AdditionalFee]}` |
| `Coordinates` | `{latitude! double, longitude! double}` |
| `CreditCardInformation` | `{brand! string}` |
| `Customer` | `{phone Phone, documentNumber string, name! string, ordersCountOnMerchant! int32, segmentation string [Cliente Frequente, Cliente], id! uuid}` |
| `DeliveryAddress` | `{reference string, country! string, streetName! string, formattedAddress! string, streetNumber! string, city! string, postalCode! string, coordinates! Coordinates, neighborhood string, state! string, complement string}` |
| `DeliveryInformation` | `{mode! string [DEFAULT, ECONOMIC, EXPRESS], pickupCode! string, deliveredBy! string [IFOOD, MERCHANT], deliveryAddress! DeliveryAddress, deliveryDateTime! date-time}` |
| `DigitalWalletInformation` | `{name! string}` |
| `Error` | `{code! string [InternalServerError, InvalidInternalState, InvalidCodec, InvalidParameter, InvalidBody, Unauthorized, OrderNotFound, PathNotFound], field string, details [Error], message! string}` |
| `Error403PollingDTO` | `{code! string, field string, details! [Error403PollingDTO], message! string, unauthorizedMerchants [uuid]}` |
| `Error403PollingView` | `{error! Error403PollingDTO}` |
| `ErrorDTO` | `{code! string, field string, details! [ErrorDTO], message! string}` |
| `ErrorHandshakePlatformDTO` | `{code! string, message! string}` |
| `ErrorHandshakePlatformView` | `ErrorHandshakePlatformDTO` |
| `ErrorView` | `{error! ErrorDTO}` |
| `Event` | `{createdAt date-time, fullCode string, metadata map<object>, code string, orderId uuid, id! uuid}` |
| `HandshakePlatformAlternativeAmount` | `{value string, currency string}` |
| `HandshakePlatformAlternativeMetadata` | `{amount HandshakePlatformAlternativeAmount}` |
| `HandshakePlatformAlternativeRequest` | `{type! string, metadata! HandshakePlatformAlternativeMetadata}` |
| `HandshakePlatformCreated` | `{id string, status string, disputeId string, createdAt date-time}` |
| `HandshakePlatformRejectCreated` | `{id string, status string, reason string, disputeId string, createdAt date-time}` |
| `HandshakePlatformRejectRequest` | `{reason! string (maxLength=250)}` |
| `IndoorInformation` | `{mode! string [DEFAULT, TABLE, DEFAULT, TABLE], deliveryDateTime! date-time, table string}` |
| `Item` | `{unitPrice! number, quantity! int32, externalCode string, totalPrice! number, index! int32 (minimum=1), unit! string, ean string, price! number, scalePrices ItemScalePrices, observations string, imageUrl string, name! string, options [ItemOption], id! uuid, optionsPrice! number}` |
| `ItemOption` | `{unitPrice! number, unit! string, ean string, quantity! int32, externalCode string, price! number, name! string, index! int32 (minimum=1), id! uuid, addition! number}` |
| `ItemScalePrices` | `{defaultPrice! number, scales! [ScalePrice]}` |
| `Liability` | `{name string, percentage number}` |
| `Merchant` | `{name! string, id! uuid}` |
| `OrderDetails` | `CommonOrderDetails + {delivery DeliveryInformation, schedule ScheduleInformation, indoor IndoorInformation, takeout TakeoutInformation}` |
| `PaymentMethod` | `{wallet DigitalWalletInformation, method! string, prepaid! boolean, currency! string, type! string [ONLINE, OFFLINE], value! number, cash CashInformation, card CreditCardInformation}` |
| `Payments` | `{methods! [PaymentMethod], pending! number, prepaid! number}` |
| `Phone` | `{number! string, localizer string, localizerExpiration date-time}` |
| `Picking` | `{picker string, replacementOptions string [STORE_CHOOSE_OTHER_ITEMS, STORE_CONTACT_CUSTOMER, STORE_CANCEL_ORDER, STORE_REMOVE_ITEMS]}` |
| `ScalePrice` | `{minQuantity! int32, price! number}` |
| `ScheduleInformation` | `{deliveryDateTimeStart! date-time, deliveryDateTimeEnd! date-time}` |
| `Sponsorship` | `{name! string, value! number, description! string}` |
| `TakeoutInformation` | `{mode! string [DEFAULT, PICKUP_AREA], takeoutDateTime! date-time}` |
| `Total` | `{benefits number, deliveryFee number, orderAmount number, subTotal number, additionalFees number}` |
| `Tracking` | `{deliveryEtaEnd! number, expectedDelivery! date-time, latitude! number, longitude! number, pickupEtaStart! number, trackDate! timestamp}` |

</details>

### financial-v2 · v.2.0

Base `https://merchant-api.ifood.com.br/financial/v2.0`.

| Operação | Parâmetros e corpo | HTTP e modelo da resposta | Segurança declarada |
|---|---|---|---|
| `GET /merchants/{merchantId}/salesAdjustments` | path `merchantId!` uuid<br>query `periodId` string<br>query `beginUpdateDate` date<br>query `endUpdateDate` date | 200 `SalesAdjustmentsResponse`<br>400 `ErrorResponse` | JWT (read) |
| `GET /merchants/{merchantId}/payments` | path `merchantId!` uuid<br>query `periodId` string<br>query `beginExpectedExecutionDate` date<br>query `endExpectedExecutionDate` date<br>query `beginConfirmedPaymentDate` date<br>query `endConfirmedPaymentDate` date | 200 `PaymentResponse`<br>400 `ErrorResponse` | JWT (read) |
| `GET /merchants/{merchantId}/paymentDetails` | path `merchantId!` uuid<br>query `beginPaymentDate` date<br>query `endPaymentDate` date<br>query `status` string [AUTHORIZED, AUTHORIZED_CANCELLATION_PENDING, AUTHORIZED_CANCELLATION_SUCCESSFUL, AUTHORIZED_CANCELLATION_FAILED, CAPTURE_SUCCESSFUL, CAPTURE_FAILED, REFUND_PENDING, REFUND_SUCCESSFUL, REFUND_FAILED] | 200 `[PaymentDetailsResponse]` | JWT (read) |
| `GET /merchants/{merchantId}/occurrences` | path `merchantId!` uuid<br>query `periodId` string<br>query `type` string [CREDIT, DEBIT]<br>query `transactionDateBegin` date<br>query `transactionDateEnd` date | 200 `OccurrenceResponse`<br>400 `ErrorResponse` | JWT (read) |
| `GET /merchants/{merchantId}/maintenanceFees` | path `merchantId!` uuid<br>query `periodId` string<br>query `transactionDateBegin` date<br>query `transactionDateEnd` date | 200 `MaintenanceFeeResponse`<br>400 `ErrorResponse` | JWT (read) |
| `GET /merchants/{merchantId}/incomeTaxes` | path `merchantId!` uuid<br>query `periodId` string<br>query `transactionDateBegin` date<br>query `transactionDateEnd` date | 200 `IncomeTaxResponse`<br>400 `ErrorResponse` | JWT (read) |
| `GET /merchants/{merchantId}/periods?competence={competence}` | path `merchantId!` uuid<br>path `competence!` string | 200 `PeriodResponse`<br>400 `ErrorResponse` | JWT (read) |
| `GET /merchants/{merchantId}/chargeCancellations` | path `merchantId!` uuid<br>query `periodId` string<br>query `transactionDateBegin` date<br>query `transactionDateEnd` date | 200 `ChargeCancellationResponse`<br>400 `ErrorResponse` | JWT (read) |
| `GET /merchants/{merchantId}/cancellations` | path `merchantId!` uuid<br>query `periodId` string<br>query `beginCancellationDate` date<br>query `endCancellationDate` date | 200 `CancellationResponse`<br>400 `ErrorResponse` | JWT (read) |
| `GET /merchants/{merchantId}/receivableRecords` | path `merchantId!` uuid<br>query `beginReceivableDate` date<br>query `endReceivableDate` date | 200 `ReceivableRecordsHttpResponse`<br>400 `ErrorResponse` | JWT (read) |
| `GET /merchants/{merchantId}/salesBenefits` | path `merchantId!` uuid<br>query `periodId` string<br>query `beginOrderDate` date<br>query `endOrderDate` date | 200 `SalesBenefitsResponse`<br>400 `ErrorResponse` | JWT (read) |
| `GET /merchants/{merchantId}/adjustmentsBenefits` | path `merchantId!` uuid<br>query `periodId` string<br>query `beginOrderDate` date<br>query `endOrderDate` date | 200 `AdjustmentsBenefitsResponse`<br>400 `ErrorResponse` | JWT (read) |

<details><summary>Dicionário de modelos · financial-v2</summary>

| Modelo | Estrutura publicada |
|---|---|
| `AdjustmentsBenefitsResponse` | `{orderId! uuid, displayId! string, orderDate! date, totalAmount! double, taxPolAmount! double, netAmount! double, merchantId! uuid, documentNumber! string, periodId string, codeEvent! integer, typeEvent! string, adjustmentDate! date, expectedPaymentDate date}` |
| `BankAccountDocumentResponse` | `{type string [CPF, CNPJ], number string, documentHolderName string}` |
| `BankAccountHttpResponse` | `{bankNumber string, number string, numberDigit string, branchCode string, branchCodeDigit string, document BankAccountDocumentResponse}` |
| `BankAccountResponse` | `{bankName string, bankNumber string, number string, numberDigit string, branchCode string, branchCodeDigit string, document BankAccountDocumentResponse}` |
| `Billing` | `{gmv! number, totalBag! number, deliveryFee! number, benefitIfood! number, benefitIndustry number, benefitChain number, benefitMerchant! number, commission! number, acquirerFee! number, deliveryCommission! number, commissionRate! number, acquirerFeeRate! number, totalDebit! number, totalCredit! number, anticipationFee number, anticipationFeeRate number, smallOrderFee number}` |
| `CancellationResponse` | `{merchantName! string, merchantId! uuid, orderId! uuid, periodId string, expectedPaymentDate date, cancellationDate! date, orderDate date, amount! number, liability! string, operationType! string, cancellationCode string, cancellationCodeDescription string}` |
| `ChargeCancellationResponse` | `{merchantName! string, paymentPlan! string [d7, d30], periodId! string, expectedPaymentDate! date, transactionId! string, transactionDate! date, amount! number, orderId! uuid, orderDate date, cancellationCode string, cancellationCodeDescription string}` |
| `ErrorResponse` | `{error! HttpError}` |
| `ExpectedBankAccount` | `{bankNumber! string, bankName string, branchCode! string, branchCodeDigit! string, accountNumber! string, accountNumberDigit! string}` |
| `ExternalConciliationSaleResponse` | `{orderDate! date, orderId uuid, lastProcessingDate! date, orderStatus! string [CONCLUDED, CANCELLED, NOT_DEFINED], companyName! string, documentNumber! string, businessModelOrder! string [ON_DEMAND, FULL_SERVICE, HYBRID, HYBRID_REGION, MARKETPLACE, MKT_DELIVERY], periodId! string, payment! Payment, billing! Billing, transfer! Transfer, orderDateTime yyyy-MM-dd'T'HH:mm:ss.SSSXXX, lastProcessingDateTime yyyy-MM-dd'T'HH:mm:ss.SSSXXX, deliveryProviderType string [IFOOD, MERCHANT, OTHERS]}` |
| `HttpError` | `{code! string, message! string, field string, details [HttpError]}` |
| `IncomeTaxResponse` | `{merchantName! string, paymentPlan! string, periodId! string, expectedPaymentDate! date, transactionId! int64, transactionDate! date, amount! number, type! string}` |
| `MaintenanceFeeResponse` | `{periodId! string, expectedPaymentDate! date, transactionId! int64, transactionDate! date, type! string [REGULAR, ADJUSTMENT], amount! number}` |
| `OccurrenceResponse` | `{merchantName! string, paymentPlan! string [d7, d30], periodId! string, expectedPaymentDate! date, transactionId! string, transactionDate! date, type! string [CREDIT, DEBIT], amount! number, reason! string, orderId uuid, orderDate date, description string, documentNumber string, transactionDateTime yyyy-MM-dd'T'HH:mm:ss.SSSXXX, referencePeriodId string}` |
| `Payment` | `{type! string [ONLINE, OFFLINE], method! string [MEAL_VOUCHER, FOOD_VOUCHER, CREDIT, DEBIT, PIX], brand! string, liability! string [MERCHANT, INTERNAL, EXTERNAL], cardNumber! string, nsu! string}` |
| `PaymentDetailsPaymentResponse` | `{status string, type string, method string, brand string, liability string, cardNumber string, acquirer string, nsu string, authCode string, refundType string, refundValue string, refundDate string, paymentDate string, updatedAt string}` |
| `PaymentDetailsResponse` | `{orderId string, payment! PaymentDetailsPaymentResponse}` |
| `PaymentResponse` | `{id string, periodId string, status string [CREATED, SCHEDULED, EXECUTED, ABORTED, SUSPENDED, FAILED], expectedExecutionDate date, nextExecutionDate date, confirmedPaymentDate date, totalAmount number, bankAccount BankAccountResponse, merchantsConsolidated [uuid]}` |
| `PeriodResponse` | `{periodId! string, merchantId! uuid, competence! string, expectedDate! string}` |
| `ReceivableRecordsHttpResponse` | `{merchantId uuid, originPaymentId string, paymentSplit —}` |
| `SalesAdjustmentsResponse` | `{orderId uuid, billedOrderId uuid, periodId string, documentNumber! string, orderDate! date, orderDateUpdate! date, orderDateTimeUpdate! date-time, adjustmentAmount! number, expectedPaymentDate date, billedOrderUpdate! Billing, cancellationCode string, cancellationCodeDescription string}` |
| `SalesBenefitsResponse` | `{orderId! uuid, displayId! string, orderDate! date, totalAmount! double, taxPolAmount! double, netAmount! double, merchantId! uuid, documentNumber! string, periodId string, expectedPaymentDate date}` |
| `Transfer` | `{expectedTransferDate! date, expectedBankAccount! ExpectedBankAccount}` |

</details>

### financial-v21 · v.2.1

Base `https://merchant-api.ifood.com.br/financial/v2.1`.

| Operação | Parâmetros e corpo | HTTP e modelo da resposta | Segurança declarada |
|---|---|---|---|
| `GET /merchants/{merchantId}/sales` | path `merchantId!` uuid<br>query `periodId` string<br>query `beginLastProcessingDate` date<br>query `endLastProcessingDate` date<br>query `beginOrderDate` date<br>query `endOrderDate` date | 200 `ExternalConciliationSaleResponse`<br>400 `ErrorResponse` | JWT (read) |

<details><summary>Dicionário de modelos · financial-v21</summary>

| Modelo | Estrutura publicada |
|---|---|
| `Billing` | `{gmv! number, initialTotalBag number, totalBag! number, deliveryFee! number, consumerPaymentIfood number, deliveryFeeIfood number, benefitIfood! number, benefitMerchant! number, commission! number, acquirerFee! number, deliveryCommission! number, commissionRate! number, acquirerFeeRate! number, totalDebit! number, totalCredit! number, anticipationFee number, anticipationFeeRate number, smallOrderFee number, benefitPaymentCredit number, benefitAcquirerFee number, otherDebits object, otherCredits object}` |
| `ErrorResponse` | `{error! HttpError}` |
| `ExpectedBankAccount` | `{bankNumber! string, bankName string, branchCode! string, branchCodeDigit! string, accountNumber! string, accountNumberDigit! string}` |
| `ExternalConciliationSaleResponse` | `{orderDate! date, orderId uuid, lastProcessingDate! date, orderStatus! string [CONCLUDED, CANCELLED, NOT_DEFINED], companyName! string, documentNumber! string, businessModelOrder! string [ON_DEMAND, FULL_SERVICE, HYBRID, HYBRID_REGION, MARKETPLACE, MKT_DELIVERY], periodId! string, payment! Payment, billing! Billing, transfer! Transfer, orderDateTime yyyy-MM-dd'T'HH:mm:ss.SSSXXX, lastProcessingDateTime yyyy-MM-dd'T'HH:mm:ss.SSSXXX, deliveryProviderType string [IFOOD, MERCHANT, OTHERS], salesChannel string, displayId string, siteMercado string}` |
| `HttpError` | `{code! string, message! string, field string, details [HttpError]}` |
| `Payment` | `{type! string [ONLINE, OFFLINE], method! string [MEAL_VOUCHER, FOOD_VOUCHER, CREDIT, DEBIT, PIX], brand! string, liability! string [MERCHANT, INTERNAL, EXTERNAL], cardNumber! string, nsu! string}` |
| `Transfer` | `{expectedTransferDate! date, expectedBankAccount! ExpectedBankAccount}` |

</details>

### financial-v3 · v.3.0

Base `https://merchant-api.ifood.com.br/financial/v3.0`.

| Operação | Parâmetros e corpo | HTTP e modelo da resposta | Segurança declarada |
|---|---|---|---|
| `GET /merchants/{merchantId}/settlements` | path `merchantId!` uuid<br>query `beginPaymentDate` string<br>query `endPaymentDate` string<br>query `beginCalculationDate` string<br>query `endCalculationDate` string | 200 `ListTransferResponse`<br>400 `ErrorResponse` | JWT (read) |
| `GET /merchants/{merchantId}/anticipations` | path `merchantId!` uuid<br>query `beginCalculationDate` string<br>query `endCalculationDate` string<br>query `beginAnticipatedPaymentDate` string<br>query `endAnticipatedPaymentDate` string | 200 `ListAnticipationsResponse`<br>400 `ErrorResponse` | JWT (read) |
| `GET /merchants/{merchantId}/sales` | path `merchantId!` uuid<br>query `beginSalesDate!` string<br>query `endSalesDate!` string<br>query `page` integer (minimum=1) | 200 `ListSalesResponse`<br>400 `ErrorResponse` | JWT (read) |
| `GET /merchants/{merchantId}/financial-events` | path `merchantId!` uuid<br>query `beginDate` string<br>query `endDate` string<br>query `idSaldo` integer<br>query `page` integer<br>query `size` integer | 200 `FinancialEventsResponse`<br>400 `ErrorResponse` | JWT (read) |
| `POST /merchants/{merchantId}/reconciliation/on-demand` | path `merchantId!` uuid<br>corpo application/json `ReconciliationOnDemandPostRequest` | 200 `ReconciliationOnDemandPostResponse`<br>400 `ErrorOnDemandResponse`<br>409 `ErrorResponse` | JWT (read) |
| `GET /merchants/{merchantId}/reconciliation/on-demand/{requestId}` | path `merchantId!` string<br>path `requestId!` string | 200 `ReconciliationOnDemandGetResponse`<br>404 `ErrorResponse` | JWT (read) |

<details><summary>Dicionário de modelos · financial-v3</summary>

| Modelo | Estrutura publicada |
|---|---|
| `ErrorOnDemandResponse` | `{code string, message string}` |
| `ErrorResponse` | `{error! HttpError}` |
| `FinancialEventsResponse` | `{page! integer, size! integer, hasNextPage! boolean, financialEvents! [{name string, description string, product string, trigger string, dateTime date-time, competence string, period {beginDate yyyy-MM-dd, endDate yyyy-MM-dd}, reference {type string, id string, date yyyy-MM-dd'T'HH:mm:ss.SSSSSSZ}, hasTransferImpact boolean, amount {value string}, billing {baseValue string, feePercentage string}, settlement {expectedDate yyyy-MM-dd}, receiver {businessId string, businessType string, businessDocument string}, payment {method string, brand string, liability string}}]}` |
| `HttpError` | `{code! string, message! string, field string, details [HttpError]}` |
| `ListAnticipationsResponse` | `{beginDate! yyyy-MM-dd, endDate! yyyy-MM-dd, balance! number, merchantId! string, settlements! [{startDateCalculation yyyy-MM-dd, endDateCalculation yyyy-MM-dd, closingItems [{type string, originalPaymentAmount number, feePercentage number, feeAmount number, anticipatedPaymentAmount number, status string, accountDetails {bankName string, bankNumber string, branchCode string, branchDigit string, accountNumber string, accountDigit string, documentNumber string}, originalPaymentDate yyyy-MM-dd, anticipatedPaymentDate yyyy-MM-dd}]}]}` |
| `ListSalesResponse` | `{page! integer, size! integer, beginSalesDate! yyyy-MM-dd, endSalesDate! yyyy-MM-dd, sales! [Sale], total! integer, pageCount! integer}` |
| `ListTransferResponse` | `{beginDate! yyyy-MM-dd, endDate! yyyy-MM-dd, balance! number, merchantId! string, settlements! [{startDateCalculation yyyy-MM-dd, endDateCalculation yyyy-MM-dd, closingItems [{id string, type string, product string, amount number, status string, transactionId string, accountDetails {bankName string, bankNumber string, branchCode string, branchDigit string, accountNumber string, accountDigit string, documentNumber string}, paymentDate yyyy-MM-dd}]}], consolidatedMerchants [string]}` |
| `ReconciliationOnDemandGetResponse` | `{id string, status string, errorMessage string, merchantId string, competence string, filePath string}` |
| `ReconciliationOnDemandPostRequest` | `{competence string}` |
| `ReconciliationOnDemandPostResponse` | `{competence string, merchantId string, requestId string}` |
| `Sale` | `{id string, shortId string, createdAt date-time, type string, category string, salesChannel string, currentStatus string, merchant {id string, shortId string, documents [{value string, type string}], name string, type string, timezone string}, saleGrossValue {bag string, deliveryFee string, serviceFee string}, benefits {benefits [{target string, value string, sponsorships [{name string, value string}]}], totalValue string}, delivery {informationProvider {name string}, type string, deliveryParameters {logisticProvider string, deliveryProduct string, code string, schedulingType string}, prices {grossValue string, discount string, netValue string}}, payments {methods [{wallet {name string}, method string, currency string, type string, value string, cash {changeFor string}, card {brand string}, installment {maxInstallments string, installmentDetail [{reference string, amount string}]}, liability string}]}, orderStatusHistory [{value string, createdAt date-time, metadata string}], billingSummary {saleBalance string, billingEntries [{name string, value string}]}, orderEvents [{id string, fullCode string, code string, metadata string, createdAt date-time}]}` |

</details>

### item · v1.0

Base `https://merchant-api.ifood.com.br/item/v1.0/`.

| Operação | Parâmetros e corpo | HTTP e modelo da resposta | Segurança declarada |
|---|---|---|---|
| `POST /ingestion/{merchantId}?reset={resetCatalog}` | path `merchantId!` uuid<br>path `resetCatalog!` boolean<br>corpo application/json `ItemIntegrationRequest` | 202, 400, 429, 500 | JWT |
| `PATCH /ingestion/{merchantId}` | path `merchantId!` uuid<br>corpo application/json `ItemIntegrationRequest` | 202, 400, 429, 500 | JWT |

<details><summary>Dicionário de modelos · item</summary>

| Modelo | Estrutura publicada |
|---|---|
| `ItemIntegrationRequest` | `[ProductIngestionRequest]` |
| `ProductIngestionDetailsCategorizationRequest` | `{department string, category string, subCategory string}` |
| `ProductIngestionDetailsRequest` | `{categorization ProductIngestionDetailsCategorizationRequest, brand string, volume string, unit string, imageUrl string, description string, nearExpiration boolean}` |
| `ProductIngestionInventoryRequest` | `{stock double}` |
| `ProductIngestionMultipleRequest` | `{originalEan string, quantity double}` |
| `ProductIngestionPricesRequest` | `{price double, promotionPrice double}` |
| `ProductIngestionRequest` | `{barcode! string, name! string, plu string, active boolean, details ProductIngestionDetailsRequest, prices ProductIngestionPricesRequest, scalePrices [ProductIngestionScalePricesRequest], inventory ProductIngestionInventoryRequest, multiple ProductIngestionMultipleRequest, channels [string]}` |
| `ProductIngestionScalePricesRequest` | `{price double, quantity integer}` |

</details>

### logistics-time-manager · v1.0

Base `https://merchant-api.ifood.com.br/merchant/v1.0`.

| Operação | Parâmetros e corpo | HTTP e modelo da resposta | Segurança declarada |
|---|---|---|---|
| `GET /merchants/{merchantId}/myPreparationTime` | path `merchantId!` uuid<br>header `X-iFood-Customer-ID!` uuid | 200 `MyPreparationTimeResponse`<br>400, 401, 403, 404, 500 `ErrorResponseV2` | JWT |
| `POST /merchants/{merchantId}/myPreparationTime` | path `merchantId!` uuid<br>header `X-iFood-Customer-ID!` uuid<br>corpo! application/json `PreparationTimeMinutesBody` | 201 `MyPreparationTimeResponse`<br>400, 401, 403, 409, 500 `ErrorResponseV2` | JWT |
| `PUT /merchants/{merchantId}/myPreparationTime` | path `merchantId!` uuid<br>header `X-iFood-Customer-ID!` uuid<br>corpo! application/json `PreparationTimeMinutesBody` | 200 `MyPreparationTimeResponse`<br>400, 401, 403, 404, 500 `ErrorResponseV2` | JWT |
| `DELETE /merchants/{merchantId}/myPreparationTime` | path `merchantId!` uuid<br>header `X-iFood-Customer-ID!` uuid | 204 `object`<br>400, 401, 403, 404, 500 `ErrorResponseV2` | JWT |

<details><summary>Dicionário de modelos · logistics-time-manager</summary>

| Modelo | Estrutura publicada |
|---|---|
| `ErrorDetail` | `{code string, field string, message string}` |
| `ErrorResponseV2` | `{code! string, message! string, details [ErrorDetail]}` |
| `MyPreparationTimeResponse` | `{merchantId! uuid, preparationTime! int32}` |
| `PreparationTimeMinutesBody` | `int32 (minimum=5, maximum=70)` |

</details>

### logistics · v1.0

Base `https://merchant-api.ifood.com.br/logistics/v1.0`.

| Operação | Parâmetros e corpo | HTTP e modelo da resposta | Segurança declarada |
|---|---|---|---|
| `GET /orders/{id}` | path `id!` uuid | 200 `OrderDetails`<br>400, 404 `ErrorView`<br>500 | JWT |
| `POST /orders/{id}/assignDriver` | path `id!` uuid<br>corpo! application/json `{workerName! string, workerPhone! string, workerVehicleType! string}` | 202<br>400, 404, 500 `ErrorView` | JWT |
| `POST /orders/{id}/goingToOrigin` | path `id!` uuid | 202<br>400, 404, 500 `ErrorView` | JWT |
| `POST /orders/{id}/arrivedAtOrigin` | path `id!` uuid | 202<br>400, 404, 500 `ErrorView` | JWT |
| `POST /orders/{id}/dispatch` | path `id!` uuid | 200 `[ErrorView]`<br>202<br>400, 404, 500 `ErrorView` | JWT |
| `POST /orders/{id}/arrivedAtDestination` | path `id!` uuid | 200 `[ErrorView]`<br>202<br>400, 404, 500 `ErrorView` | JWT |
| `POST /orders/{id}/verifyDeliveryCode` | path `id` uuid<br>corpo! application/json `{code! string}` | 200 `DeliveryConfirmationValidationDTO`<br>404, 412, 500 | JWT |

<details><summary>Dicionário de modelos · logistics</summary>

| Modelo | Estrutura publicada |
|---|---|
| `CashInformation` | `{changeFor! number}` |
| `CommonOrderDetails` | `{orderType string [DELIVERY], payments Payments, merchant! Merchant, orderTiming string [IMMEDIATE, SCHEDULED], createdAt! date-time, id! uuid, isTest string, displayId! string, items! [Item], customer! Customer}` |
| `Coordinates` | `{latitude! double, longitude! double}` |
| `CreditCardInformation` | `{brand! string}` |
| `Customer` | `{phone Phone, name! string, id! uuid}` |
| `DeliveryAddress` | `{reference string, country! string, streetName! string, formattedAddress! string, streetNumber! string, city! string, postalCode! string, coordinates! Coordinates, neighborhood string, state! string, complement string}` |
| `DeliveryConfirmationValidationDTO` | `{success boolean}` |
| `DeliveryInformation` | `{mode! string [DEFAULT, ECONOMIC, EXPRESS], pickupCode! string, deliveredBy! string [IFOOD, MERCHANT], deliveryAddress! DeliveryAddress, deliveryDateTime! date-time}` |
| `DigitalWalletInformation` | `{name! string}` |
| `Error` | `{code! string [InternalServerError, InvalidInternalState, InvalidCodec, InvalidParameter, InvalidBody, Unauthorized, OrderNotFound, PathNotFound], field string, details [Error], message! string}` |
| `ErrorDTO` | `{code! string, field string, details! [ErrorDTO], message! string}` |
| `ErrorView` | `{error! ErrorDTO}` |
| `Item` | `{quantity! int32, index! int32 (minimum=1), weight [ItemWeight]}` |
| `ItemWeight` | `{unit! string, value! string}` |
| `Merchant` | `{name! string, id! uuid, merchantAddress MerchantAddress}` |
| `MerchantAddress` | `{country! string, street! string, number! string, city! string, district! string, postalCode! string, state! string, latitude! double, longitude! double}` |
| `OrderDetails` | `CommonOrderDetails + {delivery DeliveryInformation, schedule ScheduleInformation}` |
| `PaymentMethod` | `{method! string, prepaid! boolean, currency! string, type! string [ONLINE, OFFLINE], value! number, cash CashInformation}` |
| `Payments` | `{methods! [PaymentMethod], pending! number, prepaid! number}` |
| `Phone` | `{number! string, localizer string, localizerExpiration date-time}` |
| `ScheduleInformation` | `{deliveryDateTimeStart! date-time, deliveryDateTimeEnd! date-time}` |

</details>

### merchant · v1.0

Base `https://merchant-api.ifood.com.br/merchant/v1.0`.

| Operação | Parâmetros e corpo | HTTP e modelo da resposta | Segurança declarada |
|---|---|---|---|
| `GET /merchants` | query `page` number<br>query `size` number | 200 `[MerchantSummary]`<br>401, 500 `Error` | JWT |
| `GET /merchants/{merchantId}` | path `merchantId!` string | 200 `Merchant`<br>401, 403, 500 `Error` | JWT |
| `GET /merchants/{merchantId}/interruptions` | path `merchantId!` string | 200 `[Interruption]`<br>401, 403, 500 `Error` | JWT |
| `POST /merchants/{merchantId}/interruptions` | path `merchantId!` string<br>corpo! application/json `{id id, description! string, start! date-time, end! date-time}` | 201 `Interruption`<br>400, 401, 403, 500 `Error` | JWT |
| `DELETE /merchants/{merchantId}/interruptions/{interruptionId}` | path `merchantId!` string<br>path `interruptionId!` string | 204<br>401, 403, 409, 500 `Error` | JWT |
| `GET /merchants/{merchantId}/status` | path `merchantId!` string | 200 `[Status]`<br>401, 403, 500 `Error` | JWT |
| `GET /merchants/{merchantId}/status/{operation}` | path `merchantId!` string<br>path `operation!` string | 200 `Status`<br>400, 401, 403, 500 `Error` | JWT |
| `GET /merchants/{merchantId}/opening-hours` | path `merchantId!` string | 200 `[GetOpeningHours]`<br>401, 403, 500 `Error`<br>404 | JWT |
| `PUT /merchants/{merchantId}/opening-hours` | path `merchantId!` string<br>corpo! application/json `{storeId! uuid, shifts! [{dayOfWeek string, start string, duration integer}]}` | 201 `PutOpeningHours`<br>400, 401, 403, 500 `Error` | JWT |
| `POST /merchants/checkin-qrcode` | corpo! application/json `{merchantIds [uuid (maxLength=20)]}` | 200 `binary`<br>400, 401, 403, 500 `Error` | JWT |
| `GET /merchants/{merchantId}/myPreparationTime` | path `merchantId!` uuid<br>header `X-iFood-Customer-ID!` uuid | 200 `MyPreparationTimeResponse`<br>400, 401, 403, 404, 500 `Error` | JWT |
| `POST /merchants/{merchantId}/myPreparationTime` | path `merchantId!` uuid<br>header `X-iFood-Customer-ID!` uuid<br>corpo! application/json `int32 (minimum=5, maximum=70)` | 201 `MyPreparationTimeResponse`<br>400, 401, 403, 409, 500 `Error` | JWT |
| `PUT /merchants/{merchantId}/myPreparationTime` | path `merchantId!` uuid<br>header `X-iFood-Customer-ID!` uuid<br>corpo! application/json `int32 (minimum=5, maximum=70)` | 200 `MyPreparationTimeResponse`<br>400, 401, 403, 404, 500 `Error` | JWT |
| `DELETE /merchants/{merchantId}/myPreparationTime` | path `merchantId!` uuid<br>header `X-iFood-Customer-ID!` uuid | 204<br>400, 401, 403, 404, 500 `Error` | JWT |

<details><summary>Dicionário de modelos · merchant</summary>

| Modelo | Estrutura publicada |
|---|---|
| `Address` | `{country string, state string, city string, postalCode string, district string, street string, number string, latitude number, longitude number}` |
| `Error` | `{code! string [Unauthorized, InvalidMerchant, InvalidInterruption, IrremovableInterruption, InterruptionOverlap, InterruptionNotFound, InternalServerError, InvalidOpeningHours, LockedOpeningHours, RecentlyCreatedInterruption], message! string}` |
| `GetOpeningHours` | `{shifts [{id uuid, dayOfWeek string [MONDAY, TUESDAY, WEDNESDAY, THURSDAY, FRIDAY, SATURDAY, SUNDAY], start string, duration integer}]}` |
| `Interruption` | `{id id, description string, start date-time, end date-time}` |
| `Merchant` | `{id uuid, name string, corporateName string, description string, averageTicket number, exclusive boolean, type string [RESTAURANT, STORE, GROUP], status string [AVAILABLE, UNAVAILABLE, DISABLED], createdAt date-time, address Address, operations Operation}` |
| `MerchantSummary` | `{id uuid, name string, corporateName string}` |
| `MyPreparationTimeResponse` | `{merchantId! uuid, preparationTime! int32}` |
| `Operation` | `{name string [delivery, indoor], salesChannel SalesChannel}` |
| `PutOpeningHours` | `{storeId uuid, shifts [{id uuid, storeId uuid, dayOfWeek string [MONDAY, TUESDAY, WEDNESDAY, THURSDAY, FRIDAY, SATURDAY, SUNDAY], start string, duration integer, enabled boolean, createdAt date-time}]}` |
| `SalesChannel` | `{name string [ifood-app], enabled string}` |
| `Status` | `{operation string, salesChannel string, available boolean, state string [OK, WARNING, CLOSED, ERROR], reopenable {identifier string, type string [UNAVAILABILITY], reopenable boolean}, validations [StatusValidation], message StatusMessage}` |
| `StatusMessage` | `{title string, subtitle string, description string}` |
| `StatusValidation` | `{id string, code string, state string [OK, WARNING, CLOSED, ERROR], message StatusMessage}` |

</details>

### order · v1.0

Base `https://merchant-api.ifood.com.br/order/v1.0`.

| Operação | Parâmetros e corpo | HTTP e modelo da resposta | Segurança declarada |
|---|---|---|---|
| `GET /orders/{id}` | path `id!` uuid | 200 `OrderDetails`<br>400, 401, 403, 404 `ErrorView`<br>500 | JWT |
| `GET /orders/{id}/virtual-bag` | path `id!` uuid | 200 `Order` | JWT |
| `POST /orders/{id}/confirm` | path `id!` uuid | 202<br>400, 401, 403, 404, 500 `ErrorView` | JWT |
| `POST /orders/{id}/startPreparation` | path `id!` uuid | 202<br>400, 401, 403, 404, 500 `ErrorView` | JWT |
| `POST /orders/{id}/readyToPickup` | path `id!` uuid | 202<br>400, 401, 403, 404, 500 `ErrorView` | JWT |
| `POST /orders/{id}/dispatch` | path `id!` uuid | 202<br>400, 401, 403, 404, 500 `ErrorView` | JWT |
| `GET /orders/{id}/cancellationReasons` | path `id!` uuid | 200 `CancellationReasons`<br>204, 500<br>400, 404 `ErrorView` | JWT |
| `POST /orders/{id}/requestCancellation` | path `id!` uuid<br>corpo! application/json `CancellationRequest` | 202<br>400, 401, 403, 404, 500 `ErrorView` | JWT |
| `GET /orders/{id}/tracking` | path `id!` uuid | 200 `Tracking`<br>404 `{message! string, code! string}` | JWT |
| `POST /disputes/{disputeId}/accept` | path `disputeId!` uuid | 201 `HandshakePlatformCreated`<br>400, 404, 422, 500 `ErrorHandshakePlatformView` | JWT |
| `POST /disputes/{disputeId}/reject` | path `disputeId!` uuid<br>corpo! application/json `HandshakePlatformRejectRequest` | 201 `HandshakePlatformRejectCreated`<br>400, 404, 422, 500 `ErrorHandshakePlatformView` | JWT |
| `POST /disputes/{disputeId}/alternatives/{alternativeId}` | path `disputeId!` uuid<br>path `alternativeId!` uuid<br>corpo! application/json `HandshakePlatformAlternativeRequest` | 201 `HandshakePlatformCreated`<br>400, 404, 422, 500 `ErrorHandshakePlatformView` | JWT |
| `POST /orders/{id}/validatePickupCode` | path `id` uuid<br>corpo! application/json `{code! string}` | 200 `PickupConfirmationValidationDTO`<br>400, 404, 412, 500 | JWT |
| `POST /orders/{id}/verifyDeliveryCode` | path `id` uuid<br>corpo! application/json `{code! string}` | 200 `DeliveryConfirmationValidationDTO`<br>404, 500 | JWT |
| `GET /orders/{id}/prescriptions/{prescriptionId}` | path `id!` uuid<br>path `prescriptionId!` uuid | 200 `binary`<br>400, 401, 403, 404 `ErrorView`<br>500 | JWT |

<details><summary>Dicionário de modelos · order</summary>

| Modelo | Estrutura publicada |
|---|---|
| `AckEvent` | `{id! uuid}` |
| `AdditionalFee` | `{type! string, value! number, description! string, fullDescription! string, liabilities [Liability]}` |
| `Benefit` | `{targetId string, sponsorshipValues! [Sponsorship], value! number, target! string, campaign Campaign}` |
| `Campaign` | `{id uuid, name string}` |
| `CancellationReason` | `{description string, cancelCodeId string [501, 502, 503, 504, 505, 506, 507, 508, 509, 511, 512, 513]}` |
| `CancellationReasons` | `[CancellationReason]` |
| `CancellationRequest` | `{reason string, cancellationCode! string [501, 502, 503, 504, 505, 506, 507, 508, 509, 511, 512, 513]}` |
| `CancellationRequestDriverError` | `{error! {code! string, field string, details [string], message! string}}` |
| `CashInformation` | `{changeFor! number}` |
| `ChangePreparationTimeRequest` | `{changePreparationTimeInSeconds! number, reason string}` |
| `CommonOrderDetails` | `{benefits [Benefit], orderType string [DELIVERY, INDOOR, TAKEOUT, DINE_IN], payments! Payments, merchant! Merchant, salesChannel string, category string, picking Picking, orderTiming string [IMMEDIATE, SCHEDULED], createdAt! date-time, total! Total, preparationStartDateTime! date-time, id! uuid, displayId! string, items! [Item], customer! Customer, extraInfo string, additionalFees [AdditionalFee]}` |
| `Coordinates` | `{latitude! double, longitude! double}` |
| `CreditCardInformation` | `{brand! string}` |
| `Customer` | `{phone Phone, documentNumber string, name! string, ordersCountOnMerchant! int32, segmentation string [Cliente Frequente, Cliente], id! uuid}` |
| `Customization` | `{id! uuid, name! string, groupName! string, externalCode string, type! string, quantity! int32, unitPrice! number, addition! number, price! number}` |
| `DeliveryAddress` | `{reference string, country! string, streetName! string, formattedAddress! string, streetNumber! string, city! string, postalCode! string, coordinates! Coordinates, neighborhood string, state! string, complement string}` |
| `DeliveryConfirmationErrorDTO` | `{errorType string, description string, code string}` |
| `DeliveryConfirmationValidationDTO` | `{success boolean}` |
| `DeliveryConfirmationValidationErrorDTO` | `{message string, code string}` |
| `DeliveryInformation` | `{mode! string [PRIORITY, TURBO, HIGH_DENSITY, DEFAULT, EXPRESS], pickupCode! string, description! string [Padrão, Rápida, Expressa], deliveredBy! string [IFOOD, MERCHANT], deliveryAddress! DeliveryAddress, deliveryDateTime! date-time}` |
| `DigitalWalletInformation` | `{name! string}` |
| `DineinInformation` | `{deliveryDateTime! date-time}` |
| `Error` | `{code! string [InternalServerError, InvalidInternalState, InvalidCodec, InvalidParameter, InvalidBody, Unauthorized, OrderNotFound, PathNotFound], field string, details [Error], message! string}` |
| `Error403PollingDTO` | `{code! string, field string, details! [Error403PollingDTO], message! string, unauthorizedMerchants [uuid]}` |
| `Error403PollingView` | `{error! Error403PollingDTO}` |
| `ErrorDTO` | `{code! string, field string, details! [ErrorDTO], message! string}` |
| `ErrorHandshakePlatformDTO` | `{code! string, message! string}` |
| `ErrorHandshakePlatformView` | `ErrorHandshakePlatformDTO` |
| `ErrorView` | `{error! ErrorDTO}` |
| `Event` | `{createdAt date-time, fullCode string, metadata map<object>, code string, orderId uuid, id! uuid}` |
| `HandshakePlatformAlternativeAmount` | `{value string, currency string}` |
| `HandshakePlatformAlternativeMetadata` | `{amount HandshakePlatformAlternativeAmount}` |
| `HandshakePlatformAlternativeRequest` | `{type! string, metadata! HandshakePlatformAlternativeMetadata}` |
| `HandshakePlatformCreated` | `{id string, status string, disputeId string, createdAt date-time}` |
| `HandshakePlatformRejectCreated` | `{id string, status string, reason string, disputeId string, createdAt date-time}` |
| `HandshakePlatformRejectRequest` | `{reason! string (maxLength=250)}` |
| `IndoorInformation` | `{mode! string [DEFAULT, TABLE, DEFAULT, TABLE], deliveryDateTime! date-time, table string}` |
| `Item` | `{unitPrice! number, quantity! int32, externalCode string, totalPrice! number, index! int32 (minimum=1), unit! string, ean string, price! number, scalePrices ItemScalePrices, observations string, imageUrl string, name! string, type string, options [ItemOption], id! uuid, optionsPrice! number}` |
| `ItemOption` | `{unitPrice! number, unit! string, ean string, quantity! int32, externalCode string, price! number, name! string, groupName string, type string, index! int32 (minimum=1), id! uuid, addition! number, customization [Customization]}` |
| `ItemScalePrices` | `{defaultPrice! number, scales! [ScalePrice]}` |
| `Liability` | `{name string, percentage number}` |
| `Merchant` | `{name! string, id! uuid}` |
| `OrderDetails` | `CommonOrderDetails + {delivery DeliveryInformation, schedule ScheduleInformation, indoor IndoorInformation, dineIn DineinInformation, takeout TakeoutInformation}` |
| `PaymentMethod` | `{wallet DigitalWalletInformation, method! string, prepaid! boolean, currency! string, type! string [ONLINE, OFFLINE], value! number, cash CashInformation, card CreditCardInformation, transaction TransactionInformation}` |
| `Payments` | `{methods! [PaymentMethod], pending! number, prepaid! number}` |
| `Phone` | `{number! string, localizer string, localizerExpiration date-time}` |
| `Picking` | `{picker string, replacementOptions string [STORE_CHOOSE_OTHER_ITEMS, STORE_CONTACT_CUSTOMER, STORE_CANCEL_ORDER, STORE_REMOVE_ITEMS]}` |
| `PickupConfirmationValidationDTO` | `{success boolean}` |
| `ScalePrice` | `{minQuantity! int32, price! number}` |
| `ScheduleInformation` | `{deliveryDateTimeStart! date-time, deliveryDateTimeEnd! date-time}` |
| `Sponsorship` | `{name! string, value! number, description! string}` |
| `TakeoutInformation` | `{mode! string [DEFAULT, PICKUP_AREA], takeoutDateTime! date-time}` |
| `Total` | `{benefits number, deliveryFee number, orderAmount number, subTotal number, additionalFees number}` |
| `Tracking` | `{deliveryEtaEnd! number, expectedDelivery! date-time, latitude! number, longitude! number, pickupEtaStart! number, trackDate! timestamp}` |
| `TransactionInformation` | `{authorizationCode! string, acquirerDocument! string}` |
| `list` | `{name string, description string, externalCode string, ean string, price {value number}, productId uuid}` |
| `replacement` | `{option string [CANCEL_ITEM, RECEIVE_SIMILAR_ITEM, RELATED_ITEMS], list [list]}` |
| `virtualBag` | `—` |

</details>

### picking · v1.0

Base `https://merchant-api.ifood.com.br/picking/v1.0/`.

| Operação | Parâmetros e corpo | HTTP e modelo da resposta | Segurança declarada |
|---|---|---|---|
| `POST /orders/{id}/items` | path `id!` uuid<br>corpo application/json `AddItemRequest` | 204, 404, 409, 500 | JWT |
| `POST /orders/{id}/items/{uniqueId}/replace` | path `id!` uuid<br>path `uniqueId!` uuid<br>corpo application/json `ReplaceItemRequest` | 204, 404, 409, 500 | JWT |
| `PATCH /orders/{id}/items/{uniqueId}` | path `id!` uuid<br>path `uniqueId!` uuid<br>corpo application/json `PatchItemRequest` | 204, 404, 409, 500 | JWT |
| `DELETE /orders/{id}/items/{uniqueId}` | path `id!` uuid<br>path `uniqueId!` uuid | 204, 404, 409, 500 | JWT |
| `POST /orders/{id}/startSeparation` | path `id!` uuid | 204, 404, 409, 500 | JWT |
| `POST /orders/{id}/endSeparation` | path `id!` uuid | 204, 404, 409, 500 | JWT |

<details><summary>Dicionário de modelos · picking</summary>

| Modelo | Estrutura publicada |
|---|---|
| `AddItemRequest` | `{quantity int32, ean string}` |
| `PatchItemRequest` | `{quantity int32}` |
| `ReplaceItemRequest` | `{quantity int32, ean string}` |

</details>

### promotion-v1 · v1.0

Base `https://merchant-api.ifood.com.br/promotion/v1.0`.

| Operação | Parâmetros e corpo | HTTP e modelo da resposta | Segurança declarada |
|---|---|---|---|
| `POST /merchants/{merchantId}/promotions` | path `merchantId!` string<br>query `reset` boolean<br>corpo! application/json `PromotionRequest` | 202 `SuccessResponse`<br>400 `BusinessExceptionResponse`<br>412 `PreconditionFailedResponse`<br>422 `UnprocessableEntityResponse` | JWT |
| `GET /merchants/{merchantId}/promotions/{aggregationId}/items` | path `merchantId!` string<br>path `aggregationId!` string<br>query `offset` int32 (default=0)<br>query `limit` int32 (default=10)<br>query `ean` string<br>query `promotionName` string<br>query `promotionType` string<br>query `status` string | 200 `PromotionItemsResponse`<br>400 `BusinessExceptionResponse`<br>412 `PreconditionFailedResponse` | JWT |

<details><summary>Dicionário de modelos · promotion-v1</summary>

| Modelo | Estrutura publicada |
|---|---|
| `BusinessExceptionResponse` | `{type string, title string, status integer, detail string, instance string}` |
| `Item` | `{ean! string, discountValue float, initialDate! date, finalDate! date, promotionType! string, progressiveDiscount {quantityToBuy number, quantityToPay number}}` |
| `PaginationResponse` | `{nextOffset integer, currentOffset integer}` |
| `PreconditionFailedResponse` | `{type string, title string, status integer, detail string, instance string}` |
| `Promotion` | `{promotionName string, channels! [string], items! [Item]}` |
| `PromotionItemResponse` | `{promotionItemId uuid, ean string, status string [PROCESSING, ACTIVE, FINISHED, SCHEDULED, FINISHING, ERROR], initialDate date, finalDate date, promotionType string, discountValue string, promotionName string, progressiveDiscount {quantityToBuy number, quantityToPay number}, error string}` |
| `PromotionItemsResponse` | `{promotions [PromotionItemResponse], pagination PaginationResponse}` |
| `PromotionRequest` | `{aggregationTag string, promotions [Promotion]}` |
| `SuccessResponse` | `{aggregationId string, message string}` |
| `UnprocessableEntityResponse` | `{type string, title string, status integer, detail string, instance string}` |

</details>

### promotion-v2 · v2.0

Base `https://merchant-api.ifood.com.br/promotion/v2.0`.

| Operação | Parâmetros e corpo | HTTP e modelo da resposta | Segurança declarada |
|---|---|---|---|
| `POST /merchants/{merchantId}/promotions` | path `merchantId!` uuid<br>corpo! application/json `CreatePromotionRequest` | 201, 206 `PromotionOutput`<br>400 `ErrorDetail ou ValidationErrorsResponse`<br>409, 500 `ErrorDetail`<br>422 `MerchantError` | ver guia |
| `GET /merchants/{merchantId}/promotions` | path `merchantId!` uuid<br>query `page` integer (minimum=1, default=1)<br>query `size` integer (minimum=1, maximum=100, default=25)<br>query `status` string [ACTIVE, INACTIVE] (default=ACTIVE)<br>query `startDate` date<br>query `endDate` date | 200 `ListPromotionsResponse`<br>400, 500 `ErrorDetail` | ver guia |
| `GET /merchants/{merchantId}/promotions/{promotionId}` | path `merchantId!` uuid<br>path `promotionId!` uuid | 200 `GetPromotionResponse`<br>400, 403, 404, 502 `ErrorDetail` | ver guia |
| `PATCH /merchants/{merchantId}/promotions/{promotionId}` | path `merchantId!` uuid<br>path `promotionId!` uuid<br>corpo! application/json `CreatePromotionRequest` | 200, 206 `PromotionOutput`<br>400 `ErrorDetail ou ValidationErrorsResponse`<br>404, 409, 500 `ErrorDetail` | ver guia |
| `GET /merchants/{merchantId}/promotions/{promotionId}/items` | path `merchantId!` uuid<br>path `promotionId!` uuid<br>query `page` integer (minimum=1, default=1)<br>query `size` integer (minimum=1, maximum=1000, default=200)<br>query `ean` string<br>query `promotionName` string<br>query `promotionType` string [PERCENTAGE_DISCOUNT, LXPY, PERCENTAGE_PER_UNIT_DISCOUNT, ATACAREJO, FIXED_PRICE_DISCOUNT, FIXED_DISCOUNT]<br>query `status` string [PENDING, VALIDATED, COMPLETED, FAILED, CANCELED] | 200 `GetPromotionItemsResponse`<br>400 `ErrorDetail ou PagingError`<br>500 `ErrorDetail` | ver guia |
| `POST /merchants/{merchantId}/items` | path `merchantId!` uuid<br>corpo application/json `GetMerchantItemsRequest` | 200 `GetMerchantItemsResponse`<br>400 `ErrorDetail ou PagingError`<br>500 `ErrorDetail` | ver guia |
| `GET /merchants/{merchantId}/promotions/{promotionId}/orders` | path `merchantId!` uuid<br>path `promotionId!` uuid<br>query `page` integer (minimum=1, default=1)<br>query `size` integer (minimum=1, maximum=100, default=100)<br>query `startDate` date-time<br>query `endDate` date-time | 200 `GetPromotionOrdersResponse`<br>400 `ErrorDetail ou PagingError`<br>500 `ErrorDetail` | ver guia |
| `PATCH /merchants/{merchantId}/promotions/{promotionId}/items/remove` | path `merchantId!` uuid<br>path `promotionId!` uuid<br>corpo application/json `RemovePromotionItemsRequest` | 200 `RemovePromotionItemsResponse`<br>400, 403, 404, 500 `ErrorDetail` | ver guia |

<details><summary>Dicionário de modelos · promotion-v2</summary>

| Modelo | Estrutura publicada |
|---|---|
| `BuyAndPayDiscountItem` | `{ean string, sku int64, initialDate date-time, finalDate date-time, quantityToBuy integer (minimum=2), quantityToPay integer (minimum=1), maxEqualItems integer, allowOverride boolean (default=False)}` |
| `CreatePromotionRequest` | `{promotions! PromotionPayload}` |
| `ErrorDetail` | `{error string}` |
| `FixedDiscountItem` | `{ean string, sku int64, initialDate date-time, finalDate date-time, discountValue number (minimum=0), maxEqualItems integer, allowOverride boolean (default=False)}` |
| `FixedPriceDiscountItem` | `{ean string, sku int64, initialDate date-time, finalDate date-time, fixedPrice number (minimum=0), maxEqualItems integer, allowOverride boolean (default=False)}` |
| `GetMerchantItemsRequest` | `{items [MerchantItemIdentifier], pageSize integer, nextPageToken string}` |
| `GetMerchantItemsResponse` | `{items [MerchantItem], nextPageToken string, hasMore boolean}` |
| `GetPromotionError` | `{errorCode string, errorMessage string, affectedCount integer, eans [string]}` |
| `GetPromotionItemsResponse` | `{items [PromotionItem], currentPage integer, size integer, totalItems integer, totalPages integer}` |
| `GetPromotionOrdersResponse` | `{orders [PromotionOrderItem], currentPage integer, size integer, totalItems integer, totalPages integer}` |
| `GetPromotionResponse` | `{promotionId uuid, promotionName string, summary GetPromotionSummary, errors [GetPromotionError]}` |
| `GetPromotionSummary` | `{totalRequested integer, successCount integer, errorCount integer, inProgress integer}` |
| `ListPromotionsResponse` | `{items [PromotionSummaryItem], currentPage integer, size integer, totalItems integer, totalPages integer}` |
| `MerchantError` | `{error string, code string [MERCHANT_NOT_FOUND, MERCHANT_ATTRIBUTES_MISSING_STORE_TYPE], merchant_id uuid}` |
| `MerchantItem` | `{promotionId uuid, ean string, sku string, itemId uuid, initialDate date-time, finalDate date-time, status string, reason string, campaignId uuid, mechanicType string, mechanicEffect object}` |
| `MerchantItemIdentifier` | `{ean string, sku string}` |
| `PagingError` | `{code! string, message! string}` |
| `PercentageDiscountItem` | `{ean string, sku int64, initialDate date-time, finalDate date-time, percentage number, maxEqualItems integer, allowOverride boolean (default=False)}` |
| `PercentagePerUnitDiscountItem` | `{ean string, sku int64, initialDate date-time, finalDate date-time, percentage number, quantityToBuy integer (minimum=2), maxEqualItems integer, allowOverride boolean (default=False)}` |
| `PromotionError` | `{error string, errorCode string, errorMessage string, affectedCount integer, eans [string]}` |
| `PromotionItem` | `{promotionItemId uuid, promotionName string, itemId uuid, effectId uuid, ean string, sku string, status string [PENDING, VALIDATED, COMPLETED, FAILED, CANCELED], itemStartDate date-time, itemEndDate date-time, mechanicType string, mechanicEffect object, reason string, createdAt date-time, updatedAt date-time}` |
| `PromotionOrderItem` | `{id! uuid, ean! string, merchantId! uuid}` |
| `PromotionOutput` | `{promotionId uuid, promotionName string, summary PromotionSummary, errors [PromotionError]}` |
| `PromotionPayload` | `{promotionName! string (minLength=1), percentageDiscounts [PercentageDiscountItem], buyAndPayDiscounts [BuyAndPayDiscountItem], percentagePerUnitDiscounts [PercentagePerUnitDiscountItem], fixedPriceDiscounts [FixedPriceDiscountItem], fixedDiscounts [FixedDiscountItem], wholesaleDiscounts [WholesaleDiscountItem]}` |
| `PromotionSummary` | `{totalRequested integer, successCount integer, errorCount integer, processedAt date-time}` |
| `PromotionSummaryItem` | `{promotionId uuid, createdAt date-time, endDate date-time, itemsCount integer, status string}` |
| `RemovePromotionItemsRequest` | `{items [{ean string, sku string}]}` |
| `RemovePromotionItemsResponse` | `{removed_items [{ean string, sku string}]}` |
| `ValidationErrorsResponse` | `{errors [PromotionError]}` |
| `WholesaleDiscountItem` | `{ean string, sku int64, initialDate date-time, finalDate date-time, discountValue number (minimum=0), quantityToBuy integer (minimum=2), maxEqualItems integer, allowOverride boolean (default=False)}` |

</details>

### review-v1 · v1.0

Base `https://merchant-api.ifood.com.br/review/v1.0`.

| Operação | Parâmetros e corpo | HTTP e modelo da resposta | Segurança declarada |
|---|---|---|---|
| `GET /merchants/{merchantId}/reviews` | path `merchantId!` uuid<br>query `page` number (minimum=1, default=1)<br>query `pageSize` number (minimum=1, maximum=50, default=10)<br>query `addCount` boolean (default=false)<br>query `dateFrom` date-time<br>query `dateTo` date-time<br>query `sort` string [ASC, DESC] (default=DESC)<br>query `sortBy` string [ORDER_DATE, CREATED_AT] (default=CREATED_AT) | 200 `Filtered Reviews`<br>400 `Error` | JWT |
| `GET /merchants/{merchantId}/reviews/{reviewId}` | path `merchantId!` uuid<br>path `reviewId!` uuid | 200 `Review`<br>400, 404 `Error` | JWT |
| `POST /merchants/{merchantId}/reviews/{reviewId}/answers` | path `merchantId!` uuid<br>path `reviewId!` uuid<br>corpo! application/json `ReplyRequest` | 200 `ReplyResponse`<br>400, 404, 422 `Error` | JWT |
| `GET /merchants/{merchantId}/summary` | path `merchantId!` uuid | 200 `Summary`<br>400, 404 `Error` | JWT |

<details><summary>Dicionário de modelos · review-v1</summary>

| Modelo | Estrutura publicada |
|---|---|
| `Error` | `{status! int32, errorType! string, errorMessage! string, path string}` |
| `Filtered Reviews` | `{page! int64, size! int64, reviews! [ReviewShort], total int64, pageCount int64}` |
| `Order` | `{id! uuid, shortId string, createdAt! date-time}` |
| `Question` | `{id uuid, type string [RATING, BINARY, CHOICE, TEXT], title string, answers [Question Option]}` |
| `Question Option` | `{id uuid, title string}` |
| `ReplyRequest` | `{text! string (minLength=10, maxLength=300)}` |
| `ReplyResponse` | `{createdAt! date-time, reviewId uuid, text! string (minLength=10, maxLength=300)}` |
| `Review` | `{id! uuid, comment string, createdAt! date-time, customerName string, discarded! boolean, moderated boolean, moderationStatus string [REQUESTED, APPROVED, DENIED, MODERATED], order! Order, questions! [Question], reply string, score double, surveyId uuid, published! boolean}` |
| `ReviewShort` | `{id! uuid, comment string, createdAt! date-time, discarded! boolean, moderated boolean, moderationStatus string [REQUESTED, APPROVED, DENIED, MODERATED], reply string, order! Order, score double, surveyId uuid, published! boolean}` |
| `Summary` | `{totalReviewsCount! int64, validReviewsCount! int64, score! double}` |

</details>

### review-v2 · v2.0

Base `https://merchant-api.ifood.com.br/review/v2.0`.

| Operação | Parâmetros e corpo | HTTP e modelo da resposta | Segurança declarada |
|---|---|---|---|
| `GET /merchants/{merchantId}/reviews` | path `merchantId!` uuid<br>query `page` number (minimum=1, default=1)<br>query `pageSize` number (minimum=1, maximum=50, default=10)<br>query `addCount` boolean (default=False)<br>query `dateFrom` date-time<br>query `dateTo` date-time<br>query `sort` string [ASC, DESC] (default=DESC)<br>query `sortBy` string [ORDER_DATE, CREATED_AT] (default=CREATED_AT) | 200 `FilteredReviewsV2`<br>400 `Error` | JWT |
| `GET /merchants/{merchantId}/reviews/{reviewId}` | path `merchantId!` uuid<br>path `reviewId!` uuid | 200 `ReviewV2`<br>400, 404 `Error` | JWT |
| `POST /merchants/{merchantId}/reviews/{reviewId}/answers` | path `merchantId!` uuid<br>path `reviewId!` uuid<br>corpo! application/json `ReplyRequest` | 200 `ReplyResponse`<br>400, 404, 422 `Error` | JWT |
| `GET /merchants/{merchantId}/summary` | path `merchantId!` uuid | 200 `Summary`<br>400 `Error` | JWT |

<details><summary>Dicionário de modelos · review-v2</summary>

| Modelo | Estrutura publicada |
|---|---|
| `Error` | `{status! int32, errorType! string, errorMessage! string, path string}` |
| `FilteredReviewsV2` | `{page! int64, size! int64, reviews! [ReviewShortV2], total int64, pageCount int64}` |
| `Merchant` | `{id! uuid, name! string}` |
| `Order` | `{id! uuid, shortId! string, createdAt! date-time}` |
| `Question` | `{id uuid, type string [RATING, BINARY, CHOICE, TEXT, CHOICE_SINGLE, CHOICE_MULTIPLE], title string, answers [QuestionOption]}` |
| `QuestionOption` | `{id uuid, title string}` |
| `ReplyRequest` | `{text! string (minLength=10, maxLength=300)}` |
| `ReplyResponse` | `{createdAt! date-time, reviewId uuid, text! string (minLength=10, maxLength=300)}` |
| `ReplyV2Response` | `{createdAt! date-time, text! string (minLength=10, maxLength=300), from! string}` |
| `ReviewShortV2` | `{id! uuid, score double, previousScore double, hasScoreChanged boolean, status string [CREATED, NOT_REPLIED, REPLIED, PUBLISHED, INVALID, DISCARDED, UNKNOWN], comment string, replies! [ReplyV2Response], createdAt! date-time, order! Order, surveyId uuid, version string, visibility string}` |
| `ReviewV2` | `{id! uuid, score double, previousScore double, hasScoreChanged boolean, status string [CREATED, NOT_REPLIED, REPLIED, PUBLISHED, INVALID, DISCARDED, UNKNOWN], comment string, replies! [ReplyV2Response], createdAt! date-time, customerName string, order! Order, merchant Merchant, surveyId uuid, version string, visibility string, questions! [Question]}` |
| `Summary` | `{totalReviewsCount! int64, validReviewsCount! int64, score! double}` |

</details>

### shipping · v1.0

Base `https://merchant-api.ifood.com.br/shipping/v1.0`.

| Operação | Parâmetros e corpo | HTTP e modelo da resposta | Segurança declarada |
|---|---|---|---|
| `GET /merchants/{merchantId}/deliveryAvailabilities` | path `merchantId!` uuid<br>query `Latitude` double<br>query `Longitude` double | 200 `Api.Controllers.V1.Discovery.Models.GetDiscovery.GetDiscoveryResponse`<br>400, 500 `Api.Shared.Models.ErrorResponseModel` | JWT |
| `POST /merchants/{merchantId}/orders` | path `merchantId!` uuid<br>corpo application/json, text/json, application/*+json `Api.Controllers.V1.Checkout.InputModels.Checkout` | 202 `Api.Controllers.V1.Checkout.ResponseModels.CheckoutResponse`<br>400, 500 `Api.Shared.Models.ErrorResponseModel` | JWT |
| `GET /orders/{id}/tracking` | path `id!` uuid | 200 `Tracking`<br>404 `{message! string, code! string}` | JWT |
| `GET /orders/{orderId}/cancellationReasons` | path `orderId!` uuid | 200 `Api.Controllers.V1.Cancellation.Models.CancellationReasonsResponse`<br>204<br>500 `Api.Shared.Models.ErrorResponseModel` | JWT |
| `POST /orders/{orderId}/cancel` | path `orderId!` string<br>corpo application/json `Api.Controllers.V1.Cancellation.InputModels.RequestDriverCancellation` | 202<br>400, 500 `Api.Shared.Models.ErrorResponseModel` | JWT |
| `POST /orders/{orderId}/acceptDeliveryAddressChange` | path `orderId!` string | 200<br>400, 500 `Api.Shared.Models.ErrorResponseModel` | JWT |
| `POST /orders/{orderId}/deliveryAddressChangeRequest` | path `orderId!` string<br>corpo application/json `Api.Controllers.V1.ChangeAddress.InputModels.RequestChangeAddress` | 202<br>400, 500 `Api.Shared.Models.ErrorResponseModel` | JWT |
| `POST /orders/{orderId}/denyDeliveryAddressChange` | path `orderId!` string | 202<br>400, 500 `Api.Shared.Models.ErrorResponseModel` | JWT |
| `POST /orders/{orderId}/userConfirmAddress` | path `orderId!` string | 202<br>400, 500 `Api.Shared.Models.ErrorResponseModel` | JWT |
| `GET /orders/{orderId}/deliveryAvailabilities` | path `orderId!` string | 200 `Api.Controllers.V1.Discovery.Models.GetDiscovery.GetDiscoveryResponse`<br>400, 500 `Api.Shared.Models.ErrorResponseModel` | JWT |
| `POST /orders/{orderId}/requestDriver` | path `orderId!` string<br>corpo application/json, text/json, application/*+json `Api.Controllers.V1.RequestDriver.InputModels.RequestDriver` | 202<br>400, 500 `Api.Shared.Models.ErrorResponseModel` | JWT |
| `POST /orders/{orderId}/cancelRequestDriver` | path `orderId!` string | 202<br>400, 500 `Api.Shared.Models.ErrorResponseModel` | JWT |
| `GET /orders/{orderId}/safeDelivery` | path `orderId!` string | 200 `Api.Controllers.V1.SafeDelivery.Models.GetSafeDelivery.GetSafeDeliveryResponse`<br>400, 500 `Api.Shared.Models.ErrorResponseModel` | JWT |

<details><summary>Dicionário de modelos · shipping</summary>

| Modelo | Estrutura publicada |
|---|---|
| `Api.Controllers.V1.Cancellation.InputModels.RequestDriverCancellation` | `{reason string, cancellationCode number}` |
| `Api.Controllers.V1.Cancellation.Models.CancellationReason` | `{cancelCodeId string, description string}` |
| `Api.Controllers.V1.Cancellation.Models.CancellationReasonsResponse` | `[Api.Controllers.V1.Cancellation.Models.CancellationReason]` |
| `Api.Controllers.V1.ChangeAddress.InputModels.RequestChangeAddress` | `{streetNumber string, streetName string, complement string, neighborhood string, city string, state string, country string, reference string, coordinates Api.Controllers.V1.Checkout.InputModels.Coordinates}` |
| `Api.Controllers.V1.Checkout.InputModels.Card` | `{brand string}` |
| `Api.Controllers.V1.Checkout.InputModels.Checkout` | `{customer Api.Controllers.V1.Checkout.InputModels.Customer, delivery Api.Controllers.V1.Checkout.InputModels.Delivery, items [Api.Controllers.V1.Checkout.InputModels.Item], payments Api.Controllers.V1.Checkout.InputModels.Payment, metadata map<string>, displayId string}` |
| `Api.Controllers.V1.Checkout.InputModels.Coordinates` | `{latitude float, longitude float}` |
| `Api.Controllers.V1.Checkout.InputModels.Customer` | `{name string, phone Api.Controllers.V1.Checkout.InputModels.Phone}` |
| `Api.Controllers.V1.Checkout.InputModels.Delivery` | `{merchantFee double, quoteId uuid, deliveryAddress Api.Controllers.V1.Checkout.InputModels.DeliveryAddress}` |
| `Api.Controllers.V1.Checkout.InputModels.DeliveryAddress` | `{postalCode string, streetNumber string, streetName string, complement string, neighborhood string, city string, state string, country string, reference string, coordinates Api.Controllers.V1.Checkout.InputModels.Coordinates}` |
| `Api.Controllers.V1.Checkout.InputModels.Item` | `{id uuid, name string, externalCode string, quantity int32, unitPrice double, price double, optionsPrice double, totalPrice double, options [Api.Controllers.V1.Checkout.InputModels.Option]}` |
| `Api.Controllers.V1.Checkout.InputModels.MethodsPayment` | `{method string, type Api.Controllers.V1.Checkout.TypeMethodPayment, value double, card Api.Controllers.V1.Checkout.InputModels.Card}` |
| `Api.Controllers.V1.Checkout.InputModels.Option` | `{id uuid, name string, externalCode string, index int32, quantity int32, unitPrice double, price double}` |
| `Api.Controllers.V1.Checkout.InputModels.Payment` | `{methods [Api.Controllers.V1.Checkout.InputModels.MethodsPayment]}` |
| `Api.Controllers.V1.Checkout.InputModels.Phone` | `{countryCode string, areaCode string, number string}` |
| `Api.Controllers.V1.Checkout.ResponseModels.CheckoutResponse` | `{id uuid, trackingUrl string}` |
| `Api.Controllers.V1.Checkout.TypeMethodPayment` | `string [OFFLINE, ONLINE]` |
| `Api.Controllers.V1.Discovery.Models.GetDiscovery.DeliveryTimeModel` | `{min double, max double}` |
| `Api.Controllers.V1.Discovery.Models.GetDiscovery.GetDiscoveryResponse` | `{quote Api.Controllers.V1.Discovery.Models.GetDiscovery.QuoteModel, deliveryTime Api.Controllers.V1.Discovery.Models.GetDiscovery.DeliveryTimeModel, distance integer, id uuid, expirationAt date-time, createdAt date-time, hasPaymentMethods boolean, paymentMethods [Api.Controllers.V1.Discovery.Models.GetDiscovery.PaymentMethodModel]}` |
| `Api.Controllers.V1.Discovery.Models.GetDiscovery.PaymentMethodModel` | `{id uuid, brand string, liability string, paymentType string, method string}` |
| `Api.Controllers.V1.Discovery.Models.GetDiscovery.QuoteModel` | `{grossValue double, discount double, netValue double}` |
| `Api.Controllers.V1.RequestDriver.InputModels.RequestDriver` | `{quoteId uuid}` |
| `Api.Controllers.V1.SafeDelivery.Models.GetSafeDelivery.GetSafeDeliveryResponse` | `{score Api.Controllers.V1.SafeDelivery.Models.GetSafeDelivery.ScoreModel, rules Api.Controllers.V1.SafeDelivery.Models.GetSafeDelivery.RulesModel}` |
| `Api.Controllers.V1.SafeDelivery.Models.GetSafeDelivery.RulesModel` | `{customer_address_change_requested boolean, customer_address_confirmed boolean, customer_phone_is_fixed boolean, customer_phone_valid boolean, merchant_address_change_approved boolean, merchant_address_change_denied boolean}` |
| `Api.Controllers.V1.SafeDelivery.Models.GetSafeDelivery.ScoreModel` | `string [LOW, MODERATE, HIGH, VERY_HIGH]` |
| `Api.Shared.Models.ErrorResponseModel` | `{code string, message string, details [string]}` |
| `Tracking` | `{deliveryEtaEnd! number, expectedDelivery! date-time, latitude! number, longitude! number, pickupEtaStart! number, trackDate! timestamp}` |

</details>

## Índice das fontes consultadas

Guias em português agrupados por assunto. A navegação do portal replica rotas entre Restaurante, Mercado, Farmácia, Pet Shop e Shopping. Os capítulos comuns estão indexados uma vez. Os conteúdos condicionais de Food e varejo aparecem na mesma família de guias, sobretudo em Order. Versões antigas ficam documentadas para manutenção. O inventário cobre a referência pública disponível na data de corte. Permissões de aplicativos particulares, manuais restritos e comportamento em produção dependem de evidência própria.

**Portal** · [Changelog](https://developer.ifood.com.br/pt-BR/docs/changelog) · [Política de mudanças](https://developer.ifood.com.br/pt-BR/docs/changelog/change-policy) · [Visão geral](https://developer.ifood.com.br/pt-BR/docs/food/categories) · [Módulos](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules) · [Visão geral](https://developer.ifood.com.br/pt-BR/docs/guides) · [Referências](https://developer.ifood.com.br/pt-BR/docs/references) · [super](https://developer.ifood.com.br/pt-BR/super) · [Dúvidas frequentes](https://developer.ifood.com.br/pt-BR/support) · [Status da API](https://developer.ifood.com.br/pt-BR/support/api-status) · [Dúvidas frequentes](https://developer.ifood.com.br/pt-BR/support/faq) · [Termos de Uso](https://developer.ifood.com.br/pt-BR/terms-of-use/developer) · [Termos de Uso](https://developer.ifood.com.br/pt-BR/terms-of-use/partner) · [Termos de Uso](https://developer.ifood.com.br/pt-BR/terms-of-use/super) · [Widget](https://developer.ifood.com.br/pt-BR/widget)

**Primeiros passos e política** · [Visão geral](https://developer.ifood.com.br/pt-BR/docs/getting-started) · [Sobre nossas APIs](https://developer.ifood.com.br/pt-BR/docs/getting-started/documentation) · [Melhores práticas](https://developer.ifood.com.br/pt-BR/docs/getting-started/documentation/best-practices) · [Collections](https://developer.ifood.com.br/pt-BR/docs/getting-started/documentation/collections) · [Glossário](https://developer.ifood.com.br/pt-BR/docs/getting-started/documentation/glossary) · [Uso indevido](https://developer.ifood.com.br/pt-BR/docs/getting-started/documentation/improper-use) · [Rate limit](https://developer.ifood.com.br/pt-BR/docs/getting-started/documentation/rate-limit) · [Termos de uso](https://developer.ifood.com.br/pt-BR/docs/getting-started/documentation/terms-of-use) · [Primeiros passos](https://developer.ifood.com.br/pt-BR/docs/getting-started/first-steps) · [Criar uma conta](https://developer.ifood.com.br/pt-BR/docs/getting-started/first-steps/create-account) · [Criar um aplicativo](https://developer.ifood.com.br/pt-BR/docs/getting-started/first-steps/create-app) · [Gerar pedido de teste](https://developer.ifood.com.br/pt-BR/docs/getting-started/first-steps/generate-test-order) · [Fluxo de integração](https://developer.ifood.com.br/pt-BR/docs/getting-started/first-steps/integration-flow) · [Solicitar acessos](https://developer.ifood.com.br/pt-BR/docs/getting-started/first-steps/request-access) · [Homologação](https://developer.ifood.com.br/pt-BR/docs/getting-started/homologation) · [Política de homologação](https://developer.ifood.com.br/pt-BR/docs/getting-started/homologation/categories) · [Critérios de homologação](https://developer.ifood.com.br/pt-BR/docs/getting-started/homologation/criteria) · [O que é homologação](https://developer.ifood.com.br/pt-BR/docs/getting-started/homologation/overview)

**Soluções** · [Soluções](https://developer.ifood.com.br/pt-BR/docs/food/guides/solutions) · [App Separador](https://developer.ifood.com.br/pt-BR/docs/food/guides/solutions/app-separador) · [Escopos de integração](https://developer.ifood.com.br/pt-BR/docs/food/guides/solutions/integration-scopes) · [Maquinona](https://developer.ifood.com.br/pt-BR/docs/food/guides/solutions/maquinona) · [Widget](https://developer.ifood.com.br/pt-BR/docs/food/guides/solutions/widget)

**analytics** · [Analytics](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/analytics) · [Endpoints](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/analytics/endpoints) · [Erros e troubleshooting](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/analytics/errors-and-troubleshooting) · [Critérios de homologação](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/analytics/homologation) · [Introdução](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/analytics/intro) · [Como funciona](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/analytics/workflow)

**authentication** · [Authentication](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/authentication) · [Fluxo para aplicativos centralizados](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/authentication/centralized) · [Fluxo para aplicativos distribuídos](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/authentication/distributed) · [Erros e troubleshooting](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/authentication/errors-and-troubleshooting) · [Introdução](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/authentication/intro)

**catalog** · [Catalog](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/catalog) · [Endpoints](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/catalog/endpoints) · [Erros e troubleshooting](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/catalog/errors-and-troubleshooting) · [Fundamentos](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/catalog/fundamentals) · [Gerenciar disponibilidade](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/catalog/guides/availability) · [Combos](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/catalog/guides/combo) · [Padrões comuns](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/catalog/guides/common-patterns) · [Gerenciar complementos](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/catalog/guides/modifiers-management) · [Multi-menu](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/catalog/guides/multisetup) · [Pizzas](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/catalog/guides/pizza) · [Critérios de homologação](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/catalog/homologation) · [Introdução](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/catalog/introduction) · [Versionamento](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/catalog/versioning) · [Como funciona](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/catalog/workflow)

**events** · [Events](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/events) · [Critérios de homologação](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/events/homologation) · [Introdução](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/events/intro) · [Polling de eventos](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/events/polling-overview) · [Presença](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/events/presence) · [Alertas de webhook via Slack](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/events/slack-webhook-alerts) · [Boas práticas e troubleshooting](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/events/webhook-best-practices) · [Webhook](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/events/webhook-overview) · [Conceitos do webhook](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/events/webhook-request) · [Validação de assinatura](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/events/webhook-signature)

**financial** · [Financial](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/financial) · [API Anticipation](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/financial/api-antecipation) · [API Financial Events](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/financial/api-financial-events) · [Mapeamento de APIs e fluxo de dados](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/financial/api-mapping) · [API Reconciliation On Demand](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/financial/api-reconciliation-ondemand) · [API Sales](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/financial/api-sales) · [API Settlement](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/financial/api-settlement) · [Troubleshooting e boas práticas](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/financial/best-practices-and-troubleshooting) · [Conceitos financeiros](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/financial/definitions) · [Referência de campos](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/financial/field-reference) · [Critérios de homologação](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/financial/homologation) · [Introdução](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/financial/intro)

**item** · [Item](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/item) · [Endpoints](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/item/endpoints) · [Boas práticas e troubleshooting](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/item/errors-and-troubleshooting) · [Homologação](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/item/homologation) · [Como funciona](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/item/how-it-works) · [Restrições da integração](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/item/improper-use) · [Introdução](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/item/introduction)

**logistics** · [Logistics](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/logistics) · [Melhores práticas e troubleshooting](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/logistics/best-practices-troubleshooting) · [Endpoints](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/logistics/endpoints) · [Critérios de homologação](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/logistics/homologation) · [Introdução](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/logistics/introduction) · [Estrutura do pedido](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/logistics/order-structure)

**merchant** · [Merchant](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/merchant) · [Boas práticas e troubleshooting](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/merchant/best-practices-troubleshooting) · [Endpoints](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/merchant/endpoints) · [Critérios de homologação](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/merchant/homologacao) · [Introdução](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/merchant/introducao) · [Operações](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/merchant/operations) · [Como funciona](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/merchant/workflow)

**order** · [Order](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/order) · [Cancelamento de pedidos](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/order/cancellation) · [Detalhes de pedido](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/order/details) · [Endpoints](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/order/endpoints) · [Erros e troubleshooting](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/order/errors-and-troubleshooting) · [Eventos de pedido](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/order/events) · [Fundamentos](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/order/fundamentals) · [Plataforma de negociação](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/order/handshake-platform) · [Guia de negociação de pedidos](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/order/handshake-platform-guide) · [Critérios de homologação](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/order/homologation) · [Pedidos agendados](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/order/scheduled-orders) · [Pedidos para retirar](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/order/takeout) · [Guia de implementação](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/order/workflow)

**picking** · [Picking](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/picking) · [Erros e troubleshooting](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/picking/errors-and-troubleshooting) · [Endpoints](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/picking/general) · [Critérios de homologação](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/picking/homologation) · [Como funciona](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/picking/how-it-works) · [Introdução](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/picking/intro)

**promotion** · [Promotion](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/promotion) · [Endpoints](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/promotion/endpoints) · [Erros e troubleshooting](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/promotion/errors-and-troubleshooting) · [Critérios de homologação](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/promotion/homologation) · [Como funciona](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/promotion/how-it-works) · [Introdução](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/promotion/introduction)

**review** · [Review](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/review) · [Erros e troubleshooting](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/review/errors) · [Fluxo de avaliação](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/review/flow) · [Critérios de homologação](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/review/homologation) · [Introdução](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/review/intro) · [Versão 1 - Legado](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/review/v1)

**shipping** · [Shipping](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/shipping) · [Boas práticas e troubleshooting](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/shipping/best-practices-troubleshooting/boas-praticas-e-troubleshooting) · [Endpoints](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/shipping/endpoints) · [Critérios de homologação](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/shipping/homologacao) · [Como funciona](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/shipping/how-it-works) · [Pedidos na plataforma iFood](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/shipping/inside) · [Introdução](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/shipping/intro) · [Pedidos fora da plataforma iFood](https://developer.ifood.com.br/pt-BR/docs/food/guides/modules/shipping/outside)
