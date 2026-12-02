Você vai trabalhar sozinho durante a noite, sem ninguém para responder perguntas. Construa o frontend completo do ContaCarro, um SaaS de controle de gastos do carro, nesta pasta (c:\Users\Lucas\Desktop\contacarro). Quando travar numa decisão, escolha a opção mais sensata, anote em PROGRESS.md e siga em frente. Não pare para perguntar.

## O produto

- **O que é:** app web para registrar e entender tudo o que o carro gasta: abastecimentos, manutenção, documentos (IPVA, licenciamento, seguro), multas, pedágio, estacionamento e lavagem.
- **Para quem:** dono de carro pessoal (público leigo, que precisa de tudo muito simples), motorista de aplicativo e pequenas empresas com frota de 3 a 20 veículos.
- **Dor principal:** a pessoa não sabe quanto o carro custa por mês nem por km. O app responde isso.
- **Preço:** plano pessoal com pagamento único de R$ 79, e plano empresa por assinatura mensal (R$ 49 por mês, até 10 veículos).
- **Diferenciais a mostrar:** escanear o QR Code da nota fiscal (NFC-e) para lançar o gasto, lembrete de manutenção por km ou data, custo por km, consumo em km/l e relatório em PDF para venda do carro ou reembolso.
- **Marca:** nome ContaCarro, slogan "Controle de gastos do carro". Cores-base: azul-noite #0B1B33, azul #2563EB, âmbar #FFB020, verde #10B981 (economia) e coral #FF6B4A (alerta). O logo é a "roda de gastos": um pneu com banda de rodagem e um gráfico de pizza dentro (fatias âmbar, azul e verde). Desenhe esse logo em SVG.
- **Idioma e formatos:** tudo em português do Brasil, valores em R$ (Intl.NumberFormat pt-BR), datas no formato dd/mm/aaaa, distância em km e consumo em km/l.

## Regra permanente de distribuição

- Todo o frontend deve continuar sendo uma única base React mobile-first para web SaaS, PWA e aplicativo Android empacotado com Capacitor.
- O desenvolvimento web e a compatibilidade Capacitor acontecem em paralelo, não como uma adaptação feita apenas no final.
- Cada novo fluxo relevante deve funcionar no navegador/PWA e ser sincronizado com `npm run android:sync` antes de ser considerado concluído.
- Recursos do aparelho devem passar por uma camada de plataforma, com implementação web e implementação Capacitor, sem espalhar chamadas nativas pelas telas.
- Não criar uma segunda interface para Android. Componentes, rotas, regras de negócio e camada de dados são compartilhados.
- O iOS será preparado depois com Capacitor; decisões atuais não devem impedir essa evolução.

## Fase 1: pesquisa no Pinterest (no máximo 45 minutos)

1. Use as ferramentas do Claude in Chrome. Comece com tabs_context_mcp e use a aba do Pinterest que já está aberta.
2. Busque estes termos, um por vez: "finance app design system", "expense tracker app ui", "car app dashboard ui", "fleet management dashboard", "fintech mobile app ui", "vehicle maintenance app", "saas landing page", "dashboard dark mode".
3. Escolha de 15 a 25 referências boas. Para cada uma, anote em docs/research/pinterest.md: o link do pin, o que vale aproveitar (layout, cor, card, gráfico, tipografia, navegação) e onde isso entra no ContaCarro.
4. Feche com um resumo de 10 linhas sobre a direção visual escolhida.

Regras desta fase:
- Só olhe. Não salve pins, não siga contas, não comente, não mude configurações e não faça login nem logout.
- Não baixe nem copie imagens. As referências servem de inspiração; o design final é original.
- Se o Pinterest pedir login, mostrar captcha ou parar de responder 3 vezes seguidas, encerre a fase, anote o motivo em PROGRESS.md e continue com o seu próprio julgamento de design.
- Não abra diálogos do navegador (alert, confirm) e não feche abas que você não abriu.

## Fase 2: design system

