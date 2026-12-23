import { moveIcon } from "../lib/names.js";
import { getResult } from "../lib/rules.js";

const RESULTS = {
  win: { text: "You win!", color: "text-green-700" },
  lose: { text: "You lose!", color: "text-red-700" },
  draw: { text: "Draw!", color: "text-amber-700" },
};

function Side({ title, move }) {
  return (
    <div className="w-32">
      <p className="text-sm text-slate-600">{title}</p>
      <p aria-hidden="true" className="text-5xl leading-normal">{move ? moveIcon(move) : "?"}</p>
      <p className="min-h-6 break-words">{move}</p>
    </div>
  );
}

export default function RoundResult({ moves, playerIndex, computerIndex, onNext }) {
  const isFinished = playerIndex !== null;
  const result = isFinished ? RESULTS[getResult(playerIndex, computerIndex, moves.length)] : null;

  return (
    <section aria-label="Round" className="rounded border border-slate-300 bg-white p-4 text-center">
      <div className="flex items-center justify-center gap-4">
        <Side title="You" move={moves[playerIndex]} />
        <span className="text-slate-600">vs</span>
        <Side title="Computer" move={moves[computerIndex]} />
      </div>
      <p role="status" className={`mt-2 text-2xl font-bold ${result?.color ?? ""}`}>
        {result?.text ?? "Choose your move"}
      </p>
      <button className={`btn-primary mt-3 ${isFinished ? "" : "invisible"}`} onClick={onNext}>
        Play again
      </button>
    </section>
  );
}
