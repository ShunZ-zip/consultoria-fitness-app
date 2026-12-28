import { beforeAll, expect, it } from "vitest";
import { resetDb } from "../src/server/db";
import { call, firstExercises, h, inviteStudent, publishWorkout, registerTrainer, setPerms, uuid } from "./helpers";
import { createRoutine, myRoutines } from "../src/server/handlers11";
import { workoutLabel } from "../src/lib/routine";

beforeAll(async () => { await resetDb(); });

it("edita a versão atual, remove a anterior sem registros e preserva uma ficha já iniciada", async () => {
  const trainer = await registerTrainer("workout-management");
  const student = await inviteStudent(trainer, "workout-management");
  const previous = await publishWorkout(trainer, student.id);
  const draft = await call(h.newVersion, { body: {}, cookie: trainer, params: { id: previous } });
  const id = draft.body.id;
  expect(id).not.toBe(previous);
  expect((await call(h.publishVersion, { body: {}, cookie: trainer, params: { id } })).status).toBe(200);
  expect((await call(h.deleteVersion, { method: "DELETE", cookie: trainer, params: { id: previous } })).status).toBe(200);
  expect((await call(h.getVersion, { cookie: trainer, params: { id: previous } })).status).toBe(404);

  const [exerciseId] = await firstExercises(trainer, 1);
  const edit = () => call(h.updatePublishedVersion, {
    method: "PATCH", cookie: trainer, params: { id },
    body: { name: "Treino editado", exercises: [{ exerciseId, sets: [{ reps: 8, loadKg: 17.5 }] }] },
  });
  expect((await edit()).status).toBe(200);
  const saved = await call(h.getVersion, { cookie: student.cookie, params: { id } });
  expect(saved.body).toMatchObject({ id, name: "Treino editado", version: 2 });
  const log = await call(h.startLog, { cookie: student.cookie, params: { id }, body: {} });
  expect(log.status).toBe(200);
  // com registro, editar publica a versão seguinte e preserva a executada
  const again = await edit();
  expect(again.status).toBe(200);
  expect(again.body.id).not.toBe(id);
  expect((await call(h.getVersion, { cookie: student.cookie, params: { id: again.body.id } })).body.version).toBe(3);
  expect((await call(h.listLogs, { cookie: student.cookie, params: { id } })).body).toHaveLength(1);
  expect((await call(h.deleteVersion, { method: "DELETE", cookie: trainer, params: { id } })).status).toBe(409);
});

it("exclui um treino com registros: some das listas, o histórico fica", async () => {
  const trainer = await registerTrainer("workout-delete");
  const student = await inviteStudent(trainer, "workout-delete");
  const id = await publishWorkout(trainer, student.id);
  await call(h.startLog, { cookie: student.cookie, params: { id }, body: {} });
  expect((await call(h.removeWorkout, { method: "DELETE", cookie: student.cookie, params: { id } })).status).toBe(403);
  expect((await call(h.removeWorkout, { method: "DELETE", cookie: trainer, params: { id } })).status).toBe(200);
  expect((await call(h.listVersions, { cookie: trainer })).body).toHaveLength(0);
  expect((await call(h.listVersions, { cookie: student.cookie })).body).toHaveLength(0);
  expect((await call(h.listLogs, { cookie: student.cookie, params: { id } })).body).toHaveLength(1);
});

it("persiste o formato alfabético e a permissão de PDF para o aluno", async () => {
  const trainer = await registerTrainer("routine-format");
  const student = await inviteStudent(trainer, "routine-format");
  const current = () => call(h.getStudentPermissions, { cookie: trainer, params: { id: student.id } });
  expect((await current()).body.downloadPdf).toBe(false);
  expect((await setPerms(trainer, student.id, { downloadPdf: true })).status).toBe(200);
  expect((await current()).body.downloadPdf).toBe(true);
  const routine = await call(createRoutine, { cookie: trainer, params: { id: student.id }, body: { name: "Rotina", workoutLabel: "alphabet" } });
  expect(routine.status).toBe(201);
  expect((await call(myRoutines, { cookie: student.cookie })).body).toContainEqual(expect.objectContaining({ id: routine.body.id, workoutLabel: "alphabet" }));
  expect(workoutLabel("alphabet", 26)).toBe("Treino AA");
});

it("salva a dupla de exercícios, a carga realizada e a confirmação da dupla", async () => {
  const trainer = await registerTrainer("exercise-pair");
  const student = await inviteStudent(trainer, "exercise-pair");
  const combinationId = uuid();
  const exercises = (await firstExercises(trainer)).map((exerciseId) => ({ exerciseId, combinationId, sets: [{ reps: 10, loadKg: 20 }] }));
  const result = await call(h.createVersion, { cookie: trainer, body: { studentId: student.id, name: "Treino combinado", publish: true, exercises } });
  expect(result.status).toBe(201);
  const id = result.body.id;
  const detail = (await call(h.getVersion, { cookie: student.cookie, params: { id } })).body;
  expect(detail.exercises.map((e: { combinationId: string }) => e.combinationId)).toEqual([combinationId, combinationId]);
  const log = (await call(h.startLog, { cookie: student.cookie, params: { id }, body: {} })).body;
  const exerciseIds = detail.exercises.map((e: { id: string }) => e.id);
  const saveLoad = await call(h.putLoggedSet, { method: "PUT", cookie: student.cookie, params: { id: log.id, setId: uuid() },
    body: { versionSetId: detail.exercises[0].sets[0].id, reps: 10, loadKg: 22.5 } });
  expect(saveLoad.status).toBe(200);
  const complete = await call(h.putExerciseCompletion, { method: "PUT", cookie: student.cookie, params: { id: log.id },
    body: { exerciseIds, completed: true } });
  expect(complete.status).toBe(200);
  const logs = (await call(h.listLogs, { cookie: student.cookie, params: { id } })).body;
  expect(logs[0].completedExercises).toEqual(expect.arrayContaining(exerciseIds));
  expect(logs[0].sets[0].loadKg).toBe(22.5);
});
