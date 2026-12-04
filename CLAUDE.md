# ContaCarro — instruções para Claude

Leia e siga integralmente `AGENTS.md`.

## Modelo comercial

- O produto é freemium, com plano gratuito permanente para as funções essenciais.
- Planos pagos liberam funcionalidades, capacidades ou limites adicionais; não substituem o acesso básico gratuito.
- Não implementar expiração geral, bloqueio total ou modo somente leitura para usuários do plano grátis.

## Autonomia Supabase

- Você está autorizado a configurar o projeto Supabase do ContaCarro e executar migrations, RLS, funções SQL, triggers, buckets, Edge Functions e seeds necessários às implementações solicitadas.
- Mantenha toda alteração versionada em `supabase/migrations` e aplique a mesma migration no ambiente remoto.
- Preserve dados existentes e mantenha rollback possível. Não execute `drop`, truncamento, exclusão em massa ou reset remoto sem autorização específica.
- Nunca salve access tokens, senhas, `service_role` ou segredos no código, commits, documentação, frontend ou logs.
- O produto é SaaS multi-tenant: use UUIDs, `tenant_id` obrigatório, FKs/uniqueness dentro do tenant e RLS contra vazamento entre contas.
- O frontend acessa o Supabase somente pela chave pública; operações privilegiadas pertencem a migrations, RPCs ou Edge Functions protegidas.
