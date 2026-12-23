import { moveIcon } from "../lib/names.js";

export default function MoveButtons({ moves, selectedIndex, disabled, onPick }) {
  return (
    <section aria-label="Your move" className="flex flex-wrap justify-center gap-3">
      {moves.map((name, index) => (
        <button
          key={name}
          disabled={disabled}
          onClick={() => onPick(index)}
          className={`w-24 rounded border-2 bg-white p-2 enabled:hover:border-blue-600 ${index === selectedIndex ? "border-blue-600" : "border-slate-300"}`}
        >
          <span aria-hidden="true" className="block text-3xl">{moveIcon(name)}</span>
          <span className="block text-sm break-words">{name}</span>
        </button>
      ))}
    </section>
  );
}
