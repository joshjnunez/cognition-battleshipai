export const BOARD_SIZE = 10 as const;

export type Coordinate = {
  row: number; // 0-based index
  col: number; // 0-based index
};

export type Orientation = "horizontal" | "vertical";

export type CellStatus = "unknown" | "miss" | "hit";

export interface BoardCell {
  status: CellStatus;
  /** Optional ID of the ship occupying this cell (if any). */
  shipId?: string;
}

export interface Ship {
  id: string;
  name: string;
  length: number;
  /** Coordinates occupied by this ship on the board. */
  coordinates: Coordinate[];
  /** Number of times this ship has been hit. */
  hits: number;
}

export interface Board {
  grid: BoardCell[][]; // BOARD_SIZE x BOARD_SIZE
  ships: Ship[];
}

export type PlayerType = "player" | "computer";

export type GameStatus =
  | "setup"
  | "in-progress"
  | "player-won"
  | "computer-won";

export interface AttackResult {
  coordinate: Coordinate;
  hit: boolean;
  sunk: boolean;
  shipId?: string;
  alreadyAttacked: boolean;
}
