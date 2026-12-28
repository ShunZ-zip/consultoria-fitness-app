"use client";
import LegalLinks from "../../components/LegalLinks";
import Stage from "../../components/Stage";
import Wordmark from "../../components/Wordmark";

export default function Privacidade() {
  return (
    <Stage>
      <div style={{ marginBottom: 20 }}><Wordmark /></div>
      <article className="legal">
        <h1>Política de Privacidade</h1>
        <p className="muted">Versão preliminar, ainda sem revisão jurídica.</p>

        <h2>Que dados guardamos</h2>
        <ul>
          <li>Conta: nome, e-mail e senha (a senha é guardada apenas em forma cifrada, que não permite lê-la).</li>
          <li>Treino: fichas prescritas, séries, cargas e esforço que você registra.</li>
          <li>Saúde e acompanhamento: avaliações, check-ins e o que você informar no perfil.</li>
          <li>Conversa entre personal e aluno.</li>
          <li>Cobrança: contratos, valores e situação dos pagamentos. O app não processa pagamento real nem pede dados de cartão.</li>
          <li>Segurança: registro de acessos às avaliações.</li>
        </ul>

        <h2>Para que usamos</h2>
        <p>Para prescrever, registrar e acompanhar o treino e administrar a consultoria. Não vendemos dados e não usamos publicidade nem serviços externos de inteligência artificial.</p>

        <h2>Quem pode ver</h2>
        <p>Os dados de saúde de um aluno ficam restritos a ele e ao personal que o acompanha. Outros alunos e outros personais não têm acesso.</p>

        <h2>Cookies e armazenamento no aparelho</h2>
        <p>Usamos um único cookie, necessário para manter você conectado, que expira em 90 dias. O navegador também guarda o tema escolhido e uma cópia de telas já visitadas, para o treino funcionar sem internet; essa cópia é apagada quando você entra ou sai da conta.</p>
        <p>Alguns exercícios têm vídeo do YouTube incorporado no modo de privacidade reforçada. A miniatura que aparece ao lado do exercício também vem do YouTube. Ao reproduzir o vídeo, valem as regras do YouTube.</p>

        <h2>Seus direitos</h2>
        <p>Pela Lei Geral de Proteção de Dados (Lei 13.709/2018), você pode pedir para ver, corrigir, levar ou excluir os seus dados, e retirar o consentimento. Aluno: fale com o seu personal pelo chat do app.</p>
      </article>
      <LegalLinks />
    </Stage>
  );
}
