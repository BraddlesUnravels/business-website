import { component$ } from "@builder.io/qwik";
import PageHeader from "~/components/ui/home-page-header";
import {
  Services,
  Consultation,
  Process,
  WorkingTogether,
  TechnicalCredibility,
  Contact,
} from "~/components/ui/homepage/sections";
import { ViewProjectsButton } from "~/components/ui/view-projects-button";
import ProjectList from "~/components/ui/project-display/project-list";
import { siteConfig } from "~/config/site";
import { createSeoHead } from "~/lib/seo";

export default component$(() => {
  return (
    <main id="main-page-content">
      <PageHeader />
      <ViewProjectsButton />
      <Services />
      <Consultation />
      <Process />
      <ProjectList />
      <WorkingTogether />
      <TechnicalCredibility />
      <Contact />
    </main>
  );
});

export const head = createSeoHead({
  title: "Independent Software Engineer, Melbourne",
  description: siteConfig.description,
  path: "/",
});
