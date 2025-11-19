import { useState } from "react";
import type { Board, Coordinate } from "../game/types";
import {
  createEmptyBoard,
  placeShipsRandomly,
  attackCell,
  allShipsSunk,
} from "../game/engine";
import { BoardView } from "./Board.tsx";

function setupBoard(): Board {
  const empty = createEmptyBoard();
  return placeShipsRandomly(empty);
}

type TwoPlayerStatus = "in-progress" | "player1-won" | "player2-won";

type PlayerId = 1 | 2;

export function GameTwoPlayer() {
  const [player1Board, setPlayer1Board] = useState<Board>(() => setupBoard());
  const [player2Board, setPlayer2Board] = useState<Board>(() => setupBoard());
  const [currentPlayer, setCurrentPlayer] = useState<PlayerId>(1);
  const [status, setStatus] = useState<TwoPlayerStatus>("in-progress");
  const [message, setMessage] = useState<string>(
    "Player 1: press Show Board to begin your turn."
  );
  const [isBoardVisible, setIsBoardVisible] = useState<boolean>(false);
  const [explosions, setExplosions] = useState<
    { owner: PlayerId; shipId: string }[]
  >([]);
  const [burningPlayer, setBurningPlayer] = useState<PlayerId | null>(null);

  function handleShowBoard() {
    if (status !== "in-progress") return;
    setIsBoardVisible(true);
    setMessage(`Player ${currentPlayer}: it is your turn. Attack the enemy fleet!`);
  }

  function handleHideBoard() {
    setIsBoardVisible(false);
    if (status === "in-progress") {
      const nextPlayer: PlayerId = currentPlayer === 1 ? 2 : 1;
      setMessage(
        `Player ${nextPlayer}: when you're ready, press Show Board to start your turn.`
      );
    }
  }

  function handleCellClick(coord: Coordinate) {
    if (status !== "in-progress") return;
    if (!isBoardVisible) return;

    const isPlayer1Turn = currentPlayer === 1;

    const attackerLabel = isPlayer1Turn ? "Player 1" : "Player 2";
    const defenderLabel = isPlayer1Turn ? "Player 2" : "Player 1";

    const defenderBoard = isPlayer1Turn ? player2Board : player1Board;

    const { board: newDefenderBoard, result } = attackCell(defenderBoard, coord);

    if (result.alreadyAttacked) {
      setMessage(
        `${attackerLabel}: you already attacked that cell. Choose another cell.`
      );
      return;
    }

    if (isPlayer1Turn) {
      setPlayer2Board(newDefenderBoard);
    } else {
      setPlayer1Board(newDefenderBoard);
    }

    if (result.sunk && result.shipId) {
      const defenderOwner: PlayerId = isPlayer1Turn ? 2 : 1;
      setExplosions((prev) => [...prev, { owner: defenderOwner, shipId: result.shipId! }]);
    }

    if (allShipsSunk(newDefenderBoard)) {
      const winner: TwoPlayerStatus = isPlayer1Turn ? "player1-won" : "player2-won";
      setStatus(winner);
      setIsBoardVisible(true);
      setMessage(`${attackerLabel} sank all of ${defenderLabel}'s ships! ${attackerLabel} wins!`);
      const loser: PlayerId = isPlayer1Turn ? 2 : 1;
      setBurningPlayer(loser);
      return;
    }

    const nextPlayer: PlayerId = isPlayer1Turn ? 2 : 1;
    setCurrentPlayer(nextPlayer);

    if (result.hit) {
      setMessage(
        `${attackerLabel} scored a hit on ${defenderLabel}'s fleet! Hide the board and pass to Player ${nextPlayer}.`
      );
    } else {
      setMessage(
        `${attackerLabel} missed. Hide the board and pass to Player ${nextPlayer}.`
      );
    }
  }

  function handleReset() {
    setPlayer1Board(setupBoard());
    setPlayer2Board(setupBoard());
    setCurrentPlayer(1);
    setStatus("in-progress");
    setIsBoardVisible(false);
    setMessage("Player 1: press Show Board to begin your turn.");
    setExplosions([]);
    setBurningPlayer(null);
  }

  const isPlayer1Turn = currentPlayer === 1;
  const activePlayerBoard = isPlayer1Turn ? player1Board : player2Board;
  const opponentBoard = isPlayer1Turn ? player2Board : player1Board;
  const activePlayerLabel = isPlayer1Turn ? "Player 1" : "Player 2";
  const opponentLabel = isPlayer1Turn ? "Player 2" : "Player 1";
  const player1Explosions = explosions
    .filter((e) => e.owner === 1)
    .map((e) => e.shipId);
  const player2Explosions = explosions
    .filter((e) => e.owner === 2)
    .map((e) => e.shipId);

  return (
    <div className="game-container">
      <h1>Cognition Battleship AI - Two Player</h1>
      <p className="status-message">{message}</p>
      <div
        className={`turn-indicator ${
          isPlayer1Turn ? "turn-indicator-player1" : "turn-indicator-player2"
        }`}
      >
        {status === "in-progress"
          ? `Current turn: ${activePlayerLabel}`
          : "Game over"}
      </div>
      <div className="viewer-indicator">
        {isBoardVisible
          ? `${activePlayerLabel} is currently viewing the boards.`
          : "Boards are currently hidden."}
      </div>

      {isBoardVisible && (
        <>
          <div className="boards">
            <BoardView
              label={`${activePlayerLabel}'s Fleet`}
              board={activePlayerBoard}
              isInteractive={false}
              hideShips={false}
              explodingShipIds={
                isPlayer1Turn ? player1Explosions : player2Explosions
              }
              shipVariant={isPlayer1Turn ? "windsurf" : "cognition"}
              isOnFire={
                burningPlayer === 1
                  ? isPlayer1Turn
                    ? true
                    : false
                  : burningPlayer === 2
                  ? !isPlayer1Turn
                  : false
              }
            />
            <BoardView
              label={`${opponentLabel}'s Waters`}
              board={opponentBoard}
              isInteractive={status === "in-progress"}
              hideShips={true}
              explodingShipIds={
                isPlayer1Turn ? player2Explosions : player1Explosions
              }
              isOnFire={
                burningPlayer === 1
                  ? !isPlayer1Turn
                  : burningPlayer === 2
                  ? isPlayer1Turn
                  : false
              }
              onCellClick={handleCellClick}
            />
          </div>
        </>
      )}

      {!isBoardVisible && status === "in-progress" && (
        <div className="hidden-board-message">
          <p>
            The board is hidden. Pass the computer to {activePlayerLabel}, then
            press Show Board when ready.
          </p>
        </div>
      )}

      <div className="controls">
        {status === "in-progress" && (
          <>
            <button onClick={handleShowBoard} disabled={isBoardVisible}>
              Show Board
            </button>
            <button onClick={handleHideBoard} disabled={!isBoardVisible}>
              Hide Board
            </button>
          </>
        )}
        <button onClick={handleReset}>Reset Game</button>
        <div className="game-status">
          {status === "player1-won" && "Player 1 won!"}
          {status === "player2-won" && "Player 2 won!"}
          {status === "in-progress" && "Game in progress."}
        </div>
      </div>
      <p className="status-message" style={{ marginTop: "1.5rem", fontSize: "0.8rem" }}>
        Made by Josh Nunez using Windsurf & Cascade
      </p>
    </div>
  );
}
