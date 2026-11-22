import { deckServiceFactory } from "@/domain/decks";
import {
    cartaoExemplo,
    criarNavegacaoFalsa,
    criarRota,
    criarServiceFalso,
    mockReactNavigation
} from "@/utils/test-doubles";
import { fireEvent, render, screen } from "@/utils/test-utils";
import { EstudarScreen } from ".";

jest.mock("@/domain/decks", () => ({ deckServiceFactory: jest.fn() }));
jest.mock("@react-navigation/native", () => mockReactNavigation());

describe("Tela 'EstudarScreen'", () => {
    const navigation = criarNavegacaoFalsa<"Estudar">();
    const route = criarRota("Estudar", { idDeck: "1" });
    let service: ReturnType<typeof criarServiceFalso>;

    beforeEach(() => {
        jest.clearAllMocks();
        service = criarServiceFalso();
        service.listarCartoes.mockResolvedValue([
            cartaoExemplo,
            { ...cartaoExemplo, id: "11", frente: "Segunda pergunta", verso: "Segunda resposta" }
        ]);
        jest.mocked(deckServiceFactory).mockReturnValue(service);
    });

    it("Deve avisar quando o deck não tem cartões", async () => {
        service.listarCartoes.mockResolvedValue([]);

        await render(<EstudarScreen route={route} />);

        expect(await screen.findByText(/ainda não tem cartões/)).toBeTruthy();
    });

    it("Deve mostrar a pergunta e virar o cartão para mostrar a resposta", async () => {
        await render(<EstudarScreen route={route} />);

        expect(await screen.findByText(cartaoExemplo.frente)).toBeTruthy();
        expect(screen.queryByTestId("botao-acertei")).toBeNull();

        await fireEvent.press(screen.getByTestId("cartao-estudo"));

        expect(screen.getByText(cartaoExemplo.verso)).toBeTruthy();
        expect(screen.getByTestId("botao-acertei")).toBeTruthy();
    });

    it("Deve avançar a cada resposta e mostrar o resumo no final", async () => {
        await render(<EstudarScreen route={route} />);

        await fireEvent.press(await screen.findByTestId("cartao-estudo"));
        await fireEvent.press(screen.getByTestId("botao-acertei"));

        expect(await screen.findByText("Segunda pergunta")).toBeTruthy();
        await fireEvent.press(screen.getByTestId("cartao-estudo"));
        await fireEvent.press(screen.getByTestId("botao-errei"));

        expect(await screen.findByText("Sessão concluída")).toBeTruthy();
        expect(screen.getByText("Acertei: 1 · Quase: 0 · Errei: 1")).toBeTruthy();
    });

    it("Deve recomeçar a sessão do primeiro cartão", async () => {
        await render(<EstudarScreen route={route} />);
        for (let i = 0; i < 2; i++) {
            await fireEvent.press(await screen.findByTestId("cartao-estudo"));
            await fireEvent.press(screen.getByTestId("botao-quase"));
        }

        await fireEvent.press(await screen.findByTestId("botao-recomecar"));

        expect(await screen.findByText(cartaoExemplo.frente)).toBeTruthy();
    });
});
