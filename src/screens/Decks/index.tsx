import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { FC, useCallback, useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { Card, Chip, FAB, Text, useTheme } from "react-native-paper";

import { Deck } from "@/data/models/deck.model";
import { deckServiceFactory } from "@/domain/decks";
import { DecksStackParams } from "@/navigation/Stack";
import { ScreenContainer } from "@/screens/ScreenContainer";
import { textoTotalCartoes } from "@/utils/erros";

const DecksScreen: FC = () => {
    // Em navegadores estáticos a tela não recebe "navigation" por props: usa-se o hook.
    const navigation = useNavigation<NativeStackNavigationProp<DecksStackParams>>();
    const theme = useTheme();
    const [decks, setDecks] = useState<Deck[]>([]);
    const [carregado, setCarregado] = useState(false);

    // Recarrega a lista toda vez que a tela volta a ficar visível (ex.: após criar um deck).
    useFocusEffect(
        useCallback(() => {
            let ativo = true;

            deckServiceFactory()
                .listarDecks()
                .then((lista) => {
                    if (ativo) {
                        setDecks(lista);
                        setCarregado(true);
                    }
                })
                .catch(() => {
                    if (ativo)
                        setCarregado(true);
                });

            return () => {
                ativo = false;
            };
        }, [])
    );

    return (
        <ScreenContainer testID="tela-decks" comCabecalho={false}>
            <Text variant="headlineMedium" style={styles.titulo}>
                Meus decks
            </Text>

            <FlatList
                data={decks}
                keyExtractor={(deck) => deck.id}
                contentContainerStyle={styles.lista}
                ListEmptyComponent={
                    carregado ? (
                        <Text
                            variant="bodyLarge"
                            style={{ color: theme.colors.onSurfaceVariant }}
                        >
                            Você ainda não tem decks. Toque em "Novo deck" para criar o primeiro.
                        </Text>
                    ) : null
                }
                renderItem={({ item }) => (
                    <Card
                        mode="outlined"
                        style={styles.card}
                        onPress={() => navigation.navigate("DeckDetalhes", { idDeck: item.id })}
                    >
                        <Card.Content style={styles.conteudoCard}>
                            <View style={styles.linhaTitulo}>
                                <Text variant="titleMedium" style={styles.tituloDeck}>
                                    {item.titulo}
                                </Text>
                                <Chip compact icon={item.publico ? "earth" : "lock-outline"}>
                                    {item.publico ? "Público" : "Privado"}
                                </Chip>
                            </View>
                            <Text
                                variant="bodyMedium"
                                style={{ color: theme.colors.onSurfaceVariant }}
                            >
                                {textoTotalCartoes(item.totalCartoes)}
                            </Text>
                        </Card.Content>
                    </Card>
                )}
            />

            <FAB
                icon="plus"
                label="Novo deck"
                style={styles.fab}
                onPress={() => navigation.navigate("DeckForm")}
            />
        </ScreenContainer>
    );
};

const styles = StyleSheet.create({
    titulo: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
    lista: { paddingHorizontal: 20, paddingBottom: 100, gap: 12 },
    card: { backgroundColor: "#FFFFFF" },
    conteudoCard: { gap: 8 },
    linhaTitulo: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
    tituloDeck: { flex: 1 },
    fab: { position: "absolute", right: 16, bottom: 16 }
});

export { DecksScreen };
