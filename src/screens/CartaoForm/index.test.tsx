import { deckServiceFactory } from "@/domain/decks";
import { RegraDeNegocioError } from "@/domain/decks/service";
import {
    criarNavegacaoFalsa,
    criarRota,
    criarServiceFalso,
    mockReactNavigation
} from "@/utils/test-doubles";
import { fireEvent, render, screen } from "@/utils/test-utils";
import { CartaoFormScreen } from ".";

jest.mock("@/domain/decks", () => ({ deckServiceFactory: jest.fn() }));
jest.mock("@react-navigation/native", () => mockReactNavigation());

describe("Tela 'CartaoFormScreen'", () => {
    const navigation = criarNavegacaoFalsa<"CartaoForm">();
    let service: ReturnType<typeof criarServiceFalso>;

    beforeEach(() => {
        jest.clearAllMocks();
        service = criarServiceFalso();
        jest.mocked(deckServiceFactory).mockReturnValue(service);
    });

    it("Deve adicionar o cartão ao deck e voltar", async () => {
        await render(
            <CartaoFormScreen route={criarRota("CartaoForm", { idDeck: "1" })} />
        );

        await fireEvent.changeText(screen.getByTestId("input-frente"), "Pergunta");
        await fireEvent.changeText(screen.getByTestId("input-verso"), "Resposta");
        await fireEvent.press(screen.getByTestId("botao-salvar"));

        expect(service.adicionarCartao).toHaveBeenCalledWith("1", {
            frente: "Pergunta",
            verso: "Resposta"
        });
        expect(navigation.goBack).toHaveBeenCalled();
    });

    it("Deve mostrar o erro de validação e não voltar", async () => {
        service.adicionarCartao.mockRejectedValue(
            new RegraDeNegocioError("A frente do cartão é obrigatória.")
        );
        await render(
            <CartaoFormScreen route={criarRota("CartaoForm", { idDeck: "1" })} />
        );

        await fireEvent.press(screen.getByTestId("botao-salvar"));

        expect(await screen.findByText("A frente do cartão é obrigatória.")).toBeTruthy();
        expect(navigation.goBack).not.toHaveBeenCalled();
    });

    it("Deve editar e excluir um cartão existente", async () => {
        await render(
            <CartaoFormScreen
               
                route={criarRota("CartaoForm", { idDeck: "1", idCartao: "10" })}
            />
        );

        expect(await screen.findByDisplayValue("Nervo frênico")).toBeTruthy();
        await fireEvent.press(screen.getByTestId("botao-salvar"));
        expect(service.editarCartao).toHaveBeenCalledWith("10", {
            frente: "Qual nervo inerva o diafragma?",
            verso: "Nervo frênico"
        });

        await fireEvent.press(screen.getByTestId("botao-excluir-cartao"));
        expect(service.excluirCartao).toHaveBeenCalledWith("10");
    });
});
