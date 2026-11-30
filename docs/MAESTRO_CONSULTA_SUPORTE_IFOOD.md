# Consulta ao iFood — Maestro Core BI (rascunho, NÃO ENVIADO)

**Solicitante:** administração Casa do Estrogonofe / Primo Parma
**Aplicativo:** Maestro Core, slug `maestro-jamall`, categoria BI, centralizado, módulo Analytics homologado
**Escopo:** oito operações autorizadas, quatro cidades (Joinville, Jaraguá do Sul, Curitiba e Florianópolis), duas marcas
**Estado:** solicitação em elaboração; não abrir ticket nem enviar e-mail sem autorização administrativa.

## Texto sugerido para o Portal do Desenvolvedor

Prezados,

Mantemos o aplicativo centralizado Maestro Core (slug `maestro-jamall`), categoria BI, com Analytics homologado e as oito operações das marcas Casa do Estrogonofe e Primo Parma autorizadas. Conseguimos consultar, com as credenciais de produção, os indicadores agregados de pedidos e GMV de todas as lojas. Nosso objetivo é auditar e automatizar exclusivamente os relatórios internos de vendas e consumo por produto, incluindo SKU/ID do produto principal, tamanho/variante, opcionais e adicionais, quantidades, cancelamentos integrais e parciais, e revisões posteriores.

Consultamos a política oficial de homologação: entendemos que o módulo Order é exclusivo de PDV com gestão operacional em tempo real e que não é homologado para uso apenas de leitura em aplicações BI. Não desejamos assumir confirmação, cancelamento, despacho ou outra gestão dos pedidos, que já é realizada pelo fluxo operacional existente.

Solicitamos orientação sobre a **forma oficialmente autorizada** para obter os produtos, adicionais e suas quantidades por estabelecimento e data para uso apenas analítico/inventário, sem criar outro aplicativo de PDV nem duplicar o processamento de pedidos:

1. Existe endpoint, relatório, exportação programável ou permissão específica na categoria BI/Analytics que forneça itens, complementos, cancelamentos parciais e dados históricos corrigidos?
2. Há algum mecanismo de exportação oficial/convênio para aplicações próprias dos estabelecimentos, sem necessidade de homologação operacional de Order e Events?
3. Caso essas informações não estejam disponíveis em BI, qual alternativa oficialmente suportada recomendam para conciliação de vendas detalhadas com estoque, mantendo o aplicativo atual e os autorizadores das oito lojas?
4. Poderiam confirmar se existe algum caminho de homologação que permita a leitura dos detalhes sem interferir no recebimento e na gestão de pedidos feita pela integração já ativa? Se não houver, agradecemos a confirmação expressa.

O aplicativo atual está operando somente em leitura e não realiza baixas automáticas de estoque. Não solicitamos desativação ou substituição de integrações existentes. Não compartilharemos client secret ou tokens por e-mail/ticket.

Agradecemos a orientação técnica.

## Referências oficiais

- Política de homologação por categoria: https://developer.ifood.com.br/en-US/docs/getting-started/homologation/categories
- Requisitos de Order/Events: https://developer.ifood.com.br/en-US/docs/food/guides/modules/order/homologation
- Solicitação de acesso de app centralizado: https://developer.ifood.com.br/en-US/docs/getting-started/first-steps/request-access

## Regras antes de enviar

- Confirmar se o formulário do Portal é o canal apropriado e usar o próprio aplicativo `maestro-jamall` como referência.
- Não incluir segredo, token OAuth, IDs de clientes ou detalhes pessoais de pedidos.
- Se necessário para diagnosticar 403, fornecer apenas data/hora, endpoint e identificadores públicos pertinentes, e referência de bloqueio gerada pelo iFood, sem segredos.
- Guardar número do ticket e resposta em documentação permanente; não aplicar procedimentos de PDV sem aprovação específica.
