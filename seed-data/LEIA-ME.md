# Painel de Vagas — Abner
- Page (Canvas): https://cursor.com/canvas/store-ae8f5be8-d234-4db8-839f-7be25f955416/53b9f86e-fc56-4b33-9461-ef9c36e57d65
- canvas_id: 53b9f86e-fc56-4b33-9461-ef9c36e57d65 (atualizar com ReadCanvas + WriteCanvas/EditCanvas: adicionar novo objeto no INÍCIO do array DIAS)
- entregues.json = log de dedupe (chave = empresa|cargo|link). Antes de entregar vaga nova, checar `chave` e o link. Vagas com `"descartada": true` (+ `motivo_descarte`) foram reprovadas depois nas regras: NÃO reentregar e NÃO aparecem na Page.
- descartadas_AAAA-MM-DD.json = descartes do dia com motivo (alimenta a tabela de descartes da Page).

## Regras (atualizadas 23/11/2026 — pedidos do Abner)
1. 100% remoto (híbrido ou "remoto e/ou híbrido" = descartar). Vagas do LinkedIn com a etiqueta de local de trabalho "remoto" (filtro/workplace type do LinkedIn) são aceitas mesmo quando o texto do anúncio não confirma o modelo; nesse caso, gravar `remoto_so_etiqueta: true`, `entregue_em` no dia da inclusão, e avisar no painel: "remoto pela etiqueta do LinkedIn, confirmar". Se o texto do anúncio ou o ATS oficial disser explicitamente híbrido ou presencial, descartar.
2. Só empresas/vagas no Brasil, em português, SEM exigência de inglês (nem "inglês básico"; "inglês para leitura" como obrigatório = descartar; como diferencial tudo bem). Sem USD/internacional.
3. NADA de Tech Lead / liderança técnica / arquiteto-líder.
4. NADA em que a tecnologia OBRIGATÓRIA inclua algo fora do currículo. Currículo: TypeScript, JavaScript, Node.js, NestJS, React, Next.js, React Native, PostgreSQL, MongoDB, SQL Server, AWS, Azure, Docker, CI/CD, Python, LangChain, RAG, LLMs (+ básicos: Git, REST, SQL, HTML/CSS, testes). Ex. de descarte: Java, .NET/C#, PHP, Go, Kotlin, Flutter, Angular, Vue, GCP, Kubernetes, Redis, Kafka/RabbitMQ (sem alternativa do currículo), GraphQL, FastAPI/Django, Spark, VTEX, Camunda. "X ou Y" vale se um dos dois é do currículo. Diferenciais/desejáveis fora do currículo são aceitos.
5. Pleno ou Sênior; PJ preferido (PJ acima de CLT com mesmo encaixe). Pisos quando divulgados: Sr PJ R$9.000 / Sr CLT R$7.500 / Pleno PJ R$6.000 / Pleno CLT R$4.500. Sem salário divulgado é aceito ("nao informado").
6. Nunca inventar dado; só vagas verificadas como abertas no dia.

## Como verificar (funciona bem)
- Inhire: api.inhire.app/job-posts/public/pages/{jobId} com header x-tenant=subdomínio (status published, contractType, workplaceType).
- Gupy: __NEXT_DATA__ da página (status published, workplaceType remote, publishedAt, jobType vacancy_type_effective=CLT / legal_entity=PJ).
- Remotar (JSON embutido expired/active), Sólides/Quickin (página), GitHub issues (state open), Recrut (404/410 = encerrada).
## Fonte mais produtiva
- Nômades Digitais: https://nomadesdigitais.com/sitemap-0.xml lista todos os /vaga/{id}-{slug} (id maior = mais nova). Filtrar por slug, abrir a página: tags (100% Remoto, PJ/CLT, nível), requisitos obrigatórios aparecem marcados com ✓ e desejáveis com •; o link original de candidatura vem no botão "Candidatar-se" (redirect?url=...). Não buscar /redirect (robots).
- Outras: Remotar, Gupy, GitHub backend-br/vagas e react-brasil/vagas.
