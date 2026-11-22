import { Cartao, Deck } from "@/data/models/deck.model";

interface DadosDeck {
    titulo: string;
    descricao?: string;
    publico: boolean;
}

interface DadosCartao {
    frente: string;
    verso: string;
}

// Contrato de acesso a dados de decks e cartões.
// A regra de negócio fica no serviço (src/domain); aqui só se lê e grava.
interface DecksRepository {

    listarDecks(): Promise<Deck[]>;

    buscarDeck(id: string): Promise<Deck | undefined>;

    salvarDeck(dados: DadosDeck): Promise<Deck>;

    atualizarDeck(id: string, dados: DadosDeck): Promise<Deck>;

    excluirDeck(id: string): Promise<void>;

    listarCartoes(idDeck: string): Promise<Cartao[]>;

    buscarCartao(id: string): Promise<Cartao | undefined>;

    salvarCartao(idDeck: string, dados: DadosCartao): Promise<Cartao>;

    atualizarCartao(id: string, dados: DadosCartao): Promise<Cartao>;

    excluirCartao(id: string): Promise<void>;

}

export { DadosCartao, DadosDeck, DecksRepository };
