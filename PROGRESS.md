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


## Marco 2 — redesign do painel (revisão crítica do Claude)

### Corrigido

- `useSyncExternalStore` recebia listas novas a cada leitura (`filter`), risco de loop de renderização. O store agora entrega sempre o mesmo objeto de estado e as derivações ficam em `useDashboard` com `useMemo`.
- Consumo saía como "10.8 km/l"; números e datas passam por `src/lib/format.ts` (pt-BR, dd/mm/aaaa).
- Desktop não tinha navegação: entrou menu lateral fixo.
- Botão do topo da landing quebrava e encostava no logo em 390 px.
- Reset de CSS fora de `@layer base` anulava classes do Tailwind (cor e peso de botões e campos).

### Feito

- Painel abre com o velocímetro do logo: arco de 270° preenchido até o gasto dos últimos 30 dias, dividido nas 4 cores das categorias, com marca da média mensal.
- Custo por km em destaque (card azul-noite), com km rodados e comparação com os 30 dias anteriores.
- Gráfico de gasto por mês (6 meses + mês atual), empilhado por categoria, com linha da média.
- Lembretes por km ou data com barra de progresso e status (atrasado, em breve, em dia); sino com contador.
- Carro virou seletor compacto no topo (nome, placa e km).
- Um único jeito de lançar: botão "+" abre gaveta com "Escanear nota fiscal" (marcado "Em breve") e formulário rápido por categoria, com validação.
- Telas novas: Histórico (filtro por categoria, agrupado por mês, apagar com desfazer), Lembretes e Ajustes (limpar/restaurar dados de exemplo, tema claro/escuro/sistema).
- Dados de exemplo: 2 carros e 6 meses gerados a partir de hoje; persistência em localStorage.
- Tokens de cor em `src/styles.css` com tema escuro e tons escuros para texto e ícones de âmbar e verde (contraste).
- Landing abre com "Quanto seu carro gastou este mês?" e mostra o velocímetro real com dados de exemplo.

### Decisões

- Mantidas 4 categorias para casar com as 4 cores do anel. "Uso e estrada" virou "Multas e pedágios", com subtipo visível (Pedágio, Estacionamento, Multa).
- Período principal é "últimos 30 dias", não "este mês": no começo do mês o total ficaria quase zerado.
- Stack (TanStack Start + nitro beta) mantida; trocar para o Vite + React Router do PROMPT fica como decisão pendente.
- Gráficos desenhados em SVG/HTML próprios, sem Recharts.

### Ainda não feito

- Escaneamento da NFC-e, cadastro e edição de carros, criação de lembretes, relatório em PDF, planos e login.

## Marco 3 — fundação PWA e Android

### Feito

- TanStack Start configurado em modo SPA, mantendo as rotas existentes e gerando páginas estáticas.
- Manifest PWA com início em `/app`, identidade oficial, categorias e atalhos.
- Service worker gerado por Workbox somente depois do prerender, evitando cache incompleto.
- Cache offline validado em navegador: `/app` reabre sem rede com o painel funcional.
- Projeto Capacitor Android criado em `android/` com o identificador provisório `br.com.contacarro.app`.
- Mesmo bundle de `.output/public` sincronizado com sucesso para o Android.
- Scripts adicionados para build, preview, sincronização e abertura do Android.
- Arquitetura compartilhada documentada em `docs/ARQUITETURA.md`.
- Auditoria das dependências de produção sem vulnerabilidades.

### Decisões

- Um único frontend atende SaaS web, PWA e Android; não haverá segunda implementação mobile.
- Android usa Capacitor, não Trusted Web Activity, para permitir câmera, arquivos, notificações e outras APIs nativas quando necessário.
- O GPS em segundo plano fica fora da primeira versão.
- O formato dos dados em `localStorage` não mudou nesta migração.
- Cobrança futura ficará atrás de provedores distintos para web, Google Play e Apple.

### Validação

- `npm run typecheck`: passou.
- `npm run build`: passou e gerou 36 arquivos no cache offline.
- Manifest, service worker e `/app`: HTTP 200.
- Service worker controlando a página: confirmado.
- Reload offline em 390 px: confirmou o título ContaCarro e o painel.
- `npm run android:sync`: passou.

