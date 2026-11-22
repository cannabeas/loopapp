import { drizzle } from "drizzle-orm/expo-sqlite";
import * as SQLite from "expo-sqlite";

import { executarMigracoes } from "./_migracoes";
import * as schema from "./schema";

const expoDb = SQLite.openDatabaseSync(
    "loop.db",
    { enableChangeListener: true }
);
// O SQLite só respeita chaves estrangeiras (e o ON DELETE cascade) se isso estiver ligado.
expoDb.execSync("PRAGMA foreign_keys = ON;");

export const inicializarDbSQLite = async () => {
    try {
        await executarMigracoes(expoDb);
    } catch (e) {
        console.error("Erro ao inicializar banco de dados SQLite", e);
        throw e;
    }
};

export const conexao = drizzle(expoDb, { schema });
