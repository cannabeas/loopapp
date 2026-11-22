import { Cartao, Deck } from "@/data/models/deck.model";
import {
    DadosCartao,
    DadosDeck,
    DecksRepository
} from "@/data/repositories/decks";
import { DeckService } from "./service";

// Repositório em memória: permite testar as regras sem SQLite.
class RepositorioEmMemoria implements DecksRepository {
    public decks: Deck[] = [];
    public cartoes: Cartao[] = [];
    private proximoId = 1;

    async listarDecks() { return this.decks; }
    async buscarDeck(id: string) { return this.decks.find((d) => d.id === id); }
    async salvarDeck(dados: DadosDeck) {
        const deck: Deck = {
            id: String(this.proximoId++),
            ...dados,
            criadoEm: "2026-11-05T12:00:00.000Z",
            totalCartoes: 0
        };
        this.decks.push(deck);
        return deck;
    }
    async atualizarDeck(id: string, dados: DadosDeck) {
        const deck = this.decks.find((d) => d.id === id)!;
        Object.assign(deck, dados);
        return deck;
    }
    async excluirDeck(id: string) {
        this.decks = this.decks.filter((d) => d.id !== id);
        this.cartoes = this.cartoes.filter((c) => c.idDeck !== id);
    }
    async listarCartoes(idDeck: string) {
        return this.cartoes.filter((c) => c.idDeck === idDeck);
    }
    async buscarCartao(id: string) { return this.cartoes.find((c) => c.id === id); }
    async salvarCartao(idDeck: string, dados: DadosCartao) {
        const cartao: Cartao = { id: String(this.proximoId++), idDeck, ...dados };
        this.cartoes.push(cartao);
        return cartao;
    }
    async atualizarCartao(id: string, dados: DadosCartao) {
        const cartao = this.cartoes.find((c) => c.id === id)!;
        Object.assign(cartao, dados);
        return cartao;
    }
    async excluirCartao(id: string) {
        this.cartoes = this.cartoes.filter((c) => c.id !== id);
    }
}

describe("DeckService - regras de decks", () => {
    let repositorio: RepositorioEmMemoria;
    let service: DeckService;

    beforeEach(() => {
        repositorio = new RepositorioEmMemoria();
        service = new DeckService(repositorio);
    });

    it("Deve criar o deck como privado por padrão e remover espaços do título", async () => {
        const deck = await service.criarDeck({ titulo: "  Anatomia I  " });

        expect(deck.titulo).toBe("Anatomia I");
        expect(deck.publico).toBe(false);
    });

    it("Deve permitir criar um deck público", async () => {
        const deck = await service.criarDeck({ titulo: "Phrasal Verbs", publico: true });

        expect(deck.publico).toBe(true);
    });

    it("Deve recusar deck com título vazio ou só com espaços", async () => {
        await expect(service.criarDeck({ titulo: "   " }))
            .rejects.toThrow("O título do deck é obrigatório.");
        expect(repositorio.decks).toHaveLength(0);
    });

    it("Deve recusar deck com título acima de 60 caracteres", async () => {
        await expect(service.criarDeck({ titulo: "a".repeat(61) }))
            .rejects.toThrow("no máximo 60 caracteres");
    });

    it("Deve editar o título e a visibilidade de um deck existente", async () => {
        const deck = await service.criarDeck({ titulo: "Redes" });

        const editado = await service.editarDeck(deck.id, {
            titulo: "Redes de Computadores",
            publico: true
        });

        expect(editado.titulo).toBe("Redes de Computadores");
        expect(editado.publico).toBe(true);
    });

    it("Deve recusar editar ou excluir um deck que não existe", async () => {
        await expect(service.editarDeck("99", { titulo: "X" }))
            .rejects.toThrow("Deck não encontrado.");
        await expect(service.excluirDeck("99"))
            .rejects.toThrow("Deck não encontrado.");
    });
});

describe("DeckService - regras de cartões", () => {
    let repositorio: RepositorioEmMemoria;
    let service: DeckService;

    beforeEach(() => {
        repositorio = new RepositorioEmMemoria();
        service = new DeckService(repositorio);
    });

    it("Deve adicionar um cartão a um deck existente", async () => {
        const deck = await service.criarDeck({ titulo: "Anatomia I" });

        const cartao = await service.adicionarCartao(deck.id, {
            frente: " Nervo do diafragma? ",
            verso: "Nervo frênico"
        });

        expect(cartao.idDeck).toBe(deck.id);
        expect(cartao.frente).toBe("Nervo do diafragma?");
    });

    it("Deve recusar cartão para um deck que não existe", async () => {
        await expect(service.adicionarCartao("99", { frente: "a", verso: "b" }))
            .rejects.toThrow("Deck não encontrado.");
        expect(repositorio.cartoes).toHaveLength(0);
    });

    it("Deve recusar cartão sem frente ou sem verso", async () => {
        const deck = await service.criarDeck({ titulo: "Anatomia I" });

        await expect(service.adicionarCartao(deck.id, { frente: " ", verso: "b" }))
            .rejects.toThrow("A frente do cartão é obrigatória.");
        await expect(service.adicionarCartao(deck.id, { frente: "a", verso: "" }))
            .rejects.toThrow("O verso do cartão é obrigatório.");
    });

    it("Deve editar e excluir um cartão existente", async () => {
        const deck = await service.criarDeck({ titulo: "Anatomia I" });
        const cartao = await service.adicionarCartao(deck.id, { frente: "a", verso: "b" });

        const editado = await service.editarCartao(cartao.id, { frente: "novo", verso: "b" });
        expect(editado.frente).toBe("novo");

        await service.excluirCartao(cartao.id);
        expect(await service.listarCartoes(deck.id)).toHaveLength(0);
    });

    it("Deve recusar editar ou excluir um cartão que não existe", async () => {
        await expect(service.editarCartao("99", { frente: "a", verso: "b" }))
            .rejects.toThrow("Cartão não encontrado.");
        await expect(service.excluirCartao("99"))
            .rejects.toThrow("Cartão não encontrado.");
    });

    it("Deve obter um deck e um cartão existentes e recusar os inexistentes", async () => {
        const deck = await service.criarDeck({ titulo: "Anatomia I" });
        const cartao = await service.adicionarCartao(deck.id, { frente: "a", verso: "b" });

        expect((await service.obterDeck(deck.id)).titulo).toBe("Anatomia I");
        expect((await service.obterCartao(cartao.id)).frente).toBe("a");
        await expect(service.obterDeck("99")).rejects.toThrow("Deck não encontrado.");
        await expect(service.obterCartao("99")).rejects.toThrow("Cartão não encontrado.");
    });
});
