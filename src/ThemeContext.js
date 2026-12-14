import { createContext, useContext } from "react";
import { THEME_TOKENS } from "./tokens";

export const ThemeContext = createContext(THEME_TOKENS.light);
export const useThemeTokens = () => useContext(ThemeContext);
