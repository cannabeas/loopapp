import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { ActivityIndicator, PaperProvider, Text } from "react-native-paper";

import { inicializarDbSQLite } from "./data/drizzle/conexao";
import { MainTabs } from "./navigation/Tabs";
import { AppTheme } from "./ui/themes";

export default function App() {
    const [bancoPronto, setBancoPronto] = useState(false);
    const [erroBanco, setErroBanco] = useState(false);

    // As telas só aparecem depois que as migrações do banco terminam.
    useEffect(() => {
        inicializarDbSQLite()
            .then(() => setBancoPronto(true))
            .catch(() => setErroBanco(true));
    }, []);

    return (
        <PaperProvider theme={AppTheme}>
            {bancoPronto ? (
                <MainTabs />
            ) : (
                <View style={styles.centro}>
                    {erroBanco
                        ? <Text>Não foi possível abrir o banco de dados.</Text>
                        : <ActivityIndicator />}
                </View>
            )}
            <StatusBar style="auto" />
        </PaperProvider>
    );
}

const styles = StyleSheet.create({
    centro: { flex: 1, alignItems: "center", justifyContent: "center" }
});
