import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp, NativeStackScreenProps } from "@react-navigation/native-stack";
import { FC, useCallback, useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { Button, Card, Chip, Dialog, FAB, Portal, Text, useTheme } from "react-native-paper";

import { Cartao, Deck } from "@/data/models/deck.model";
import { deckServiceFactory } from "@/domain/decks";
import { DecksStackParams } from "@/navigation/Stack";
import { ScreenContainer } from "@/screens/ScreenContainer";
import { mensagemDoErro, textoTotalCartoes } from "@/utils/erros";

type DeckDetalhesScreenProps = Pick<NativeStackScreenProps<DecksStackParams, "DeckDetalhes">, "route">;

const DeckDetalhesScreen: FC<DeckDetalhesScreenProps> = ({ route }) => {
    // Em navegadores estáticos a tela recebe "route" por props, mas "navigation" só pelo hook.
    const navigation = useNavigation<NativeStackNavigationProp<DecksStackParams>>();
    const { idDeck } = route.params;
    const theme = useTheme();
    const [deck, setDeck] = useState<Deck>();
    const [cartoes, setCartoes] = useState<Cartao[]>([]);
    const [confirmandoExclusao, setConfirmandoExclusao] = useState(false);
    const [erro, setErro] = useState<string>();

    useFocusEffect(
        useCallback(() => {
            let ativo = true;
            const service = deckServiceFactory();

            Promise.all([service.obterDeck(idDeck), service.listarCartoes(idDeck)])
                .then(([deckCarregado, lista]) => {
                    if (ativo) {
                        setDeck(deckCarregado);
                        setCartoes(lista);
                    }
                })
                .catch((e) => {
                    if (ativo)
                        setErro(mensagemDoErro(e, "Não foi possível carregar o deck."));
                });

            return () => {
                ativo = false;
            };
        }, [idDeck])
    );

    const excluirDeck = async () => {
        try {
            await deckServiceFactory().excluirDeck(idDeck);
            setConfirmandoExclusao(false);
            navigation.goBack();
        } catch (e) {
            setConfirmandoExclusao(false);
            setErro(mensagemDoErro(e, "Não foi possível excluir o deck."));
        }
    };

    const cabecalho = (
        <View style={styles.cabecalho}>
            {erro ? <Text style={{ color: theme.colors.error }}>{erro}</Text> : null}

            {deck ? (
                <>
                    <Text variant="headlineSmall">{deck.titulo}</Text>
                    {deck.descricao ? <Text variant="bodyMedium">{deck.descricao}</Text> : null}
                    <View style={styles.linhaChips}>
                        <Chip compact icon={deck.publico ? "earth" : "lock-outline"}>
                            {deck.publico ? "Público" : "Privado"}
                        </Chip>
                        <Chip compact>{textoTotalCartoes(cartoes.length)}</Chip>
                    </View>

                    <Button
                        testID="botao-estudar"
                        mode="contained"
                        icon="play"
                        disabled={cartoes.length === 0}
                        onPress={() => navigation.navigate("Estudar", { idDeck })}
                    >
                        Estudar
                    </Button>
                    <View style={styles.linhaBotoes}>
                        <Button
                            testID="botao-editar-deck"
                            mode="outlined"
                            style={styles.botaoMetade}
                            onPress={() => navigation.navigate("DeckForm", { idDeck })}
                        >
                            Editar
                        </Button>
                        <Button
                            testID="botao-excluir-deck"
                            mode="outlined"
                            textColor={theme.colors.error}
                            style={styles.botaoMetade}
                            onPress={() => setConfirmandoExclusao(true)}
                        >
                            Excluir
                        </Button>
                    </View>

                    <Text variant="titleMedium" style={styles.secao}>Cartões</Text>
                </>
            ) : null}
        </View>
    );

    return (
        <ScreenContainer testID="tela-deck-detalhes">
            <FlatList
                data={cartoes}
                keyExtractor={(cartao) => cartao.id}
                ListHeaderComponent={cabecalho}
                contentContainerStyle={styles.lista}
                ListEmptyComponent={
                    deck ? (
                        <Text style={{ color: theme.colors.onSurfaceVariant }}>
                            Este deck ainda não tem cartões. Toque em "Novo cartão".
                        </Text>
                    ) : null
                }
                renderItem={({ item }) => (
                    <Card
                        mode="outlined"
                        style={styles.card}
                        onPress={() =>
                            navigation.navigate("CartaoForm", { idDeck, idCartao: item.id })
                        }
                    >
                        <Card.Content style={styles.conteudoCard}>
                            <Text variant="titleSmall">{item.frente}</Text>
                            <Text
                                variant="bodyMedium"
                                style={{ color: theme.colors.onSurfaceVariant }}
                            >
                                {item.verso}
                            </Text>
                        </Card.Content>
                    </Card>
                )}
            />

            <FAB
                icon="plus"
                label="Novo cartão"
                style={styles.fab}
                onPress={() => navigation.navigate("CartaoForm", { idDeck })}
            />

            <Portal>
                <Dialog visible={confirmandoExclusao} onDismiss={() => setConfirmandoExclusao(false)}>
                    <Dialog.Title>Excluir deck?</Dialog.Title>
                    <Dialog.Content>
                        <Text>Os cartões deste deck também serão apagados.</Text>
                    </Dialog.Content>
                    <Dialog.Actions>
                        <Button onPress={() => setConfirmandoExclusao(false)}>Cancelar</Button>
                        <Button testID="confirmar-exclusao" onPress={excluirDeck}>Excluir</Button>
                    </Dialog.Actions>
                </Dialog>
            </Portal>
        </ScreenContainer>
    );
};

const styles = StyleSheet.create({
    lista: { padding: 20, paddingBottom: 100, gap: 12 },
    cabecalho: { gap: 12, marginBottom: 4 },
    linhaChips: { flexDirection: "row", gap: 8 },
    linhaBotoes: { flexDirection: "row", gap: 12 },
    botaoMetade: { flex: 1 },
    secao: { marginTop: 8 },
    card: { backgroundColor: "#FFFFFF" },
    conteudoCard: { gap: 4 },
    fab: { position: "absolute", right: 16, bottom: 16 }
});

export { DeckDetalhesScreen };
