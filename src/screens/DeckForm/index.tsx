import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp, NativeStackScreenProps } from "@react-navigation/native-stack";
import { FC, useEffect, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { Button, HelperText, Switch, Text, TextInput } from "react-native-paper";

import { deckServiceFactory } from "@/domain/decks";
import { DecksStackParams } from "@/navigation/Stack";
import { ScreenContainer } from "@/screens/ScreenContainer";
import { mensagemDoErro } from "@/utils/erros";

type DeckFormScreenProps = Pick<NativeStackScreenProps<DecksStackParams, "DeckForm">, "route">;

const DeckFormScreen: FC<DeckFormScreenProps> = ({ route }) => {
    // Em navegadores estáticos a tela recebe "route" por props, mas "navigation" só pelo hook.
    const navigation = useNavigation<NativeStackNavigationProp<DecksStackParams>>();
    const idDeck = route.params?.idDeck;
    const [titulo, setTitulo] = useState("");
    const [descricao, setDescricao] = useState("");
    const [publico, setPublico] = useState(false);
    const [erro, setErro] = useState<string>();
    const [salvando, setSalvando] = useState(false);

    // Modo edição: carrega os dados atuais do deck.
    useEffect(() => {
        if (!idDeck)
            return;

        deckServiceFactory()
            .obterDeck(idDeck)
            .then((deck) => {
                setTitulo(deck.titulo);
                setDescricao(deck.descricao ?? "");
                setPublico(deck.publico);
            })
            .catch((e) => setErro(mensagemDoErro(e, "Não foi possível carregar o deck.")));
    }, [idDeck]);

    const salvar = async () => {
        setErro(undefined);
        setSalvando(true);

        try {
            const service = deckServiceFactory();
            const dados = { titulo, descricao, publico };

            if (idDeck)
                await service.editarDeck(idDeck, dados);
            else
                await service.criarDeck(dados);

            navigation.goBack();
        } catch (e) {
            setErro(mensagemDoErro(e, "Não foi possível salvar o deck."));
            setSalvando(false);
        }
    };

    return (
        <ScreenContainer testID="tela-deck-form">
            <ScrollView contentContainerStyle={styles.conteudo} keyboardShouldPersistTaps="handled">
                <TextInput
                    testID="input-titulo"
                    mode="outlined"
                    label="Título"
                    value={titulo}
                    onChangeText={setTitulo}
                    maxLength={80}
                />
                <TextInput
                    testID="input-descricao"
                    mode="outlined"
                    label="Descrição (opcional)"
                    value={descricao}
                    onChangeText={setDescricao}
                    multiline
                />

                <View style={styles.linhaSwitch}>
                    <View style={styles.textoSwitch}>
                        <Text variant="titleMedium">Deck público</Text>
                        <Text variant="bodySmall">
                            Decks públicos poderão ser vistos por outros usuários.
                        </Text>
                    </View>
                    <Switch testID="switch-publico" value={publico} onValueChange={setPublico} />
                </View>

                <HelperText type="error" visible={!!erro}>
                    {erro}
                </HelperText>

                <Button
                    testID="botao-salvar"
                    mode="contained"
                    onPress={salvar}
                    loading={salvando}
                    disabled={salvando}
                >
                    Salvar
                </Button>
            </ScrollView>
        </ScreenContainer>
    );
};

const styles = StyleSheet.create({
    conteudo: { padding: 20, gap: 16 },
    linhaSwitch: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
    textoSwitch: { flex: 1, gap: 2 }
});

export { DeckFormScreen };
