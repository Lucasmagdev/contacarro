# ContaCarro — instruções para agentes

## Produto

Aplicativo mobile-first para motoristas controlarem gastos, abastecimentos, manutenções, documentos, multas, lembretes e veículos. Deve funcionar como PWA/web e poder ser empacotado com Capacitor para Android.

## Modelo comercial

- O ContaCarro é freemium: existe um plano gratuito permanente com as funcionalidades essenciais.
- O usuário paga somente para liberar funcionalidades, capacidades ou limites adicionais.
- Não bloquear o aplicativo inteiro nem transformar a conta gratuita em somente leitura por término de teste.
- Antes de limitar um recurso, definir claramente o que pertence ao plano grátis e aos planos pagos.

## Como trabalhar

- Responda e documente em português do Brasil.
- Faça apenas o que foi pedido, no menor recorte completo possível.
- Antes de criar algo, procure um padrão ou componente reutilizável com `rg`.
- Leia somente os arquivos diretamente envolvidos. Consulte `PROGRESS.md` quando precisar entender o estado do produto.
- Preserve alterações existentes do usuário. Não faça refatorações, trocas de dependência ou limpezas fora do escopo.
- Não invente requisitos. Para dúvidas pequenas e reversíveis, escolha a solução mais simples e informe a suposição no final.
- Evite criar documentação, abstrações e testes genéricos sem necessidade concreta.

## Arquitetura obrigatória

- UI mobile-first, responsiva, acessível e compatível com PWA e Capacitor.
- Telas e componentes não acessam backend diretamente: use `src/data/store.ts`, actions e selectors.
- Hoje os dados podem usar mocks/localStorage; mantenha os contratos preparados para trocar por Supabase sem reescrever as telas.
- O agente tem autorização permanente para configurar o projeto Supabase do ContaCarro e aplicar migrations, RLS, funções SQL, triggers, buckets, Edge Functions e seeds necessários ao escopo solicitado.
- Toda mudança de banco deve nascer em migration versionada no repositório antes de ser aplicada remotamente. Mudanças destrutivas exigem verificação do alvo, preservação/backup dos dados e autorização específica.
- Nunca grave tokens, senhas, `service_role` ou outros segredos no repositório, documentação, frontend ou logs. Use variáveis de ambiente e o cofre de secrets do Supabase.
- SaaS multi-tenant: IDs em UUID; toda tabela de negócio contém `tenant_id`; unicidade e FKs respeitam `(tenant_id, id)`; RLS impede acesso cruzado; o frontend usa somente chave pública e nunca `service_role`.
- Referências visuais orientam a experiência; não copie outro produto.
- Use sempre `BrandLogo` para exibir a marca: logo completa em landing page, autenticação e navegação desktop; somente o símbolo em cabeçalho mobile, ícones e espaços compactos que já tenham contexto.

## Validação proporcional

- Alteração comum: `npm run typecheck`.
- Rotas, configuração, PWA ou entrega: também `npm run build`.
- Capacitor/Android: `npm run android:sync` somente quando a mudança afetar assets, configuração ou plugins nativos.
- Se um comando falhar por algo anterior à tarefa, registre isso e não amplie o escopo automaticamente.

## Resposta final curta

Informe apenas: resultado, arquivos alterados, validação executada e uma pendência real, se houver. Não narre passos óbvios nem repita o pedido.
