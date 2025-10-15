import React from "react";

interface CellProps {
  index: number;
  flash: boolean;
  selected: boolean;
  onClick: () => void;
  feedback?: 'correct' | 'incorrect' | null;
}

const Cell: React.FC<CellProps> = ({ index, flash, selected, onClick, feedback }) => {
  let className = "cell";
  if (flash) className += " flash";
  if (selected) className += " selected";
  if (feedback === "correct") className += " correct";
  if (feedback === "incorrect") className += " incorrect";

  return <div className={className} onClick={onClick} />;
};

export default Cell;
