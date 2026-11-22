import { RegraDeNegocioError } from "@/domain/decks/service";
import { mensagemDoErro, textoTotalCartoes } from "./erros";

describe("Utilitários de texto e erro", () => {
    it("Deve mostrar a mensagem de um erro de regra de negócio", () => {
        const erro = new RegraDeNegocioError("O título do deck é obrigatório.");

        expect(mensagemDoErro(erro, "Falha")).toBe("O título do deck é obrigatório.");
    });

    it("Deve usar a mensagem padrão para erros técnicos", () => {
        expect(mensagemDoErro(new Error("SQLITE_ERROR: no such table"), "Falha"))
            .toBe("Falha");
        expect(mensagemDoErro("qualquer coisa", "Falha")).toBe("Falha");
    });

    it("Deve usar singular e plural na contagem de cartões", () => {
        expect(textoTotalCartoes(0)).toBe("0 cartões");
        expect(textoTotalCartoes(1)).toBe("1 cartão");
        expect(textoTotalCartoes(2)).toBe("2 cartões");
    });
});
