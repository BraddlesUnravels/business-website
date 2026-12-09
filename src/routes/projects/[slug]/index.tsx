import { $, component$, useOnDocument, useSignal } from "@builder.io/qwik";
import { MessageDialog } from "~/components/ui/app-modal/message-dialog";
import {
  Form,
  routeAction$,
  routeLoader$,
  type DocumentHead,
} from "@builder.io/qwik-city";
import { ProjectPage } from "~/components/ui/project-page/project-page";
import { loadProject } from "~/content/loader";
import { resolveAccessLink } from "~/lib/demo-access";
import { createSeoHead } from "~/lib/seo";

const DEMO_ACCESS_SLUG = "access-control-demo";

const twButton = [
  "inline-flex items-center justify-center gap-2 rounded-lg",
  "border border-brand bg-brand px-5 py-2",
  "text-base font-semibold text-ink-on-brand",
  "transition-colors duration-200 hover:border-brand-hover hover:bg-brand-hover",
  "focus-visible:outline-brand-bright focus-visible:outline-2 focus-visible:outline-offset-4",
  "motion-reduce:transition-none",
];

export const useProject = routeLoader$(async ({ params, status }) => {
  const project = await loadProject(params.slug);

  if (!project) {
    status(404);
    return null;
  }

  return project;
});

// Builds the demo link (with access code) on the server only, then redirects.
export const useDemoAccessRedirect = routeAction$(
  (_, { env, fail, params, redirect }) => {
    if (params.slug !== DEMO_ACCESS_SLUG) {
      return fail(404, { message: "No live demo is available for this page." });
    }

    const link = resolveAccessLink("ACA_DEMO_ACCESS_LINK", (key) =>
      env.get(key),
    );

    if (!link) {
      console.error("Demo access link is not configured.");
      return fail(503, {
        message:
          "The live demo is unavailable right now. Please try again later.",
      });
    }
    throw redirect(302, link);
  },
);

export default component$(() => {
  const project = useProject().value;
  const demoAccess = useDemoAccessRedirect();
  const demoErrorOpen = useSignal(false);

  useOnDocument(
    "qinit",
    $(() => {
      if (demoAccess.value?.failed) {
        demoErrorOpen.value = true;
      }
    }),
  );

  if (!project) {
    return (
      <main class="mx-auto flex min-h-[65vh] w-full max-w-3xl flex-col justify-center px-5 py-20 sm:px-8">
        <p class="text-brand font-mono text-xs font-semibold tracking-[0.16em] uppercase">
          404
        </p>
        <h1 class="font-display text-ink mt-5 text-5xl font-semibold tracking-tighter">
          Project not found
        </h1>
        <p class="text-ink-soft mt-5 text-lg">
          The requested project does not exist or has moved.
        </p>
        <a
          class="bg-brand text-ink-on-brand hover:bg-brand-hover focus-visible:outline-brand-bright mt-8 w-fit rounded-lg px-5 py-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 motion-reduce:transition-none"
          href="/#selected-projects"
        >
          Return to selected work
        </a>
      </main>
    );
  }

  return (
    <ProjectPage project={project}>
      {project.slug === DEMO_ACCESS_SLUG && (
        <Form
          id="demo-access"
          q:slot="actions"
          action={demoAccess}
          reloadDocument
          class="mt-10 flex flex-col items-start gap-3"
        >
          <button
            aria-label="Try demo"
            type="submit"
            class={twButton}
            disabled={demoAccess.isRunning}
          >
            {demoAccess.isRunning ? "Opening demo…" : "Try the live demo"}

            <span aria-hidden="true">→</span>
          </button>

          {demoAccess.value?.failed && (
            <p class="text-sm text-red-300">{demoAccess.value.message}</p>
          )}

          <MessageDialog
            show={demoErrorOpen}
            title="Live demo unavailable"
            message={
              demoAccess.value?.message ??
              "The live demo is unavailable right now. Please try again later."
            }
            alert
          />
        </Form>
      )}
    </ProjectPage>
  );
});

export const head: DocumentHead = ({ params, resolveValue }) => {
  const project = resolveValue(useProject);

  return project
    ? createSeoHead({
        title: project.title,
        description: project.description,
        path: project.path,
        type: "article",
      })
    : createSeoHead({
        title: "Project not found",
        description: "The requested portfolio project could not be found.",
        path: `/projects/${params.slug}/`,
      });
};
