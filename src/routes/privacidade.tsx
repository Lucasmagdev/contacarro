import { createFileRoute } from "@tanstack/react-router";
import { ContactLine, LegalPage, Section } from "@/components/legal/LegalPage";

export const Route = createFileRoute("/privacidade")({
  head: () => ({ meta: [{ title: "Política de Privacidade · ContaCarro" }, { name: "description", content: "Como o ContaCarro coleta, usa e protege seus dados, e como exercer seus direitos pela LGPD." }] }),
  component: Privacy,
});

function Privacy() {
  return (
    <LegalPage title="Política de Privacidade">
      <Section title="Quem somos">
        <p>O ContaCarro (contacarro.com) é um aplicativo para controlar os gastos do carro. Esta política explica quais dados tratamos e por quê, conforme a Lei Geral de Proteção de Dados (LGPD, Lei 13.709/2018).</p>
      </Section>
      <Section title="Dados que coletamos">
        <ul className="list-disc pl-5">
          <li><strong className="text-white">Conta:</strong> nome e e-mail. Se você entrar com o Google, recebemos apenas nome, e-mail e foto de perfil que o Google compartilha; nunca sua senha do Google.</li>
          <li><strong className="text-white">Dados que você cadastra:</strong> seus carros (modelo, placa, quilometragem), gastos, abastecimentos, manutenções e lembretes.</li>
          <li><strong className="text-white">Pagamento:</strong> processado pelo Mercado Pago. Não guardamos número de cartão; recebemos apenas o status da assinatura.</li>
          <li><strong className="text-white">Uso do site:</strong> páginas visitadas e ações, medidas pelo Meta Pixel (Facebook/Instagram) para entender e melhorar nossos anúncios.</li>
        </ul>
      </Section>
      <Section title="Para que usamos">
        <ul className="list-disc pl-5">
          <li>Criar sua conta e sincronizar sua garagem entre dispositivos.</li>
          <li>Calcular custos, mostrar relatórios e enviar lembretes.</li>
          <li>Processar a assinatura dos planos pagos e dar suporte.</li>
          <li>Medir a eficácia dos nossos anúncios.</li>
        </ul>
        <p>Não vendemos seus dados.</p>
      </Section>
      <Section title="Com quem compartilhamos">
        <ul className="list-disc pl-5">
          <li><strong className="text-white">Supabase:</strong> hospedagem do banco de dados e da autenticação.</li>
          <li><strong className="text-white">Google:</strong> apenas se você escolher entrar com a conta Google.</li>
          <li><strong className="text-white">Mercado Pago:</strong> pagamentos e assinaturas.</li>
          <li><strong className="text-white">Meta (Facebook/Instagram):</strong> eventos de uso do site pelo Meta Pixel.</li>
        </ul>
      </Section>
      <Section title="Seus direitos (LGPD)">
        <p>Você pode, a qualquer momento, pedir acesso, correção, exportação (cópia) e exclusão dos seus dados, revogar consentimentos e questionar o tratamento. Fale conosco por <ContactLine />. Respondemos em prazo razoável e, ao excluir a conta, apagamos seus dados, salvo o que a lei exigir guardar.</p>
      </Section>
      <Section title="Segurança e retenção">
        <p>Os dados ficam em infraestrutura com acesso restrito por conta e comunicação criptografada. Guardamos os dados enquanto sua conta existir.</p>
      </Section>
      <Section title="Mudanças e contato">
        <p>Podemos atualizar esta política; a data no topo mostra a última versão. Dúvidas: <ContactLine />.</p>
      </Section>
    </LegalPage>
  );
}
