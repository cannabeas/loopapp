import { MaterialDesignIcons } from "@react-native-vector-icons/material-design-icons";
import {
    createBottomTabNavigator,
    createBottomTabScreen
} from "@react-navigation/bottom-tabs";
import { createStaticNavigation } from "@react-navigation/native";

import { PerfilScreen } from "@/screens/Perfil";
import { DecksStack } from "./Stack";

const Tabs = createBottomTabNavigator({
    initialRouteName: "DecksTab",
    screenOptions: {
        headerShown: false
    },
    screens: {
        DecksTab: createBottomTabScreen({
            screen: DecksStack,
            options: {
                tabBarLabel: "Meus decks",
                tabBarIcon: ({ size, color }) => (
                    <MaterialDesignIcons name="cards-outline" size={size} color={color} />
                )
            }
        }),
        PerfilTab: createBottomTabScreen({
            screen: PerfilScreen,
            options: {
                tabBarLabel: "Perfil",
                tabBarIcon: ({ size, color }) => (
                    <MaterialDesignIcons name="account-outline" size={size} color={color} />
                )
            }
        })
    }
});

const MainTabs = createStaticNavigation(Tabs);

export { MainTabs, Tabs };
