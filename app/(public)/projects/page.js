import Link from "next/link";
import { ScanText, ShieldCheck } from "lucide-react";
import { projects } from "@/config/projects";
import { articlePath, safeUrl } from "@/lib/urls";
import { getTagged } from "@/sanity/lib/content";
import { metadata as makeMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/blog/Elements";

export const generateMetadata = () =>
  makeMetadata({
    path: "/projects",
    title: "Engineering projects",
    description:
      "Explore the architecture and implementation of the Advanced Authentication System and DocMind AI.",
  });
export default async function Projects() {
  const related = await Promise.all(projects.map((project) => getTagged(project.articleTag)));
  return (
    <div className="shell content-page">
      <Breadcrumbs items={[["Home", "/"], ["Projects"]]} />
      <header className="page-heading">
        <h1>Engineering projects</h1>
        <p>
          Two completed builds exploring identity, distributed processing, and document-grounded AI.
        </p>
      </header>
      <div className="project-detail-grid">
        {projects.map((project, i) => {
          const Icon = i ? ScanText : ShieldCheck;
          return (
            <article id={project.slug} className="project-detail" key={project.slug}>
              <div className="project-symbol">
                <Icon size={25} />
              </div>
              <p className="kicker">{project.topic}</p>
              <h2>{project.name}</h2>
              <p>{project.description}</p>
              <div className="skill-list">
                {project.stack.map((tech) => (
                  <span key={tech}>{tech}</span>
                ))}
              </div>
              <h3>Engineering features</h3>
              <ul>
                {project.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
              {(safeUrl(project.githubUrl) || safeUrl(project.liveUrl)) && (
                <div className="actions">
                  {safeUrl(project.githubUrl) && (
                    <a className="button" href={safeUrl(project.githubUrl)}>
                      Source code
                    </a>
                  )}
                  {safeUrl(project.liveUrl) && (
                    <a className="button" href={safeUrl(project.liveUrl)}>
                      Live project
                    </a>
                  )}
                </div>
              )}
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
            </article>
          );
        })}
      </div>
    </div>
  );
}
