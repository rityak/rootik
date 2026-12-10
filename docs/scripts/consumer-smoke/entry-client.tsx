import { hydrateRoot } from "react-dom/client";
import "rootik/styles.css";
import { ConsumerApp } from "./app";

const container = document.getElementById("root");
if (!container) throw new Error("Missing consumer root");
hydrateRoot(container, <ConsumerApp />);
