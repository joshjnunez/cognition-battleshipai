import type { Board as GameBoard, Coordinate } from "../game/types";
import { Cell } from "./Cell";

export interface BoardViewProps {
  label: string;
  board: GameBoard;
  isInteractive?: boolean;
  hideShips?: boolean;
  onCellClick?: (coord: Coordinate) => void;
  explodingShipIds?: string[];
  isOnFire?: boolean;
  shipVariant?: "glyph" | "plain" | "windsurf" | "cognition";
}

export function BoardView({
  label,
  board,
  isInteractive = false,
  hideShips = false,
  onCellClick,
  explodingShipIds,
  isOnFire,
  shipVariant,
}: BoardViewProps) {
  return (
    <div className={`board-container${isOnFire ? " board-on-fire" : ""}`}>
      <h2>{label}</h2>
      <div className="board-grid">
        {board.grid.map((row, rowIndex) => (
          <div key={rowIndex} className="board-row">
            {row.map((cell, colIndex) => {
              const hasShipVisible =
                !!cell.shipId && (!hideShips || cell.status === "hit");
              const isExploding =
                !!cell.shipId &&
                !!explodingShipIds &&
                explodingShipIds.includes(cell.shipId) &&
                cell.status === "hit";
              const handleClick = () => {
                if (!isInteractive || !onCellClick) return;
                if (cell.status !== "unknown") return;
                onCellClick({ row: rowIndex, col: colIndex });
              };

              return (
                <Cell
                  key={`${rowIndex}-${colIndex}`}
                  status={cell.status}
                  hasShipVisible={hasShipVisible}
                  isExploding={isExploding}
                  shipVariant={shipVariant}
                  onClick={handleClick}
                />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
