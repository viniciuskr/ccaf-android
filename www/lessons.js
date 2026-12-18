// Conteúdo do plano de 30 dias para o Claude Certified Architect – Foundations (CCA-F).
// Baseado nos resumos públicos do guia oficial do exame (domínios, pesos e cenários).
window.DOMAINS = [
  { id: 1, name: "Arquitetura agêntica e orquestração", w: 27, c: "#e0115f" },
  { id: 2, name: "Claude Code: configuração e fluxos", w: 20, c: "#1f7ae0" },
  { id: 3, name: "Prompt engineering e saída estruturada", w: 20, c: "#0f9d74" },
  { id: 4, name: "Design de ferramentas e MCP", w: 18, c: "#e07a10" },
  { id: 5, name: "Contexto e confiabilidade", w: 15, c: "#7a4ce0" }
];

window.LESSONS = [
// ───────────── DOMÍNIO 1 ─────────────
{ d: 1, dom: 1, t: "O loop do agente",
  cards: [
    { h: "Como o loop funciona", p: "Você envia a conversa e as ferramentas disponíveis. Se o Claude decide usar uma ferramenta, a resposta vem com stop_reason igual a \"tool_use\" e um ou mais blocos tool_use. Seu código executa cada ferramenta, devolve os resultados como blocos tool_result na próxima mensagem do usuário e chama a API de novo." },
    { h: "Quando parar", p: "O loop termina quando stop_reason é \"end_turn\": o modelo decidiu que terminou. Esse é o sinal de controle confiável. Um limite de iterações existe só como rede de segurança contra loops infinitos, não como critério principal de parada." },
    { h: "Anti-padrões clássicos", p: "Decidir o fim do loop lendo o texto da resposta (\"procurar a palavra 'pronto'\"), parar quando aparece algum bloco de texto, ou usar um número fixo de iterações como condição normal. Todos ignoram o sinal estruturado que a API já entrega." }
  ],
  key: "Controle o loop por stop_reason: tool_use → executa e continua; end_turn → para.",
  q: [
    { q: "Seu agente às vezes para no meio da tarefa porque o código encerra o loop quando a resposta contém qualquer bloco de texto. Qual a correção?", o: ["Encerrar o loop apenas quando stop_reason for \"end_turn\"", "Aumentar o limite máximo de iterações para 50", "Pedir no system prompt que o Claude não escreva texto durante a tarefa", "Encerrar quando o texto contiver a palavra \"concluído\""], a: 0, e: "O Claude pode escrever texto junto com chamadas de ferramenta. O sinal estruturado de fim é stop_reason = end_turn." },
    { q: "Depois de executar uma ferramenta, como o resultado volta para o modelo?", o: ["Como bloco tool_result na próxima mensagem do usuário, referenciando o id do tool_use", "Como texto livre anexado ao system prompt", "Como uma nova mensagem do assistente", "Não volta: o modelo já sabe o resultado"], a: 0, e: "Cada tool_use tem um id; o tool_result correspondente vai na mensagem seguinte de papel user." },
    { q: "Qual é o papel correto de um limite máximo de iterações no loop?", o: ["Rede de segurança contra loops infinitos", "Critério principal de término", "Forma de economizar tokens em toda tarefa", "Substituto do stop_reason em produção"], a: 0, e: "O término normal vem do modelo (end_turn). O teto de iterações só protege contra falhas." },
    { q: "Uma resposta chegou com stop_reason \"tool_use\" e três blocos tool_use. O que fazer?", o: ["Executar as três ferramentas e devolver os três tool_result antes de chamar a API novamente", "Executar só a primeira e ignorar as outras", "Encerrar o loop, porque houve mais de uma chamada", "Pedir ao modelo para escolher apenas uma"], a: 0, e: "O modelo pode pedir várias ferramentas em paralelo; todas precisam de resultado na próxima mensagem." }
  ]},
{ d: 2, dom: 1, t: "Workflows ou agentes?",
  cards: [
    { h: "Workflow", p: "Caminho definido pelo seu código: encadeamento de prompts (saída de um vira entrada do próximo), roteamento (classificar e mandar para o fluxo certo) e paralelização (dividir em partes independentes ou votar). Previsível, barato e fácil de testar." },
    { h: "Agente", p: "O modelo decide os próximos passos e quais ferramentas usar. Indicado quando o número de passos não dá para prever, como investigar um bug ou pesquisar um tema aberto. Custa mais e é menos previsível." },
    { h: "Padrões intermediários", p: "Orquestrador-trabalhadores: um modelo divide a tarefa dinamicamente e delega. Avaliador-otimizador: um gera, outro critica, repete até atingir o critério. Regra geral: comece pelo mais simples que resolve e só aumente a autonomia quando ela trouxer ganho mensurável." }
  ],
  key: "Use o padrão mais simples que resolve; agentes só quando os passos não são previsíveis.",
  q: [
    { q: "Você precisa revisar contratos sempre na mesma ordem: extrair cláusulas, checar riscos e gerar resumo. Qual abordagem é mais adequada?", o: ["Encadeamento de prompts fixo (workflow)", "Agente autônomo com 15 ferramentas", "Sistema multiagente com coordenador", "Avaliador-otimizador sem critério definido"], a: 0, e: "Passos conhecidos e estáveis pedem um pipeline fixo: mais barato e previsível." },
    { q: "Tickets chegam misturados (cobrança, técnico, cancelamento) e cada tipo tem um fluxo diferente. Qual padrão se encaixa?", o: ["Roteamento", "Paralelização por votação", "Avaliador-otimizador", "Loop agêntico único com todas as instruções"], a: 0, e: "Classificar a entrada e despachar para um fluxo especializado é o padrão de roteamento." },
    { q: "Quando o padrão avaliador-otimizador faz mais sentido?", o: ["Quando existe um critério claro de qualidade e iterar melhora o resultado", "Quando a tarefa tem um único passo trivial", "Quando não há como avaliar a saída", "Sempre que latência for a prioridade"], a: 0, e: "Sem critério de avaliação o ciclo não converge; com ele, a crítica iterativa agrega." },
    { q: "Qual é o principal custo de dar mais autonomia ao modelo?", o: ["Menos previsibilidade, mais latência e mais custo", "Perda total da capacidade de usar ferramentas", "Impossibilidade de usar system prompt", "Nenhum: autonomia é sempre melhor"], a: 0, e: "Autonomia troca previsibilidade e custo por flexibilidade. Só vale quando a flexibilidade é necessária." }
  ]},
{ d: 3, dom: 1, t: "Multiagentes: hub-and-spoke",
  cards: [
    { h: "Coordenador no centro", p: "No modelo hub-and-spoke um agente coordenador recebe a tarefa, decide o que delegar, chama subagentes especializados (busca, análise, síntese) e junta os resultados. Subagentes falam com o coordenador, não entre si." },
    { h: "Contexto não é herdado", p: "Um subagente começa com contexto limpo. Ele não vê a conversa do coordenador nem o que outros subagentes descobriram. Tudo o que ele precisa (objetivo, restrições, achados anteriores, formato de saída) tem de ir explicitamente no prompt da delegação." },
    { h: "Por que usar", p: "Isolar contexto: cada subagente trabalha numa fatia e devolve só o resumo relevante, sem poluir o contexto do coordenador. Também permite paralelizar partes independentes e dar a cada subagente só as ferramentas do seu papel." }
  ],
  key: "Subagentes não herdam contexto: passe tudo que importa no prompt da delegação.",
  q: [
    { q: "O subagente de síntese produz um relatório que ignora as fontes que o subagente de busca encontrou. Causa mais provável?", o: ["O coordenador não passou os achados da busca no prompt do subagente de síntese", "O subagente de síntese tem temperatura alta demais", "Faltou um limite de iterações", "O modelo do subagente é pequeno demais"], a: 0, e: "Subagentes não compartilham memória. O coordenador precisa repassar explicitamente os resultados." },
    { q: "Em hub-and-spoke, como dois subagentes trocam informação?", o: ["Pelo coordenador, que recebe o resultado de um e repassa ao outro", "Diretamente, por um canal compartilhado", "Lendo o histórico do coordenador", "Não trocam informação em hipótese alguma"], a: 0, e: "Toda comunicação passa pelo hub, o que mantém controle e rastreabilidade." },
    { q: "Qual é um benefício central de delegar exploração verbosa a um subagente?", o: ["Manter o contexto do coordenador enxuto, recebendo só um resumo", "Eliminar a necessidade de ferramentas", "Garantir respostas determinísticas", "Reduzir o número de tokens de saída a zero"], a: 0, e: "O subagente absorve o ruído da exploração e devolve só o que importa." },
    { q: "O que deve constar no prompt ao delegar para um subagente?", o: ["Objetivo, contexto relevante já descoberto, restrições e formato de retorno esperado", "Apenas o nome da tarefa, para economizar tokens", "O histórico completo da conversa sem filtro, sempre", "Somente a lista de ferramentas"], a: 0, e: "Delegação boa é autossuficiente e diz o que devolver, sem despejar ruído desnecessário." }
  ]},
{ d: 4, dom: 1, t: "Criando subagentes no Agent SDK",
  cards: [
    { h: "A ferramenta de delegação", p: "No Claude Agent SDK, o coordenador cria subagentes chamando a ferramenta de tarefa (Task). Para isso ela precisa estar entre as ferramentas permitidas do coordenador. Cada subagente é descrito por uma definição com descrição, prompt e lista de ferramentas." },
    { h: "Descrição importa", p: "O coordenador escolhe qual subagente chamar pela descrição dele, do mesmo jeito que escolhe ferramentas. Descrições vagas ou sobrepostas levam a delegações erradas." },
    { h: "Paralelismo", p: "Para rodar subagentes em paralelo, o coordenador emite várias chamadas de tarefa na mesma resposta, em vez de uma por turno. Partes dependentes continuam sequenciais: só paralelize o que é realmente independente." }
  ],
  key: "Coordenador precisa da ferramenta Task liberada; várias chamadas na mesma resposta = paralelo.",
  q: [
    { q: "O coordenador nunca cria subagentes, mesmo com definições corretas. O que verificar primeiro?", o: ["Se a ferramenta de tarefa (Task) está nas ferramentas permitidas do coordenador", "Se o subagente tem temperatura zero", "Se o system prompt está em inglês", "Se há um arquivo CLAUDE.md na raiz"], a: 0, e: "Sem permissão para a ferramenta de delegação, o coordenador não consegue criar subagentes." },
    { q: "Três buscas independentes estão rodando uma após a outra e o tempo total está alto. Como paralelizar?", o: ["Fazer o coordenador emitir as três chamadas de tarefa na mesma resposta", "Criar três coordenadores separados", "Juntar as três buscas num único prompt gigante", "Aumentar o max_tokens"], a: 0, e: "Múltiplos tool_use numa só resposta são executados em paralelo." },
    { q: "Como o coordenador decide qual subagente usar?", o: ["Pela descrição de cada subagente", "Pela ordem alfabética dos nomes", "Aleatoriamente", "Sempre pelo primeiro da lista"], a: 0, e: "Descrições funcionam como as de ferramentas: são o principal sinal de seleção." },
    { q: "Qual conjunto de ferramentas um subagente de análise deve receber?", o: ["Só as necessárias para o seu papel", "Todas as ferramentas do sistema, por garantia", "Nenhuma ferramenta", "As mesmas do coordenador, sempre"], a: 0, e: "Ferramentas restritas ao papel melhoram a seleção e reduzem ações indevidas." }
  ]},
{ d: 5, dom: 1, t: "Decomposição de tarefas",
  cards: [
    { h: "Fixa ou dinâmica", p: "Decomposição fixa: o pipeline já define as etapas (bom para tarefas repetitivas e conhecidas). Decomposição dinâmica: o coordenador analisa o pedido e decide as subtarefas (bom para pesquisa aberta, em que o escopo só fica claro durante o trabalho)." },
    { h: "Lacunas de cobertura", p: "Um erro típico é o coordenador decompor de forma estreita demais. Pedido: \"impacto da IA nas indústrias criativas\". Subtarefas geradas: só artes visuais. Música, escrita e cinema ficam de fora e o relatório final parece completo, mas não é." },
    { h: "Como evitar", p: "Peça ao coordenador para listar explicitamente as dimensões do tema antes de delegar, revise a cobertura depois da síntese e permita que ele crie novas subtarefas quando descobrir áreas não previstas." }
  ],
  key: "Relatório com lacunas costuma vir de decomposição estreita no coordenador, não dos subagentes.",
  q: [
    { q: "Um relatório sobre IA nas indústrias criativas cobre só artes visuais, apesar de cada subagente ter feito bem sua parte. Onde está a falha?", o: ["Na decomposição do coordenador, que gerou subtarefas estreitas demais", "No subagente de síntese, que escreveu mal", "Na ferramenta de busca, que retornou poucos resultados", "No limite de tokens de saída"], a: 0, e: "Se cada parte foi bem feita e o todo ficou incompleto, o recorte inicial foi o problema." },
    { q: "Para uma auditoria mensal com sempre as mesmas etapas, qual decomposição usar?", o: ["Fixa, definida no pipeline", "Dinâmica, decidida pelo modelo a cada execução", "Nenhuma: um único prompt", "Aleatória, para variar"], a: 0, e: "Etapas conhecidas e estáveis ficam mais baratas e previsíveis num pipeline fixo." },
    { q: "Qual prática ajuda a reduzir lacunas de cobertura?", o: ["Pedir ao coordenador que liste as dimensões do tema antes de delegar e revisar a cobertura no fim", "Usar sempre um único subagente", "Reduzir o número de fontes", "Remover a etapa de síntese"], a: 0, e: "Explicitar o escopo e checar cobertura torna as lacunas visíveis." },
    { q: "Durante a pesquisa, o coordenador descobre um subtema relevante não previsto. O comportamento ideal é:", o: ["Criar uma nova subtarefa para cobri-lo", "Ignorar, pois o plano já estava fechado", "Encerrar tudo e recomeçar", "Pedir ao usuário que reescreva a pergunta"], a: 0, e: "Decomposição dinâmica permite adaptar o plano conforme surgem descobertas." }
  ]},
{ d: 6, dom: 1, t: "Hooks: regras determinísticas",
  cards: [
    { h: "Prompt é probabilístico", p: "Uma instrução no system prompt (\"nunca reembolse mais de US$ 500\") é seguida na maioria das vezes, mas não sempre. Para regras de negócio que não podem falhar, isso não basta." },
    { h: "Hooks são código", p: "Hooks do Agent SDK e do Claude Code rodam em pontos do ciclo de vida. PreToolUse roda antes da ferramenta: pode bloquear ou redirecionar a chamada (ex.: reembolso acima do limite vai para aprovação humana). PostToolUse roda depois: pode normalizar ou filtrar o resultado antes de o modelo ver." },
    { h: "Usos típicos", p: "Barrar ações perigosas, aplicar limites financeiros, converter formatos heterogêneos (datas, códigos de status) num padrão único, registrar auditoria. Regra prática: se a violação tem custo alto, garanta com hook, não com prompt." }
  ],
  key: "Regra que não pode falhar → hook (código). Preferência → prompt.",
  q: [
    { q: "Mesmo com instrução clara no prompt, o agente às vezes aprova reembolsos acima de US$ 500. Qual é a solução mais confiável?", o: ["Um hook PreToolUse que intercepta reembolsos acima do limite e encaminha para revisão humana", "Repetir a instrução três vezes no prompt em maiúsculas", "Adicionar exemplos few-shot de recusa", "Baixar a temperatura para zero"], a: 0, e: "Hooks aplicam a regra de forma determinística; prompts não garantem conformidade." },
    { q: "Ferramentas diferentes retornam datas em formatos distintos e isso confunde o agente. Onde normalizar?", o: ["Num hook PostToolUse, antes do resultado chegar ao modelo", "No system prompt, pedindo atenção às datas", "Num hook PreToolUse", "Na mensagem final ao usuário"], a: 0, e: "PostToolUse transforma o resultado da ferramenta antes de o modelo processá-lo." },
    { q: "Qual afirmação sobre instruções no system prompt é correta?", o: ["Aumentam a probabilidade de conformidade, mas não a garantem", "Garantem 100% de conformidade", "São ignoradas quando há ferramentas", "Têm o mesmo efeito de um hook"], a: 0, e: "O comportamento guiado por prompt é probabilístico." },
    { q: "Em que momento roda um hook PreToolUse?", o: ["Antes da execução da ferramenta, podendo bloqueá-la", "Depois que a ferramenta retorna", "Só no início da sessão", "Só quando a sessão termina"], a: 0, e: "PreToolUse é o ponto para validar e barrar chamadas." }
  ]},
{ d: 7, dom: 1, t: "Pré-requisitos e portões",
  cards: [
    { h: "Ordem obrigatória", p: "Alguns fluxos exigem etapas em ordem: verificar a identidade do cliente antes de mexer em pedidos, confirmar o pedido antes de reembolsar. Se o agente pular uma etapa, o resultado é incorreto ou inseguro." },
    { h: "Portão programático", p: "A forma robusta é bloquear no código: a ferramenta de reembolso recusa a chamada (ou um hook a barra) se a verificação de identidade não aconteceu nesta sessão. O erro retornado explica o que falta, e o modelo se corrige." },
    { h: "Prompt como complemento", p: "Descrever a sequência no prompt ajuda o modelo a acertar de primeira, mas a garantia vem do portão. Bom design combina os dois: prompt para orientar, código para impedir." }
  ],
  key: "Pré-requisito crítico é garantido por portão no código; o prompt só orienta.",
  q: [
    { q: "O agente de suporte às vezes consulta pedidos sem antes verificar a identidade do cliente. Melhor correção?", o: ["Fazer a ferramenta de pedidos recusar chamadas até a verificação ter ocorrido na sessão", "Adicionar \"verifique sempre a identidade\" no prompt", "Remover a ferramenta de verificação", "Aumentar o contexto do modelo"], a: 0, e: "Um portão programático torna impossível pular a etapa." },
    { q: "Quando o portão bloqueia uma chamada, o que a ferramenta deve retornar?", o: ["Um erro claro dizendo qual pré-requisito falta", "Um resultado vazio como se tudo estivesse certo", "Nada, encerrando a sessão", "Uma exceção não tratada"], a: 0, e: "Erro explicativo permite ao modelo executar a etapa que faltou e tentar de novo." },
    { q: "Qual é o papel do prompt em fluxos com pré-requisitos?", o: ["Orientar a sequência para que o modelo acerte de primeira", "Garantir a ordem sozinho", "Nenhum: deve ser removido", "Substituir os portões"], a: 0, e: "Prompt e portão se complementam: um orienta, o outro garante." },
    { q: "Qual cenário mais justifica um portão programático?", o: ["Pular a etapa causa dano financeiro ou de segurança", "A etapa é uma preferência de estilo", "A etapa é opcional", "O usuário prefere respostas curtas"], a: 0, e: "Quanto maior o custo da violação, mais a regra deve ser imposta por código." }
  ]},
{ d: 8, dom: 1, t: "Sessões: retomar, bifurcar ou recomeçar",
  cards: [
    { h: "Retomar", p: "Retomar uma sessão (ex.: claude --resume) recupera o histórico para continuar uma investigação. Faz sentido quando o contexto anterior ainda é válido e útil." },
    { h: "Bifurcar", p: "Bifurcar (fork) cria um ramo a partir de um ponto da sessão. Útil para explorar duas abordagens a partir da mesma base de análise sem que uma contamine a outra." },
    { h: "Recomeçar com resumo", p: "Se os arquivos mudaram muito ou os resultados de ferramentas antigos ficaram obsoletos, retomar pode levar o modelo a raciocinar sobre dados velhos. Melhor iniciar uma sessão nova com um resumo dos achados relevantes. Ao retomar após mudanças pontuais, informe ao modelo o que mudou." }
  ],
  key: "Contexto válido → retome. Duas hipóteses → bifurque. Contexto obsoleto → nova sessão com resumo.",
  q: [
    { q: "Você quer comparar duas estratégias de refatoração partindo da mesma análise do código. O que fazer?", o: ["Bifurcar a sessão e explorar cada estratégia num ramo", "Testar as duas na mesma sessão, uma após a outra", "Começar duas sessões do zero sem a análise", "Retomar a sessão e pedir as duas ao mesmo tempo"], a: 0, e: "O fork preserva a base comum e isola as explorações." },
    { q: "Desde a última sessão, metade dos arquivos analisados foi reescrita. Qual a melhor escolha?", o: ["Nova sessão com um resumo dos achados ainda válidos", "Retomar a sessão antiga sem avisar nada", "Retomar e confiar nos resultados antigos de ferramentas", "Bifurcar a sessão antiga"], a: 0, e: "Resultados de ferramentas antigos ficaram obsoletos; recomeçar com resumo evita raciocínio sobre dados velhos." },
    { q: "Você retoma uma sessão após alterar um único arquivo. Boa prática?", o: ["Informar ao modelo qual arquivo mudou para que ele releia", "Não dizer nada", "Apagar a sessão", "Recomeçar do zero obrigatoriamente"], a: 0, e: "Contar o que mudou permite atualizar só o necessário." },
    { q: "Quando retomar uma sessão é a melhor opção?", o: ["Quando o contexto anterior continua válido e útil", "Sempre, independentemente de mudanças", "Nunca, pois sessões antigas são sempre ruins", "Somente em CI/CD"], a: 0, e: "Retomar economiza trabalho quando o histórico ainda reflete a realidade." }
  ]},
// ───────────── DOMÍNIO 2 ─────────────
{ d: 9, dom: 2, t: "Hierarquia do CLAUDE.md",
  cards: [
    { h: "Três níveis", p: "Usuário: ~/.claude/CLAUDE.md vale para todos os seus projetos e não vai para o controle de versão. Projeto: CLAUDE.md na raiz (ou .claude/CLAUDE.md), compartilhado com o time via git. Diretório: CLAUDE.md em subpastas, carregado quando o Claude trabalha ali." },
    { h: "Problema clássico", p: "Um dev novo não recebe as convenções do time. Motivo comum: as regras estão no CLAUDE.md de usuário de outra pessoa, e não no do projeto. Convenção do time vai no nível de projeto." },
    { h: "Organização", p: "Use @import para puxar arquivos (ex.: @docs/testing.md) e manter o CLAUDE.md enxuto. O comando /memory mostra quais arquivos de memória estão carregados, útil para depurar comportamento inconsistente." }
  ],
  key: "Padrão do time → CLAUDE.md do projeto (versionado). Preferência pessoal → nível de usuário.",
  q: [
    { q: "Um novo membro do time diz que o Claude Code não segue o padrão de testes que os colegas veem. Causa mais provável?", o: ["As regras estão no CLAUDE.md de usuário dos colegas, não no do projeto", "O novo membro usa um modelo diferente", "Falta um hook PostToolUse", "O repositório é grande demais"], a: 0, e: "O arquivo de usuário não é compartilhado. Padrões do time devem estar no nível do projeto." },
    { q: "Onde colocar uma preferência pessoal, como \"responda em português\", sem afetar o time?", o: ["~/.claude/CLAUDE.md", "CLAUDE.md na raiz do projeto", ".mcp.json", "Em cada subdiretório"], a: 0, e: "O nível de usuário vale só para você." },
    { q: "Como verificar quais arquivos de memória estão carregados?", o: ["Com o comando /memory", "Lendo o .gitignore", "Com --output-format json", "Abrindo o settings.json do VS Code"], a: 0, e: "/memory lista e permite editar os arquivos de memória em uso." },
    { q: "Seu CLAUDE.md está enorme e difícil de manter. Uma boa estratégia é:", o: ["Separar em arquivos temáticos e referenciá-los com @import", "Apagar metade das regras", "Mover tudo para o nível de usuário", "Duplicar o conteúdo em cada pasta"], a: 0, e: "@import modulariza sem perder o carregamento." }
  ]},
{ d: 10, dom: 2, t: "Regras por caminho (.claude/rules)",
  cards: [
    { h: "O que são", p: "Arquivos em .claude/rules/ com frontmatter YAML contendo paths com padrões glob. A regra só entra no contexto quando o Claude mexe em arquivos que batem com o padrão, por exemplo paths: [\"**/*.test.tsx\"]." },
    { h: "Melhor que CLAUDE.md por pasta quando...", p: "...a convenção acompanha um tipo de arquivo espalhado pelo repositório. Testes ficam ao lado do código em dezenas de pastas: um CLAUDE.md por pasta seria duplicação. Uma regra com glob cobre todos." },
    { h: "Benefício de contexto", p: "Como só carregam quando relevantes, regras por caminho mantêm o contexto limpo. Convenções de migração de banco não ocupam espaço enquanto você edita CSS." }
  ],
  key: "Convenção ligada a tipo de arquivo espalhado → .claude/rules com glob em paths.",
  q: [
    { q: "Arquivos de teste ficam ao lado do código em mais de 50 pastas e seguem a mesma convenção. Como aplicar?", o: ["Uma regra em .claude/rules/ com paths: [\"**/*.test.*\"]", "Um CLAUDE.md em cada uma das 50 pastas", "Colocar tudo no CLAUDE.md de usuário", "Um hook PreToolUse por pasta"], a: 0, e: "Regras com glob cobrem arquivos espalhados sem duplicação." },
    { q: "Qual é a vantagem de contexto das regras por caminho?", o: ["Só são carregadas quando arquivos correspondentes estão em jogo", "Ficam sempre carregadas, garantindo prioridade", "Substituem o system prompt", "Desativam o CLAUDE.md"], a: 0, e: "Carregamento condicional reduz ruído no contexto." },
    { q: "Onde se define a quais arquivos uma regra se aplica?", o: ["No campo paths do frontmatter YAML do arquivo de regra", "No nome da pasta do projeto", "No .gitignore", "No arquivo .mcp.json"], a: 0, e: "O frontmatter com paths e globs define o escopo." },
    { q: "Quando um CLAUDE.md de subdiretório é preferível a uma regra por caminho?", o: ["Quando a convenção vale para um módulo inteiro concentrado numa pasta", "Quando os arquivos estão espalhados pelo repositório", "Nunca", "Quando a regra é pessoal"], a: 0, e: "Pasta coesa → CLAUDE.md local. Tipo de arquivo espalhado → regra com glob." }
  ]},
{ d: 11, dom: 2, t: "Slash commands e Skills",
  cards: [
    { h: "Comandos personalizados", p: "Arquivos em .claude/commands/ viram comandos do projeto, compartilhados via git com todo o time. Em ~/.claude/commands/ ficam os comandos pessoais. Um comando é um prompt reutilizável disparado por /nome." },
    { h: "Skills", p: "Uma skill fica em .claude/skills/<nome>/SKILL.md, com frontmatter. A description diz quando usar; allowed-tools restringe as ferramentas; context: fork roda a skill num subagente isolado, sem poluir a conversa principal com saída verbosa." },
    { h: "Skill ou CLAUDE.md?", p: "CLAUDE.md está sempre carregado: use para padrões universais. Skills carregam sob demanda: use para fluxos específicos (gerar changelog, auditar dependências). Isso mantém o contexto base pequeno." }
  ],
  key: "Comando do time → .claude/commands. Fluxo sob demanda → skill; context: fork isola saída verbosa.",
  q: [
    { q: "Você quer que todo o time tenha o comando /review-pr. Onde criá-lo?", o: [".claude/commands/ no repositório", "~/.claude/commands/", "No CLAUDE.md de usuário", "Em .mcp.json"], a: 0, e: "A pasta do projeto é versionada e chega a todos." },
    { q: "Uma skill de análise de dependências gera muita saída que polui a conversa. O que configurar?", o: ["context: fork no frontmatter, para rodar num subagente isolado", "Aumentar a janela de contexto", "Mover a skill para o CLAUDE.md", "Remover a description"], a: 0, e: "context: fork isola a execução e devolve só o resultado." },
    { q: "Como impedir que uma skill execute comandos de shell?", o: ["Restringir allowed-tools no frontmatter", "Pedir no texto da skill para não usar shell", "Renomear a skill", "Colocá-la no nível de usuário"], a: 0, e: "allowed-tools limita as ferramentas de forma explícita." },
    { q: "Qual conteúdo pertence ao CLAUDE.md, e não a uma skill?", o: ["Padrões que valem para praticamente toda tarefa no projeto", "Um fluxo de release usado uma vez por mês", "Um procedimento longo de migração", "Um gerador de relatório raro"], a: 0, e: "CLAUDE.md é sempre carregado; ideal para regras universais." }
  ]},
{ d: 12, dom: 2, t: "Plan mode ou execução direta",
  cards: [
    { h: "Quando planejar", p: "Plan mode é indicado para mudanças grandes ou arquiteturais, que tocam muitos arquivos, têm várias abordagens possíveis ou exigem entender bem o código antes. O Claude investiga e propõe um plano antes de editar." },
    { h: "Quando executar direto", p: "Mudança clara e bem delimitada (corrigir um bug com stack trace evidente, renomear uma função num arquivo) não precisa de plano. Planejar aí só adiciona latência." },
    { h: "Explore em subagente", p: "Na fase de descoberta, delegar a exploração a um subagente evita encher o contexto principal com saída de buscas e leituras, deixando espaço para a implementação." }
  ],
  key: "Grande, ambíguo ou multiarquivo → plan mode. Pequeno e claro → direto.",
  q: [
    { q: "Migrar a autenticação de sessões para JWT em 40 arquivos. Qual modo?", o: ["Plan mode", "Execução direta, arquivo por arquivo", "Pedir ao Claude para começar editando o primeiro arquivo que achar", "Batch API"], a: 0, e: "Mudança arquitetural e multiarquivo se beneficia de planejamento." },
    { q: "Corrigir um erro de digitação numa mensagem de log. Qual modo?", o: ["Execução direta", "Plan mode com revisão completa", "Sistema multiagente", "Nova skill dedicada"], a: 0, e: "Tarefa trivial e delimitada: planejar só adiciona atraso." },
    { q: "A fase de descoberta está consumindo o contexto com dezenas de leituras de arquivo. O que ajuda?", o: ["Delegar a exploração a um subagente que devolve um resumo", "Desligar o plan mode", "Ler todos os arquivos de uma vez", "Aumentar o max_tokens de saída"], a: 0, e: "Subagente de exploração protege o contexto principal." },
    { q: "Qual sinal indica que vale usar plan mode?", o: ["Há várias abordagens razoáveis e a escolha afeta muitos arquivos", "A mudança tem uma linha", "O stack trace aponta a linha exata", "O usuário pediu resposta curta"], a: 0, e: "Ambiguidade e impacto amplo pedem plano antes da ação." }
  ]},
{ d: 13, dom: 2, t: "Refinamento iterativo",
  cards: [
    { h: "Exemplos concretos", p: "Descrições em prosa geram interpretações diferentes. Exemplos de entrada e saída esperada (\"dado X, quero Y\") resolvem ambiguidade mais rápido do que reescrever a explicação." },
    { h: "Testes como alvo", p: "Escrever os testes antes e pedir ao Claude para iterar até passarem dá um critério objetivo de pronto. Ao reportar falhas, cole a saída real do teste." },
    { h: "Entrevista e agrupamento", p: "Para requisitos vagos, peça ao Claude que faça perguntas antes de implementar (padrão de entrevista). Problemas que interagem entre si devem ir numa única mensagem; problemas independentes podem ser tratados um de cada vez." }
  ],
  key: "Exemplos entrada→saída e testes dão alvo objetivo; problemas interligados vão juntos.",
  q: [
    { q: "Você explicou três vezes em prosa o formato de saída e o Claude continua errando. Próximo passo?", o: ["Dar 2 ou 3 exemplos concretos de entrada e saída esperada", "Explicar de novo com mais adjetivos", "Trocar para plan mode", "Reiniciar o computador"], a: 0, e: "Exemplos concretos eliminam ambiguidade que a prosa não resolve." },
    { q: "Três bugs relatados afetam a mesma função e a correção de um muda os outros. Como pedir?", o: ["Numa única mensagem, descrevendo os três juntos", "Um por vez, em mensagens separadas", "Só o mais grave", "Em três sessões diferentes"], a: 0, e: "Problemas que interagem precisam ser considerados juntos." },
    { q: "Os requisitos de uma feature estão vagos. Boa abordagem?", o: ["Pedir que o Claude faça perguntas de esclarecimento antes de implementar", "Pedir que implemente qualquer coisa e ajustar depois", "Escrever o código você mesmo", "Usar a Batch API"], a: 0, e: "O padrão de entrevista revela suposições antes de gastar esforço." },
    { q: "Qual é a vantagem de escrever testes antes de pedir a implementação?", o: ["Dá um critério objetivo para saber quando terminou", "Dispensa revisão humana para sempre", "Reduz o custo do modelo a zero", "Evita o uso de ferramentas"], a: 0, e: "Testes transformam \"está bom?\" em passa ou falha." }
  ]},
{ d: 14, dom: 2, t: "Claude Code em CI/CD",
  cards: [
    { h: "Modo não interativo", p: "Em pipelines, use claude -p (print): executa o prompt e sai, sem esperar entrada. Com --output-format json a saída é estruturada e fácil de transformar em comentários de PR." },
    { h: "Isolamento de sessão", p: "A revisão deve rodar numa instância independente, não na mesma sessão que gerou o código. A sessão geradora carrega o raciocínio que levou ao código e tende a não questioná-lo." },
    { h: "Menos ruído", p: "Para não repetir comentários em cada push, passe ao revisor os achados de revisões anteriores e peça só problemas novos ou não resolvidos. Padrões de teste e critérios ficam no CLAUDE.md do projeto, que o CI também lê." }
  ],
  key: "CI: claude -p + --output-format json, revisor em sessão independente, contexto de revisões anteriores.",
  q: [
    { q: "O job de CI trava esperando entrada. O que falta?", o: ["Rodar com a flag -p (modo não interativo)", "Adicionar --resume", "Aumentar o timeout do job", "Instalar uma skill de CI"], a: 0, e: "-p executa e encerra sem interação." },
    { q: "Você quer transformar a saída da revisão em comentários inline no PR. Qual flag ajuda?", o: ["--output-format json", "--verbose", "--resume", "--no-color"], a: 0, e: "JSON estruturado é fácil de mapear para comentários." },
    { q: "A mesma sessão gera o código e depois o revisa, e quase nunca encontra problemas. Por quê?", o: ["Ela carrega o raciocínio que produziu o código e tende a confirmá-lo", "Sessões não podem ler código", "Falta temperatura alta", "O modelo não suporta revisão"], a: 0, e: "Uma instância independente revisa sem esse viés." },
    { q: "A cada push, o revisor repete os mesmos comentários já feitos. Correção?", o: ["Passar os achados anteriores e pedir apenas problemas novos ou não resolvidos", "Desativar a revisão nos pushes seguintes", "Trocar o modelo", "Apagar os comentários antigos"], a: 0, e: "Contexto das revisões anteriores evita duplicação." }
  ]},
// ───────────── DOMÍNIO 3 ─────────────
{ d: 15, dom: 3, t: "Critérios explícitos",
  cards: [
    { h: "Vago não funciona", p: "Instruções como \"seja conservador\" ou \"só aponte problemas importantes\" deixam o critério para o modelo adivinhar. O resultado varia e gera falsos positivos." },
    { h: "Categórico funciona", p: "Troque por regras verificáveis: \"aponte um comentário apenas quando o comportamento descrito contradiz o código\". Diga o que reportar, o que ignorar e por quê." },
    { h: "Falso positivo custa confiança", p: "Se uma categoria gera muitos alarmes falsos, os devs passam a ignorar todas. Desative temporariamente a categoria ruidosa enquanto melhora seu critério, preservando a credibilidade das demais." }
  ],
  key: "Troque adjetivos (\"conservador\") por regras verificáveis do que reportar e ignorar.",
  q: [
    { q: "O revisor automático aponta muitos comentários de código \"desatualizados\" que estão corretos. Melhor ajuste no prompt?", o: ["\"Aponte só quando o comportamento descrito no comentário contradiz o código\"", "\"Seja mais conservador\"", "\"Só aponte problemas importantes\"", "\"Tenha muito cuidado\""], a: 0, e: "Um critério verificável elimina a ambiguidade que gera falsos positivos." },
    { q: "Uma categoria de alertas tem taxa altíssima de falso positivo e o time começou a ignorar tudo. Ação imediata?", o: ["Desativar temporariamente essa categoria enquanto refina o critério", "Manter tudo e pedir ao time para ler com atenção", "Dobrar o número de alertas", "Remover todas as categorias"], a: 0, e: "Isolar a fonte de ruído recupera a confiança nas outras categorias." },
    { q: "Por que \"seja conservador\" é uma instrução fraca?", o: ["Não define o que conta como problema", "É longa demais", "O modelo não entende português", "Aumenta o custo de tokens"], a: 0, e: "Sem critério, cada execução interpreta de um jeito." },
    { q: "Um bom critério de revisão inclui:", o: ["O que reportar, o que ignorar e o motivo", "Apenas uma lista de adjetivos", "Só exemplos negativos", "Um limite de palavras"], a: 0, e: "Explicitar inclusão, exclusão e razão orienta casos de fronteira." }
  ]},
{ d: 16, dom: 3, t: "Few-shot para casos ambíguos",
  cards: [
    { h: "O que é", p: "Few-shot é incluir exemplos de entrada e saída no prompt. Poucos exemplos bem escolhidos (2 a 4) costumam valer mais do que parágrafos de instrução." },
    { h: "Escolha os difíceis", p: "Exemplos óbvios ensinam pouco. Os melhores mostram casos de fronteira, onde o modelo erra, e incluem o raciocínio de por que a decisão foi aquela." },
    { h: "Outros ganhos", p: "Exemplos estabilizam o formato da saída e, em extração, mostram como tratar dados ausentes (retornar null em vez de inventar), reduzindo alucinação." }
  ],
  key: "2–4 exemplos de casos de fronteira, com o raciocínio, valem mais que instrução longa.",
  q: [
    { q: "O classificador erra sempre nos mesmos tipos de ticket ambíguo. Qual melhoria tende a ter mais efeito?", o: ["Adicionar exemplos few-shot desses casos ambíguos com o raciocínio da decisão", "Adicionar dez exemplos fáceis", "Reescrever a instrução com mais ênfase", "Aumentar a temperatura"], a: 0, e: "Exemplos de fronteira ensinam exatamente onde o modelo erra." },
    { q: "A saída às vezes vem em formatos diferentes. O que ajuda a estabilizar?", o: ["Exemplos few-shot mostrando o formato exato", "Pedir \"formate bem\"", "Diminuir o max_tokens", "Usar só perguntas abertas"], a: 0, e: "Exemplos fixam a estrutura esperada." },
    { q: "Em extração, como few-shot ajuda a reduzir invenção de dados?", o: ["Mostrando exemplos em que o campo ausente vira null", "Mostrando só documentos completos", "Pedindo para nunca deixar campos vazios", "Removendo o schema"], a: 0, e: "Ver o tratamento de ausência ensina a não preencher com chute." },
    { q: "Quantos exemplos costumam bastar para guiar um caso ambíguo?", o: ["Poucos e bem escolhidos, por volta de 2 a 4", "Pelo menos 100", "Nenhum", "Um por palavra do prompt"], a: 0, e: "Qualidade e diversidade importam mais que quantidade." }
  ]},
{ d: 17, dom: 3, t: "Saída estruturada com tool_use",
  cards: [
    { h: "Schema como contrato", p: "Definir uma ferramenta com input_schema em JSON Schema e fazer o Claude chamá-la é a forma confiável de obter JSON válido. Elimina erros de sintaxe, mas não erros de conteúdo: o valor pode estar errado mesmo com o formato certo." },
    { h: "tool_choice", p: "\"auto\": o modelo decide se usa ferramenta. \"any\": precisa usar alguma. {\"type\": \"tool\", \"name\": \"x\"}: força uma ferramenta específica, ideal quando você sempre quer aquela extração." },
    { h: "Desenho do schema", p: "Campos que podem não existir no documento devem ser opcionais ou aceitar null; campo obrigatório empurra o modelo a inventar. Para categorias, use enum com uma opção \"outro\" mais um campo de detalhe, ou \"incerto\"." }
  ],
  key: "tool_use + schema garante formato, não verdade. Campo que pode faltar → nullable.",
  q: [
    { q: "O extrator preenche data_de_vencimento com datas inventadas quando o documento não tem esse dado. Melhor correção?", o: ["Tornar o campo nullable/opcional no schema", "Pedir \"não invente\" em maiúsculas", "Aumentar a temperatura", "Remover o schema"], a: 0, e: "Campo obrigatório pressiona o modelo a produzir um valor; nullable permite admitir ausência." },
    { q: "Você precisa que toda resposta passe pela ferramenta extrair_fatura. Qual tool_choice?", o: ["{\"type\": \"tool\", \"name\": \"extrair_fatura\"}", "\"auto\"", "\"none\"", "Não definir tool_choice"], a: 0, e: "Forçar a ferramenta garante a extração em toda chamada." },
    { q: "Com tool_use e JSON Schema, que tipo de erro continua possível?", o: ["Erros semânticos, como valor no campo errado ou cálculo incorreto", "JSON malformado", "Chaves sem aspas", "Vírgula sobrando"], a: 0, e: "O schema resolve a sintaxe; a correção do conteúdo exige validação." },
    { q: "Documentos trazem categorias que nem sempre cabem no enum. Como desenhar o campo?", o: ["Enum com a opção \"outro\" e um campo de detalhe", "Enum fechado sem alternativa", "Texto livre sem validação", "Remover o campo"], a: 0, e: "\"outro\" + detalhe evita forçar uma categoria errada e preserva a informação." }
  ]},
{ d: 18, dom: 3, t: "Validação e retry",
  cards: [
    { h: "Loop de correção", p: "Valide a saída no código (regras de negócio, somas, formatos). Se falhar, reenvie ao modelo o documento original, a extração que falhou e o erro específico encontrado. Feedback preciso corrige muito mais do que \"tente de novo\"." },
    { h: "Quando retry não adianta", p: "Se a informação simplesmente não está no documento, repetir não vai fazê-la aparecer, só aumenta a chance de invenção. Nesse caso, aceite null ou mande para revisão humana." },
    { h: "Autoverificação embutida", p: "Peça campos que permitem checagem: por exemplo, total_calculado (soma dos itens) ao lado de total_declarado, e uma flag de conflito. Discrepâncias ficam visíveis e acionáveis." }
  ],
  key: "Retry com documento + saída + erro específico. Dado ausente não se resolve com retry.",
  q: [
    { q: "A validação detecta que a soma dos itens não bate com o total. O que enviar no retry?", o: ["Documento original, extração anterior e a discrepância encontrada", "Só \"tente novamente\"", "Apenas o total correto", "Um prompt totalmente novo sem contexto"], a: 0, e: "Contexto e erro específico permitem ao modelo localizar o engano." },
    { q: "O campo CNPJ falha na validação três vezes seguidas e o documento não contém CNPJ. Próximo passo?", o: ["Aceitar null ou encaminhar para revisão humana", "Tentar mais dez vezes", "Gerar um CNPJ válido aleatório", "Aumentar a temperatura e tentar de novo"], a: 0, e: "Retry não cria informação ausente; insistir convida a invenção." },
    { q: "Qual desenho de schema facilita detectar erros de extração em notas fiscais?", o: ["Incluir total_calculado, total_declarado e uma flag de conflito", "Pedir só o total declarado", "Retornar texto livre", "Remover os itens individuais"], a: 0, e: "Campos redundantes permitem checagem automática." },
    { q: "Por que validar no código e não só confiar no schema?", o: ["O schema garante formato, mas não regras de negócio nem coerência", "O schema não funciona com números", "O código é sempre mais rápido que o modelo", "Não há motivo"], a: 0, e: "Coerência semântica precisa de validação explícita." }
  ]},
{ d: 19, dom: 3, t: "Message Batches API",
  cards: [
    { h: "O que oferece", p: "Processamento assíncrono de grandes volumes com cerca de 50% de desconto. Os lotes terminam em até 24 horas, sem garantia de latência. Cada requisição leva um custom_id para você casar resultado com entrada." },
    { h: "Quando usar", p: "Trabalho que pode esperar: relatórios noturnos, reprocessar milhares de documentos, avaliações em massa. Não serve para algo que bloqueia uma pessoa, como a checagem obrigatória antes de um merge." },
    { h: "Limitações e falhas", p: "Cada requisição do lote é uma chamada única: não há loop de ferramentas com várias idas e voltas dentro dela. Quando algumas requisições falham, reenvie só as falhas, identificadas pelo custom_id." }
  ],
  key: "Batch = ~50% mais barato, até 24h, sem SLA. Ótimo para noturno; ruim para algo bloqueante.",
  q: [
    { q: "Qual tarefa combina melhor com a Message Batches API?", o: ["Extrair dados de 20 mil contratos para um relatório de amanhã", "Checagem obrigatória que bloqueia o merge de um PR", "Chat de suporte em tempo real", "Autocompletar no editor"], a: 0, e: "Volume alto e tolerância a espera são o cenário ideal." },
    { q: "Por que não usar batch numa checagem pré-merge que bloqueia desenvolvedores?", o: ["Não há garantia de latência; pode levar horas", "Batch não aceita código", "Batch custa o dobro", "Batch não retorna JSON"], a: 0, e: "Sem SLA de latência, o dev pode ficar esperando até 24h." },
    { q: "Das 10 mil requisições de um lote, 120 falharam. Melhor ação?", o: ["Reenviar só as 120, identificadas pelo custom_id", "Reenviar o lote inteiro", "Ignorar as falhas", "Migrar tudo para chamadas síncronas"], a: 0, e: "O custom_id permite reprocessar apenas o que falhou." },
    { q: "Qual limitação importante tem cada requisição dentro de um lote?", o: ["Não suporta várias idas e voltas de uso de ferramentas dentro da mesma requisição", "Não aceita system prompt", "Só aceita uma palavra", "Não aceita imagens em nenhum caso"], a: 0, e: "Cada item é uma única chamada; fluxos agênticos multi-turno não cabem nele." }
  ]},
{ d: 20, dom: 3, t: "Revisão em múltiplas passadas",
  cards: [
    { h: "Autorrevisão é fraca", p: "Pedir ao mesmo modelo, na mesma conversa, que revise o que acabou de produzir tende a confirmar o trabalho: ele carrega o raciocínio que levou àquela resposta. Uma instância independente, com contexto limpo, encontra mais problemas." },
    { h: "Divida a revisão grande", p: "Um PR com dezenas de arquivos revisado de uma vez recebe atenção rasa. Melhor: uma passada local por arquivo (bugs, estilo) e uma passada de integração focada no que cruza arquivos (contratos, fluxo de dados)." },
    { h: "Confiança para roteamento", p: "Peça ao revisor um nível de confiança por achado. Achados de alta confiança viram comentário automático; os de baixa vão para triagem humana." }
  ],
  key: "Revisor independente + passadas por arquivo e de integração + confiança para rotear.",
  q: [
    { q: "Um PR de 45 arquivos recebe comentários superficiais e perde bugs entre módulos. Melhor estratégia?", o: ["Passadas por arquivo seguidas de uma passada de integração entre arquivos", "Uma única passada com prompt mais longo", "Revisar só os 5 maiores arquivos", "Aumentar a temperatura"], a: 0, e: "Dividir dá profundidade local; a passada de integração pega problemas entre arquivos." },
    { q: "Por que um revisor independente encontra mais erros que a autorrevisão?", o: ["Não carrega o raciocínio que gerou o código e não tende a confirmá-lo", "Usa um modelo diferente obrigatoriamente", "Tem mais tokens de saída", "Roda mais rápido"], a: 0, e: "Contexto limpo evita viés de confirmação." },
    { q: "Como reduzir o volume de comentários duvidosos sem perder achados sérios?", o: ["Pedir confiança por achado e mandar os de baixa confiança para triagem humana", "Excluir todos os achados", "Publicar tudo automaticamente", "Limitar a 3 comentários por PR"], a: 0, e: "A confiança permite rotear: automático para alta, humano para baixa." },
    { q: "O que a passada de integração deve focar?", o: ["Contratos e fluxos que atravessam arquivos", "Erros de digitação dentro de cada arquivo", "Formatação de imports", "Nomes de variáveis locais"], a: 0, e: "Ela olha o que as passadas locais não conseguem ver." }
  ]},
// ───────────── DOMÍNIO 4 ─────────────
{ d: 21, dom: 4, t: "Descrições de ferramentas",
  cards: [
    { h: "O principal sinal", p: "O modelo escolhe ferramentas sobretudo pela descrição. Uma boa descrição diz o que a ferramenta faz, quando usar, quando não usar, formato esperado de entrada, exemplos e casos de borda." },
    { h: "Ferramentas parecidas", p: "Duas ferramentas com descrições quase iguais (buscar_cliente e buscar_conta) geram escolhas erradas. Explique a fronteira entre elas: \"use buscar_conta quando tiver o número da conta; para nome ou e-mail use buscar_cliente\"." },
    { h: "Divida o genérico", p: "Uma ferramenta analisar_documento que faz tudo confunde. Separe em ferramentas com propósito claro, como extrair_dados, resumir_conteudo e verificar_assinatura." }
  ],
  key: "Descrição clara com fronteiras entre ferramentas parecidas é a alavanca nº 1 de seleção.",
  q: [
    { q: "O agente alterna sem critério entre buscar_cliente e buscar_conta. Primeira correção?", o: ["Reescrever as descrições deixando clara a fronteira e quando usar cada uma", "Remover uma das ferramentas sem analisar", "Aumentar a temperatura", "Adicionar mais ferramentas"], a: 0, e: "A descrição é o principal mecanismo de seleção." },
    { q: "Uma ferramenta processar_arquivo faz extração, resumo e validação, e é mal usada. O que fazer?", o: ["Dividi-la em ferramentas de propósito único", "Deixar a descrição mais curta", "Renomeá-la para fazer_tudo", "Escondê-la do modelo"], a: 0, e: "Ferramentas focadas são mais fáceis de escolher corretamente." },
    { q: "O que NÃO precisa estar na descrição de uma ferramenta?", o: ["A história de quem a criou", "Quando usar e quando não usar", "Formato esperado dos parâmetros", "Exemplos de entrada"], a: 0, e: "Descrições devem trazer o que ajuda a decidir e a chamar corretamente." },
    { q: "O modelo passa datas como \"amanhã\" e a API espera AAAA-MM-DD. Correção mais direta?", o: ["Especificar o formato com exemplo na descrição do parâmetro", "Trocar de modelo", "Remover o parâmetro", "Adicionar um subagente"], a: 0, e: "Formato explícito com exemplo orienta a chamada." }
  ]},
{ d: 22, dom: 4, t: "Respostas de erro estruturadas",
  cards: [
    { h: "Erro com significado", p: "Uma ferramenta deve retornar erro estruturado: categoria (transitório, validação, regra de negócio, permissão), se pode tentar de novo (retryable) e uma mensagem legível. No MCP, a resposta de erro usa a marcação isError." },
    { h: "Vazio não é falha", p: "Distinguir \"a busca rodou e não achou nada\" de \"não consegui acessar o banco\" é essencial. Tratar falha de acesso como lista vazia leva o agente a concluir algo falso, como \"o cliente não tem pedidos\"." },
    { h: "Quem resolve", p: "Erros transitórios podem ser tentados de novo localmente pelo subagente. Erros que ele não resolve sobem ao coordenador com contexto do que foi tentado." }
  ],
  key: "Erro = categoria + retryable + mensagem. Nunca disfarce falha de acesso como resultado vazio.",
  q: [
    { q: "O banco caiu e a ferramenta retornou lista vazia; o agente disse ao cliente que ele não tem pedidos. Correção?", o: ["Retornar erro estruturado indicando falha de acesso e se é retentável", "Pedir no prompt para desconfiar de listas vazias", "Retornar uma lista fictícia", "Aumentar o timeout no prompt"], a: 0, e: "Falha de acesso e resultado vazio válido precisam ser distinguíveis." },
    { q: "Qual informação permite ao agente decidir se deve tentar de novo?", o: ["Um campo indicando se o erro é retentável e sua categoria", "A data atual", "O nome do servidor", "O tamanho da mensagem"], a: 0, e: "retryable + categoria guiam a estratégia de recuperação." },
    { q: "Um pedido de reembolso é negado por regra de negócio (fora do prazo). Que categoria de erro?", o: ["Regra de negócio, não retentável", "Transitório, retentável", "Permissão, retentável", "Nenhum erro: sucesso"], a: 0, e: "Tentar de novo não muda a regra; o agente deve explicar ou escalar." },
    { q: "Um timeout de rede ocorre num subagente. Tratamento recomendado?", o: ["Retentar localmente e, se persistir, reportar ao coordenador com contexto", "Encerrar todo o sistema imediatamente", "Retornar sucesso vazio", "Ignorar e seguir sem avisar"], a: 0, e: "Erros transitórios são tratados localmente primeiro; o restante sobe com contexto." }
  ]},
{ d: 23, dom: 4, t: "Distribuindo ferramentas entre agentes",
  cards: [
    { h: "Menos é mais", p: "Um agente com 18 ferramentas escolhe pior do que um com 4 ou 5 bem focadas. Muitas opções sobrepostas aumentam a confusão e o consumo de contexto." },
    { h: "Por papel", p: "Dê a cada subagente apenas as ferramentas do seu papel: o de busca tem busca, o de síntese não precisa de busca na web. Isso também limita o estrago de uma decisão errada." },
    { h: "Exceção pontual", p: "Se o subagente de síntese precisa conferir fatos com frequência, em vez de voltar sempre ao coordenador, dê a ele uma ferramenta de escopo estreito como verificar_fato. E se o primeiro passo deve ser sempre o mesmo, force-o com tool_choice." }
  ],
  key: "4–5 ferramentas por agente, por papel; ferramenta estreita para necessidade frequente.",
  q: [
    { q: "Um agente único com 18 ferramentas escolhe errado com frequência. Melhor abordagem?", o: ["Distribuir as ferramentas por agentes especializados, poucas por agente", "Adicionar mais 5 ferramentas", "Remover as descrições para economizar contexto", "Aumentar a temperatura"], a: 0, e: "Menos opções focadas melhora a seleção." },
    { q: "O subagente de síntese precisa checar fatos o tempo todo e cada ida ao coordenador custa caro. Solução?", o: ["Dar a ele uma ferramenta estreita de verificação de fatos", "Dar a ele todas as ferramentas de busca", "Proibir verificações", "Juntar síntese e coordenador num só agente"], a: 0, e: "Uma ferramenta específica atende a necessidade sem abrir o leque inteiro." },
    { q: "Você quer garantir que o agente sempre comece verificando a identidade. Como?", o: ["Forçar essa ferramenta no primeiro turno via tool_choice", "Colocá-la por último na lista", "Pedir com educação no prompt", "Remover as outras ferramentas permanentemente"], a: 0, e: "tool_choice forçado garante o primeiro passo." },
    { q: "Qual benefício de segurança vem de ferramentas por papel?", o: ["Limita o impacto de uma decisão errada do agente", "Elimina a necessidade de autenticação", "Torna o modelo determinístico", "Dispensa logs"], a: 0, e: "Um agente sem a ferramenta não consegue executar a ação indevida." }
  ]},
{ d: 24, dom: 4, t: "Configurando servidores MCP",
  cards: [
    { h: "Escopos", p: "No Claude Code, .mcp.json na raiz do projeto define servidores compartilhados com o time via git. Servidores pessoais ficam na configuração de usuário (~/.claude.json). Segredos não vão para o repositório: use expansão de variáveis, como ${GITHUB_TOKEN}." },
    { h: "Primitivas do MCP", p: "Tools: ações que o modelo chama. Resources: conteúdo que a aplicação expõe para leitura (um catálogo, um schema), o que evita chamadas exploratórias. Prompts: modelos de interação reutilizáveis." },
    { h: "Construir ou reutilizar", p: "Para integrações padrão (GitHub, Jira, bancos), prefira servidores existentes e mantidos. Crie um servidor próprio quando a lógica for específica do seu negócio." }
  ],
  key: ".mcp.json no projeto + ${VAR} para segredos; resources para catálogos; reutilize servidores padrão.",
  q: [
    { q: "O time precisa do mesmo servidor MCP do GitHub, mas o token não pode ir para o git. Como configurar?", o: ["Em .mcp.json no projeto, usando ${GITHUB_TOKEN} para o token", "Token escrito direto no .mcp.json", "Cada dev cria uma configuração diferente sem padrão", "No CLAUDE.md"], a: 0, e: "Configuração compartilhada + segredo por variável de ambiente." },
    { q: "O agente gasta várias chamadas só para descobrir quais tabelas existem. Qual primitiva MCP ajuda?", o: ["Expor o catálogo de tabelas como resource", "Criar um prompt MCP", "Adicionar mais tools de busca", "Aumentar o contexto"], a: 0, e: "Resources entregam conteúdo de referência sem exploração por tentativa." },
    { q: "Você precisa integrar com o Jira de forma padrão. Melhor caminho?", o: ["Usar um servidor MCP existente e mantido", "Escrever um servidor do zero", "Raspar a interface web do Jira", "Pedir ao modelo para adivinhar a API"], a: 0, e: "Para integrações comuns, reutilizar é mais rápido e confiável." },
    { q: "Onde fica um servidor MCP que só você usa, em todos os projetos?", o: ["Na configuração de usuário", "No .mcp.json de cada repositório", "No CLAUDE.md do projeto", "Em .claude/rules/"], a: 0, e: "Escopo de usuário serve para ferramentas pessoais." }
  ]},
{ d: 25, dom: 4, t: "Ferramentas nativas do Claude Code",
  cards: [
    { h: "Achar coisas", p: "Glob encontra arquivos por padrão de nome (ex.: **/*.config.ts). Grep busca conteúdo dentro de arquivos (ex.: onde uma função é chamada). Saber qual usar economiza chamadas." },
    { h: "Ler e editar", p: "Read lê um arquivo; Write grava o arquivo inteiro; Edit troca um trecho específico, que precisa ser único no arquivo. Se o trecho se repete, inclua mais contexto ou, em último caso, leia e reescreva o arquivo." },
    { h: "Exploração incremental", p: "Em código desconhecido, comece amplo (Glob, Grep) e aprofunde só no que importa, em vez de ler dezenas de arquivos inteiros de uma vez. Bash serve para rodar testes, builds e comandos." }
  ],
  key: "Glob = nome de arquivo; Grep = conteúdo; Edit exige trecho único.",
  q: [
    { q: "Você quer saber em quais arquivos a função calcularFrete é chamada. Qual ferramenta?", o: ["Grep", "Glob", "Write", "Edit"], a: 0, e: "Grep busca conteúdo dentro dos arquivos." },
    { q: "Você quer listar todos os arquivos de teste com nome *.spec.ts. Qual ferramenta?", o: ["Glob", "Grep", "Read", "Bash com rm"], a: 0, e: "Glob casa caminhos por padrão de nome." },
    { q: "Edit falha porque o trecho aparece três vezes no arquivo. Primeira tentativa?", o: ["Incluir mais linhas ao redor para tornar o trecho único", "Usar Glob", "Apagar o arquivo", "Desistir da mudança"], a: 0, e: "Edit precisa de correspondência única; mais contexto resolve. Ler e reescrever é o último recurso." },
    { q: "Qual é a boa prática ao explorar um repositório desconhecido?", o: ["Começar amplo com Glob/Grep e aprofundar só no relevante", "Ler todos os arquivos inteiros primeiro", "Editar antes de entender", "Usar apenas Bash com cat em tudo"], a: 0, e: "Exploração incremental poupa contexto e tempo." }
  ]},
// ───────────── DOMÍNIO 5 ─────────────
{ d: 26, dom: 5, t: "Preservando fatos em conversas longas",
  cards: [
    { h: "Resumo perde detalhe", p: "Resumir o histórico progressivamente economiza contexto, mas números, datas e valores exatos tendem a virar \"o cliente mencionou um valor\". Em suporte ou finanças, isso é fatal." },
    { h: "Bloco de fatos", p: "Extraia os fatos críticos (número do pedido, valor, prazos, o que já foi prometido) para um bloco estruturado mantido fora do histórico resumido e reenviado a cada turno." },
    { h: "Posição e enxugamento", p: "Informação no meio de contextos longos tende a ser menos considerada; coloque o essencial no início. Corte saídas verbosas de ferramentas para os campos relevantes antes de guardar no histórico. Partes estáveis e repetidas do prompt se beneficiam de prompt caching." }
  ],
  key: "Fatos críticos em bloco estruturado persistente, no início; resultados de ferramentas enxutos.",
  q: [
    { q: "Após 40 turnos com resumo progressivo, o agente esqueceu o valor exato do reembolso combinado. Melhor correção?", o: ["Manter um bloco de fatos críticos fora do histórico resumido e reenviá-lo a cada turno", "Desligar o resumo e estourar o contexto", "Pedir ao cliente para repetir tudo", "Aumentar a temperatura"], a: 0, e: "Fatos exatos ficam protegidos da perda de detalhe do resumo." },
    { q: "Onde posicionar informações-chave num contexto muito longo?", o: ["No início (ou bem destacadas), não perdidas no meio", "Sempre no meio", "Espalhadas aleatoriamente", "Somente no fim da última ferramenta"], a: 0, e: "Conteúdo no meio de contextos longos tende a receber menos atenção." },
    { q: "Uma ferramenta retorna 40 campos, mas o agente só usa 3. O que fazer?", o: ["Reduzir o resultado aos campos relevantes antes de guardá-lo no contexto", "Guardar tudo sempre", "Pedir ao modelo para ignorar campos", "Remover a ferramenta"], a: 0, e: "Enxugar resultados poupa contexto e reduz ruído." },
    { q: "Que tipo de informação mais se perde em resumos progressivos?", o: ["Valores exatos: números, datas e identificadores", "O tema geral da conversa", "O idioma", "O nome do produto da empresa"], a: 0, e: "Resumos preservam o geral e diluem o específico." }
  ]},
{ d: 27, dom: 5, t: "Escalonamento para humanos",
  cards: [
    { h: "Gatilhos certos", p: "Escale quando o cliente pede explicitamente um humano (atenda na hora, sem tentar convencê-lo), quando o caso cai numa lacuna ou exceção de política, ou quando o agente não consegue avançar." },
    { h: "Proxies ruins", p: "Sentimento do cliente e a autoconfiança declarada pelo modelo são sinais pouco confiáveis para decidir escalonamento. Cliente irritado com caso simples pode ser resolvido; cliente calmo com exceção de política precisa de humano." },
    { h: "Ambiguidade", p: "Se a busca retorna vários clientes possíveis, peça identificadores adicionais (e-mail, número do pedido) em vez de escolher por heurística. Agir sobre a conta errada é pior que perguntar." }
  ],
  key: "Pedido explícito, lacuna de política ou impasse → escale. Sentimento e autoconfiança não são critério.",
  q: [
    { q: "O cliente diz: \"quero falar com uma pessoa\". O agente deve:", o: ["Escalar imediatamente", "Tentar resolver mais três vezes antes", "Perguntar por que ele não confia no agente", "Ignorar e seguir o fluxo"], a: 0, e: "Pedido explícito de humano deve ser atendido de pronto." },
    { q: "Qual critério é o menos confiável para decidir escalonar?", o: ["A confiança que o próprio modelo declara", "Pedido explícito do cliente", "Caso fora da política", "Impossibilidade de avançar"], a: 0, e: "Autoconfiança declarada não é bem calibrada." },
    { q: "A busca por \"Maria Silva\" retornou quatro clientes. O que fazer?", o: ["Pedir um identificador adicional, como e-mail ou número do pedido", "Escolher o cadastro mais recente", "Escolher o primeiro da lista", "Escalar sempre para humano"], a: 0, e: "Pedir desambiguação evita agir sobre a conta errada." },
    { q: "O cliente está calmo, mas pede uma exceção não prevista na política. Ação?", o: ["Escalar, por se tratar de lacuna de política", "Negar automaticamente sem explicar", "Aprovar, já que ele está calmo", "Inventar uma regra nova"], a: 0, e: "Exceções e lacunas de política pedem julgamento humano, independentemente do tom." }
  ]},
{ d: 28, dom: 5, t: "Propagação de erros entre agentes",
  cards: [
    { h: "Dois extremos ruins", p: "Suprimir o erro (o subagente devolve sucesso vazio e o coordenador acha que não havia nada) ou derrubar o fluxo inteiro por causa de uma falha parcial. Ambos produzem resultados piores do que o necessário." },
    { h: "Erro com contexto", p: "O subagente que falha deve devolver ao coordenador o tipo da falha, o que tentou, resultados parciais obtidos e alternativas possíveis. Com isso o coordenador decide: tentar outra fonte, seguir com o parcial ou escalar." },
    { h: "Transparência no resultado", p: "Quando a síntese final se apoia em dados incompletos, ela deve dizer isso: anotações de cobertura como \"fontes de 2025 indisponíveis\". O leitor precisa saber o que ficou de fora." }
  ],
  key: "Nem silenciar nem derrubar tudo: devolva falha + tentativa + parcial, e anote lacunas no resultado.",
  q: [
    { q: "Um subagente de busca falha e devolve lista vazia como sucesso; o relatório afirma que não há estudos. Problema?", o: ["Supressão silenciosa do erro", "Temperatura baixa", "Excesso de ferramentas", "Uso de batch"], a: 0, e: "O coordenador foi enganado por um sucesso falso." },
    { q: "Um de cinco subagentes falha. Qual a resposta mais adequada do sistema?", o: ["Seguir com os resultados parciais, tentar alternativas e anotar a lacuna", "Abortar todo o fluxo", "Fingir que os cinco funcionaram", "Recomeçar do zero indefinidamente"], a: 0, e: "Falha parcial pede degradação controlada e transparente." },
    { q: "O que o subagente deve incluir ao reportar uma falha ao coordenador?", o: ["Tipo da falha, o que foi tentado, resultados parciais e alternativas", "Apenas \"erro\"", "Nada, para não poluir o contexto", "O histórico completo de todos os agentes"], a: 0, e: "Contexto suficiente para o coordenador decidir o próximo passo." },
    { q: "Como a síntese final deve tratar áreas sem dados por falha?", o: ["Indicar explicitamente as lacunas de cobertura", "Omitir o assunto sem avisar", "Preencher com estimativas do modelo", "Repetir dados de outra área"], a: 0, e: "Anotações de cobertura mantêm o resultado honesto." }
  ]},
{ d: 29, dom: 5, t: "Revisão humana e proveniência",
  cards: [
    { h: "Média esconde falhas", p: "Uma acurácia geral de 97% pode esconder uma categoria de documento com 60%. Avalie por categoria e use amostragem estratificada na revisão humana, para que tipos raros também sejam conferidos." },
    { h: "Confiança calibrada", p: "Confiança por campo só serve para rotear revisão se for calibrada contra um conjunto rotulado: confirme que \"90% de confiança\" acerta perto de 90%. Campos de baixa confiança vão para humanos." },
    { h: "Proveniência", p: "Ao combinar fontes, mantenha o mapa afirmação → fonte até o texto final. Se duas fontes trazem números conflitantes, mostre ambos com suas origens e datas, em vez de escolher um arbitrariamente. Em bases grandes, arquivos de anotações e manifestos ajudam a retomar o trabalho após falhas." }
  ],
  key: "Avalie por categoria, calibre a confiança, preserve afirmação→fonte e exponha conflitos.",
  q: [
    { q: "O extrator tem 97% de acurácia geral. Por que isso não basta para tirar a revisão humana?", o: ["A média pode esconder categorias com desempenho muito pior", "97% é sempre insuficiente", "Acurácia não se mede", "Revisão humana é sempre obrigatória por lei"], a: 0, e: "É preciso olhar o desempenho por categoria." },
    { q: "Duas fontes trazem taxas de crescimento diferentes para o mesmo mercado. O que o relatório deve fazer?", o: ["Apresentar ambas com fonte e data, sinalizando o conflito", "Escolher a maior", "Calcular a média sem avisar", "Omitir o dado"], a: 0, e: "Conflitos devem ser expostos com proveniência, não resolvidos arbitrariamente." },
    { q: "Antes de usar a confiança por campo para decidir o que vai para revisão humana, você deve:", o: ["Calibrá-la contra um conjunto de validação rotulado", "Confiar no número que o modelo informa", "Arredondar tudo para 100%", "Ignorar campos de alta confiança"], a: 0, e: "Sem calibração, a confiança não é um sinal confiável." },
    { q: "Que tipo de amostragem garante que tipos raros de documento sejam revisados?", o: ["Estratificada por categoria", "Aleatória simples sobre o total", "Só os primeiros 100 documentos", "Só os documentos mais longos"], a: 0, e: "Estratificar evita que categorias raras fiquem sem amostra." }
  ]}
];

// Dia 30: simulado com perguntas de todos os domínios (montado pelo app).
window.EXAM = { d: 30, dom: 0, t: "Simulado final", n: 20 };
