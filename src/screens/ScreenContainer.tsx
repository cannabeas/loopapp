import { FC, ReactNode } from "react";
import { useTheme } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

type ScreenContainerProps = {
    children: ReactNode;
    testID?: string;
    comCabecalho?: boolean;
};

// Fundo do tema + margens seguras. Telas sem cabeçalho de navegação precisam da margem do topo.
const ScreenContainer: FC<ScreenContainerProps> = ({
    children,
    testID,
    comCabecalho = true
}) => {
    const theme = useTheme();

    return (
        <SafeAreaView
            testID={testID}
            edges={comCabecalho ? ["left", "right"] : ["top", "left", "right"]}
            style={{ flex: 1, backgroundColor: theme.colors.background }}
        >
            {children}
        </SafeAreaView>
    );
};

export { ScreenContainer };
