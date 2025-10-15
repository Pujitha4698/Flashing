import React from "react";
import Cell from "./Cell";

interface GridProps {
  pattern: boolean[];
  selected: boolean[];
  onToggle: (index: number) => void;
  flashIndex: number;
  isFlashing: boolean;
  showResult: boolean;
}

const Grid: React.FC<GridProps> = ({ pattern, selected, onToggle, flashIndex, isFlashing, showResult }) => {
  return (
    <div className="grid">
      {pattern.map((p, i) => {
        const flash = p && isFlashing && flashIndex % 2 === 0;
        const feedback = showResult
          ? p && selected[i] ? "correct" : !p && selected[i] ? "incorrect" : null
          : null;

        return <Cell key={i} index={i} flash={flash} selected={selected[i]} onClick={() => onToggle(i)} feedback={feedback} />;
      })}
    </div>
  );
};

export default Grid;
