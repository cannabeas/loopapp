import { FC } from "react";
import { StyleSheet } from "react-native";
import { Text, useTheme } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

const PerfilScreen: FC = () => {
    const theme = useTheme();

    return (
        <SafeAreaView
            testID="tela-perfil"
            style={[styles.container, { backgroundColor: theme.colors.background }]}
        >
            <Text variant="headlineMedium">Perfil</Text>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20 }
});

export { PerfilScreen };
