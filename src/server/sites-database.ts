import { AsyncLocalStorage } from "node:async_hooks";
import { Client, types } from "@neondatabase/serverless";
import type { Db } from "./db";
import { migrate } from "./sites-migrate";

const database = new AsyncLocalStorage<() => Promise<Db>>();
let migratedConnection: string | undefined;

export function getDb(): Promise<Db> {
  const open = database.getStore();
  if (!open) throw new Error("Banco indisponível fora de uma requisição");
  return open();
}

// As rotas existentes usam query e transações interativas da interface do PGlite.
// No GPT Sites essas operações são executadas numa conexão PostgreSQL por requisição.
export async function withSitesDatabase(connectionString: string, run: () => Promise<Response>) {
  let client: Client | undefined;
  let pending: Promise<Db> | undefined;

  async function open() {
    const connection = new Client({
      connectionString,
      connectionTimeoutMillis: 8000,
      // O app usa DATE como YYYY-MM-DD e timestamps como instantes.
      types: {
        getTypeParser: (oid, format) => oid === 1082 && format !== "binary"
          ? (value: string) => value
          : types.getTypeParser(oid, format),
      },
    });
    client = connection;
    await connection.connect();
    if (migratedConnection !== connectionString) {
      await migrate(connection);
      migratedConnection = connectionString;
    }

    const query = (sql: string, values?: unknown[]) => connection.query(sql, values);
    const wrapper = {
      query,
      async transaction<T>(callback: (transaction: { query: typeof query }) => Promise<T>) {
        await query("begin");
        try {
          const result = await callback({ query });
          await query("commit");
          return result;
        } catch (error) {
          await query("rollback").catch(() => undefined);
          throw error;
        }
      },
    };
    return wrapper as unknown as Db;
  }

  try {
    return await database.run(() => pending ??= open(), run);
  } finally {
    if (client) await client.end().catch(() => undefined);
  }
}
