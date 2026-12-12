import { component$, useSignal } from "@builder.io/qwik";
import { Link, useLocation } from "@builder.io/qwik-city";
import { StackedMediaGallery } from "~/components/ui/stacked-media-gallery/media-gallery";
import { fixtureGallery } from "../../../gallery-data";

const FixturePage = component$<{ scenario: string }>(({ scenario }) => {
  const gallery = useSignal(fixtureGallery(scenario));
  const present = useSignal(true);

  return (
    <main class="mx-auto max-w-3xl p-5">
      <h1 class="text-ink text-2xl">Gallery fixture: {scenario}</h1>
      <p>gallery-fixture-marker</p>
      {present.value && <StackedMediaGallery gallery={gallery.value} />}
      {scenario === "instances" && (
        <StackedMediaGallery
          gallery={{
            ...gallery.value,
            id: "other-gallery",
            title: "Other gallery",
          }}
        />
      )}
      {(scenario === "data" || scenario === "count-change") && (
        <div class="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick$={() => {
              gallery.value = {
                ...gallery.value,
                items: [...gallery.value.items].reverse(),
              };
            }}
          >
            Reverse items
          </button>
          <button
            type="button"
            onClick$={() => {
              gallery.value = {
                ...gallery.value,
                items: gallery.value.items.filter(
                  (item) =>
                    item.kind !== "video" || item.video.id !== "recording-1",
                ),
              };
            }}
          >
            Remove recording 1
          </button>
          <button
            type="button"
            onClick$={() => {
              gallery.value = {
                ...gallery.value,
                items: fixtureGallery(scenario).items,
              };
            }}
          >
            Restore original items
          </button>
          <button
            type="button"
            onClick$={() => {
              gallery.value = {
                ...gallery.value,
                items: gallery.value.items.filter(
                  (item) =>
                    item.kind === "video" && item.video.id === "recording-1",
                ),
              };
            }}
          >
            Keep recording 1 only
          </button>
          <button
            type="button"
            onClick$={() => {
              present.value = false;
            }}
          >
            Remove gallery
          </button>
        </div>
      )}
      <Link
        href="/gallery-fixtures/empty"
        class="text-brand-bright mt-6 block underline"
      >
        Leave gallery
      </Link>
    </main>
  );
});

export default component$(() => {
  const location = useLocation();
  return (
    <FixturePage
      key={location.params.scenario}
      scenario={location.params.scenario}
    />
  );
});
