import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp, NativeStackScreenProps } from "@react-navigation/native-stack";
import { FC, useEffect, useState } from "react";
import { ScrollView, StyleSheet } from "react-native";
import { Button, HelperText, TextInput, useTheme } from "react-native-paper";

import { deckServiceFactory } from "@/domain/decks";
import { DecksStackParams } from "@/navigation/Stack";
import { ScreenContainer } from "@/screens/ScreenContainer";
import { mensagemDoErro } from "@/utils/erros";

type CartaoFormScreenProps = Pick<NativeStackScreenProps<DecksStackParams, "CartaoForm">, "route">;

const CartaoFormScreen: FC<CartaoFormScreenProps> = ({ route }) => {
    // Em navegadores estáticos a tela recebe "route" por props, mas "navigation" só pelo hook.
    const navigation = useNavigation<NativeStackNavigationProp<DecksStackParams>>();
    const { idDeck, idCartao } = route.params;
    const theme = useTheme();
    const [frente, setFrente] = useState("");
    const [verso, setVerso] = useState("");
    const [erro, setErro] = useState<string>();
    const [salvando, setSalvando] = useState(false);

    useEffect(() => {
        if (!idCartao)
            return;

        deckServiceFactory()
            .obterCartao(idCartao)
            .then((cartao) => {
                setFrente(cartao.frente);
                setVerso(cartao.verso);
            })
            .catch((e) => setErro(mensagemDoErro(e, "Não foi possível carregar o cartão.")));
    }, [idCartao]);

    const salvar = async () => {
        setErro(undefined);
        setSalvando(true);

        try {
            const service = deckServiceFactory();

            if (idCartao)
                await service.editarCartao(idCartao, { frente, verso });
            else
                await service.adicionarCartao(idDeck, { frente, verso });

            navigation.goBack();
        } catch (e) {
            setErro(mensagemDoErro(e, "Não foi possível salvar o cartão."));
            setSalvando(false);
        }
    };

    const excluir = async () => {
        try {
            await deckServiceFactory().excluirCartao(idCartao!);
            navigation.goBack();
        } catch (e) {
            setErro(mensagemDoErro(e, "Não foi possível excluir o cartão."));
        }
    };

    return (
        <ScreenContainer testID="tela-cartao-form">
            <ScrollView contentContainerStyle={styles.conteudo} keyboardShouldPersistTaps="handled">
                <TextInput
                    testID="input-frente"
                    mode="outlined"
                    label="Frente (pergunta)"
                    value={frente}
                    onChangeText={setFrente}
                    multiline
                />
                <TextInput
                    testID="input-verso"
                    mode="outlined"
                    label="Verso (resposta)"
                    value={verso}
                    onChangeText={setVerso}
                    multiline
                />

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

                {idCartao ? (
                    <Button
                        testID="botao-excluir-cartao"
                        mode="outlined"
                        textColor={theme.colors.error}
                        onPress={excluir}
                    >
                        Excluir cartão
                    </Button>
                ) : null}
            </ScrollView>
        </ScreenContainer>
    );
};

const styles = StyleSheet.create({
    conteudo: { padding: 20, gap: 16 }
});

export { CartaoFormScreen };
