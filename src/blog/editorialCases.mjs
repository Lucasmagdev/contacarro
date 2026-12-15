const accent="#15558d"
const cases={
  "custo-por-km-do-carro-como-calcular": {
    "title": "Quanto muda o custo por km quando entram os gastos fixos?",
    "context": "Um motorista roda 1.200 km no mês, gasta R$ 720 de combustível e tem R$ 600 de seguro, estacionamento e manutenção.",
    "steps": [
      [
        "Só combustível",
        "R$ 720 divididos por 1.200 km dão R$ 0,60 por quilômetro."
      ],
      [
        "Com demais custos",
        "R$ 720 + R$ 600 somam R$ 1.320 no mês."
      ],
      [
        "Custo total por km",
        "R$ 1.320 divididos por 1.200 km sobem para R$ 1,10 por quilômetro."
      ]
    ],
    "lesson": "Calcule os dois números no fechamento do mês: só combustível para acompanhar consumo e total para decidir sobre viagens ou trabalho."
  },
  "gasto-mensal-do-carro-o-que-entra-na-conta": {
    "title": "O gasto mensal disparou ou houve só uma revisão pontual?",
    "context": "Uma motorista compara dois meses: no primeiro gastou R$ 600 e no segundo desembolsou R$ 1.520.",
    "steps": [
      [
        "Mês 1",
        "R$ 500 de combustível e R$ 100 de estacionamento somam R$ 600 de rotina."
      ],
      [
        "Mês 2",
        "R$ 520 de combustível, R$ 100 de estacionamento e R$ 900 de revisão anual."
      ],
      [
        "Leitura real",
        "A rotina subiu apenas R$ 20; os R$ 900 restantes são manutenção programada."
      ]
    ],
    "lesson": "Separe despesas recorrentes de revisões ou pagamentos anuais antes de concluir que seu gasto mensal saiu do controle."
  },
  "gasolina-ou-etanol-como-comparar-pelo-seu-carro": {
    "title": "Qual combustível sai mais barato por quilômetro no seu carro?",
    "context": "Na bomba, a gasolina custa R$ 6,00 e o etanol custa R$ 4,00. O carro faz 12 km/l na gasolina e 8,5 km/l no etanol.",
    "steps": [
      [
        "Gasolina por km",
        "R$ 6,00 divididos por 12 km/l dão R$ 0,50 por quilômetro."
      ],
      [
        "Etanol por km",
        "R$ 4,00 divididos por 8,5 km/l dão cerca de R$ 0,47 por quilômetro."
      ],
      [
        "Escolha",
        "Neste consumo real, o etanol economiza R$ 0,03 a cada quilômetro rodado."
      ]
    ],
    "lesson": "Meça dois tanques cheios de cada combustível no seu trajeto habitual e divida o preço do posto pelo seu próprio km/l."
  },
  "consumo-do-carro-em-km-l-como-medir": {
    "title": "Como fechar um ciclo de consumo sem depender de estimativa?",
    "context": "Um motorista enche o tanque com o odômetro em 40.000 km e volta a encher quando o painel marca 40.420 km.",
    "steps": [
      [
        "Distância rodada",
        "40.420 menos 40.000 resultam em 420 km percorridos no ciclo."
      ],
      [
        "Volume reposto",
        "A bomba marca 35 litros até o travamento automático."
      ],
      [
        "Média real",
        "420 km divididos por 35 litros entregam 12 km/l."
      ]
    ],
    "lesson": "Anote odômetro e litros em dois abastecimentos completos seguidos e compare o resultado com o que o painel do carro mostrava."
  },
  "carro-proprio-ou-aluguel-como-comparar-os-custos": {
    "title": "Para quem usa o carro só em viagens, comprar ou alugar?",
    "context": "Uma família usa carro apenas 12 dias por ano (24 dias em dois anos) e compara manter um carro próprio com alugar quando precisa.",
    "steps": [
      [
        "Carro próprio (24 meses)",
        "R$ 4.800 de seguro e IPVA, R$ 3.600 de manutenção e R$ 7.200 de depreciação somam R$ 15.600 (R$ 650/mês)."
      ],
      [
        "Aluguel (24 dias)",
        "24 diárias a R$ 250 somam R$ 6.000 no mesmo período (R$ 250/mês)."
      ],
      [
        "Equilíbrio",
        "Com uso raro, o aluguel economiza R$ 400 por mês mesmo sem contar garagem."
      ]
    ],
    "lesson": "Conte quantos dias reais você precisou de carro nos últimos três meses e multiplique pela diária média da sua cidade para comparar."
  },
  "financiamento-do-carro-como-ler-o-custo-total": {
    "title": "Quanto custa o carro no fim do financiamento?",
    "context": "Um carro de R$ 50.000 é negociado com entrada de R$ 10.000 e 48 parcelas fixas de R$ 1.250.",
    "steps": [
      [
        "Soma das parcelas",
        "48 × R$ 1.250 somam R$ 60.000 ao longo de quatro anos."
      ],
      [
        "Total desembolsado",
        "Com os R$ 10.000 de entrada, o pagamento chega a R$ 70.000."
      ],
      [
        "Custo do crédito",
        "São R$ 20.000 acima do preço à vista, fora seguro, IPVA e manutenção."
      ]
    ],
    "lesson": "Antes de assinar, multiplique a parcela pelo número de meses, some a entrada e peça o Custo Efetivo Total (CET) por escrito."
  },
  "reserva-para-manutencao-do-carro-como-montar": {
    "title": "Quanto guardar por mês para não parcelar a revisão?",
    "context": "Um motorista revisa o manual e o estado dos pneus para estimar os gastos de manutenção dos próximos 12 meses.",
    "steps": [
      [
        "Previsto no ano",
        "R$ 900 de revisão periódica e R$ 900 de provisão para a próxima troca de pneus."
      ],
      [
        "Margem extra",
        "Soma R$ 600 para pequenos imprevistos, fechando R$ 2.400 no ano."
      ],
      [
        "Meta mensal",
        "R$ 2.400 divididos por 12 meses equivalem a separar R$ 200 todo mês."
      ]
    ],
    "lesson": "Liste suas próximas duas revisões e itens de desgaste com cotação real, divida por 12 e acompanhe se a reserva cobre o ano."
  },
  "estacionamento-mensal-ou-avulso-como-comparar": {
    "title": "A partir de quantos dias no mês o mensalista compensa?",
    "context": "Um estacionamento perto do trabalho cobra R$ 360 no plano mensal ou R$ 24 na diária avulsa.",
    "steps": [
      [
        "Ponto de empate",
        "R$ 360 divididos por R$ 24 dão exatamente 15 dias de uso no mês."
      ],
      [
        "Regime híbrido",
        "Indo 12 dias no mês, o avulso custa R$ 288 e economiza R$ 72."
      ],
      [
        "Presencial cheio",
        "Indo 20 dias no mês, o avulso sobe para R$ 480 e o mensalista economiza R$ 120."
      ]
    ],
    "lesson": "Divida o valor do plano mensal pelo preço da diária e confira nos últimos dois meses quantos dias você realmente estacionou lá."
  },
  "posto-mais-barato-como-comparar-preco-e-distancia": {
    "title": "Desviar 14 km por um desconto de R$ 0,20 vale a pena?",
    "context": "Um motorista vai abastecer 40 litros e vê um posto R$ 0,20 mais barato, mas 7 km fora da rota (14 km ida e volta).",
    "steps": [
      [
        "Economia na bomba",
        "40 litros × R$ 0,20 geram R$ 8,00 de desconto no abastecimento."
      ],
      [
        "Custo do desvio",
        "14 km extras a R$ 0,60 por km de combustível consomem R$ 8,40."
      ],
      [
        "Saldo final",
        "O desvio custa R$ 0,40 a mais, sem contar o tempo gasto no trânsito."
      ]
    ],
    "lesson": "Multiplique a economia por litro pelos litros que vai colocar e compare com a distância extra de ida e volta vezes seu custo por km."
  },
  "franquia-do-seguro-como-comparar-com-o-custo-do-reparo": {
    "title": "Vale acionar o seguro quando o reparo passa pouco da franquia?",
    "context": "Um dano de funilaria foi orçado em R$ 2.200 em oficina particular, e a franquia da apólice é de R$ 1.800.",
    "steps": [
      [
        "Diferença imediata",
        "Acionar o seguro economiza R$ 400 na hora do conserto."
      ],
      [
        "Efeito na renovação",
        "Se o sinistro reduzir R$ 600 no desconto da renovação, o custo total sobe para R$ 2.400."
      ],
      [
        "Decisão",
        "Pagar particular sai R$ 200 mais barato e preserva a classe de bônus."
      ]
    ],
    "lesson": "Antes de abrir o sinistro, peça dois orçamentos particulares e pergunte ao corretor qual o impacto estimado na renovação da apólice."
  }
}
const escape = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')

