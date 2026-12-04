# Marca ContaCarro

Logo escolhido: **velocímetro** simplificado, em duas cores (azul-noite e azul), com ponteiro apontando pro trecho azul. Em 03/12/2026 o símbolo foi simplificado: saíram o anel de 4 cores e a nota fiscal, ficou só o mostrador e o ponteiro.

Esta pasta é a fonte oficial da marca. Use estes arquivos no app, na landing page e em qualquer material. Não redesenhe o logo em código: importe os SVGs daqui.

> Este logo substitui a "roda de gastos" descrita em `PROMPT.md` e a versão anterior com nota fiscal e anel de 4 cores.

## Conceito

- **Mostrador:** arco de 270°, maior parte em azul-noite e um trecho final em azul (o "tanto que já foi gasto").
- **Ponteiro:** aponta pro trecho azul, com um furo (anel) no centro.
- **Logotipo:** "ContaCarro" em texto normal, bold, sem letras desenhadas à mão.

Slogan opcional: **Seu carro na conta**.

## Arquivos

Todos são SVG vetoriais, com fundo transparente (exceto os ícones de app).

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
| `simbolo/contacarro-simbolo-negativo.svg` | Símbolo para fundo escuro (mostrador e ponteiro brancos) |
| `simbolo/contacarro-simbolo-mono.svg` | Símbolo em azul-noite |
| `simbolo/contacarro-simbolo-mono-branco.svg` | Símbolo em branco |
| `icones/icone-app.svg` | Ícone do app: quadrado azul-noite de 1024 px com cantos arredondados |
| `icones/icone-app-claro.svg` | Ícone do app em fundo branco |
| `icones/favicon.svg` | Favicon do site (`<link rel="icon" type="image/svg+xml" href="/favicon.svg">`) |
| `cores.json` | Cores da marca e cor de cada categoria de gasto na interface |
| `apresentacao/logo-sem-real.html` | Comparação das opções sem R$ (cédula, nota fiscal, moedas), com exportação. Histórico |
| `apresentacao/propostas-de-logo.html` | Apresentação das 4 propostas originais (ainda com R$). Histórico |

Ainda não há PNGs. Para lojas de apps ou PWA, gere-os a partir de `icones/icone-app.svg` (512, 192 e 180 px).

## Cores

| Nome | Hex | Papel |
|---|---|---|
| Azul-noite | `#0B1B33` | Nome, mostrador e fundos escuros |
| Azul | `#2563EB` | Trecho final do mostrador e ponteiro. Também é a cor de ação da interface |
| Âmbar | `#FFB020` | Categoria manutenção, só na interface |
| Verde | `#10B981` | Categoria documentos (IPVA, licenciamento, seguro), só na interface |
| Coral | `#FF6B4A` | Categoria multas, pedágios e estacionamento, só na interface |

As cores âmbar, verde e coral não aparecem mais no logo: ficam só como legenda de categorias nos gráficos e badges da interface.

## Tipografia

- **Logo:** texto normal, Arial/Helvetica bold (fonte do sistema, pra funcionar dentro do SVG sem depender de fonte externa).
- **Textos do site e do app:** Manrope (Google Fonts), sans-serif geométrica.

## Regras de uso

- **Tamanho mínimo:** a versão horizontal a partir de 120 px de largura. Abaixo disso, use só o símbolo.
- **Área de proteção:** deixe livre, em volta da marca, um espaço igual à altura do símbolo. Nada de texto, borda ou foto encostando.
- **Fundos:** a versão colorida vai sobre branco ou cinza claro. A negativa vai sobre azul-noite. Sobre fotos ou cores fortes, use a monocromática branca ou azul-noite.
- **Não fazer:** girar o ponteiro, trocar o azul do trecho final por outra cor, aplicar sombra ou gradiente, esticar o logo.

## Referências

- Opções sem R$, online (privada, compartilhe pelo menu Share): https://claude.ai/artifact/3kxwR6p56sc2hXcrfqknzh
- Cópias locais: `apresentacao/logo-sem-real.html` e `apresentacao/propostas-de-logo.html`
- A apresentação online das 4 propostas originais não existe mais.
