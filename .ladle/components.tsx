import "../src/styles/styles.css";
import "./ladle.css";
import type { GlobalProvider } from "@ladle/react";

export const Provider: GlobalProvider = ({ children }) => <>{children}</>;
