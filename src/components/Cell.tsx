import type { CellStatus } from "../game/types";

export interface CellProps {
  status: CellStatus;
  hasShipVisible: boolean;
  isExploding?: boolean;
  shipVariant?: "glyph" | "plain" | "windsurf" | "cognition";
  onClick?: () => void;
}

export function Cell({ status, hasShipVisible, isExploding, shipVariant = "glyph", onClick }: CellProps) {
  let className = "cell";
  if (status === "hit") className += " cell-hit";
  else if (status === "miss") className += " cell-miss";
  else if (hasShipVisible) {
    if (shipVariant === "plain") className += " cell-ship-plain";
    else if (shipVariant === "windsurf") className += " cell-ship-windsurf";
    else if (shipVariant === "cognition") className += " cell-ship-cognition";
    else className += " cell-ship";
  }
  if (isExploding) className += " cell-explosion";

  let content: string = "";
  if (status === "miss") content = "•";
  else if (hasShipVisible && shipVariant === "glyph") content = "S";

  return (
    <button className={className} onClick={onClick} type="button">
      {content}
    </button>
  );
}
