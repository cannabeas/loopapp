import { deckServiceFactory } from "@/domain/decks";
import {
    cartaoExemplo,
    criarServiceFalso,
    deckExemplo,
    mockUseFocusEffect
} from "@/utils/test-doubles";
import { fireEvent, render, screen } from "@/utils/test-utils";
import { MainTabs } from "./Tabs";

jest.mock("@/domain/decks", () => ({ deckServiceFactory: jest.fn() }));
// Aqui a navegação é REAL (só o useFocusEffect é simplificado): estes testes
// garantem que os botões realmente levam de uma tela à outra.
jest.mock("@react-navigation/native", () => mockUseFocusEffect());

describe("Navegação do app", () => {
    beforeEach(() => {
        const service = criarServiceFalso();
        service.listarDecks.mockResolvedValue([deckExemplo]);
        service.listarCartoes.mockResolvedValue([cartaoExemplo]);
        jest.mocked(deckServiceFactory).mockReturnValue(service);
    });

    it("Deve abrir na tela de Meus decks", async () => {
        await render(<MainTabs />);

        expect(screen.getByTestId("tela-decks")).toBeTruthy();
    });

    it("Deve mostrar a tela de Perfil ao tocar na aba Perfil", async () => {
        await render(<MainTabs />);

        await fireEvent.press(screen.getByText("Perfil"));

        expect(await screen.findByTestId("tela-perfil")).toBeTruthy();
    });

    it("Deve abrir o formulário de deck ao tocar em 'Novo deck'", async () => {
        await render(<MainTabs />);

        await fireEvent.press(screen.getByText("Novo deck"));

        expect(await screen.findByTestId("tela-deck-form")).toBeTruthy();
    });

    it("Deve abrir os detalhes do deck e, de lá, o estudo e o novo cartão", async () => {
        await render(<MainTabs />);

        await fireEvent.press(await screen.findByText("Anatomia I"));
        expect(await screen.findByTestId("tela-deck-detalhes")).toBeTruthy();

        await fireEvent.press(await screen.findByTestId("botao-estudar"));
        expect(await screen.findByTestId("tela-estudar")).toBeTruthy();
    });

    it("Deve abrir o formulário de cartão a partir dos detalhes do deck", async () => {
        await render(<MainTabs />);

        await fireEvent.press(await screen.findByText("Anatomia I"));
        await fireEvent.press(await screen.findByText("Novo cartão"));

        expect(await screen.findByTestId("tela-cartao-form")).toBeTruthy();
    });
});
