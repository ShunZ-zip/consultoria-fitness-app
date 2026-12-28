import { randomUUID } from "node:crypto";
import {
  MIGRATION_2_SQL, MIGRATION_3_SQL, MIGRATION_4_SQL, MIGRATION_5_SQL,
  MIGRATION_6_SQL, MIGRATION_7_SQL, MIGRATION_8_SQL, MIGRATION_9_SQL,
  MIGRATION_10_SQL, MIGRATION_11_SQL, MIGRATION_12_SQL, MIGRATION_13_SQL,
  MIGRATION_14_SQL, MIGRATION_15_SQL, MIGRATION_16_SQL, MIGRATION_17_SQL, MIGRATION_18_SQL, MIGRATION_19_SQL, OFFICIAL_EXERCISES, SCHEMA_SQL,
} from "./schema";
import { has3D, modelUrl } from "../lib/exercise3d";
import { REFERENCE_VIDEOS, youtubeWatchUrl } from "../lib/referenceVideos";
import { MEDIA_LICENSE } from "./officialMedia";

const migrations = [
  SCHEMA_SQL, MIGRATION_2_SQL, MIGRATION_3_SQL, MIGRATION_4_SQL, MIGRATION_5_SQL,
  MIGRATION_6_SQL, MIGRATION_7_SQL, MIGRATION_8_SQL, MIGRATION_9_SQL,
  MIGRATION_10_SQL, MIGRATION_11_SQL, MIGRATION_12_SQL, MIGRATION_13_SQL,
  MIGRATION_14_SQL, MIGRATION_15_SQL, MIGRATION_16_SQL, MIGRATION_17_SQL,
  MIGRATION_18_SQL, MIGRATION_19_SQL,
];

type Connection = {
  query(sql: string, values?: unknown[]): Promise<{ rows: unknown[] }>;
};

async function updateCatalog(db: Connection) {
  const catalog = OFFICIAL_EXERCISES.map(({ name, equipment, primary, secondary }) => ({
    id: randomUUID(), name, equipment, muscle: primary.join(" / "), primary, secondary,
  }));
  await db.query(`
    insert into exercises (id, name, equipment, muscle, primary_muscles, secondary_muscles)
    select c.id, c.name, c.equipment, c.muscle, c.primary, c.secondary
    from jsonb_to_recordset($1::jsonb) as c(id uuid, name text, equipment text, muscle text, "primary" text[], secondary text[])
    where not exists (select from exercises e where e.consultancy_id is null and e.name = c.name)
  `, [JSON.stringify(catalog)]);
  await db.query(`
    update exercises e set muscle = c.muscle, primary_muscles = c.primary, secondary_muscles = c.secondary
    from jsonb_to_recordset($1::jsonb) as c(name text, muscle text, "primary" text[], secondary text[])
    where e.consultancy_id is null and e.name = c.name
  `, [JSON.stringify(catalog)]);

  const media = [
    ...catalog.filter((item) => has3D(item.name)).map(({ name }) => ({
      id: randomUUID(), name, kind: "animation", url: modelUrl(name),
      title: `${name} (animação 3D)`, license: MEDIA_LICENSE,
    })),
    ...Object.entries(REFERENCE_VIDEOS).map(([name, video]) => ({
      id: randomUUID(), name, kind: "video", url: youtubeWatchUrl(video.id), title: video.title,
      license: `Vídeo de terceiros: ${video.author} (YouTube), exibido por incorporação com crédito ao canal`,
    })),
  ];
  await db.query(`
    insert into exercise_media (id, exercise_id, kind, title, url, license)
    select m.id, e.id, m.kind, m.title, m.url, m.license
    from jsonb_to_recordset($1::jsonb) as m(id uuid, name text, kind text, title text, url text, license text)
    join exercises e on e.consultancy_id is null and e.name = m.name
    where not exists (
      select from exercise_media existing
      where existing.exercise_id = e.id and existing.consultancy_id is null and existing.url = m.url
    )
  `, [JSON.stringify(media)]);
}

export async function migrate(db: Connection) {
  await db.query("begin");
  try {
    // Impede duas instâncias de aplicar a mesma migração ao mesmo tempo.
    await db.query("select pg_advisory_xact_lock(1986036621)");
    await db.query("create table if not exists fisiq_migrations (version int primary key)");
    const result = await db.query("select version from fisiq_migrations order by version desc limit 1");
    const current = (result.rows[0] as { version: number } | undefined)?.version ?? 0;
    if (current > migrations.length) throw new Error("Versão do banco é mais recente que a aplicação");
    if (current < migrations.length) {
      // Uma operação separada por versão. O protocolo simples aceita múltiplas
      // instruções, incluindo as funções e os gatilhos PostgreSQL do app.
      for (const migration of migrations.slice(current)) await db.query(migration);
      await updateCatalog(db);
      await db.query("insert into fisiq_migrations (version) values ($1)", [migrations.length]);
    }
    await db.query("commit");
  } catch (error) {
    await db.query("rollback").catch(() => undefined);
    throw error;
  }
}
