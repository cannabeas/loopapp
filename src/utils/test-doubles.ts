import { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { Cartao, Deck } from "@/data/models/deck.model";
import { DeckService } from "@/domain/decks/service";
import { DecksStackParams } from "@/navigation/Stack";

// Objetos de apoio compartilhados pelos testes das telas.
const deckExemplo: Deck = {
    id: "1",
    titulo: "Anatomia I",
    descricao: "Revisão da prova 1",
    publico: false,
    criadoEm: "2026-11-05T12:00:00.000Z",
    totalCartoes: 2
};

const cartaoExemplo: Cartao = {
    id: "10",
    idDeck: "1",
    frente: "Qual nervo inerva o diafragma?",
    verso: "Nervo frênico"
};

const criarServiceFalso = () =>
    ({
        listarDecks: jest.fn().mockResolvedValue([]),
        obterDeck: jest.fn().mockResolvedValue(deckExemplo),
        obterCartao: jest.fn().mockResolvedValue(cartaoExemplo),
        criarDeck: jest.fn().mockResolvedValue(deckExemplo),
        editarDeck: jest.fn().mockResolvedValue(deckExemplo),
        excluirDeck: jest.fn().mockResolvedValue(undefined),
        listarCartoes: jest.fn().mockResolvedValue([]),
        adicionarCartao: jest.fn().mockResolvedValue(cartaoExemplo),
        editarCartao: jest.fn().mockResolvedValue(cartaoExemplo),
        excluirCartao: jest.fn().mockResolvedValue(undefined)
    }) as unknown as jest.Mocked<DeckService>;

// Uma única navegação falsa, devolvida pelo useNavigation nos testes de tela.
const navegacaoFalsa = {
    navigate: jest.fn(),
    goBack: jest.fn()
};

const criarNavegacaoFalsa = <T extends keyof DecksStackParams>() =>
    navegacaoFalsa as unknown as NativeStackNavigationProp<DecksStackParams, T>;

const criarRota = <T extends keyof DecksStackParams>(
    name: T,
    params: DecksStackParams[T]
) => ({ key: name, name, params });

// useFocusEffect exige um navegador real; nos testes ele vira um useEffect comum.
const mockUseFocusEffect = () => {
    const real = jest.requireActual("@react-navigation/native");
    const { useEffect } = jest.requireActual("react");

    return { ...real, useFocusEffect: (efeito: () => void) => useEffect(efeito, [efeito]) };
};

// Para testes de tela isolada: useNavigation devolve a navegação falsa
// e useFocusEffect vira um useEffect comum.
const mockReactNavigation = () => ({
    ...mockUseFocusEffect(),
    useNavigation: () => navegacaoFalsa
});

export {
    cartaoExemplo,
    criarNavegacaoFalsa,
    criarRota,
    criarServiceFalso,
    deckExemplo,
    mockReactNavigation,
    mockUseFocusEffect,
    navegacaoFalsa
};
