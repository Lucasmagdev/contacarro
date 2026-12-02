# Progresso do ContaCarro

## Marco 1 — fundação visual e painel mobile

### Feito

- Projeto iniciado com React, TypeScript, TanStack Start e Tailwind CSS.
- Repositório Git local criado.
- Marca oficial incorporada a partir da pasta `brand`.
- Landing inicial em `/`.
- Painel mobile-first em `/app`.
- Um carro permanece selecionado por vez, com troca entre os veículos da conta.
- Resumo de gasto mensal, comparação, custo por km e consumo médio.
- Categorias de gasto vinculadas às quatro cores oficiais da marca.
- Ações rápidas, próximos cuidados, últimos gastos e navegação inferior.
- Camada `src/data/store.ts` criada para separar a interface da futura persistência.
- Build de produção e TypeScript validados sem erros.
- Inspeção visual feita em 390 px e 1280 px.

### Decisões

- O ContaCarro nasce para o motorista comum; a experiência de frota não define a navegação principal.
- A conta pode ter vários carros, mas todas as telas trabalham com um carro ativo por vez.
- O visual combina o painel automotivo escuro da referência escolhida com cartões claros para leitura financeira.
- O logo “velocímetro financeiro” substitui a proposta antiga de “roda de gastos”.
- Este marco usa dados fictícios e não antecipa Supabase, autenticação ou cobrança.

### Ainda não feito

- Cadastro e edição de veículos.
- Formulários de gastos e abastecimento.
- Persistência local ou Supabase.
- Login, teste grátis e planos.
- Histórico completo, documentos, relatórios e lembretes editáveis.
- Landing comercial completa.

### Próxima decisão do produto

- Definir o fluxo mais rápido para registrar um gasto no celular.

