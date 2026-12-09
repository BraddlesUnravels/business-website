import { component$ } from "@builder.io/qwik";

export default component$(() => {
  return (
    <div
      id="background"
      aria-hidden="true"
      class="bg-canvas pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_92%_0px,var(--color-canvas-glow)_0,transparent_700px)]"
    />
  );
});
