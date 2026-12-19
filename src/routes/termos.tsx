import { createFileRoute } from "@tanstack/react-router";
import { ContactLine, LegalPage, Section } from "@/components/legal/LegalPage";
import { personalOffer } from "@/data/plans";
import { formatMoney } from "@/lib/format";

export const Route = createFileRoute("/termos")({
  head: () => ({ meta: [{ title: "Termos de Uso · ContaCarro" }, { name: "description", content: "Regras de uso do ContaCarro: conta, planos, pagamentos e responsabilidades." }] }),
  component: Terms,
});

function Terms() {
  const offer = personalOffer();
  return (
    <LegalPage title="Termos de Uso">
      <Section title="Aceite">
        <p>Ao criar uma conta ou usar o ContaCarro (contacarro.com), você concorda com estes termos e com a Política de Privacidade.</p>
      </Section>
      <Section title="O serviço">
        <p>O ContaCarro ajuda a registrar e acompanhar gastos, manutenções e lembretes do seu carro. Os cálculos dependem dos dados que você informa; eles servem de apoio e não substituem orientação mecânica, contábil ou legal.</p>
      </Section>
      <Section title="Sua conta">
        <p>Você é responsável pelas informações cadastradas e por manter sua senha em segurança. O plano gratuito permite 1 carro por conta. Você pode excluir sua conta quando quiser.</p>
      </Section>
      <Section title="Planos e pagamento">
        <p>O plano Pessoal é pago, com valor de {formatMoney(offer.monthly)} por mês ou {formatMoney(offer.yearly)} por ano (cobrado uma vez ao ano). O pagamento é feito pelo Mercado Pago. Você pode cancelar a assinatura quando quiser; o acesso pago segue até o fim do período já pago. Valores podem mudar com aviso prévio.</p>
      </Section>
      <Section title="Uso adequado">
        <p>Não use o serviço para fins ilegais, nem tente acessar dados de outras pessoas ou prejudicar o funcionamento do sistema.</p>
      </Section>
      <Section title="Responsabilidade">
        <p>Trabalhamos para manter o serviço disponível e seus dados seguros, mas ele é oferecido “como está”, podendo ter interrupções. Recomendamos guardar seus comprovantes originais.</p>
      </Section>
      <Section title="Mudanças e contato">
        <p>Podemos atualizar estes termos; a data no topo mostra a última versão. Dúvidas: <ContactLine />.</p>
      </Section>
    </LegalPage>
  );
}
