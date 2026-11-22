import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp, NativeStackScreenProps } from "@react-navigation/native-stack";
import { FC, useEffect, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Button, ProgressBar, Text, useTheme } from "react-native-paper";

import { Cartao } from "@/data/models/deck.model";
import { deckServiceFactory } from "@/domain/decks";
import { DecksStackParams } from "@/navigation/Stack";
import { ScreenContainer } from "@/screens/ScreenContainer";
import { mensagemDoErro } from "@/utils/erros";

type EstudarScreenProps = Pick<NativeStackScreenProps<DecksStackParams, "Estudar">, "route">;
type Resultado = "errei" | "quase" | "acertei";

const RESULTADO_INICIAL: Record<Resultado, number> = { errei: 0, quase: 0, acertei: 0 };

const EstudarScreen: FC<EstudarScreenProps> = ({ route }) => {
    // Em navegadores estáticos a tela recebe "route" por props, mas "navigation" só pelo hook.
    const navigation = useNavigation<NativeStackNavigationProp<DecksStackParams>>();
    const { idDeck } = route.params;
    const theme = useTheme();
    const [cartoes, setCartoes] = useState<Cartao[]>([]);
    const [carregado, setCarregado] = useState(false);
    const [erro, setErro] = useState<string>();
    const [indice, setIndice] = useState(0);
    const [virado, setVirado] = useState(false);
    const [resultados, setResultados] = useState(RESULTADO_INICIAL);

    useEffect(() => {
        deckServiceFactory()
            .listarCartoes(idDeck)
            .then((lista) => {
                setCartoes(lista);
                setCarregado(true);
            })
            .catch((e) => setErro(mensagemDoErro(e, "Não foi possível carregar os cartões.")));
    }, [idDeck]);

    const responder = (resultado: Resultado) => {
        setResultados((anterior) => ({ ...anterior, [resultado]: anterior[resultado] + 1 }));
        setVirado(false);
        setIndice((anterior) => anterior + 1);
    };

    const recomecar = () => {
        setResultados(RESULTADO_INICIAL);
        setVirado(false);
        setIndice(0);
    };

    if (erro)
        return (
            <ScreenContainer testID="tela-estudar">
                <Text style={[styles.mensagem, { color: theme.colors.error }]}>{erro}</Text>
            </ScreenContainer>
        );

    if (!carregado)
        return <ScreenContainer testID="tela-estudar">{null}</ScreenContainer>;

    if (cartoes.length === 0)
        return (
            <ScreenContainer testID="tela-estudar">
                <Text variant="bodyLarge" style={styles.mensagem}>
                    Este deck ainda não tem cartões para estudar.
                </Text>
            </ScreenContainer>
        );

    if (indice >= cartoes.length)
        return (
            <ScreenContainer testID="tela-estudar">
                <View style={styles.resumo}>
                    <Text variant="headlineSmall">Sessão concluída</Text>
                    <Text variant="bodyLarge">
                        Acertei: {resultados.acertei} · Quase: {resultados.quase} · Errei: {resultados.errei}
                    </Text>
                    <Button testID="botao-recomecar" mode="contained" onPress={recomecar}>
                        Estudar de novo
                    </Button>
                    <Button mode="outlined" onPress={() => navigation.goBack()}>
                        Voltar ao deck
                    </Button>
                </View>
            </ScreenContainer>
        );

    const atual = cartoes[indice];

    return (
        <ScreenContainer testID="tela-estudar">
            <View style={styles.conteudo}>
                <Text variant="labelLarge">{indice + 1} de {cartoes.length}</Text>
                <ProgressBar progress={indice / cartoes.length} />

                <Pressable
                    testID="cartao-estudo"
                    accessibilityRole="button"
                    accessibilityLabel="Virar cartão"
                    onPress={() => setVirado((anterior) => !anterior)}
                    style={[styles.cartao, { backgroundColor: theme.colors.surface, borderColor: theme.colors.outline }]}
                >
                    <Text variant="labelLarge" style={{ color: theme.colors.primary }}>
                        {virado ? "RESPOSTA" : "PERGUNTA"}
                    </Text>
                    <Text variant="headlineSmall" style={styles.textoCartao}>
                        {virado ? atual.verso : atual.frente}
                    </Text>
                    {!virado ? (
                        <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                            Toque para virar o cartão
                        </Text>
                    ) : null}
                </Pressable>

                {virado ? (
                    <View style={styles.linhaBotoes}>
                        <Button testID="botao-errei" mode="contained-tonal" style={styles.botao} onPress={() => responder("errei")}>
                            Errei
                        </Button>
                        <Button testID="botao-quase" mode="contained-tonal" style={styles.botao} onPress={() => responder("quase")}>
                            Quase
                        </Button>
                        <Button testID="botao-acertei" mode="contained" style={styles.botao} onPress={() => responder("acertei")}>
                            Acertei
                        </Button>
                    </View>
                ) : null}
            </View>
        </ScreenContainer>
    );
};

const styles = StyleSheet.create({
    conteudo: { flex: 1, padding: 20, gap: 16 },
    mensagem: { padding: 20 },
    cartao: { flex: 1, borderWidth: 1, borderRadius: 24, padding: 24, justifyContent: "space-between" },
    textoCartao: { textAlign: "center" },
    linhaBotoes: { flexDirection: "row", gap: 10 },
    botao: { flex: 1 },
    resumo: { padding: 20, gap: 16 }
});

export { EstudarScreen };
