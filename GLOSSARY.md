# FisIQ

Plataforma em que personais mantêm suas consultorias e acompanham o treinamento individual dos alunos.

## Language

### Pessoas

**Personal**:
Profissional dono de uma única Consultoria, que prescreve Treinos e acompanha Alunos. Nunca é também Aluno.
_Avoid_: Instrutor, treinador, trainer

**Aluno**:
Pessoa que treina sob acompanhamento de um ou mais Personais, online ou presencialmente. Pode existir sem estar em nenhuma Consultoria.
_Avoid_: Cliente, student

**Admin geral**:
Responsável pela plataforma, que enxerga todas as Consultorias sem fazer parte delas.
_Avoid_: Superusuário

### Organização

**Consultoria**:
O espaço de trabalho de um Personal, que reúne seus Alunos, isolado das demais Consultorias.
_Avoid_: Empresa, academia, conta

**Modalidade**:
Tipo de atividade física definido pelo Admin geral, como Musculação. Cada Consultoria escolhe quais oferece.
_Avoid_: Grupo, turma, categoria

**Matrícula**:
O vínculo entre um Aluno e uma Consultoria. Só termina quando o Personal a cancela; sair de uma Modalidade não a encerra nem interrompe o pagamento.
_Avoid_: Vínculo, assinatura

**Participação**:
A presença de um Aluno matriculado em uma das Modalidades oferecidas pela Consultoria. Um Aluno pode ter várias.

**Cancelamento**:
O encerramento de uma Matrícula pelo Personal, a pedido do Aluno. Não perdoa o que já venceu.

**Contrato**:
O acordo de pagamento recorrente de um Aluno com uma Consultoria.
_Avoid_: Plano, assinatura

**Cobrança**:
Um valor devido por um Aluno a uma Consultoria, com vencimento.
_Avoid_: Fatura, mensalidade

**Convite**:
Chamada de uso único e com validade para um Aluno entrar em uma Modalidade de uma Consultoria.

### Treinamento

**Treino**:
Prescrição individual de exercícios feita para um Aluno em uma Participação.
_Avoid_: Programa, ficha

**Versão do treino**:
Um estado do Treino, em rascunho ou publicado. Depois de executada, não muda mais.

**Rotina**:
Agrupamento dos Treinos de um Aluno em um período, com objetivo. Não é uma agenda.
_Avoid_: Periodização, agenda

**Sessão de treino**:
Uma execução de uma Versão do treino pelo Aluno, com o que foi de fato realizado.
_Avoid_: Log, registro

### Acompanhamento

**Avaliação**:
Questionário ou medição pedido a um Aluno em uma Consultoria, sempre individual.

**Anamnese**:
Tipo de Avaliação que levanta objetivo, experiência e histórico de saúde do Aluno.

**Check-in**:
Respostas periódicas do Aluno sobre como está indo, com alertas para o Personal.
