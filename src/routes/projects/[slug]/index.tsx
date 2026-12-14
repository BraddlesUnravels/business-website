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
import { DemoSubmitButton } from "~/components/ui/button/demo-submit-button";
import { SupportingActionLink } from "~/components/ui/button/supporting-action-link";

const DEMO_ACCESS_SLUG = "access-control-demo";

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
  (_, { env, fail, params, redirect, sharedMap }) => {
    if (params.slug !== DEMO_ACCESS_SLUG) {
      return fail(404, { message: "No live demo is available for this page." });
    }

    const link = resolveAccessLink("ACA_DEMO_ACCESS_LINK", (key) =>
      env.get(key),
    );

    if (!link) {
      sharedMap.set("DEMO_ACCESS_LINK_UNCONFIGURED", true);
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
        <SupportingActionLink
          class="mt-8 w-fit"
          href="/#selected-projects"
          text="Return to selected work"
        />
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
          <DemoSubmitButton
            aria-label="Try demo"
            running={demoAccess.isRunning}
            disabled={demoAccess.isRunning}
            text={demoAccess.isRunning ? "Opening demo…" : "Try the live demo"}
            end-icon={<span>→</span>}
          />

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
