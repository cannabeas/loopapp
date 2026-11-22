import { deckServiceFactory } from "@/domain/decks";
import {
    criarNavegacaoFalsa,
    criarServiceFalso,
    deckExemplo,
    mockReactNavigation
} from "@/utils/test-doubles";
import { fireEvent, render, screen } from "@/utils/test-utils";
import { DecksScreen } from ".";

jest.mock("@/domain/decks", () => ({ deckServiceFactory: jest.fn() }));
jest.mock("@react-navigation/native", () => mockReactNavigation());

describe("Tela 'DecksScreen'", () => {
    const navigation = criarNavegacaoFalsa<"Decks">();
    let service: ReturnType<typeof criarServiceFalso>;

    beforeEach(() => {
        jest.clearAllMocks();
        service = criarServiceFalso();
        jest.mocked(deckServiceFactory).mockReturnValue(service);
    });

    it("Deve listar os decks com título, visibilidade e total de cartões", async () => {
        service.listarDecks.mockResolvedValue([
            deckExemplo,
            { ...deckExemplo, id: "2", titulo: "Phrasal Verbs", publico: true, totalCartoes: 1 }
        ]);

        await render(<DecksScreen />);

        expect(await screen.findByText("Anatomia I")).toBeTruthy();
        expect(screen.getByText("2 cartões")).toBeTruthy();
        expect(screen.getByText("Privado")).toBeTruthy();
        expect(screen.getByText("Phrasal Verbs")).toBeTruthy();
        expect(screen.getByText("1 cartão")).toBeTruthy();
        expect(screen.getByText("Público")).toBeTruthy();
    });

    it("Deve mostrar uma mensagem quando ainda não há decks", async () => {
        await render(<DecksScreen />);

        expect(await screen.findByText(/ainda não tem decks/)).toBeTruthy();
    });

    it("Deve abrir o formulário ao tocar em 'Novo deck'", async () => {
        await render(<DecksScreen />);

        await fireEvent.press(screen.getByText("Novo deck"));

        expect(navigation.navigate).toHaveBeenCalledWith("DeckForm");
    });

    it("Deve abrir os detalhes ao tocar em um deck", async () => {
        service.listarDecks.mockResolvedValue([deckExemplo]);
        await render(<DecksScreen />);

        await fireEvent.press(await screen.findByText("Anatomia I"));

        expect(navigation.navigate).toHaveBeenCalledWith("DeckDetalhes", { idDeck: "1" });
    });
});
