import { useEffect, useRef, useState } from "react";
import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { moveIcon, randomMoveName } from "../lib/names.js";
import { beatenBy, MAX_NAME_LENGTH, MIN_MOVES, validateNames } from "../lib/rules.js";

let nextId = 0;
const toItem = (name) => ({ id: `move-${nextId++}`, name });

function MoveRow({ item, position, beats, canRemove, onRename, onRemove }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });
  const label = item.name.trim() || `move ${position}`;
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`flex items-center gap-2 rounded border border-slate-300 bg-white p-2 ${isDragging ? "relative z-10 shadow-lg" : ""}`}
    >
      <button
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={`Drag ${label}`}
        className="flex h-10 w-8 shrink-0 cursor-grab touch-none items-center justify-center text-xl text-slate-500 active:cursor-grabbing"
      >
        ⠿
      </button>
      <span aria-hidden="true" className="w-8 shrink-0 text-center text-2xl">{moveIcon(item.name)}</span>
      <div className="min-w-0 flex-1">
        <input
          value={item.name}
          maxLength={MAX_NAME_LENGTH}
          aria-label={`Name of move ${position}`}
          onChange={(event) => onRename(event.target.value)}
          className="w-full rounded border border-slate-300 px-2 py-1"
        />
        {beats && <p className="truncate px-2 pt-0.5 text-xs text-slate-600">beats {beats}</p>}
      </div>
      <button
        onClick={onRemove}
        disabled={!canRemove}
        aria-label={`Remove ${label}`}
        className="size-10 shrink-0 rounded hover:bg-slate-100 disabled:opacity-30"
      >
        ✕
      </button>
    </li>
  );
}

export default function SettingsDialog({ moves, onSave, onClose }) {
  const dialogRef = useRef(null);
  const draggingRef = useRef(false);
  const [items, setItems] = useState(() => moves.map(toItem));
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  const names = items.map((item) => item.name);
  const count = items.length;
  const isOdd = count % 2 === 1;
  const errors = validateNames(names);

  // Changes by two, or by one when that brings an even list back to odd.
  const grow = () => {
    const added = [];
    for (let i = 0; i < (isOdd ? 2 : 1); i++) added.push(randomMoveName([...names, ...added]));
    setItems([...items, ...added.map(toItem)]);
  };
  const shrink = () => setItems(items.slice(0, count - (isOdd ? 2 : 1)));

  const handleDragEnd = ({ active, over }) => {
    draggingRef.current = false;
    if (!over || active.id === over.id) return;
    const indexOf = (id) => items.findIndex((item) => item.id === id);
    setItems(arrayMove(items, indexOf(active.id), indexOf(over.id)));
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="settings-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!draggingRef.current) onClose();
      }}
      className="m-auto max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-lg flex-col rounded bg-slate-100 text-slate-800 backdrop:bg-black/50 open:flex"
    >
      <div className="flex items-start justify-between gap-3 p-4 pb-2">
        <div>
          <h2 id="settings-title" className="text-xl font-bold">Settings</h2>
          <p className="text-sm text-slate-600">
            Drag to reorder. Each move beats the {Math.floor(count / 2)} above it; the top wraps round to the bottom.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2" role="group" aria-label="Number of moves">
          <button className="btn" onClick={shrink} disabled={count <= MIN_MOVES} aria-label="Fewer moves">−</button>
          <output className="w-8 text-center text-lg">{count}</output>
          <button className="btn" onClick={grow} aria-label="More moves">+</button>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-2">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={() => (draggingRef.current = true)}
          onDragEnd={handleDragEnd}
          onDragCancel={() => setTimeout(() => (draggingRef.current = false))}
        >
          <SortableContext items={items} strategy={verticalListSortingStrategy}>
            <ul className="flex flex-col gap-2">
              {items.map((item, index) => (
                <MoveRow
                  key={item.id}
                  item={item}
                  position={index + 1}
                  beats={isOdd ? beatenBy(index, count).map((i) => names[i]).join(", ") : ""}
                  canRemove={count > MIN_MOVES}
                  onRename={(name) => setItems(items.map((other) => (other.id === item.id ? { ...other, name } : other)))}
                  onRemove={() => setItems(items.filter((other) => other.id !== item.id))}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      </div>

      <div className="p-4 pt-2">
        <div role="alert" className="text-sm text-red-700">
          {errors.map((message) => <p key={message}>{message}</p>)}
        </div>
        <div className="mt-2 flex justify-end gap-2">
          <button className="btn" onClick={onClose}>Cancel</button>
          <button className="btn-primary" disabled={errors.length > 0} onClick={() => onSave(names.map((name) => name.trim()))}>
            Save
          </button>
        </div>
      </div>
    </dialog>
  );
}
