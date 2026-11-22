import { SQLiteDatabase } from "expo-sqlite";

const MIGRATIONS_TABLE = "_migrations";

interface Migration {
    name: string;
    up: (db: SQLiteDatabase) => Promise<void>;
}

// Cada migração roda uma única vez e fica registrada na tabela _migrations.
// Para mudar o banco depois, NÃO edite as antigas: acrescente uma nova no fim.
const migrations: Migration[] = [
    {
        name: "001_create_table_decks",
        up: async (db) => {
            await db.execAsync(`
                CREATE TABLE decks (
                    id integer PRIMARY KEY AUTOINCREMENT NOT NULL,
                    titulo text NOT NULL,
                    descricao text,
                    publico integer NOT NULL DEFAULT 0,
                    criado_em text NOT NULL
                );
            `);
        }
    },
    {
        name: "002_create_table_cartoes",
        up: async (db) => {
            await db.execAsync(`
                CREATE TABLE cartoes (
                    id integer PRIMARY KEY AUTOINCREMENT NOT NULL,
                    frente text NOT NULL,
                    verso text NOT NULL,
                    id_deck integer NOT NULL,
                    FOREIGN KEY (id_deck) REFERENCES decks(id) ON UPDATE no action ON DELETE cascade
                );
            `);
        }
    }
];

const executarMigracoes = async (db: SQLiteDatabase) => {
    try {
        await db.execAsync(`
            CREATE TABLE IF NOT EXISTS ${MIGRATIONS_TABLE} (
                id INTEGER PRIMARY KEY,
                name TEXT UNIQUE NOT NULL,
                executed_at INTEGER DEFAULT (cast((julianday('now') - 2440587.5) * 86400000 as integer))
            )
        `);
        for (const migration of migrations) {
            const jaAplicada = await db.getFirstAsync(
                `SELECT * FROM ${MIGRATIONS_TABLE} WHERE name = ?`,
                [migration.name]
            );
            if (!jaAplicada) {
                await migration.up(db);
                await db.runAsync(
                    `INSERT INTO ${MIGRATIONS_TABLE} (name) VALUES (?)`,
                    [migration.name]
                );
            }
        }
    } catch (e) {
        console.error("Erro ao executar migrações SQLite:", e);
        throw e;
    }
};

export { executarMigracoes, Migration, migrations };
