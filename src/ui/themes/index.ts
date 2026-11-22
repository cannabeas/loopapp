import { MD3LightTheme } from "react-native-paper";

// Tema Material Design 3 do Loop. Só sobrescrevemos o que difere do padrão.
const AppTheme = {
    ...MD3LightTheme,
    colors: {
        ...MD3LightTheme.colors,
        primary: "#4F46E5",
        onPrimary: "#FFFFFF",
        primaryContainer: "#E8E7FD",
        onPrimaryContainer: "#17213B",
        background: "#F4F6FB",
        onBackground: "#17213B",
        surface: "#FFFFFF",
        onSurface: "#17213B",
        onSurfaceVariant: "#5B6478",
        outline: "#C5CCDD",
        error: "#B3261E",
        onError: "#FFFFFF"
    },
    roundness: 3
};

type AppThemeType = typeof AppTheme;

export { AppTheme, AppThemeType };
