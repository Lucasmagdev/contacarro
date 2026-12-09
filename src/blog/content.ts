import { custos } from "./custos";
import { combustivel } from "./combustivel";
import { manutencao } from "./manutencao";
import { rotina } from "./rotina";
import { decisoes } from "./decisoes";
import { ferramentas } from "./ferramentas";
import { nextSteps } from "./next-steps";

type Recommendation = { text: string; href: string; label: string };

const groups = [
  { name: "Custos do carro", drafts: custos },
  { name: "Combustível e consumo", drafts: combustivel },
  { name: "Manutenção e oficina", drafts: manutencao },
  { name: "Histórico e rotina", drafts: rotina },
  { name: "Decisões e comparativos", drafts: decisoes },
  { name: "Ferramentas e serviços", drafts: ferramentas },
];

export const editorial = groups.flatMap(({ name, drafts }) => drafts.split(/\r?\n\r?\n/).map((record) => {
  const [heading, excerpt, answer, context, scenario, checklist, audit, errors, ...questions] = record.split(/\r?\n/);
  const [title, photo] = heading.split("|");
  const [basis, comparison] = context.split("|");
  const [collect, ...inputs] = checklist.split("|");
  const [verify, ...checks] = audit.split("|");
  const faq = questions.slice(0, 3).map((question) => question.split("|") as [string, string]);
  const [recommendationText, href, label] = questions[3]?.split("|") ?? [];
  const recommendation: Recommendation | undefined = href ? { text: recommendationText, href, label } : undefined;

  return {
    title,
    excerpt,
    category: name,
    photo,
    intro: [
      answer,
      `${basis} Antes de preencher o controle, indique se os dados representam o que já aconteceu ou uma previsão. Essa indicação evita que um valor estimado continue aparecendo como confirmado quando você volta ao assunto depois.`,
      `${comparison} Anote qual veículo está sendo avaliado e qual período os valores cobrem. Se você comparar mais de uma opção, mantenha a mesma unidade e registre separadamente qualquer dado que ainda precise de confirmação.`,
    ],
    scenario,
    sections: [
      {
        title: collect,
        text: "Comece pelas informações que você consegue recuperar sem adivinhar. A melhor referência é aquela que pode ser consultada de novo quando surgir uma diferença. Ao guardar comprovantes de fontes distintas, use um registro principal: assim, a nota e a cobrança do mesmo evento podem servir de conferência sem virar dois lançamentos.",
        items: inputs,
      },
      {
        title: verify,
        text: "Revise o resultado antes de usar o total para decidir. Se houver uma diferença, escolha um registro e refaça o caminho até a origem, em vez de alterar a soma para que ela bata. Na próxima conferência, experimente começar pelos itens que têm maior peso ou cuja data esteja perto do fechamento.",
        items: checks,
        recommendation,
      },
      {
        title: "Quais erros merecem atenção?",
        text: errors,
      },
      {
        title: "O que fazer com o resultado?",
        text: nextSteps[title.split(":")[0]],
      },
    ],
    next: "Se tiver dúvida sobre como organizar esses registros no app, envie sua pergunta pelo formulário com o assunto deste guia já preenchido.",
    faq,
  };
}));
