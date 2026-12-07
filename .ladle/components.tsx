import "../src/styles/styles.css";
import "./ladle.css";
import type { GlobalProvider } from "@ladle/react";
import { RootikProvider } from "../src";

export const Provider: GlobalProvider = ({ children }) => (
  <RootikProvider style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
    {children}
  </RootikProvider>
);
