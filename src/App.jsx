import { lazy, Suspense, useEffect, useState } from "react";
import FairnessPanel from "./components/FairnessPanel.jsx";
import MoveButtons from "./components/MoveButtons.jsx";
import RoundResult from "./components/RoundResult.jsx";
import { createRound } from "./lib/fairness.js";

// Drag-and-drop code is only downloaded when Settings is opened.
const SettingsDialog = lazy(() => import("./components/SettingsDialog.jsx"));

const DEFAULT_MOVES = ["Rock", "Paper", "Scissors"];

export default function App() {
  const [moves, setMoves] = useState(DEFAULT_MOVES);
  const [roundNumber, setRoundNumber] = useState(1);
  const [round, setRound] = useState(null); // { computerIndex, key, hmac }
  const [playerIndex, setPlayerIndex] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [error, setError] = useState("");

  // The computer picks its move at the start of every round, before the player can choose.
  useEffect(() => {
    let cancelled = false;
    createRound(moves)
      .then((newRound) => !cancelled && setRound(newRound))
      .catch(() => !cancelled && setError("Can't create a secure round. Open the game over HTTPS or localhost."));
    return () => {
      cancelled = true;
    };
  }, [moves, roundNumber]);

  const startNewRound = () => {
    setRound(null);
    setPlayerIndex(null);
    setRoundNumber((number) => number + 1);
  };

  const saveMoves = (newMoves) => {
    setMoves(newMoves);
    setSettingsOpen(false);
    startNewRound();
  };

  const isFinished = playerIndex !== null;

  return (
    <main className="mx-auto max-w-xl space-y-5 px-4 py-8">
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Rock Paper Scissors</h1>
        <button className="btn" onClick={() => setSettingsOpen(true)}>Settings</button>
      </header>

      {error && <p role="alert" className="text-red-700">{error}</p>}

      <RoundResult
        moves={moves}
        playerIndex={playerIndex}
        computerIndex={isFinished ? round.computerIndex : null}
        onNext={startNewRound}
      />
      <MoveButtons moves={moves} selectedIndex={playerIndex} disabled={!round || isFinished} onPick={setPlayerIndex} />
      <FairnessPanel
        key={roundNumber}
        hmac={round?.hmac}
        secret={isFinished ? { key: round.key, move: moves[round.computerIndex] } : null}
      />

      {settingsOpen && (
        <Suspense fallback={null}>
          <SettingsDialog moves={moves} onSave={saveMoves} onClose={() => setSettingsOpen(false)} />
        </Suspense>
      )}
    </main>
  );
}
