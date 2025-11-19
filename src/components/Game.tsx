import { useState } from "react";
import type { Board, GameStatus, Coordinate } from "../game/types";
import {
  createEmptyBoard,
  placeShipsRandomly,
  attackCell,
  isGameOver,
} from "../game/engine";
import { BoardView } from "./Board.tsx";

function setupBoard(): Board {
  const empty = createEmptyBoard();
  return placeShipsRandomly(empty);
}

const INITIAL_STATUS: GameStatus = "in-progress";

export function Game() {
  const [playerBoard, setPlayerBoard] = useState<Board>(() => setupBoard());
  const [computerBoard, setComputerBoard] = useState<Board>(() => setupBoard());
  const [status, setStatus] = useState<GameStatus>(INITIAL_STATUS);
  const [message, setMessage] = useState<string>("Your turn: attack the enemy fleet!");
  const [explosions, setExplosions] = useState<
    { owner: "player" | "computer"; shipId: string }[]
  >([]);
  const [burningFleetOwner, setBurningFleetOwner] = useState<
    "player" | "computer" | null
  >(null);

  function getRandomUnknownCoordinate(board: Board): Coordinate | null {
    const unknown: Coordinate[] = [];
    for (let row = 0; row < board.grid.length; row++) {
      for (let col = 0; col < board.grid[row].length; col++) {
        if (board.grid[row][col].status === "unknown") {
          unknown.push({ row, col });
        }
      }
    }
    if (unknown.length === 0) return null;
    const idx = Math.floor(Math.random() * unknown.length);
    return unknown[idx];
  }

  function handlePlayerAttack(coord: Coordinate) {
    if (status !== "in-progress") return;

    const { board: newComputerBoard, result } = attackCell(computerBoard, coord);

    if (result.sunk && result.shipId) {
      setExplosions((prev) => [...prev, { owner: "computer", shipId: result.shipId! }]);
    }

    if (result.alreadyAttacked) {
      setMessage("You already attacked that cell. Choose another.");
      return;
    }

    setComputerBoard(newComputerBoard);

    const gameResult = isGameOver(playerBoard, newComputerBoard);
    if (gameResult === "player-won") {
      setStatus("player-won");
      setMessage("You sank all enemy ships! You win.");
      setBurningFleetOwner("computer");
      return;
    }

    // Computer's turn
    const coordComputer = getRandomUnknownCoordinate(playerBoard);
    if (!coordComputer) {
      setStatus("in-progress");
      return;
    }

    const { board: newPlayerBoard, result: compResult } = attackCell(
      playerBoard,
      coordComputer
    );

    setPlayerBoard(newPlayerBoard);

    if (compResult.sunk && compResult.shipId) {
      setExplosions((prev) => [...prev, { owner: "player", shipId: compResult.shipId! }]);
    }

    const finalStatus = isGameOver(newPlayerBoard, newComputerBoard);
    if (finalStatus === "computer-won") {
      setStatus("computer-won");
      setMessage("The computer sank all your ships. You lose.");
      setBurningFleetOwner("player");
    } else if (finalStatus === "player-won") {
      setStatus("player-won");
      setMessage("You sank all enemy ships! You win.");
      setBurningFleetOwner("computer");
    } else {
      if (result.hit) {
        setMessage(
          compResult.hit
            ? "Both you and the computer scored hits! Your turn again."
            : "Hit! The computer missed. Your turn again."
        );
      } else {
        setMessage(
          compResult.hit
            ? "You missed. The computer scored a hit! Your turn again."
            : "Both missed. Try again."
        );
      }
    }
  }

  function handleReset() {
    setPlayerBoard(setupBoard());
    setComputerBoard(setupBoard());
    setStatus("in-progress");
    setMessage("New game started. Your turn: attack the enemy fleet!");
    setExplosions([]);
    setBurningFleetOwner(null);
  }

  return (
    <div className="game-container">
      <h1>Cognition Battleship AI</h1>
      <p className="status-message">{message}</p>
      <div className="boards">
        <BoardView
          label="Your Fleet"
          board={playerBoard}
          isInteractive={false}
          hideShips={false}
          explodingShipIds={explosions
            .filter((e) => e.owner === "player")
            .map((e) => e.shipId)}
          shipVariant="windsurf"
          isOnFire={burningFleetOwner === "player"}
        />
        <BoardView
          label="Enemy Waters"
          board={computerBoard}
          isInteractive={status === "in-progress"}
          hideShips={true}
          explodingShipIds={explosions
            .filter((e) => e.owner === "computer")
            .map((e) => e.shipId)}
          shipVariant="cognition"
          isOnFire={burningFleetOwner === "computer"}
          onCellClick={handlePlayerAttack}
        />
      </div>
      <div className="controls">
        <button onClick={handleReset}>Reset Game</button>
        <div className="game-status">
          {status === "player-won" && "You won!"}
          {status === "computer-won" && "Computer won."}
          {status === "in-progress" && "Game in progress."}
        </div>
      </div>
      <p className="status-message" style={{ marginTop: "1.5rem", fontSize: "0.8rem" }}>
        Made by Josh Nunez using Windsurf & Cascade
      </p>
    </div>
  );
}
