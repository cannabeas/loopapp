import { deckServiceFactory } from "@/domain/decks";
import { RegraDeNegocioError } from "@/domain/decks/service";
import {
    criarNavegacaoFalsa,
    criarRota,
    criarServiceFalso,
    mockReactNavigation
} from "@/utils/test-doubles";
import { fireEvent, render, screen } from "@/utils/test-utils";
import { DeckFormScreen } from ".";

jest.mock("@/domain/decks", () => ({ deckServiceFactory: jest.fn() }));
jest.mock("@react-navigation/native", () => mockReactNavigation());

describe("Tela 'DeckFormScreen'", () => {
    const navigation = criarNavegacaoFalsa<"DeckForm">();
    let service: ReturnType<typeof criarServiceFalso>;

    beforeEach(() => {
        jest.clearAllMocks();
        service = criarServiceFalso();
        jest.mocked(deckServiceFactory).mockReturnValue(service);
    });

    it("Deve criar o deck com os dados digitados e voltar", async () => {
        await render(
            <DeckFormScreen route={criarRota("DeckForm", undefined)} />
        );

        await fireEvent.changeText(screen.getByTestId("input-titulo"), "Redes");
        await fireEvent(screen.getByTestId("switch-publico"), "valueChange", true);
        await fireEvent.press(screen.getByTestId("botao-salvar"));

        expect(service.criarDeck).toHaveBeenCalledWith({
            titulo: "Redes",
            descricao: "",
            publico: true
        });
        expect(navigation.goBack).toHaveBeenCalled();
    });

    it("Deve mostrar o erro de regra de negócio e não voltar", async () => {
        service.criarDeck.mockRejectedValue(
            new RegraDeNegocioError("O título do deck é obrigatório.")
        );
        await render(
            <DeckFormScreen route={criarRota("DeckForm", undefined)} />
        );

        await fireEvent.press(screen.getByTestId("botao-salvar"));

        expect(await screen.findByText("O título do deck é obrigatório.")).toBeTruthy();
        expect(navigation.goBack).not.toHaveBeenCalled();
    });

    it("Deve esconder detalhes técnicos de erros inesperados", async () => {
        service.criarDeck.mockRejectedValue(new Error("SQLITE_ERROR: disk I/O"));
        await render(
            <DeckFormScreen route={criarRota("DeckForm", undefined)} />
        );

        await fireEvent.press(screen.getByTestId("botao-salvar"));

        expect(await screen.findByText("Não foi possível salvar o deck.")).toBeTruthy();
        expect(screen.queryByText(/SQLITE/)).toBeNull();
    });

    it("Deve carregar os dados do deck e editá-lo no modo edição", async () => {
        await render(
            <DeckFormScreen
               
                route={criarRota("DeckForm", { idDeck: "1" })}
            />
        );

        expect(await screen.findByDisplayValue("Anatomia I")).toBeTruthy();
        await fireEvent.changeText(screen.getByTestId("input-titulo"), "Anatomia II");
        await fireEvent.press(screen.getByTestId("botao-salvar"));

        expect(service.editarDeck).toHaveBeenCalledWith("1", {
            titulo: "Anatomia II",
            descricao: "Revisão da prova 1",
            publico: false
        });
        expect(service.criarDeck).not.toHaveBeenCalled();
    });
});
