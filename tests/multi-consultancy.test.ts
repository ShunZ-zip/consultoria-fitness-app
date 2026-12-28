import { beforeAll, describe, expect, it } from "vitest";
import { resetDb } from "../src/server/db";
import * as h13 from "../src/server/handlers13";
import * as h3 from "../src/server/handlers3";
import * as h4 from "../src/server/handlers4";
import * as h5 from "../src/server/handlers5";
import * as h10 from "../src/server/handlers10";
import { call, h, inviteStudent, publishWorkout, registerTrainer, setPerms, uuid } from "./helpers";

// Um aluno (mesma conta) em duas consultorias: Alfa e Beta. Nada de uma aparece na outra.
let alfa: string, beta: string;
let cookie: string, id: string;
let alfaId: string, betaId: string;
let vAlfa: string, vBeta: string, logAlfa: string, setAlfa: string, assessAlfa: string, chargeAlfa: string;

const invite = async (trainer: string) => (await call(h.createInvite, { cookie: trainer, body: { studentName: "Aluno Duplo" } })).body.token as string;
const accept = (token: string, body: unknown, c?: string) => call(h.acceptInvite, { cookie: c, params: { token }, body });
const switchTo = (consultancyId: string, c = cookie) => call(h.selectConsultancy, { cookie: c, body: { consultancyId } });
const list = async (c = cookie) => (await call(h.myConsultancies, { cookie: c })).body as { id: string; name: string; active: boolean }[];

beforeAll(async () => {
  await resetDb();
  alfa = await registerTrainer("mc-alfa");
  beta = await registerTrainer("mc-beta");
  const s = await inviteStudent(alfa, "mc");
  cookie = s.cookie; id = s.id;

  // Dados em Alfa.
  vAlfa = await publishWorkout(alfa, id);
  logAlfa = (await call(h.startLog, { body: {}, cookie, params: { id: vAlfa } })).body.id;
  setAlfa = (await call(h.getVersion, { cookie, params: { id: vAlfa } })).body.exercises[0].sets[0].id;
  await call(h.putLoggedSet, { method: "PUT", cookie, params: { id: logAlfa, setId: uuid() }, body: { versionSetId: setAlfa, reps: 10, loadKg: 40 } });
  await setPerms(alfa, id, { addExercises: true });
  await call(h13.updateStudentProfile, { method: "PUT", cookie: alfa, params: { id }, body: { phone: "11 90000-0001" } });
  const tpl = (await call(h4.createAssessmentTemplate, { cookie: alfa, body: { key: "triagem" } })).body.id;
  assessAlfa = (await call(h4.requestAssessment, { cookie: alfa, params: { id }, body: { templateId: tpl } })).body.id;
  await call(h4.postMessage, { cookie: alfa, params: { studentId: id }, body: { body: "mensagem da Alfa" } });
  await call(h5.createCharge, { cookie: alfa, params: { id }, body: { description: "Mensalidade Alfa", amountCents: 10000, dueDate: "2027-01-10" } });
  chargeAlfa = (await call(h5.myBilling, { cookie })).body.charges[0].id;
  await call(h4.postMyCheckin, { cookie, body: { answers: { sono: 7, energia: 7, fadiga: 3, estresse: 3, adesao: 7, dor: "Não" } } });

  // Entra na Beta com a mesma conta, já conectado.
  const r = await accept(await invite(beta), {}, cookie);
  expect(r.status).toBe(201);
  const both = await list();
  alfaId = both.find((c) => c.name === "Consultoria mc-alfa")!.id;
  betaId = both.find((c) => c.name === "Consultoria mc-beta")!.id;
  vBeta = await publishWorkout(beta, id);
});

describe("conta em duas consultorias", () => {
  it("o aceite conectado deixa a consultoria nova ativa e lista as duas", async () => {
    const both = await list();
    expect(both).toHaveLength(2);
    expect(both.find((c) => c.active)!.id).toBe(betaId);
    expect((await call(h.me, { cookie })).body.consultancyName).toBe("Consultoria mc-beta");
  });
  it("troca a consultoria ativa, só entre as próprias", async () => {
    expect((await switchTo(alfaId)).status).toBe(200);
    expect((await call(h.me, { cookie })).body.consultancyName).toBe("Consultoria mc-alfa");
    expect((await switchTo(uuid())).status).toBe(404);
    const stranger = await inviteStudent(beta, "mc-outro");
    expect((await switchTo(alfaId, stranger.cookie)).status).toBe(404);
    await switchTo(betaId);
  });
});

