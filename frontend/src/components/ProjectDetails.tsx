import type { Project } from "@science-innovation-tracker/shared";

type ProjectDetailsProps = {
  project: Project;
};

export function ProjectDetails({ project }: ProjectDetailsProps) {
  return (
    <article>
      <h2>{project.title}</h2>
      <p>{project.summary}</p>
      <p>Category: {project.category}</p>
      <p>Status: {project.status}</p>
      <p>Lead organization: {project.leadOrganization}</p>
      <a href="/projects">Back to projects</a>
    </article>
  );
}
