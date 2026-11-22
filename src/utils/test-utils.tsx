import { render, RenderOptions } from "@testing-library/react-native";
import { FC, ReactElement, ReactNode } from "react";
import { PaperProvider } from "react-native-paper";

import { AppTheme } from "@/ui/themes";

type AllTheProvidersProps = {
    children: ReactNode;
};

const AllTheProviders: FC<AllTheProvidersProps> = ({ children }) => {
    return <PaperProvider theme={AppTheme}>{children}</PaperProvider>;
};

// Render que já envolve o componente nos providers do app.
// Na versão 14 do Testing Library, render é assíncrono: use `await render(...)`.
const customRender = (
    ui: ReactElement,
    options?: Omit<RenderOptions, "wrapper">
) => {
    return render(ui, { wrapper: AllTheProviders, ...options });
};

export * from "@testing-library/react-native";
export { customRender as render };
