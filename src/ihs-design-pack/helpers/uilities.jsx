import { useTheme } from "@mui/material/styles";
export function withTheme(WrappedComponent) {
    return function ThemedComponent(props) {
        const theme = useTheme();

        return (
            <WrappedComponent
                {...props}
                theme={theme}
            />
        );
    };
}