### Limites atuais

- Android Studio, JDK e SDK Android não estão instalados nesta máquina; o APK/AAB ainda não foi compilado.
- Projeto iOS, push notification, GPS, câmera e cobrança das lojas não foram adicionados.
- O identificador Android precisa ser confirmado antes da primeira publicação.
- Ferramentas de build mantêm alertas de auditoria indiretos do Workbox; o bundle de produção está limpo.

## Marco 4 — cadastro e gestão de veículos

### Feito

- Estado realmente vazio depois de apagar os dados de exemplo, sem carro fictício.
- Tela mobile “Meus carros” com cadastro, edição, seleção do carro ativo e validação dos campos.
- Acesso pela tela de Ajustes e pelo seletor do cabeçalho.
- Painel, histórico, lembretes e botões de novo gasto agora tratam corretamente uma conta sem veículos.
- Ações `addVehicle`, `updateVehicle` e `selectVehicle` centralizadas no store para a futura troca por Supabase.
- Estado vazio também persiste após recarregar a página.

### Validação

- `npm run typecheck`: passou.
- `npm run build`: passou e incluiu `/app/veiculos` no prerender e no cache offline.
- Fluxo mobile em 390 × 844: limpar exemplos, cadastrar dois carros, alternar, editar e recarregar preservando os dados.
- `npm run android:sync`: passou com a nova tela no bundle Android.

### Próximo recorte sugerido

- Criar o relatório mensal do carro com totais por categoria e opção de compartilhamento.

## Marco 5 — criação e edição de lembretes

### Feito

- Novo lembrete vinculado automaticamente ao carro ativo.
- Edição pelo card, com categorias de manutenção, pneus, seguro, imposto e documento.
- Acompanhamento por quilometragem ou data, com validação e persistência no store local.
- Ações `addReminder` e `updateReminder` isoladas no store para a futura troca por Supabase.

### Validação

- `npm run typecheck`: passou.
- `npm run build`: passou e manteve `/app/lembretes` no prerender e no cache offline.

## Marco 6 — homepage mais intuitiva

- Lembretes prioritários aparecem logo após o resumo financeiro no mobile.
- Abastecimentos ganharam timeline própria com data, posto, valor, litros, preço por litro e odômetro.
- Estado sem carro mostra uma timeline demonstrativa, identificada como exemplo, para comunicar o valor antes do cadastro sem salvar dados fictícios.
- Indicadores e gráfico mensal continuam abaixo como informação secundária.
- `npm run typecheck` e `npm run build`: passaram.

## Marco 7 — redesign mobile utilitário

- Sistema visual migrado para Roboto, azul automotivo, tema claro padrão e tema escuro opcional.
- Início com resumo financeiro compacto, indicadores calculados, lembretes e últimos registros.
- Histórico em listas cronológicas por mês e lembretes compactos por urgência, sem barras de progresso.
- Nova área de Relatórios com abas, períodos, métricas calculadas, evolução mensal e totais por categoria.
- Navegação inferior reorganizada em Início, Histórico, Relatórios e Mais; botão central mantém o bottom sheet de registros.
- Primeiro acesso e formulários preservam as regras existentes com linguagem visual mais nativa.
- `npm run typecheck`: passou.
- `npm run build`: passou, com 8 páginas prerenderizadas e 43 arquivos no cache PWA.

## Marco 8 — nova identidade de marca

- Novo símbolo do ContaCarro aplicado no cabeçalho mobile, assinatura completa, favicon, manifest PWA e ícones Android.
- Assinatura completa usa símbolo + nome; espaços compactos usam somente o símbolo.
- Cabeçalho mobile ganhou maior presença de marca; landing e painel usam fotografias automotivas locais otimizadas em WebP.
- `npm run typecheck` e `npm run android:sync`: passaram.

### Regra permanente confirmada

- Web SaaS, PWA e Android via Capacitor serão desenvolvidos em paralelo na mesma base. Cada fluxo relevante deve passar por `npm run android:sync`; integrações nativas ficam isoladas em `src/platform` para preservar a web e preparar o futuro iOS.
