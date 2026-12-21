import React, { ReactNode } from "react";

export interface ScoreProps {
  score: number;
}

export default function Score(props: ScoreProps) {
  const { score } = props;

  return (
    <div className="flex">
      <h1 className="text-xl"> Score: {score} </h1>
    </div>
  );
}
