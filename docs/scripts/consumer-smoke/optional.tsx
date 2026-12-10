import { createRoot } from "react-dom/client";
import { RootikProvider, Text } from "rootik";
import { CheckIcon } from "rootik/icons";
import "rootik/styles.css";
import "rootik/fonts.css";

const container = document.getElementById("root");
if (!container) throw new Error("Missing consumer root");
createRoot(container).render(
  <RootikProvider>
    <CheckIcon label="Подключено" />
    <Text>Шрифты и иконки подключаются отдельно</Text>
  </RootikProvider>,
);
