import type { Ref } from "react";
import { FlowNumber } from "@/components/kosh/flow-number/flow-number";
import { site } from "@/lib/content";
import type { RoomId } from "./chapters";
import type { WorldNote } from "./worlds/world";

type Action = { label: string; act: string; quiet?: boolean; href?: string; moves?: boolean };

/** The words around each world. The world itself is drawn on the canvas. */
type Room = { hint: string; actions: (state?: string, count?: number) => Action[]; tally: (note: WorldNote) => string };
const rooms: Record<RoomId, Room> = {
  wall: {
    hint: "Give it a face. Draw straight onto the glass.",
    actions: (state, count) =>
      state === "wall"
        ? [
            { label: "Say hello", act: "mail", href: "mailto:" + site.email },
            { label: "Start a wave", act: "wave", quiet: true, moves: true },
            { label: "Redraw", act: "again", quiet: true },
          ]
        : [
            { label: "Hang it up", act: "hang" },
            { label: "Draw one for me", act: "invent", quiet: true },
            ...(count ? [{ label: "Clear", act: "clear", quiet: true }] : []),
          ],
    tally: ({ state }) => (state === "wall" ? "Saved in this browser only" : "Nothing is sent"),
  },
  kosh: {
    hint: "Every tower is one number on a busy dashboard. When the next update lands, can you tell which one moved?",
    actions: (state) =>
      state === "changed"
        ? [{ label: "Show me", act: "show" }]
        : [{ label: state === "shown" ? "Push again" : "Push new data", act: "push" }],
    tally: ({ count, total }) => (total ? `${count} of ${total} spotted` : "Sample data"),
  },
  life: {
    hint: "My whole life in drawers. The assistant can file anything you hand it.",
    actions: (state) =>
      state === "asking"
        ? [
            { label: "Approve", act: "approve" },
            { label: "Put it back", act: "refuse", quiet: true },
          ]
        : [{ label: "Hand it a note", act: "file" }],
    tally: ({ count }) => (count ? `${count} filed · sample notes` : "Sample notes"),
  },
  poocho: {
    hint: "Folded notes, passed in secret. Catch one before it gets past you.",
    actions: (state) =>
      state === "reading"
        ? [
            { label: "Catch another", act: "catch" },
            { label: "Let it go", act: "release", quiet: true },
          ]
        : [{ label: "Catch a note", act: "catch" }],
    tally: ({ count }) => `${count ?? 0} of 6 read`,
  },
};

export function Inside({
  world,
  title,
  note,
  change,
  pinned,
  open,
  still,
  onAct,
  onLeave,
}: {
  world: RoomId;
  title: string;
  note: WorldNote;
  /** The number that just moved, shown with Kosh's own component. */
  change: { value: number; was: number } | null;
  pinned: Ref<HTMLDivElement>;
  open: boolean;
  /** Motion is off: leave out anything that only moves. */
  still: boolean;
  onAct: (name: string) => void;
  onLeave: () => void;
}) {
  const room = rooms[world];
  return (
    <section className="inside" data-world={world} data-open={open} role="dialog" aria-modal="true" aria-label={`Inside ${title}`}>
      <p className="where">{title}</p>
      <button className="menu climb" onClick={onLeave}>
        Climb out <kbd aria-hidden="true">Esc</kbd>
      </button>
      <p className="hint-line" data-gone={Boolean(note.text || (note.count && world !== "wall"))}>
        {room.hint}
      </p>
      {world !== "poocho" && (
        <p className="said" aria-hidden="true" data-on={Boolean(note.text)}>
          {note.text}
        </p>
      )}
      {world === "kosh" && (
        <>
          <div className="pin" ref={pinned} aria-hidden="true" data-on={Boolean(change)}>
            {change && (
              <span>
                <FlowNumber data={change.value} />
                <i data-down={change.value < change.was}>
                  {change.value < change.was ? "−" : "+"}
                  {Math.abs(change.value - change.was).toLocaleString("en-US")}
                </i>
              </span>
            )}
          </div>
        </>
      )}
      <p className="sr" aria-live="polite">
        {note.text}
      </p>
      {note.state === "cruel" && <p className="aside">That one was cruel. The filter got it first.</p>}
      <div className="acts" inert={!open}>
        {room.actions(note.state, note.count).filter(({ moves }) => !(moves && still)).map(({ label, act, quiet, href }, i) =>
          href ? (
            <a key={act} className="act" href={href}>
              {label}
            </a>
          ) : (
            <button
              key={i}
              className={quiet ? "act quiet" : "act"}
              aria-disabled={note.state === "busy" || undefined}
              onClick={() => onAct(act)}
            >
              {label}
            </button>
          ),
        )}
      </div>
      <p className="tally">{room.tally(note)}</p>
    </section>
  );
}
