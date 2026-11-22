import { deckServiceFactory } from "@/domain/decks";
import {
    cartaoExemplo,
    criarNavegacaoFalsa,
    criarRota,
    criarServiceFalso,
    deckExemplo,
    mockReactNavigation
} from "@/utils/test-doubles";
import { fireEvent, render, screen } from "@/utils/test-utils";
import { DeckDetalhesScreen } from ".";

jest.mock("@/domain/decks", () => ({ deckServiceFactory: jest.fn() }));
jest.mock("@react-navigation/native", () => mockReactNavigation());

describe("Tela 'DeckDetalhesScreen'", () => {
    const navigation = criarNavegacaoFalsa<"DeckDetalhes">();
    const route = criarRota("DeckDetalhes", { idDeck: "1" });
    let service: ReturnType<typeof criarServiceFalso>;

    beforeEach(() => {
        jest.clearAllMocks();
        service = criarServiceFalso();
        service.listarCartoes.mockResolvedValue([cartaoExemplo]);
        jest.mocked(deckServiceFactory).mockReturnValue(service);
    });

    it("Deve mostrar o deck e a lista de cartões", async () => {
        await render(<DeckDetalhesScreen route={route} />);

        expect(await screen.findByText(deckExemplo.titulo)).toBeTruthy();
        expect(screen.getByText(cartaoExemplo.frente)).toBeTruthy();
        expect(screen.getByText(cartaoExemplo.verso)).toBeTruthy();
    });

    it("Deve abrir o modo de estudo quando há cartões", async () => {
        await render(<DeckDetalhesScreen route={route} />);

        await fireEvent.press(await screen.findByTestId("botao-estudar"));

        expect(navigation.navigate).toHaveBeenCalledWith("Estudar", { idDeck: "1" });
    });

    it("Não deve abrir o estudo em um deck sem cartões", async () => {
        service.listarCartoes.mockResolvedValue([]);
        await render(<DeckDetalhesScreen route={route} />);

        await fireEvent.press(await screen.findByTestId("botao-estudar"));

        expect(navigation.navigate).not.toHaveBeenCalled();
        expect(screen.getByText(/ainda não tem cartões/)).toBeTruthy();
    });

    it("Deve abrir o formulário de novo cartão e o de edição de cartão", async () => {
        await render(<DeckDetalhesScreen route={route} />);

        await fireEvent.press(await screen.findByText("Novo cartão"));
        expect(navigation.navigate).toHaveBeenCalledWith("CartaoForm", { idDeck: "1" });

        await fireEvent.press(screen.getByText(cartaoExemplo.frente));
        expect(navigation.navigate).toHaveBeenCalledWith("CartaoForm", {
            idDeck: "1",
            idCartao: "10"
        });
    });

    it("Deve pedir confirmação e só então excluir o deck", async () => {
        await render(<DeckDetalhesScreen route={route} />);

        await fireEvent.press(await screen.findByTestId("botao-excluir-deck"));
        expect(service.excluirDeck).not.toHaveBeenCalled();
        expect(await screen.findByText("Excluir deck?")).toBeTruthy();

        await fireEvent.press(screen.getByTestId("confirmar-exclusao"));

        expect(service.excluirDeck).toHaveBeenCalledWith("1");
        expect(navigation.goBack).toHaveBeenCalled();
    });
});
