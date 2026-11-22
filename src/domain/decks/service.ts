import { Cartao, Deck } from "@/data/models/deck.model";
import { DecksRepository } from "@/data/repositories/decks";

const TAMANHO_MAXIMO_TITULO = 60;

class RegraDeNegocioError extends Error {
    constructor(mensagem: string) {
        super(mensagem);
        this.name = "RegraDeNegocioError";
    }
}

interface EntradaDeck {
    titulo: string;
    descricao?: string;
    publico?: boolean;
}

interface EntradaCartao {
    frente: string;
    verso: string;
}

// Regras de negócio de decks e cartões. Não conhece SQLite nem telas:
// recebe um DecksRepository, o que permite testar tudo sem banco.
class DeckService {

    constructor(private readonly repositorio: DecksRepository) {}

    public listarDecks(): Promise<Deck[]> {
        return this.repositorio.listarDecks();
    }

    public obterDeck(id: string): Promise<Deck> {
        return this.exigirDeck(id);
    }

    public obterCartao(id: string): Promise<Cartao> {
        return this.exigirCartao(id);
    }

    public async criarDeck(entrada: EntradaDeck): Promise<Deck> {
        return this.repositorio.salvarDeck(this.validarDeck(entrada));
    }

    public async editarDeck(id: string, entrada: EntradaDeck): Promise<Deck> {
        await this.exigirDeck(id);

        return this.repositorio.atualizarDeck(id, this.validarDeck(entrada));
    }

    public async excluirDeck(id: string): Promise<void> {
        await this.exigirDeck(id);

        await this.repositorio.excluirDeck(id);
    }

    public async listarCartoes(idDeck: string): Promise<Cartao[]> {
        await this.exigirDeck(idDeck);

        return this.repositorio.listarCartoes(idDeck);
    }

    // Todo cartão pertence a exatamente um deck que existe.
    public async adicionarCartao(idDeck: string, entrada: EntradaCartao): Promise<Cartao> {
        await this.exigirDeck(idDeck);

        return this.repositorio.salvarCartao(idDeck, this.validarCartao(entrada));
    }

    public async editarCartao(id: string, entrada: EntradaCartao): Promise<Cartao> {
        await this.exigirCartao(id);

        return this.repositorio.atualizarCartao(id, this.validarCartao(entrada));
    }

    public async excluirCartao(id: string): Promise<void> {
        await this.exigirCartao(id);

        await this.repositorio.excluirCartao(id);
    }

    private validarDeck(entrada: EntradaDeck) {
        const titulo = entrada.titulo.trim();

        if (!titulo)
            throw new RegraDeNegocioError("O título do deck é obrigatório.");
        if (titulo.length > TAMANHO_MAXIMO_TITULO)
            throw new RegraDeNegocioError(
                `O título deve ter no máximo ${TAMANHO_MAXIMO_TITULO} caracteres.`
            );

        return {
            titulo,
            descricao: entrada.descricao?.trim() || undefined,
            publico: entrada.publico ?? false
        };
    }

    private validarCartao(entrada: EntradaCartao) {
        const frente = entrada.frente.trim();
        const verso = entrada.verso.trim();

        if (!frente)
            throw new RegraDeNegocioError("A frente do cartão é obrigatória.");
        if (!verso)
            throw new RegraDeNegocioError("O verso do cartão é obrigatório.");

        return { frente, verso };
    }

    private async exigirDeck(id: string): Promise<Deck> {
        const deck = await this.repositorio.buscarDeck(id);

        if (!deck)
            throw new RegraDeNegocioError("Deck não encontrado.");

        return deck;
    }

    private async exigirCartao(id: string): Promise<Cartao> {
        const cartao = await this.repositorio.buscarCartao(id);

        if (!cartao)
            throw new RegraDeNegocioError("Cartão não encontrado.");

        return cartao;
    }
}

export { DeckService, EntradaCartao, EntradaDeck, RegraDeNegocioError };
