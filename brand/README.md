# Marca ContaCarro

Logo escolhido: **Velocímetro financeiro** (opção 2 das propostas de dezembro de 2026), com uma **nota fiscal** na base do mostrador. Em 02/12/2026 a nota fiscal substituiu o "R$" para a marca não ficar presa ao Brasil.

Esta pasta é a fonte oficial da marca. Use estes arquivos no app, na landing page e em qualquer material. Não redesenhe o logo em código: importe os SVGs daqui.

> Este logo substitui a "roda de gastos" descrita em `PROMPT.md`.

## Conceito

O painel do carro vira relatório de gastos.

- **Anel de 270°:** mostrador dividido em 4 segmentos, um por grupo de gasto.
- **Ponteiro:** marca onde está o gasto do mês.
- **Nota fiscal na base:** diz que o painel mede gastos, não velocidade. Não usa símbolo de moeda, então vale em qualquer país, e conversa com o escaneamento de notas do app.
- **Logotipo:** "Conta" em peso regular e "Carro" em semibold. O "o" final tem um segmento verde, com o mesmo corte do anel.

Slogan opcional: **Seu carro na conta**.

## Arquivos

Todos são SVG vetoriais, com fundo transparente (exceto os ícones de app) e sem fontes externas: as letras são desenhadas como traços.

| Arquivo | Uso |
|---|---|
| `logo/contacarro-horizontal.svg` | Principal. Cabeçalho do site e do app, documentos e fundos claros |
| `logo/contacarro-horizontal-negativa.svg` | Fundo azul-noite ou escuro (texto branco) |
| `logo/contacarro-horizontal-mono.svg` | Uma cor só, azul-noite. Impressão em uma cor, carimbos |
| `logo/contacarro-horizontal-mono-branca.svg` | Uma cor só, branco. Sobre fotos ou cores fortes |
| `logo/contacarro-vertical.svg` | Símbolo em cima, nome embaixo. Telas de login e splash |
| `logo/contacarro-vertical-negativa.svg` | Vertical para fundo escuro |
| `logo/contacarro-logotipo.svg` | Só o nome, sem símbolo |
| `logo/contacarro-logotipo-negativo.svg` | Só o nome, para fundo escuro |
| `simbolo/contacarro-simbolo.svg` | Símbolo colorido, para fundo claro |
| `simbolo/contacarro-simbolo-negativo.svg` | Símbolo para fundo escuro (ponteiro e nota fiscal brancos) |
| `simbolo/contacarro-simbolo-mono.svg` | Símbolo em azul-noite |
| `simbolo/contacarro-simbolo-mono-branco.svg` | Símbolo em branco |
| `icones/icone-app.svg` | Ícone do app: quadrado azul-noite de 1024 px com cantos arredondados |
| `icones/icone-app-claro.svg` | Ícone do app em fundo branco |
| `icones/favicon.svg` | Favicon do site (`<link rel="icon" type="image/svg+xml" href="/favicon.svg">`) |
| `cores.json` | Cores da marca e cor de cada categoria do anel |
| `apresentacao/logo-sem-real.html` | Comparação das opções sem R$ (cédula, nota fiscal, moedas), com exportação. Abre direto no navegador |
| `apresentacao/propostas-de-logo.html` | Apresentação das 4 propostas originais (ainda com R$). Histórico |

Ainda não há PNGs. Para lojas de apps ou PWA, gere-os a partir de `icones/icone-app.svg` (512, 192 e 180 px).

## Cores

| Nome | Hex | Papel |
|---|---|---|
| Azul-noite | `#0B1B33` | Nome, ponteiro, nota fiscal e fundos escuros |
| Azul | `#2563EB` | Combustível. Também é a cor de ação da interface |
| Âmbar | `#FFB020` | Manutenção |
| Verde | `#10B981` | Documentos: IPVA, licenciamento e seguro |
| Coral | `#FF6B4A` | Multas, pedágios e estacionamento |

As quatro cores de apoio aparecem só no anel. Na interface, use as mesmas cores para as categorias nos gráficos e nos badges. Assim o logo funciona como legenda.

## Tipografia

- **Logo:** letras próprias, desenhadas em traço geométrico. "Conta" tem traço de 3,8 e "Carro" de 5,6, sobre uma altura de maiúscula de 36. O "a" é de um andar só, e o "o" final leva o segmento verde.
- **Textos do site e do app:** Manrope (Google Fonts), sans-serif geométrica que combina com o logo.

## Regras de uso

- **Tamanho mínimo:** a versão horizontal a partir de 120 px de largura. Abaixo disso, use só o símbolo.
- **Favicon:** abaixo de 24 px a nota fiscal vira um retângulo simples. É aceitável, porque o anel e o ponteiro carregam a forma.
- **Área de proteção:** deixe livre, em volta da marca, um espaço igual à altura do "o". Nada de texto, borda ou foto encostando.
- **Fundos:** a versão colorida vai sobre branco ou cinza claro. A negativa vai sobre azul-noite. Sobre fotos ou cores fortes, use a monocromática branca ou azul-noite.
- **Não fazer:** mudar a ordem das cores do anel, girar o ponteiro, trocar a nota fiscal por um símbolo de moeda (R$, $, €), aplicar sombra ou gradiente, esticar o logo ou recriá-lo com outra fonte.

## Referências

- Opções sem R$, online (privada, compartilhe pelo menu Share): https://claude.ai/artifact/3kxwR6p56sc2hXcrfqknzh
- Cópias locais: `apresentacao/logo-sem-real.html` e `apresentacao/propostas-de-logo.html`
- A apresentação online das 4 propostas originais não existe mais.
