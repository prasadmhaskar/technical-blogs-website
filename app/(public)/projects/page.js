import Link from "next/link";
import { projects } from "@/config/projects";
import { articlePath, safeUrl } from "@/lib/urls";
import { getTagged } from "@/sanity/lib/content";
import { metadata as makeMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/blog/Elements";

const description = "Explore projects in document AI, event-driven microservices and authentication.";

export const generateMetadata = () =>
  makeMetadata({ path: "/projects", title: "Projects", description });
export default async function Projects() {
  const related = await Promise.all(projects.map((project) => getTagged(project.articleTag)));
  return (
    <div className="shell content-page">
      <Breadcrumbs items={[["Home", "/"], ["Projects"]]} />
      <header className="page-heading">
        <h1>Projects</h1>
        <p>{description}</p>
      </header>
      <div className="project-detail-grid">
        {projects.map((project, i) => {
          const github = safeUrl(project.githubUrl);
          const demo = safeUrl(project.liveUrl);
          return (
            <article id={project.slug} className="project-detail" key={project.slug}>
              <div className="project-overview">
                <project.Icon className="project-symbol" size={25} aria-hidden="true" />
                <p className="kicker">{project.topic}</p>
                <h2>{project.name}</h2>
                <p>{project.description}</p>
                <div className="skill-list">
                  {project.stack.map((tech) => (
                    <span key={tech}>{tech}</span>
                  ))}
                </div>
              </div>
              <div className="project-body">
                <div className="project-features">
                  <h3>Key Features</h3>
                  <ul>
                    {project.features.map((feature) => (
                      <li key={feature}>{feature}</li>
                    ))}
                  </ul>
                </div>
                {related[i].length > 0 && (
                  <div className="project-related">
                    <h3>Related articles</h3>
                    {related[i].map((article) => (
                      <Link key={article.slug} href={articlePath(article.slug)}>
                        {article.title}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
              {(demo || github) && (
                <div className="actions project-actions">
                  {demo && (
                    <a
                      className="button primary"
                      href={demo}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Live Demo
                    </a>
                  )}
                  {github && (
                    <a
                      className={demo ? "button" : "button primary"}
                      href={github}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View on GitHub
                    </a>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
