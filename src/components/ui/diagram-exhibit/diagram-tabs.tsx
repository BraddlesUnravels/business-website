import { $, component$, sync$, type Signal } from "@builder.io/qwik";
import { diagramPartId } from "./ids";

export type DiagramTabsProps = {
  label: string;
  labels: string[];
  instanceId: string;
  selected: Signal<number>;
};

type TabKeyEvent = Pick<
  KeyboardEvent,
  "key" | "altKey" | "ctrlKey" | "metaKey"
>;

/** Index of the tab a key press moves to, or undefined if the key is not ours. */
export const keyTarget = (event: TabKeyEvent, index: number, count: number) => {
  if (event.altKey || event.ctrlKey || event.metaKey) return undefined;
  if (event.key === "ArrowRight") return (index + 1) % count;
  if (event.key === "ArrowLeft") return (index - 1 + count) % count;
  if (event.key === "Home") return 0;
  if (event.key === "End") return count - 1;
  return undefined;
};

const tabClass = (isSelected: boolean) =>
  isSelected
    ? "bg-surface-chip from-brand/8 text-brand after:bg-brand bg-linear-to-b/srgb to-transparent after:absolute after:right-0 after:bottom-0 after:left-0 after:h-0.5"
    : "bg-surface text-ink-soft";

/**
 * Server-rendered tabs; handlers resume on first interaction and capture only
 * plain values. Without scripting the `noscript:` variant hides the tablist.
 */
export const DiagramTabs = component$<DiagramTabsProps>((props) => {
  const { selected, instanceId } = props;
  const count = props.labels.length;

  // Lazy handlers run after the event has dispatched, so stop page scrolling here.
  const preventKeyScroll = sync$((event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key))
      event.preventDefault();
  });

  return (
    <div
      role="tablist"
      aria-label={props.label}
      class="border-line-project bg-line-project grid grid-cols-3 gap-px border-b noscript:hidden"
    >
      {props.labels.map((label, index) => (
        <button
          key={index}
          type="button"
          role="tab"
          id={diagramPartId("tab", instanceId, index)}
          aria-selected={selected.value === index}
          aria-controls={diagramPartId("panel", instanceId, index)}
          tabIndex={selected.value === index ? 0 : -1}
          onClick$={() => (selected.value = index)}
          onKeyDown$={[
            preventKeyScroll,
            $((event: KeyboardEvent, tab: HTMLButtonElement) => {
              const next = keyTarget(event, index, count);
              if (next === undefined) return;
              selected.value = next;
              tab.ownerDocument
                .getElementById(diagramPartId("tab", instanceId, next))
                ?.focus();
            }),
          ]}
          class={`relative min-h-12 border-0 px-1 py-3 text-sm leading-tight font-semibold ${tabClass(selected.value === index)}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
});
