import Image from "next/image";
import Link from "next/link";
import { FolderCode, GraduationCap, MessageSquare } from "lucide-react";
import { site, skills } from "@/config/site";
import { projects } from "@/config/projects";
import { getAuthor } from "@/sanity/lib/content";
import { imageUrl } from "@/sanity/lib/image";
import { safeUrl, safeEmail } from "@/lib/urls";
import { metadata as makeMetadata, personLd, StructuredData } from "@/lib/seo";
import { Breadcrumbs } from "@/components/blog/Elements";
import { Monogram } from "@/components/layout/Identity";

const exploreLinks = [
  {
    title: "Personal Portfolio",
    description: "Explore my projects, technical skills, professional background and resume.",
    label: "View Portfolio",
    href: site.portfolioUrl,
    Icon: FolderCode,
  },
  {
    title: "Ask About Me",
    description:
      "Have questions about my projects, technical skills or professional background? Ask my AI-powered portfolio assistant built using DocMind AI.",
    label: "Chat with My AI Assistant",
    href: site.docMindChatUrl,
    Icon: MessageSquare,
  },
];

export const generateMetadata = () =>
  makeMetadata({
    path: "/about",
    title: "About " + site.author,
    description:
      "Meet the developer behind " +
      site.name +
      " and explore his background, technical interests and completed projects.",
  });
export default async function About() {
  const author = await getAuthor();
  const name = author?.name || site.author;
  const photo = imageUrl(author?.image, 400);
  const links = [
    ["GitHub", safeUrl(author?.githubUrl) || safeUrl(site.githubUrl)],
    ["LinkedIn", safeUrl(author?.linkedinUrl) || safeUrl(site.linkedinUrl)],
    ["Website", safeUrl(author?.websiteUrl)],
  ].filter(([, href]) => href);
  const email = safeEmail(author?.email) || safeEmail(site.email);
  return (
    <div className="shell content-page">
      <Breadcrumbs items={[["Home", "/"], ["About"]]} />
      <div className="about-grid">
        <div>
          <div className="kicker">About the author</div>
          <header className="page-heading">
            <h1>{name}</h1>
            <p>{author?.bio || site.bio}</p>
          </header>
          <div className="long-text">
            <h2>Technical interests</h2>
            <p>
              {author?.extendedBio ||
                "I’m a Java Full Stack Developer transitioning into software development. My work focuses on backend engineering, distributed systems, and AI-powered applications."}
            </p>
            <p>
              On {site.name}, I write about the decisions that connect a design to its implementation,
              including how data moves between services, how sessions stay secure, and how an answer
              can point back to its source.
            </p>
            <h2>Projects</h2>
            <ul>
              {projects.map((project) => (
                <li key={project.slug}>
                  <Link href={"/projects#" + project.slug}>{project.name}</Link>. {project.description}
                </li>
              ))}
            </ul>
            <h2>Technical skills</h2>
            <div className="skill-list">
              {skills.map((skill) => (
                <span key={skill}>{skill}</span>
              ))}
            </div>
          </div>
        </div>
        <aside className="profile-panel">
          {photo ? (
            <Image src={photo} width={120} height={120} alt={name} className="portrait" />
          ) : (
            <Monogram name={name} size="large" />
          )}
          <h2>{name}</h2>
          <p>Java Full Stack Developer</p>
          <div className="profile-links">
            {links.map(([label, href]) => (
              <a
                className="text-link"
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {label}
              </a>
            ))}
            {email && (
              <a className="text-link" href={"mailto:" + email}>
                Email
              </a>
            )}
          </div>
          <hr />
          <GraduationCap size={24} />
          <h3>Education</h3>
          <p>Bachelor of Engineering in Electronics and Telecommunication Engineering</p>
          <p>Completed in 2021</p>
        </aside>
      </div>
      <section className="explore-section" aria-labelledby="explore-heading">
        <div className="section-heading">
          <h2 id="explore-heading">Explore More</h2>
        </div>
        <div className="explore-grid">
          {exploreLinks.map(({ title, description, label, href, Icon }) => (
            <article className="explore-card" key={title}>
              <Icon size={25} aria-hidden="true" />
              <h3>{title}</h3>
              <p>{description}</p>
              <a className="button" href={href} target="_blank" rel="noopener noreferrer">
                {label}
              </a>
            </article>
          ))}
        </div>
      </section>
      <StructuredData data={{ "@context": "https://schema.org", ...personLd(author) }} />
    </div>
  );
}
