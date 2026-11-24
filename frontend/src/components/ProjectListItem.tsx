import type { Project } from "@science-innovation-tracker/shared";

type ProjectListItemProps = {
  project: Project;
};

export function ProjectListItem({ project }: ProjectListItemProps) {
  return (
    <li>
      <h2>
        <a href={`/projects/${encodeURIComponent(project.id)}`}>{project.title}</a>
      </h2>
      <p>{project.summary}</p>
      <p>
        {project.category} · {project.status} · {project.leadOrganization}
      </p>
    </li>
  );
}
