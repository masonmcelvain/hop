import { render } from "preact";
import { App } from "../components/App";
import { initStore } from "../lib/store";
import "./popup.css";

// Start reading storage before the first render. Until it resolves, the popup
// renders the copy cached in localStorage, if there is one.
void initStore();

const root = document.getElementById("root");
if (!root) throw new Error("No root element found");
render(<App />, root);
