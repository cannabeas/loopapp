// Só mostra ao usuário a mensagem de erros de regra de negócio.
// Qualquer outro erro (banco, rede...) vira a mensagem padrão, sem expor detalhes técnicos.
const mensagemDoErro = (erro: unknown, padrao: string): string =>
    erro instanceof Error && erro.name === "RegraDeNegocioError"
        ? erro.message
        : padrao;

const textoTotalCartoes = (total: number): string =>
    `${total} ${total === 1 ? "cartão" : "cartões"}`;

export { mensagemDoErro, textoTotalCartoes };