Crie docs/design-system.md e o arquivo de tokens do código com:
- cores para os temas claro e escuro, incluindo cores semânticas (sucesso, alerta, erro) e uma cor por categoria de gasto;
- tipografia: uma fonte do Google Fonts para títulos e outra para texto, com escala de tamanhos definida;
- espaçamento, raios, sombras e alturas de controles;
- componentes: botão, input, select, card, card de estatística, tabela, lista, badge de categoria, modal, toast, abas, estado vazio, skeleton de carregamento, menu lateral e barra inferior no celular;
- uma página /design-system dentro do app mostrando todos os componentes.

## Fase 3: frontend

Stack: Vite, React, TypeScript, Tailwind CSS, React Router, Recharts para gráficos, lucide-react para ícones e date-fns. Não há backend: todos os dados ficam em localStorage, numa camada de serviço isolada (src/services) para trocar por uma API depois. Na primeira abertura, carregue dados de exemplo realistas (2 carros e 6 meses de lançamentos) e ofereça um botão "Limpar dados de exemplo".

Telas:
1. **Landing page de vendas:** abre com a pergunta "Quanto seu carro gastou este mês?", mostra como funciona em 3 passos, os diferenciais, a tabela de preços (pessoal R$ 79 pagamento único e empresa R$ 49 por mês), uma seção de perguntas frequentes e uma chamada final.
2. **Login e cadastro:** simulados, sem backend.
3. **Onboarding:** cadastrar o primeiro veículo (apelido, marca, modelo, ano, placa, combustível, km atual).
4. **Painel:** gasto do mês e comparação com o mês anterior, custo por km, consumo médio em km/l, gráfico de gastos por categoria, evolução dos últimos 6 meses, próximos lembretes e últimos lançamentos.
5. **Novo lançamento:** formulário por tipo (abastecimento, manutenção, documento, multa, outros). O abastecimento pede litros, preço por litro, total, km no hodômetro, posto e tanque cheio, e calcula o km/l sozinho.
6. **Escanear nota:** tela simulada de leitura do QR da NFC-e, que preenche um abastecimento de exemplo.
7. **Histórico:** lista com filtros por veículo, categoria e período, busca, edição e exclusão com confirmação dentro da própria página.
8. **Veículos:** lista, detalhe e edição; cada veículo tem o seu resumo de gastos.
9. **Lembretes:** troca de óleo, revisão, pneus, IPVA, licenciamento e seguro, por km ou por data, com aviso de "vence em breve".
10. **Documentos:** anexar arquivos (guardados localmente) ligados a um lançamento ou veículo.
11. **Relatórios:** por período e por veículo, com exportação em CSV e uma versão para imprimir ou salvar em PDF.
12. **Modo empresa:** frota com vários veículos, motoristas, centro de custo e ranking de custo por km.
13. **Configurações:** perfil, tema claro ou escuro, unidades e plano atual.

Requisitos de qualidade:
- Pensado primeiro para o celular e funcionando bem até a largura de desktop. Sem rolagem horizontal.
- Acessível: rótulos nos campos, foco visível, contraste adequado e navegação por teclado.
- Estados de vazio, carregamento e erro em todas as telas que mostram dados.
- Textos simples, para quem não entende de tecnologia.

## Como verificar o próprio trabalho

- Ao fim de cada fase e de cada grupo de telas, rode `npm run build` e `npx tsc --noEmit` e corrija todos os erros.
- Ao fim de cada fluxo relevante, rode também `npm run android:sync` para manter o projeto Capacitor atualizado com o mesmo bundle validado na web/PWA.
- Suba o servidor de desenvolvimento e use o Playwright para abrir cada tela em 390px e 1280px de largura, nos temas claro e escuro. Olhe as capturas e corrija o que estiver quebrado, desalinhado ou ilegível. Salve as capturas finais em docs/screenshots/.
- Rode `git init` no início e faça um commit local ao fim de cada fase. Não faça push.

## Limites

- Trabalhe só dentro de c:\Users\Lucas\Desktop\contacarro. Não mexa em outras pastas.
- Não use serviços pagos, não faça deploy, não crie contas e não use chaves de API.
- Não instale programas globais. Pacotes npm do projeto podem ser instalados.

## Entrega final

- README.md explicando como instalar e rodar (`npm install` e `npm run dev`).
- PROGRESS.md com o que foi feito em cada fase, as decisões tomadas, o que ficou pendente e as perguntas para o dono do produto responder de manhã.
- docs/research/pinterest.md, docs/design-system.md e docs/screenshots/.
