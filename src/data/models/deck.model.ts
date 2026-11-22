interface Deck {
    id: string;
    titulo: string;
    descricao?: string;
    publico: boolean;
    criadoEm: string;
    totalCartoes: number;
}

interface Cartao {
    id: string;
    idDeck: string;
    frente: string;
    verso: string;
}

export { Cartao, Deck };
