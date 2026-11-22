import { count, desc, eq } from "drizzle-orm";

import { conexao } from "@/data/drizzle/conexao";
import { cartoes, decks } from "@/data/drizzle/schema";
import { Cartao, Deck } from "@/data/models/deck.model";
import {
    DadosCartao,
    DadosDeck,
    DecksRepository
} from "@/data/repositories/decks";

type CartaoEntity = typeof cartoes.$inferSelect;

const paraCartao = (entity: CartaoEntity): Cartao => ({
    id: entity.id.toString(),
    idDeck: entity.idDeck.toString(),
    frente: entity.frente,
    verso: entity.verso
});

class DrizzleDecksRepository implements DecksRepository {

    private static _instancia?: DecksRepository;

    private constructor() {}

    private async consultarDecks(idDeck?: number): Promise<Deck[]> {
        const linhas = await conexao
            .select({
                id: decks.id,
                titulo: decks.titulo,
                descricao: decks.descricao,
                publico: decks.publico,
                criadoEm: decks.criadoEm,
                totalCartoes: count(cartoes.id)
            })
            .from(decks)
            .leftJoin(cartoes, eq(cartoes.idDeck, decks.id))
            .where(idDeck === undefined ? undefined : eq(decks.id, idDeck))
            .groupBy(decks.id)
            .orderBy(desc(decks.id));

        return linhas.map((linha) => ({
            id: linha.id.toString(),
            titulo: linha.titulo,
            descricao: linha.descricao ?? undefined,
            publico: linha.publico,
            criadoEm: linha.criadoEm,
            totalCartoes: linha.totalCartoes
        }));
    }

    public listarDecks(): Promise<Deck[]> {
        return this.consultarDecks();
    }

    public async buscarDeck(id: string): Promise<Deck | undefined> {
        const [deck] = await this.consultarDecks(parseInt(id));

        return deck;
    }

    public async salvarDeck(dados: DadosDeck): Promise<Deck> {
        const [entity] = await conexao.insert(decks).values({
            titulo: dados.titulo,
            descricao: dados.descricao,
            publico: dados.publico,
            criadoEm: new Date().toISOString()
        }).returning();

        return (await this.buscarDeck(entity.id.toString()))!;
    }

    public async atualizarDeck(id: string, dados: DadosDeck): Promise<Deck> {
        await conexao.update(decks).set({
            titulo: dados.titulo,
            descricao: dados.descricao ?? null,
            publico: dados.publico
        }).where(eq(decks.id, parseInt(id)));

        return (await this.buscarDeck(id))!;
    }

    public async excluirDeck(id: string): Promise<void> {
        // Apaga os cartões explicitamente antes do deck, sem depender só do cascade.
        await conexao.delete(cartoes).where(eq(cartoes.idDeck, parseInt(id)));
        await conexao.delete(decks).where(eq(decks.id, parseInt(id)));
    }

    public async listarCartoes(idDeck: string): Promise<Cartao[]> {
        const entities = await conexao
            .select()
            .from(cartoes)
            .where(eq(cartoes.idDeck, parseInt(idDeck)))
            .orderBy(cartoes.id);

        return entities.map(paraCartao);
    }

    public async buscarCartao(id: string): Promise<Cartao | undefined> {
        const [entity] = await conexao
            .select()
            .from(cartoes)
            .where(eq(cartoes.id, parseInt(id)));

        return entity ? paraCartao(entity) : undefined;
    }

    public async salvarCartao(idDeck: string, dados: DadosCartao): Promise<Cartao> {
        const [entity] = await conexao.insert(cartoes).values({
            frente: dados.frente,
            verso: dados.verso,
            idDeck: parseInt(idDeck)
        }).returning();

        return paraCartao(entity);
    }

    public async atualizarCartao(id: string, dados: DadosCartao): Promise<Cartao> {
        const [entity] = await conexao.update(cartoes).set({
            frente: dados.frente,
            verso: dados.verso
        }).where(eq(cartoes.id, parseInt(id))).returning();

        return paraCartao(entity);
    }

    public async excluirCartao(id: string): Promise<void> {
        await conexao.delete(cartoes).where(eq(cartoes.id, parseInt(id)));
    }

    public static singleton(): DecksRepository {
        if (!DrizzleDecksRepository._instancia)
            DrizzleDecksRepository._instancia = new DrizzleDecksRepository();

        return DrizzleDecksRepository._instancia;
    }
}

export { DrizzleDecksRepository };