export function visual(slug) {
  if (!Object.hasOwn(cases, slug)) return ''
  const {title,context,steps,lesson} = cases[slug]
  return `<figure class="cx-estudo" style="--ink:${accent}">
<style>
.cx-estudo{background:#f6f8fc;color:#182339;border-top:4px solid var(--ink);border-radius:12px;margin:2rem 0;padding:clamp(16px,3vw,28px);font:normal 16px/1.55 system-ui,sans-serif;overflow-wrap:anywhere}
.cx-estudo figcaption{color:var(--ink);font:bold 12px/1.5 system-ui;letter-spacing:.09em;text-transform:uppercase}
.cx-estudo strong{display:block;color:#142139;font:bold 1.35rem/1.25 system-ui;margin:.55rem 0}
.cx-estudo .cx-flow{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,160px),1fr));gap:12px;margin:1.2rem 0}
.cx-estudo .cx-item{background:white;padding:14px;box-shadow:inset 0 0 0 1px #dce3ee;border-radius:9px;font-size:15px}
.cx-estudo b{display:block;color:var(--ink);margin-bottom:.5rem}
.cx-estudo .cx-check{border-left:3px solid var(--ink);padding-left:14px}
</style>
<figcaption>Estudo de caso · Cenário ilustrativo</figcaption>
<strong>${escape(title)}</strong>${escape(context)}
<div class="cx-flow" role="list">${steps.map(([key,value],i)=>`<div class="cx-item" role="listitem"><b>0${i+1} · ${escape(key)}</b>${escape(value)}</div>`).join('')}</div>
<div class="cx-check"><b>Para testar</b>${escape(lesson)}</div></figure>`
}

