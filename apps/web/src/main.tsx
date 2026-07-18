import React from "react"
import ReactDOM from "react-dom/client"
import { NightOwlApp } from "./app/NightOwlApp"
import "./styles.css"

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <NightOwlApp />
  </React.StrictMode>
)
