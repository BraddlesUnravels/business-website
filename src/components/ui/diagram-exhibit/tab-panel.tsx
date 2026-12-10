import { component$, Slot, type Signal } from "@builder.io/qwik";
import { diagramPartId } from "./ids";

export type TabPanelProps = {
  selected: Signal<number>;
  index: number;
  instanceId: string;
};

/**
 * Re-renders only its own wrapper when the selection changes; the projected
 * diagram stays as server-rendered markup. Without scripting, every panel shows.
 */
export const TabPanel = component$<TabPanelProps>((props) => {
  const isSelected = props.selected.value === props.index;
  return (
    <section
      role="tabpanel"
      id={diagramPartId("panel", props.instanceId, props.index)}
      aria-labelledby={diagramPartId("tab", props.instanceId, props.index)}
      tabIndex={0}
      class={`noscript:border-line-project -outline-offset-4 noscript:block noscript:not-last:border-b ${isSelected ? "block" : "hidden"}`}
    >
      <Slot />
    </section>
  );
});