describe("isolamento entre as duas consultorias do mesmo aluno", () => {
  beforeAll(async () => { await switchTo(betaId); });

  it("treinos e registros", async () => {
    const versions = (await call(h.listVersions, { cookie })).body;
    expect(versions.map((v: any) => v.id)).toEqual([vBeta]);
    expect((await call(h.getVersion, { cookie, params: { id: vAlfa } })).status).toBe(404);
    expect((await call(h.listLogs, { cookie, params: { id: vAlfa } })).status).toBe(404);
    expect((await call(h3.getLastTraining, { cookie, params: { id: vBeta } })).body).toEqual({});
    expect((await call(h3.getMyEvolution, { cookie })).body.summary.sessionsCompleted).toBe(0);
    expect((await call(h3.getMyEvolution, { cookie })).body.exercises).toEqual([]);
    expect((await call(h10.myEngagement, { cookie })).status).toBe(200);
  });
  it("permissões e cadastro são por consultoria", async () => {
    expect((await call(h.getMyPermissions, { cookie })).body.addExercises).toBe(false);
    expect((await call(h13.getStudentProfile, { cookie: beta, params: { id } })).body.phone).toBeNull();
    await call(h13.updateStudentProfile, { method: "PUT", cookie: beta, params: { id }, body: { phone: "21 90000-0002" } });
    expect((await call(h13.getStudentProfile, { cookie: alfa, params: { id } })).body.phone).toBe("5511900000001");
    expect((await setPerms(beta, id, { reorder: true })).status).toBe(200);
    expect((await call(h.getStudentPermissions, { cookie: alfa, params: { id } })).body.addExercises).toBe(true);
  });
  it("avaliações, check-in, conversa e cobranças", async () => {
    expect((await call(h4.myAssessments, { cookie })).body).toEqual([]);
    expect((await call(h4.getAssessment, { cookie, params: { id: assessAlfa } })).status).toBe(404);
    expect((await call(h4.submitAssessment, { cookie, params: { id: assessAlfa }, body: { answers: {} } })).status).toBe(404);
    expect((await call(h4.getMyCheckin, { cookie })).body.last).toBeNull();
    expect((await call(h4.getThread, { cookie, params: {} })).body).toEqual([]);
    expect((await call(h4.unreadCount, { cookie })).body.count).toBe(0);
    const billing = (await call(h5.myBilling, { cookie })).body;
    expect(billing.charges).toEqual([]);
    expect(billing.contracts).toEqual([]);
    expect((await call(h5.simulateMyPayment, { cookie, params: { id: chargeAlfa }, body: { outcome: "paid" } })).status).toBe(404);
  });
  it("o personal de uma não vê o que é da outra", async () => {
    expect((await call(h.getVersion, { cookie: beta, params: { id: vAlfa } })).status).toBe(404);
    expect((await call(h3.getStudentEvolution, { cookie: beta, params: { id } })).body.exercises).toEqual([]);
    expect((await call(h4.listStudentAssessments, { cookie: beta, params: { id } })).body).toEqual([]);
    expect((await call(h4.listStudentCheckins, { cookie: beta, params: { id } })).body.items ?? []).toEqual([]);
    expect((await call(h4.getThread, { cookie: beta, params: { studentId: id } })).body).toEqual([]);
  });
  it("o que ficou na fila offline vai para a consultoria do próprio treino", async () => {
    // Aberta: Beta. A série é do treino da Alfa e continua valendo, sem aparecer na Beta.
    const r = await call(h.putLoggedSet, { method: "PUT", cookie, params: { id: logAlfa, setId: uuid() }, body: { versionSetId: setAlfa, reps: 11, loadKg: 40 } });
    expect(r.status).toBe(200);
    expect((await call(h.finishLog, { cookie, params: { id: logAlfa }, body: {} })).status).toBe(200);
    expect((await call(h3.getMyEvolution, { cookie })).body.summary.sessionsCompleted).toBe(0);
    await switchTo(alfaId);
    expect((await call(h3.getMyEvolution, { cookie })).body.summary.sessionsCompleted).toBe(1);
    await switchTo(betaId);
  });
});

describe("convite para quem já tem conta", () => {
  it("entra com e-mail e senha; senha errada ou repetição não consomem o convite", async () => {
    const other = await inviteStudent(alfa, "mc-senha");
    const token = await invite(beta);
    const email = "mc-senha@aluno.com";
    expect((await accept(token, { email, password: "senha-errada-1" })).status).toBe(409);
    const ok = await accept(token, { email, password: "senha-segura-1" });
    expect(ok.status).toBe(201);
    expect((await list(ok.cookie)).find((c) => c.active)!.id).toBe(betaId);
    expect(await list(other.cookie)).toHaveLength(2);

    const again = await invite(beta);
    expect((await accept(again, {}, ok.cookie)).status).toBe(409);
    expect((await call(h.getInvite, { params: { token: again }, cookie: ok.cookie })).body.account.member).toBe(true);
  });
  it("conta de personal não vira aluno", async () => {
    const token = await invite(beta);
    expect((await accept(token, {}, alfa)).status).toBe(409);
    expect((await accept(token, { email: "mc-alfa@teste.com", password: "senha-segura-1" })).status).toBe(409);
    expect((await call(h.getInvite, { params: { token } })).status).toBe(200);
  });
});
