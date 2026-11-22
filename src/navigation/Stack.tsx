import {
    createNativeStackNavigator,
    createNativeStackScreen
} from "@react-navigation/native-stack";

import { CartaoFormScreen } from "@/screens/CartaoForm";
import { DeckDetalhesScreen } from "@/screens/DeckDetalhes";
import { DeckFormScreen } from "@/screens/DeckForm";
import { DecksScreen } from "@/screens/Decks";
import { EstudarScreen } from "@/screens/Estudar";

type DecksStackParams = {
    Decks: undefined;
    DeckForm: { idDeck?: string } | undefined;
    DeckDetalhes: { idDeck: string };
    CartaoForm: { idDeck: string; idCartao?: string };
    Estudar: { idDeck: string };
};

const DecksStack = createNativeStackNavigator<DecksStackParams>({
    initialRouteName: "Decks",
    screens: {
        Decks: createNativeStackScreen({
            screen: DecksScreen,
            options: { headerShown: false }
        }),
        DeckForm: createNativeStackScreen({
            screen: DeckFormScreen,
            options: { headerTitle: "Deck" }
        }),
        DeckDetalhes: createNativeStackScreen({
            screen: DeckDetalhesScreen,
            options: { headerTitle: "Deck" }
        }),
        CartaoForm: createNativeStackScreen({
            screen: CartaoFormScreen,
            options: { headerTitle: "Cartão" }
        }),
        Estudar: createNativeStackScreen({
            screen: EstudarScreen,
            options: { headerTitle: "Estudar" }
        })
    }
});

export { DecksStack, DecksStackParams };
