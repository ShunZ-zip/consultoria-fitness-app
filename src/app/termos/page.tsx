"use client";
import LegalLinks from "../../components/LegalLinks";
import Stage from "../../components/Stage";
import Wordmark from "../../components/Wordmark";

export default function Termos() {
  return (
    <Stage>
      <div style={{ marginBottom: 20 }}><Wordmark /></div>
      <article className="legal">
        <h1>Termos e Condições</h1>
        <p className="muted">Versão preliminar, ainda sem revisão jurídica.</p>

        <h2>O que é o FisIQ</h2>
        <p>Uma ferramenta de acompanhamento de musculação: o personal prescreve os treinos, o aluno registra o que fez e os dois acompanham a evolução.</p>

        <h2>Acesso</h2>
        <p>O aluno entra por convite do personal. Cada conta é pessoal: não compartilhe a sua senha.</p>

        <h2>Responsabilidades</h2>
        <ul>
          <li>O personal responde pela prescrição, pelas orientações e pelo cuidado com os dados dos alunos.</li>
          <li>O aluno informa com sinceridade o seu estado de saúde e interrompe o exercício se sentir dor ou mal-estar.</li>
        </ul>

        <h2>Saúde</h2>
        <p>O conteúdo é educativo e cada pessoa responde de um jeito. O app não substitui avaliação médica nem orientação individualizada.</p>

        <h2>Pagamentos</h2>
        <p>Os valores e a forma de pagamento da consultoria são combinados entre aluno e personal. O app ainda não processa pagamento real.</p>

        <h2>Mudanças</h2>
        <p>Estes termos podem mudar. A versão em vigor é a publicada nesta página.</p>
      </article>
      <LegalLinks />
    </Stage>
  );
}
