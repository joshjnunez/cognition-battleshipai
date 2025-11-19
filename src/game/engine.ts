import { BOARD_SIZE } from "./types";
import type {
  Board,
  BoardCell,
  Coordinate,
  Orientation,
  Ship,
  AttackResult,
} from "./types";

export interface ShipConfig {
  id: string;
  name: string;
  length: number;
}

export const DEFAULT_SHIPS: ShipConfig[] = [
  { id: "carrier", name: "Carrier", length: 5 },
  { id: "battleship", name: "Battleship", length: 4 },
  { id: "cruiser", name: "Cruiser", length: 3 },
  { id: "submarine", name: "Submarine", length: 3 },
  { id: "destroyer", name: "Destroyer", length: 2 },
];

export function createEmptyBoard(): Board {
  const rowTemplate: BoardCell[] = Array.from({ length: BOARD_SIZE }, () => ({
    status: "unknown",
  }));

  const grid: BoardCell[][] = Array.from({ length: BOARD_SIZE }, () =>
    rowTemplate.map((cell) => ({ ...cell }))
  );

  return {
    grid,
    ships: [],
  };
}

function isWithinBounds(coord: Coordinate): boolean {
  return (
    coord.row >= 0 &&
    coord.row < BOARD_SIZE &&
    coord.col >= 0 &&
    coord.col < BOARD_SIZE
  );
}

function canPlaceShip(
  board: Board,
  start: Coordinate,
  orientation: Orientation,
  length: number
): boolean {
  for (let i = 0; i < length; i++) {
    const row = orientation === "horizontal" ? start.row : start.row + i;
    const col = orientation === "horizontal" ? start.col + i : start.col;
    const coord: Coordinate = { row, col };

    if (!isWithinBounds(coord)) {
      return false;
    }

    if (board.grid[row][col].shipId) {
      return false;
    }
  }

  return true;
}

function placeShipOnBoard(
  board: Board,
  shipConfig: ShipConfig,
  start: Coordinate,
  orientation: Orientation
): Board {
  const newGrid = board.grid.map((row) => row.map((cell) => ({ ...cell })));

  const coordinates: Coordinate[] = [];
  for (let i = 0; i < shipConfig.length; i++) {
    const row = orientation === "horizontal" ? start.row : start.row + i;
    const col = orientation === "horizontal" ? start.col + i : start.col;
    coordinates.push({ row, col });
    newGrid[row][col] = {
      ...newGrid[row][col],
      shipId: shipConfig.id,
    };
  }

  const newShip: Ship = {
    id: shipConfig.id,
    name: shipConfig.name,
    length: shipConfig.length,
    coordinates,
    hits: 0,
  };

  return {
    grid: newGrid,
    ships: [...board.ships, newShip],
  };
}

export function placeShipsRandomly(
  emptyBoard: Board,
  shipsConfig: ShipConfig[] = DEFAULT_SHIPS
): Board {
  let board = {
    grid: emptyBoard.grid.map((row) => row.map((cell) => ({ ...cell }))),
    ships: [...emptyBoard.ships],
  };

  for (const shipConfig of shipsConfig) {
    let placed = false;
    let attempts = 0;

    while (!placed && attempts < 1000) {
      const orientation: Orientation =
        Math.random() < 0.5 ? "horizontal" : "vertical";

      const maxRow =
        orientation === "horizontal"
          ? BOARD_SIZE
          : BOARD_SIZE - shipConfig.length + 1;
      const maxCol =
        orientation === "horizontal"
          ? BOARD_SIZE - shipConfig.length + 1
          : BOARD_SIZE;

      const start: Coordinate = {
        row: Math.floor(Math.random() * maxRow),
        col: Math.floor(Math.random() * maxCol),
      };

      if (canPlaceShip(board, start, orientation, shipConfig.length)) {
        board = placeShipOnBoard(board, shipConfig, start, orientation);
        placed = true;
      }

      attempts++;
    }

    if (!placed) {
      throw new Error(`Failed to place ship: ${shipConfig.id}`);
    }
  }

  return board;
}

export function attackCell(board: Board, coord: Coordinate): {
  board: Board;
  result: AttackResult;
} {
  if (!isWithinBounds(coord)) {
    throw new Error("Attack coordinate out of bounds");
  }

  const currentCell = board.grid[coord.row][coord.col];

  if (currentCell.status !== "unknown") {
    const result: AttackResult = {
      coordinate: coord,
      hit: currentCell.status === "hit",
      sunk: false,
      shipId: currentCell.shipId,
      alreadyAttacked: true,
    };
    return { board, result };
  }

  const newGrid = board.grid.map((row) => row.map((cell) => ({ ...cell })));
  const newShips: Ship[] = board.ships.map((ship) => ({ ...ship, coordinates: [...ship.coordinates] }));

  const cell = newGrid[coord.row][coord.col];
  let hit = false;
  let sunk = false;
  let shipId: string | undefined = cell.shipId;

  if (shipId) {
    cell.status = "hit";
    hit = true;

    const shipIndex = newShips.findIndex((s) => s.id === shipId);
    if (shipIndex >= 0) {
      const ship = { ...newShips[shipIndex] };
      ship.hits += 1;
      newShips[shipIndex] = ship;

      if (ship.hits >= ship.length) {
        sunk = true;
      }
    }
  } else {
    cell.status = "miss";
  }

  const result: AttackResult = {
    coordinate: coord,
    hit,
    sunk,
    shipId,
    alreadyAttacked: false,
  };

  return {
    board: {
      grid: newGrid,
      ships: newShips,
    },
    result,
  };
}

export function allShipsSunk(board: Board): boolean {
  return board.ships.length > 0 && board.ships.every((ship) => ship.hits >= ship.length);
}

export function isGameOver(
  playerBoard: Board,
  computerBoard: Board
): "player-won" | "computer-won" | "in-progress" {
  const playerAllSunk = allShipsSunk(playerBoard);
  const computerAllSunk = allShipsSunk(computerBoard);

  if (playerAllSunk && computerAllSunk) {
    // In the unlikely event both are sunk, treat as in-progress or choose a rule.
    return "in-progress";
  }

  if (computerAllSunk) {
    return "player-won";
  }

  if (playerAllSunk) {
    return "computer-won";
  }

  return "in-progress";
}
