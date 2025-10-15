import React from "react";

interface HeaderProps {
  level: number;
  score: number;
}

const Header: React.FC<HeaderProps> = ({ level, score }) => (
  <>
    <h1>✨ Pattern Flash Game ✨</h1>
    <div className="level">Level {level} | Score: {score}</div>
  </>
);

export default Header;
