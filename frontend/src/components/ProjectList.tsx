import type { Project } from "@science-innovation-tracker/shared";
import { ProjectListItem } from "./ProjectListItem";

type ProjectListProps = {
  projects: Project[];
};

export function ProjectList({ projects }: ProjectListProps) {
  if (projects.length === 0) {
    return <p>No projects found.</p>;
  }

  return (
    <ul>
      {projects.map((project) => (
        <ProjectListItem key={project.id} project={project} />
      ))}
    </ul>
  );
}
