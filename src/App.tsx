import "./styles/main.css";
import { useState } from "react";
import { Game } from "./components/Game";
import { GameTwoPlayer } from "./components/GameTwoPlayer";

type GameMode = "computer" | "two-player" | null;

function App() {
  const [mode, setMode] = useState<GameMode>(null);

  if (mode === null) {
    return (
      <div className="game-container">
        <h1>Cognition Battleship AI</h1>
        <p className="status-message">Choose a game mode:</p>
        <div className="controls">
          <button onClick={() => setMode("computer")}>Play vs Computer</button>
          <button onClick={() => setMode("two-player")}>
            Play vs Person (Two Player)
          </button>
        </div>
        <p className="status-message" style={{ marginTop: "1.5rem", fontSize: "0.8rem" }}>
          Made by Josh Nunez using Windsurf & Cascade
        </p>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <div className="app-top-bar">
        <button className="back-button" onClick={() => setMode(null)}>
          ← Back to Mode Select
        </button>
        <span className="mode-label">
          {mode === "computer" ? "Mode: vs Computer" : "Mode: Two Player"}
        </span>
      </div>
      {mode === "computer" ? <Game /> : <GameTwoPlayer />}
    </div>
  );
}

export default App;
