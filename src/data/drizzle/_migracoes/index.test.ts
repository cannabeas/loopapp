import { SQLiteDatabase } from "expo-sqlite";

import { executarMigracoes, migrations } from ".";

const criarBancoFalso = (jaAplicadas: string[] = []) => {
    const execAsync = jest.fn().mockResolvedValue(undefined);
    const runAsync = jest.fn().mockResolvedValue(undefined);
    const getFirstAsync = jest.fn(async (_sql: string, params: string[]) =>
        jaAplicadas.includes(params[0]) ? { name: params[0] } : null
    );

    return {
        db: { execAsync, runAsync, getFirstAsync } as unknown as SQLiteDatabase,
        execAsync,
        runAsync
    };
};

describe("Migrações do banco SQLite", () => {
    it("Deve ter nomes de migração únicos", () => {
        const nomes = migrations.map((m) => m.name);

        expect(new Set(nomes).size).toBe(nomes.length);
    });

    it("Deve aplicar e registrar todas as migrações em um banco novo", async () => {
        const { db, runAsync } = criarBancoFalso();

        await executarMigracoes(db);

        const registradas = runAsync.mock.calls.map((chamada) => chamada[1][0]);
        expect(registradas).toEqual(migrations.map((m) => m.name));
    });

    it("Não deve reaplicar uma migração que já foi executada", async () => {
        const { db, runAsync } = criarBancoFalso([migrations[0].name]);

        await executarMigracoes(db);

        const registradas = runAsync.mock.calls.map((chamada) => chamada[1][0]);
        expect(registradas).not.toContain(migrations[0].name);
        expect(registradas).toContain(migrations[1].name);
    });
});
