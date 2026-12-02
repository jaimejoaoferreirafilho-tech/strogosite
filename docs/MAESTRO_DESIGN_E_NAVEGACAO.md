# Maestro — direção de design e navegação
01/12/2026. Diretriz solicitada: orgânico, intuitivo, clean, futurista e visionário sem perder simplicidade. Propostas abaixo ainda sujeitas a validação visual.

## Princípio
Sofisticação por trás, simplicidade na superfície. Inteligência visível por contexto, evidência e próxima ação, não por efeitos decorativos. Identidade Maestro independente da marca comercial. Paleta inicial proposta: marfim #F7F8F5, branco #FFFFFF, grafite #182521, esmeralda #176B59, sálvia #A7B8AF. Tipografia legível, espaços generosos, ícones consistentes, contraste acessível, movimento discreto e respeitando redução de movimento. Cores semânticas nunca como único indicador.

## Navegação proposta
Visão geral (estado e prioridades), Organização (Diretores/IOs existentes), Operação (fluxos atuais), Decisões (recomendações e acompanhamento). Cadastros e configurações contextuais. Busca e atalhos quando úteis. Contexto de empresa/unidade e perfil explícito. Não exibir inteligência inexistente como ativa; separar demonstração de dados reais. Revelação progressiva de detalhes, evidências, validade temporal e histórico. Ações principais claras, confirmação proporcional ao risco, reversão quando suportada.

## Implementação
Inventariar telas, rotas, permissões, estados e fluxos reais antes de alterar. Criar protótipo navegável isolado e validar desktop/mobile com administração e lojas; preservar atalhos, tabelas compactas e requisitos existentes de visualização integral onde viáveis. Migrar por etapas com regressão de compras, estoque, OP, cargas, escalas e vendas; preservar URLs, permissões, dados, regras e integrações. Não alterar painel de homologação durante tentativa. Não criar módulos cognitivos fictícios. Não implantar redesign global antes de validar protótipo. Critérios: menos passos para tarefas frequentes, clareza de contexto, legibilidade, ausência de sobreposição e perda de estado, acessibilidade por teclado, ausência de regressões.


## 01/12/2026 — Protótipo visual orgânico
Referência visual aprovada: marfim, porcelana, areia, cobre, sálvia, grafite; contornos de 1px, ícones lineares, conexões curvas e painel integrado. Protótipo inicial bcd7335; sem dados reais.


## Aprovação visual — 01/12/2026
Identidade visual 0.1 aprovada pela usuária. Preservar delicadeza, profissionalismo, confiança, simplicidade, organicidade e linhas finas. Aumentar densidade informacional útil da primeira página sem poluição; aperfeiçoar diariamente conforme uso real. Painéis comercial, financeiro, produção, abastecimento, logística, pessoas, organização cognitiva e decisões são proposta incremental, não módulos ativos.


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


## 02/12/2026 — Panorama executivo ampliado
Commit df56eb5: oito cartões administrativos clicáveis conectados à árvore orgânica, seletor demonstrativo de unidade, valores indisponíveis explícitos. Sintaxe JS validada por compilação; teste navegador pendente. Nenhuma consulta real, alteração de acesso ou integração iFood. Próximo: integrar Analytics existente com autorização administrativa e validar demais fontes; recuperar gestor de escalas. Maestro Orders continua em revisão.


## 02/12/2026 — Regra de navegação sem rolagem
Diretriz: priorizar uma única tela por contexto, cliques e substituição de conteúdo, sem rolagem horizontal ou vertical sempre que possível. Commit df3d135: panorama em duas colunas (indicadores e árvore), detalhes Pessoas substituem árvore, prioridades e operação por atalhos, cabeçalho e menu preservados. Layout desktop dimensionado para viewport >=900x620; fallback responsivo com rolagem em telas menores para evitar conteúdo inacessível. Sintaxe JS validada; verificar dimensões reais, zoom e interações em navegador. Sem alterações em produção.


02/12/2026 — e6de517: painel orgânico único, indicadores textuais nas ramificações, sem cartões redundantes; filtros unidade e Hoje/Ontem/Semana atual/Semana passada/Mês atual/Mês passado/Acumulado Ano/Personalizado, semana segunda-domingo, períodos correntes até hoje. Transições 1,15–1,4s com desaceleração. Valores reais e filtros de consulta pendentes; sintaxe JS validada, navegador pendente. Produção intacta.


02/12/2026 — 33f4f9d: atalhos orgânicos para módulos existentes autenticados, sem alterar permissões, correção CSS de estados hidden. Atalhos levam ao módulo geral, não necessariamente à subseção. Preview sem dados reais; teste autenticado e publicação oficial pendentes. Não promover branch antiga sobre main.


- 02/12/2026 — Identidade Maestro: símbolo vetorial reconstruído a partir da primeira proposta verde/cobre, aplicado em index e operacao do preview (ee13260, f962927). Última proposta rejeitada não deve ser reutilizada. Fidelidade visual e publicação a validar; marca Casa preservada.


02/12/2026 — 8369cc8: período/unidade persistem visualmente ao navegar na árvore; painel Pessoas substitui mapa e retorno restaura visão integral; foco visível e contraste dos rótulos. Sintaxe JS compilada com sucesso. Teste navegador pendente. Agrupar mudanças sem solicitar deploy enquanto limite diário Vercel estiver esgotado. Main intacta; sem dados reais.
