import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  Award,
  BriefcaseBusiness,
  CalendarDays,
  Camera,
  CarFront,
  ChevronDown,
  Eye,
  EyeOff,
  FileText,
  FolderOpen,
  GraduationCap,
  Lightbulb,
  Mail,
  Megaphone,
  Music2,
  Phone,
  Quote,
  Target,
  TrendingUp,
  Trophy,
  UserRound,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  CONTENT,
  PERSON,
  type Mode,
  type SectionId,
} from "@/lib/portfolio-data";
import { gsap, prefersReducedMotion, ScrollTrigger } from "@/lib/motion";
import { ProjectPreview } from "./ProjectPreview";
import { ExperienceDetails } from "./ExperienceDetails";
import { ConnectSection } from "./ConnectSection";
import { scrollToSection, usePortfolio } from "./state";
import tarangPhoto from "@/assets/tarang-team.jpeg";
import siepEbikePhoto from "@/assets/siep-ebike-team.jpeg";
import yessAudiencePhoto from "@/assets/yess-2024-audience.jpg";
import yessTeamPhoto from "@/assets/yess-2024-technical-team.jpg";
import ksumSelfiePhoto from "@/assets/ksum-iedc-team-selfie.jpg";
import ksumCohortPhoto from "@/assets/ksum-iedc-cohort-jul-2025.jpg";

const LEARNING_TEAM = [
  "Vicky Bishwas",
  "Thillai Kathir",
  "Thomas George",
  "Gokula K Monish",
  "Achraj Yalamanchili",
];

const PHOTOGRAPHS = [
  {
    src: "qutub-minar-flight.jpeg",
    alt: "Qutub Minar rising into open sky as a plane passes nearby.",
    width: 960,
    height: 1280,
  },
  {
    src: "red-fort-detail.jpeg",
    alt: "Red sandstone walls and towers in warm evening light.",
    width: 960,
    height: 1280,
  },
  {
    src: "lotus-temple-bird.jpeg",
    alt: "The Lotus Temple framed against blue sky, with a bird above it.",
    width: 960,
    height: 1280,
  },
  {
    src: "stone-pavilion.jpeg",
    alt: "A rooftop pavilion and stone architecture in late sunlight.",
    width: 960,
    height: 1280,
  },
  {
    src: "pendant-lights.jpeg",
    alt: "Pendant lights receding through a dim interior.",
    width: 576,
    height: 1280,
  },
  {
    src: "sunlit-arched-facade.jpeg",
    alt: "An ornate arched stone facade lit by the low sun.",
    width: 960,
    height: 1280,
  },
  {
    src: "window-palms.jpeg",
    alt: "Palm leaves seen through a window from a dark room.",
    width: 608,
    height: 1080,
  },
  {
    src: "plant-shelves.jpeg",
    alt: "Layered indoor plant shelves beneath a pendant lamp.",
    width: 576,
    height: 1280,
  },
  {
    src: "fort-paragon-sign.jpeg",
    alt: "The Fort Paragon sign partly framed by dense greenery.",
    width: 960,
    height: 1280,
  },
  {
    src: "dark-suv-night-wide.jpeg",
    alt: "A dark SUV photographed sideways at night.",
    width: 577,
    height: 1280,
  },
  {
    src: "suv-headlamp.jpeg",
    alt: "Close view of a black SUV's headlamp, grille and reflections.",
    width: 576,
    height: 1280,
  },
  {
    src: "1930s-sign.jpeg",
    alt: "A circular wooden sign for a nostalgic restaurant, lit from above.",
    width: 576,
    height: 1280,
  },
  {
    src: "orange-gtr-tail.jpeg",
    alt: "Close rear-quarter view of an orange Nissan GT-R showing the taillight, wing and dual exhaust.",
    width: 1160,
    height: 2000,
  },
  {
    src: "bmw-yellow-drl.jpeg",
    alt: "Monochrome street shot of a black BMW with yellow daytime running lights.",
    width: 720,
    height: 1280,
  },
];

const CONTENT_ICONS: Record<SectionId, LucideIcon> = {
  about: UserRound,
  philosophy: Quote,
  education: GraduationCap,
  experience: BriefcaseBusiness,
  goals: Target,
  reflections: Lightbulb,
  development: TrendingUp,
  clubs: UsersRound,
  hobbies: Camera,
  projects: FolderOpen,
  certifications: Award,
  achievements: Trophy,
  testimonials: Quote,
  contact: Mail,
};

function contentsIcon(id: SectionId, selected: Mode): LucideIcon {
  if (id === "projects" && selected === "mgmt") return Megaphone;
  return CONTENT_ICONS[id];
}

function Section({
  id,
  number,
  title,
  children,
}: {
  id: SectionId;
  number: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="portfolio-section border-t border-border">
      <div className="section-top" data-reveal>
        <span className="t-meta pt-2 text-signal">{number} /</span>
        <h2 data-section-title tabIndex={-1} className="t-section outline-none">
          {title}
          <span className="text-signal">.</span>
        </h2>
      </div>
      {children}
    </section>
  );
}

function SkillEvidence({ skills }: { skills?: string[] }) {
  if (!skills?.length) return null;
  return (
    <div className="mt-6 border-t border-border pt-4">
      <p className="t-meta mb-3 text-signal">Skills in practice</p>
      <ul className="flex flex-wrap gap-2">
        {skills.map((skill) => (
          <li
            key={skill}
            className="border border-border px-2.5 py-1.5 text-xs leading-relaxed text-muted-foreground"
          >
            {skill}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Sections() {
  const { mode, ready } = usePortfolio();
  const selected: Mode = mode === "mgmt" ? "mgmt" : "eng";
  const c = CONTENT[selected];
  const internshipReflection = c.experience.find((item) => item.reflection);
  const root = useRef<HTMLDivElement>(null);
  // Independent disclosure state survives identity changes.
  const [expanded, setExpanded] = useState<Record<Mode, string[]>>({
    eng: [],
    mgmt: [],
  });
  const [activeCredential, setActiveCredential] = useState<{
    name: string;
    issuer: string;
    issued?: string;
    note?: string;
    image?: string;
    credential?: string;
  } | null>(null);
  const [openReports, setOpenReports] = useState<Record<Mode, string[]>>({
    eng: [],
    mgmt: [],
  });
  const [photographyOpen, setPhotographyOpen] = useState(false);

  useEffect(() => {
    if (!ready || !root.current) return;
    const media = gsap.matchMedia();
    let rafId = 0;
    media.add(
      {
        reduce: "(prefers-reduced-motion: reduce)",
        motion: "(prefers-reduced-motion: no-preference)",
      },
      () => {
        const allReveal = gsap.utils.toArray<HTMLElement>("[data-reveal]", root.current);
        gsap.set(allReveal, { clearProps: "transform,opacity" });
        if (prefersReducedMotion()) return;

        let context: gsap.Context | undefined;
        rafId = window.requestAnimationFrame(() => {
          if (!root.current) return;
          context = gsap.context(() => {
            const targets = gsap.utils
              .toArray<HTMLElement>("[data-reveal]")
              .filter((el) => el.getBoundingClientRect().top > window.innerHeight * 0.96);

            if (!targets.length) return;
            gsap.set(targets, { y: 18, opacity: 0, scale: 0.988 });

            ScrollTrigger.batch(targets, {
              start: "top 92%",
              once: true,
              interval: 0.08,
              batchMax: 4,
              onEnter: (batch) => {
                gsap.to(batch, {
                  y: 0,
                  opacity: 1,
                  scale: 1,
                  duration: 0.62,
                  ease: "expo.out",
                  stagger: 0.055,
                  clearProps: "transform,opacity",
                });
              },
            });
            ScrollTrigger.refresh();
          }, root);
        });
        return () => {
          window.cancelAnimationFrame(rafId);
          context?.revert();
        };
      },
    );
    return () => media.revert();
  }, [mode, ready]);

  useEffect(() => {
    const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 260);
    return () => window.clearTimeout(refreshTimer);
  }, [mode, expanded]);

  // Keep the introductory cover distinct: a portfolio is revealed only after
  // the visitor chooses B.Tech or PGDM.
  if (mode === "neutral") return null;

  const contentLinks: [string, string, SectionId][] = [
    ["01", "Introduction", "about"],
    ["02", "Educational Background", "education"],
    ["03", "Experience", "experience"],
    ["04", "Credentials", "certifications"],
    ["05", "Projects", "projects"],
    ["06", "Club activities", "clubs"],
    ["07", "Campus Life", "achievements"],
    ["08", "Hobbies & interests", "hobbies"],
    ["09", "My philosophy", "philosophy"],
  ];
  if (selected === "mgmt") {
    contentLinks.push(
      ["10", "Career Goals", "goals"],
      ["11", "Personal Reflections", "reflections"],
      ["12", "Future Development Plan", "development"],
    );
  }
  contentLinks.push([
    selected === "mgmt" ? "13" : "10",
    "Testimonials",
    "testimonials",
  ]);
  contentLinks.push([selected === "mgmt" ? "14" : "11", "Contact", "contact"]);

  return (
    <div ref={root} className="portfolio-content">
      <div className="contents-sheet border-t border-border py-12 sm:py-16">
        <div className="flex items-center justify-between gap-4">
          <span className="t-meta text-muted-foreground">
            Selected perspective / {c.label}
          </span>
          <Button
            variant="ghost"
            className="h-11 rounded-none px-0 text-xs"
            onClick={() => scrollToSection("about")}
          >
            Begin <ArrowDown />
          </Button>
        </div>
        <h2 className="contents-title font-grotesk font-semibold">CONTENTS</h2>
        <nav aria-label="Contents" className="contents-links">
          {contentLinks
            .filter(([, , id]) => id !== "projects" || c.projects.length > 0)
            .map(([number, title, id]) => {
              const Icon = contentsIcon(id, selected);
              return (
                <button
                  key={id}
                  onClick={() => scrollToSection(id)}
                  className="contents-link group"
                  aria-label={`${number}. ${title}`}
                >
                  <span className="contents-index">{number}.</span>
                  <Icon
                    className="contents-icon"
                    size={18}
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  <span className="contents-label">{title}</span>
                  <ArrowUpRight
                    className="contents-page"
                    size={14}
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
        </nav>
      </div>
      <Section id="about" number="01" title="Introduction">
        <div className="about-grid" data-reveal>
          <p className="t-lede max-w-[40ch]">{c.about.lede}</p>
          <div className="space-y-6">
            {c.about.body.map((p) => (
              <p key={p} className="t-body text-muted-foreground">
                {p}
              </p>
            ))}
          </div>
        </div>
        <p className="t-meta mt-12 text-muted-foreground">
          {PERSON.location} <span className="mx-3 text-signal">↗</span> {c.code}
        </p>
      </Section>
      <Section id="education" number="02" title="Educational Background">
        <div className="education-list">
          {c.education.map((item) => (
            <article
              key={item.degree}
              data-reveal
              className="education-row border border-border bg-surface/40 px-5 py-6 sm:px-6 sm:py-8"
            >
              <span className="institution-mark" aria-hidden="true">
                {item.logo ? (
                  <img
                    src={item.logo}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className={
                      item.logoShape === "wide" ? "institution-logo-wide" : ""
                    }
                    onError={(event) => {
                      event.currentTarget.hidden = true;
                    }}
                  />
                ) : null}
                <span>{item.monogram}</span>
              </span>
              <div className="education-copy">
                <h3 className="education-institution">{item.institution}</h3>
                <p className="education-degree">{item.degree}</p>
                <p className="education-meta">
                  <span>{item.period}</span>
                  {item.note && <span>{item.note}</span>}
                </p>
              </div>
            </article>
          ))}
        </div>
        <article
          className="mt-5 flex flex-wrap items-center gap-4 border border-signal/40 bg-signal/5 px-5 py-5 sm:px-6"
          data-reveal
        >
          <span className="grid size-11 shrink-0 place-items-center border border-signal/40 text-signal">
            <Award size={20} strokeWidth={1.7} aria-hidden="true" />
          </span>
          <div>
            <p className="t-meta text-signal">Academic distinction / NTSE</p>
            <h3 className="t-title mt-1">NTSE Scholarship Holder</h3>
          </div>
          <Accordion
            type="single"
            collapsible
            className="basis-full border-t border-signal/20"
          >
            <AccordionItem value="ntse-scholarship" className="border-0">
              <AccordionTrigger className="min-h-11 py-3 text-left text-sm hover:no-underline">
                About the NTSE scholarship
              </AccordionTrigger>
              <AccordionContent className="max-w-[72ch] pb-4 text-sm leading-relaxed text-muted-foreground">
                The NTSE selection process had two stages: a state-level
                examination followed by a national-level examination. I cleared
                both stages to qualify for the scholarship.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </article>
      </Section>
      <Section
        id="experience"
        number="03"
        title={
          selected === "eng"
            ? "Industrial internships"
            : "Professional experience"
        }
      >
        <Accordion
          type="multiple"
          value={expanded[selected]}
          onValueChange={(value) =>
            setExpanded((prev) => ({ ...prev, [selected]: value }))
          }
          className="experience-list grid gap-3"
        >
          {c.experience.map((item) => (
            <AccordionItem
              key={`${selected}-${item.id}`}
              value={item.id}
              className="experience-card"
            >
              <AccordionTrigger className="experience-trigger gap-5 py-7 hover:no-underline">
                <span className="experience-summary flex-1">
                  <span className="t-meta text-muted-foreground">
                    {item.date}
                  </span>
                  <span>
                    <span className="t-title block">{item.title}</span>
                    <span className="mt-2 block text-sm text-signal">
                      {item.org}
                    </span>
                    <span className="t-body mt-3 block font-normal text-muted-foreground">
                      {item.summary}
                    </span>
                  </span>
                </span>
              </AccordionTrigger>
              <ExperienceDetails open={expanded[selected].includes(item.id)}>
                {item.location && (
                  <p className="t-meta mb-5 text-muted-foreground">
                    {item.location}
                  </p>
                )}
                <ul className="space-y-3">
                  {item.details.map((detail) => (
                    <li
                      key={detail}
                      className="flex gap-4 text-sm leading-relaxed"
                    >
                      <span className="text-signal" aria-hidden>
                        —
                      </span>
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
                <SkillEvidence skills={item.skills} />
              </ExperienceDetails>
            </AccordionItem>
          ))}
        </Accordion>
      </Section>
      <Section id="certifications" number="04" title="Certifications">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="t-meta text-muted-foreground">
            {c.code} / {String(c.certifications.length).padStart(2, "0")}{" "}
            certifications
          </p>
          <a
            href={`https://${PERSON.linkedin}`}
            target="_blank"
            rel="noreferrer"
            className="link-u inline-flex min-h-11 items-center gap-1 text-sm"
          >
            LinkedIn profile <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </div>
        <div id="credentials-list" className="credentials-grid">
          {c.certifications.map((cert, index) => {
            const hasCredential = Boolean(cert.image || cert.credential);
            return (
              <article key={cert.name} className="credential-card" data-reveal>
                {cert.image ? (
                  <button
                    type="button"
                    onClick={() => setActiveCredential(cert)}
                    aria-label={`Show ${cert.name} credential`}
                    className="credential-card-media"
                  >
                    <img
                      src={cert.image}
                      alt={`${cert.name} certificate preview`}
                      loading="lazy"
                      decoding="async"
                    />
                  </button>
                ) : (
                  <div className="credential-card-media credential-card-media-empty">
                    <span className="t-meta text-muted-foreground">
                      {String(index + 1).padStart(2, "0")} / Credential
                    </span>
                  </div>
                )}
                <div className="credential-card-body">
                  <p className="t-meta text-signal">
                    {String(index + 1).padStart(2, "0")} / {cert.issuer}
                  </p>
                  <h3 className="t-title mt-2">{cert.name}</h3>
                  {(cert.issued || cert.note) && (
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {[cert.issued, cert.note].filter(Boolean).join(" · ")}
                    </p>
                  )}
                  {hasCredential && (
                    <div className="credential-card-actions">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setActiveCredential(cert)}
                        className="credential-toggle min-h-10 rounded-none"
                      >
                        <Eye size={14} aria-hidden="true" />
                        Show credential
                      </Button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </Section>
      {c.projects.length > 0 && (
        <Section id="projects" number="05" title="Projects and achievements">
          {c.projects.map((project, i) => (
            <article
              key={project.id}
              className="project-row grid gap-8 border border-border bg-surface/40 p-5 sm:p-7 md:grid-cols-[1fr_1.3fr]"
              data-reveal
            >
              <div>
                <p className="t-meta mb-6 text-signal">
                  P / {String(i + 1).padStart(2, "0")}
                </p>
                <h3 className="t-title max-w-[26ch]">{project.title}</h3>
                <p className="t-meta mt-4 text-muted-foreground">
                  {project.kind}
                </p>
                {project.report ? (
                  <div className="mt-6">
                    <Button
                      type="button"
                      variant="outline"
                      aria-expanded={openReports[selected].includes(project.id)}
                      aria-controls={`project-report-${project.id}`}
                      onClick={() =>
                        setOpenReports((previous) => ({
                          ...previous,
                          [selected]: previous[selected].includes(project.id)
                            ? previous[selected].filter(
                                (id) => id !== project.id,
                              )
                            : [...previous[selected], project.id],
                        }))
                      }
                      className="min-h-11 rounded-none"
                    >
                      <FileText size={15} aria-hidden="true" />
                      {openReports[selected].includes(project.id)
                        ? "Hide report"
                        : "View report"}
                    </Button>
                    {openReports[selected].includes(project.id) && (
                      <div
                        id={`project-report-${project.id}`}
                        className="project-report-panel mt-5"
                      >
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                          <span className="t-meta text-muted-foreground">
                            Project report · 84 pages
                          </span>
                          <a
                            href={project.report}
                            target="_blank"
                            rel="noreferrer"
                            className="link-u inline-flex min-h-11 items-center gap-1 text-sm"
                          >
                            Open in a new tab
                            <ArrowUpRight size={14} aria-hidden="true" />
                          </a>
                        </div>
                        <iframe
                          src={`${project.report}#toolbar=1&navpanes=0`}
                          title={`Project report: ${project.title}`}
                          className="project-report-frame"
                          loading="lazy"
                        />
                      </div>
                    )}
                  </div>
                ) : project.status ? (
                  <p className="t-caption mt-6 border-l border-signal pl-4">
                    {project.status}
                  </p>
                ) : (
                  <ProjectPreview project={project} />
                )}
              </div>
              <div>
                <p className="t-body text-muted-foreground">
                  {project.summary}
                </p>
                {project.id === "customer-profiling" ? (
                  <Accordion
                    type="single"
                    collapsible
                    className="mt-5 border-t border-border"
                  >
                    <AccordionItem value="details" className="border-b-0">
                      <AccordionTrigger className="py-3.5 text-sm font-medium hover:no-underline">
                        View project details ({project.points.length})
                      </AccordionTrigger>
                      <AccordionContent className="pb-1 pt-2">
                        {project.points.length > 0 && (
                          <ol className="space-y-3">
                            {project.points.map((point, n) => (
                              <li
                                key={point}
                                className="flex gap-4 border-t border-border pt-3 text-sm"
                              >
                                <span className="t-meta text-signal">
                                  {String(n + 1).padStart(2, "0")}
                                </span>
                                {point}
                              </li>
                            ))}
                          </ol>
                        )}
                        <SkillEvidence skills={project.skills} />
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                ) : (
                  <>
                    {project.points.length > 0 && (
                      <ol className="mt-6 space-y-3">
                        {project.points.map((point, n) => (
                          <li
                            key={point}
                            className="flex gap-4 border-t border-border pt-3 text-sm"
                          >
                            <span className="t-meta text-signal">
                              {String(n + 1).padStart(2, "0")}
                            </span>
                            {point}
                          </li>
                        ))}
                      </ol>
                    )}
                    <SkillEvidence skills={project.skills} />
                  </>
                )}
              </div>
            </article>
          ))}
        </Section>
      )}
      <Section id="clubs" number="06" title="Club activities">
        <div className="club-grid grid gap-3 md:grid-cols-2">
          {c.clubs.map((activity, index) => (
            <article
              key={activity.club}
              className="club-card border border-border bg-surface/40 p-5 sm:p-6"
              data-reveal
            >
              <p className="t-meta text-signal">
                {String(index + 1).padStart(2, "0")} / {activity.period}
              </p>
              <h3 className="t-title mt-5">{activity.role}</h3>
              <p className="mt-2 text-sm text-signal">{activity.club}</p>
              <p className="t-body mt-4 text-muted-foreground">
                {activity.summary}
              </p>
              {selected === "mgmt" &&
                activity.club === "Muthoot Business School Media Club" && (
                  <Accordion
                    type="single"
                    collapsible
                    className="mt-5 border-t border-border"
                  >
                    <AccordionItem value="ethnic-day" className="border-0">
                      <AccordionTrigger className="min-h-12 gap-4 py-3 text-left text-sm hover:no-underline">
                        Ethnic Day · 2 November 2026
                      </AccordionTrigger>
                      <AccordionContent className="pb-3 text-sm leading-relaxed text-muted-foreground">
                        As part of the PGDM media team, I helped organise an
                        Ethnic Day with games and entertainment, and covered the
                        event using my phone.
                      </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="christmas-program" className="border-t border-border">
                      <AccordionTrigger className="min-h-12 gap-4 py-3 text-left text-sm hover:no-underline">
                        Christmas Program
                      </AccordionTrigger>
                      <AccordionContent className="pb-3 text-sm leading-relaxed text-muted-foreground">
                        Organised the campus Christmas program and handled full
                        media coverage for the entire event as part of the PGDM
                        media team.
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                )}
            </article>
          ))}
        </div>
        {selected === "eng" && (
          <figure
            className="tarang-feature ksum-feature mt-8 grid overflow-hidden border border-border bg-surface/50 md:grid-cols-[1.45fr_.55fr]"
            data-reveal
          >
            <div className="ksum-gallery overflow-hidden">
              <img
                src={ksumSelfiePhoto}
                alt="IEDC MITS team on an invited innovation tour at Kerala Startup Mission, Calicut"
                width={1280}
                height={960}
                loading="lazy"
                decoding="async"
              />
              <img
                src={ksumCohortPhoto}
                alt="Student group at Kerala Startup Mission, Kochi, during a visit connected to IEEE CORE"
                width={1280}
                height={848}
                loading="lazy"
                decoding="async"
              />
            </div>
            <figcaption className="tarang-caption flex flex-col justify-between gap-10 p-5 sm:p-7 lg:p-8">
              <span className="t-meta text-signal">
                Field note / IEDC MITS · IEEE
              </span>
              <div>
                <h3 className="font-grotesk text-3xl font-semibold tracking-tight sm:text-4xl">
                  Innovation tours<span className="text-signal">.</span>
                </h3>
                <p className="t-body mt-3 text-muted-foreground">
                  An invited IEDC MITS innovation tour at KSUM Calicut, and a
                  separate KSUM Kochi visit connected with CORE, organised by
                  IEEE.
                </p>
              </div>
              <p className="t-meta border-t border-border pt-4 text-muted-foreground">
                KSUM Calicut <span className="mx-2 text-signal">/</span> KSUM
                Kochi
              </p>
            </figcaption>
          </figure>
        )}
      </Section>
      <Section id="achievements" number="07" title="Campus Life">
        {selected === "eng" && (
          <figure
            className="tarang-feature yess-feature mb-8 grid overflow-hidden border border-border bg-surface/50 md:grid-cols-[1.45fr_.55fr]"
            data-reveal
          >
            <div className="yess-gallery overflow-hidden">
              <img
                src={yessAudiencePhoto}
                alt="YESS 2024 participants gathered at the IEEE Kerala Section summit"
                width={1280}
                height={850}
                loading="lazy"
                decoding="async"
              />
              <img
                src={yessTeamPhoto}
                alt="Technical team members at YESS 2024"
                width={800}
                height={1200}
                loading="lazy"
                decoding="async"
              />
            </div>
            <figcaption className="tarang-caption flex flex-col justify-between gap-10 p-5 sm:p-7 lg:p-8">
              <span className="t-meta text-signal">
                Field note / IEEE Kerala Section
              </span>
              <div>
                <h3 className="font-grotesk text-3xl font-semibold tracking-tight sm:text-4xl">
                  YESS 2024<span className="text-signal">.</span>
                </h3>
                <p className="t-body mt-3 text-muted-foreground">
                  I led the technical team for the summit, which welcomed more
                  than 4,000 participants.
                </p>
              </div>
              <p className="t-meta border-t border-border pt-4 text-muted-foreground">
                MITS <span className="mx-2 text-signal">/</span> IEEE Kerala
                Section
              </p>
            </figcaption>
          </figure>
        )}
        {selected === "mgmt" && (
          <figure
            className="tarang-feature mb-4 grid overflow-hidden border border-border bg-surface/50 md:grid-cols-[1.45fr_.55fr]"
            data-reveal
          >
            <div className="tarang-gallery overflow-hidden">
              <img
                src={tarangPhoto}
                alt="Harisanth and fellow participants in front of the Tarang mural"
                width={960}
                height={1280}
                loading="lazy"
                decoding="async"
              />
              <img
                src="/images/tarang-gravity-sorter.jpeg"
                alt="The gravity-sorter prototype built by the team for Tarang"
                width={1280}
                height={1280}
                loading="lazy"
                decoding="async"
              />
            </div>
            <figcaption className="tarang-caption flex flex-col justify-between gap-10 p-5 sm:p-7 lg:p-8">
              <span className="t-meta text-signal">
                Field note / PGDM / 2026
              </span>
              <div>
                <h3 className="font-grotesk text-3xl font-semibold tracking-tight sm:text-4xl">
                  Tarang <span className="text-signal">2026.</span>
                </h3>
                <p className="t-body mt-3 text-muted-foreground">
                  Participated in Tarang’s Best Management Team category.
                </p>
              </div>
              <p className="t-meta border-t border-border pt-4 text-muted-foreground">
                Kattangal, Kerala <span className="mx-2 text-signal">/</span> 09
                Oct 2026
              </p>
            </figcaption>
          </figure>
        )}
        {selected === "mgmt" && (
          <Accordion
            type="single"
            collapsible
            className="tarang-reflection-panel mb-8 border border-border bg-surface/40"
            data-tarang-reflection
          >
            <AccordionItem value="tarang-reflection" className="border-0">
              <AccordionTrigger className="min-h-12 px-5 py-3 text-sm hover:no-underline sm:px-7">
                Read reflection
              </AccordionTrigger>
              <AccordionContent className="space-y-3 px-5 pb-5 text-sm leading-relaxed text-muted-foreground sm:px-7 sm:pb-7">
                <p>
                  Tarang had several rounds. The first was a marketing quiz,
                  which went well. In the second, we had to build something
                  creative from a small kit of coloured paper, plastic covers,
                  paper cups, a pencil, tape, glue, ice-cream sticks and a
                  blade.
                </p>
                <p>
                  We made a gravity sorter intended to send objects of different
                  masses along separate paths. We imagined adapting it for a
                  low-cost rainwater system: channel water one way and wet
                  leaves another. I liked that the idea started with a practical
                  problem rather than with how the model would look on a table.
                </p>
                <p>
                  We were eliminated after that round. It stung because I
                  thought the build challenge suited us. The quiz tested what we
                  already knew; this round asked us to make something from the
                  materials in front of us. We ran out of time to make the
                  sorter work consistently and had not tested it enough to claim
                  reliability. Next time I’ll make a rough working version
                  early, test the core mechanism before adding detail, and keep
                  the pitch concise.
                </p>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        )}
        {selected === "mgmt" && (
          <>
            <figure
              className="tarang-feature speak-india-feature mb-10 grid overflow-hidden border border-border bg-surface/50 md:grid-cols-[.8fr_1.2fr]"
              data-reveal
            >
              <div className="speak-india-photo overflow-hidden">
                <img
                  src="/images/speak-for-india-kerala-season-11.jpeg"
                  alt="Harisanth and fellow Muthoot Business School speakers at Speak For India, Kerala Edition"
                  width={1200}
                  height={2133}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <figcaption className="tarang-caption flex flex-col justify-between gap-8 p-5 sm:p-7 lg:p-8">
                <span className="t-meta text-signal">
                  Muthoot Business School / Season 11 / 2026–27
                </span>
                <div>
                  <h3 className="font-grotesk text-3xl font-semibold tracking-tight sm:text-4xl">
                    Speak For India<span className="text-signal">.</span>
                  </h3>
                  <p className="t-body mt-3 text-muted-foreground">
                    I represented MBS with Arunima A S, Aleena L Maliackal and
                    Nikhil R at St. Albert’s College. A draw assigned me to
                    argue for the motion, “Kerala is a great place to live, but
                    not to build a career.”
                  </p>
                  <p className="t-body mt-3 text-muted-foreground">
                    With 90 seconds per speaker, I had to make a clear case
                    quickly. Hearing the opposing arguments showed me how the
                    same question can look different from another standpoint.
                  </p>
                </div>
                <p className="t-meta border-t border-border pt-4 text-muted-foreground">
                  Kerala Edition{" "}
                  <span className="text-foreground">2026–27</span>
                  <span className="mx-2 text-signal">/</span> Intercollegiate
                  debate
                </p>
              </figcaption>
            </figure>

            <section
              aria-labelledby="learning-team-title"
              className="learning-team mb-10 border-t border-border pt-6"
              data-reveal
            >
              <div className="flex flex-wrap items-center justify-between gap-5">
                <div className="flex min-w-0 items-center gap-4">
                  <div className="h-24 w-24 shrink-0 overflow-hidden border border-border bg-white p-1.5">
                    <img
                      src="/images/team-triumphants-logo.png"
                      alt="Team Triumphants logo: ants climb together toward a flag, with the tagline Small Steps, Big Wins."
                      width={831}
                      height={832}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3
                      id="learning-team-title"
                      className="font-grotesk text-2xl font-semibold tracking-tight sm:text-3xl"
                    >
                      Team Triumphants
                    </h3>
                    <p className="t-body mt-2 max-w-[60ch] text-muted-foreground">
                      Triumph + ants: small steps, taken together, can make a
                      difference.
                    </p>
                  </div>
                </div>
                <span className="t-meta text-signal">PGDM learning team</span>
              </div>
              <ul className="learning-team-list mt-4 grid gap-x-8 sm:grid-cols-2 xl:grid-cols-3">
                {LEARNING_TEAM.map((member) => (
                  <li key={member}>
                    <span className="learning-team-link flex min-h-12 items-center border-b border-border py-3 text-sm">
                      {member}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-8">
                <Accordion
                  type="single"
                  collapsible
                  className="leadership-reflection-panel border border-border bg-surface/40"
                >
                  <AccordionItem value="cbt-presentations" className="border-0">
                    <AccordionTrigger className="min-h-12 gap-5 px-5 py-4 text-left hover:no-underline sm:px-7">
                      <span className="flex flex-1 flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                        <span className="t-title">
                          Current Business Trends (CBT)
                        </span>
                        <span className="text-sm font-normal text-muted-foreground">
                          A reflection on presenting current business issues
                        </span>
                      </span>
                    </AccordionTrigger>
                    <AccordionContent className="border-t border-border px-5 pb-6 pt-5 sm:px-7">
                      <p className="t-body max-w-[70ch] text-muted-foreground">
                        These presentations pushed me to connect current
                        developments with the choices facing companies and
                        customers. I learned to look beyond a headline and ask
                        what it means for the people affected, the competition
                        around it, and the strategy behind a company’s next
                        move.
                      </p>
                      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                        <li className="border-t border-border pt-3">
                          <p className="t-meta text-signal">
                            01 / Digital payments
                          </p>
                          <p className="mt-2 text-sm leading-relaxed">
                            UPI and Merchant Discount Rate (MDR), including
                            merchant costs and potential customer impact.
                          </p>
                        </li>
                        <li className="border-t border-border pt-3">
                          <p className="t-meta text-signal">
                            02 / Artificial intelligence
                          </p>
                          <p className="mt-2 text-sm leading-relaxed">
                            China’s AI bubble debate and the possibility of a
                            market correction.
                          </p>
                        </li>
                        <li className="border-t border-border pt-3">
                          <p className="t-meta text-signal">
                            03 / Semiconductors
                          </p>
                          <p className="mt-2 text-sm leading-relaxed">
                            China’s race to develop AI chips.
                          </p>
                        </li>
                        <li className="border-t border-border pt-3">
                          <p className="t-meta text-signal">
                            04 / Diversification
                          </p>
                          <p className="mt-2 text-sm leading-relaxed">
                            GAIL’s proposed move into the data centre business
                            and its potential use of existing infrastructure.
                          </p>
                        </li>
                      </ul>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </div>
            </section>
          </>
        )}
        {selected === "eng" && (
          <figure
            className="tarang-feature siep-feature mb-8 grid overflow-hidden border border-border bg-surface/50 md:grid-cols-[1.45fr_.55fr]"
            data-reveal
          >
            <div className="tarang-photo siep-photo overflow-hidden">
              <img
                src={siepEbikePhoto}
                alt="Students with their e-bike at the SIEP competition at Galgotias University, Noida"
                width={960}
                height={1280}
                loading="lazy"
                decoding="async"
              />
            </div>
            <figcaption className="tarang-caption flex flex-col justify-between gap-10 p-5 sm:p-7 lg:p-8">
              <span className="t-meta text-signal">Field note / B.Tech</span>
              <div>
                <h3 className="font-grotesk text-3xl font-semibold tracking-tight sm:text-4xl">
                  SIEP E-Bike Competition<span className="text-signal">.</span>
                </h3>
                <p className="t-body mt-3 text-muted-foreground">
                  Team and e-bike at the competition.
                </p>
              </div>
              <p className="t-meta border-t border-border pt-4 text-muted-foreground">
                Galgotias University <span className="mx-2 text-signal">/</span>{" "}
                Noida
              </p>
            </figcaption>
          </figure>
        )}
        <div className="milestones-grid grid gap-x-10 md:grid-cols-2">
          {c.achievements.map((item) => (
            <article
              key={item.label}
              className="milestone-card border border-border bg-surface/40 p-5 sm:p-6"
              data-reveal
            >
              {item.image && (
                <img
                  className="milestone-image"
                  src={item.image}
                  alt="B.Tech project team receiving the Prakalp Best Departmental Project award"
                  width={4032}
                  height={3024}
                  loading="lazy"
                  decoding="async"
                />
              )}
              {item.value !== undefined && (
                <p className="milestone-value font-display text-signal">
                  {item.prefix}
                  {item.value.toLocaleString("en-US")}
                  {item.suffix}
                </p>
              )}
              <h3 className="mt-5 text-base font-medium">{item.label}</h3>
              <p className="t-body mt-3 text-muted-foreground">
                {item.context}
              </p>
            </article>
          ))}
        </div>
      </Section>
      <Section id="hobbies" number="08" title="Hobbies & interests">
        <div className="hobbies-grid grid items-stretch gap-3 md:grid-cols-3">
          {[
            {
              title: "Photography",
              detail:
                "Off-center frames, close details and familiar places seen differently.",
              Icon: Camera,
            },
            {
              title: "Music",
              detail:
                "Listening to music is one of my favourite ways to reset and recharge.",
              Icon: Music2,
            },
            {
              title: "Automotive enthusiast",
              detail:
                "Following automotive design, engineering, and the stories behind iconic machines.",
              Icon: CarFront,
            },
          ].map(({ title, detail, Icon }, index) =>
            title === "Photography" ? (
              <article
                key={title}
                className="hobby-card flex h-full flex-col border border-border bg-surface/40 p-5 sm:p-6"
                data-reveal
              >
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <span className="t-meta text-signal">
                    0{index + 1} / PERSONAL
                  </span>
                  <Icon
                    size={19}
                    strokeWidth={1.6}
                    aria-hidden="true"
                    className="text-signal"
                  />
                </div>
                <h3 className="t-title mt-5">{title}</h3>
                <p className="t-body mt-3 text-muted-foreground">{detail}</p>
                <div className="mt-auto pt-5">
                  <button
                    type="button"
                    aria-expanded={photographyOpen}
                    aria-controls="photography-gallery"
                    onClick={() => setPhotographyOpen((open) => !open)}
                    className="flex min-h-11 w-full cursor-pointer items-center justify-between border-t border-border py-3 text-left text-sm font-medium transition-colors hover:text-signal"
                  >
                    <span>
                      {photographyOpen
                        ? "Close photo series"
                        : "View photo series"}
                    </span>
                    <ChevronDown
                      size={16}
                      strokeWidth={1.6}
                      aria-hidden="true"
                      className={`photography-chevron text-muted-foreground ${photographyOpen ? "is-open" : ""}`}
                    />
                  </button>
                </div>
              </article>
            ) : title === "Music" ? (
              <article
                key={title}
                className="hobby-card flex h-full flex-col border border-border bg-surface/40 p-5 sm:p-6"
                data-reveal
              >
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <span className="t-meta text-signal">
                    0{index + 1} / PERSONAL
                  </span>
                  <Icon
                    size={19}
                    strokeWidth={1.6}
                    aria-hidden="true"
                    className="text-signal"
                  />
                </div>
                <h3 className="t-title mt-5">{title}</h3>
                <p className="t-body mt-3 text-muted-foreground">{detail}</p>
                <p className="t-meta mt-4 text-muted-foreground">
                  Trinity College London{" "}
                  <span className="mx-2 text-signal">/</span>
                  Grade 4 Electronic Keyboards · 2018
                </p>
                <Accordion
                  type="single"
                  collapsible
                  className="mt-auto pt-5"
                >
                  <AccordionItem
                    value="trinity-music-certificate"
                    className="border-0 border-t border-border"
                  >
                    <AccordionTrigger className="min-h-11 py-3 text-left text-sm hover:no-underline">
                      View Trinity certificate
                    </AccordionTrigger>
                    <AccordionContent className="pt-2">
                      <img
                        src="/certificates/trinity-grade-4-electronic-keyboards.jpeg"
                        alt="Trinity College London Grade 4 Electronic Keyboards certificate awarded to B Harisanth Krishna in 2018."
                        width={928}
                        height={1280}
                        loading="lazy"
                        decoding="async"
                        className="h-auto w-full border border-border"
                      />
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </article>
            ) : (
              <article
                key={title}
                className="hobby-card flex h-full flex-col border border-border bg-surface/40 p-5 sm:p-6"
                data-reveal
              >
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <span className="t-meta text-signal">
                    0{index + 1} / PERSONAL
                  </span>
                  <Icon
                    size={19}
                    strokeWidth={1.6}
                    aria-hidden="true"
                    className="text-signal"
                  />
                </div>
                <h3 className="t-title mt-5">{title}</h3>
                <p className="t-body mt-3 text-muted-foreground">{detail}</p>
              </article>
            ),
          )}
        </div>
        <div
          id="photography-gallery"
          className="photography-edit mt-8 border-t border-border pt-6"
          role="region"
          aria-label="Selected photographs"
          hidden={!photographyOpen}
        >
          {photographyOpen && (
            <>
              <div className="mb-5 flex items-end justify-between gap-4">
                <h3 className="t-title">Selected photographs</h3>
                <span className="t-meta text-muted-foreground">
                  {PHOTOGRAPHS.length} photographs
                </span>
              </div>
              <div className="photography-grid">
                {PHOTOGRAPHS.map((photo) => (
                  <figure className="photography-frame" key={photo.src}>
                    <div className="photography-image-frame">
                      <img
                        src={`/photography/${photo.src}`}
                        width={photo.width}
                        height={photo.height}
                        alt={photo.alt}
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                  </figure>
                ))}
              </div>
            </>
          )}
        </div>
      </Section>
      <Section id="philosophy" number="09" title="My philosophy">
        <div className="philosophy-layout" data-reveal>
          <blockquote className="philosophy-quote">
            <p className="font-grotesk text-3xl font-semibold tracking-tight sm:text-4xl">
              “Munde munde matir bhinna.”
            </p>
            <p className="philosophy-translation">
              In every head, a different mind.
            </p>
            <footer className="t-meta mt-5 text-muted-foreground">
              A phrase I came across at an art exhibit by Jyoti Bhatt
            </footer>
          </blockquote>
          <div className="philosophy-copy t-body text-muted-foreground">
            <p>
              I take it to mean more than simply having different opinions. Each
              of us sees a situation through a different life: our experiences,
              priorities, hopes, and fears shape what seems right.
            </p>
            <p>
              That difference becomes clearest when a decision has to be made.
              Every choice carries tradeoffs, and no decision will satisfy
              everyone. Trying to earn universal approval can make us avoid the
              responsibility of choosing at all.
            </p>
            <p>
              For me, a good decision begins with listening carefully, being
              honest about who and what may be affected, and choosing with care.
              Disagreement is not always proof that a choice was wrong; it is a
              reason to explain the thinking, stay humble, and remain open to
              changing course when new understanding calls for it.
            </p>
          </div>
        </div>
      </Section>
      {selected === "mgmt" && c.careerGoals && (
        <Section id="goals" number="10" title="Career goals">
          <div className="career-goals-grid">
            <article className="career-goal-panel" data-reveal>
              <header className="career-goal-heading">
                <CalendarDays size={20} strokeWidth={1.6} aria-hidden="true" />
                <div>
                  <h3 className="t-title">Short-term goals</h3>
                  <p className="t-meta mt-1 text-muted-foreground">1–3 years</p>
                </div>
              </header>
              <ol className="career-goal-list">
                {c.careerGoals.shortTerm.map((goal, index) => (
                  <li key={goal}>
                    <span className="t-meta text-signal">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span>{goal}</span>
                  </li>
                ))}
              </ol>
            </article>
            <article className="career-goal-panel" data-reveal>
              <header className="career-goal-heading">
                <Target size={20} strokeWidth={1.6} aria-hidden="true" />
                <div>
                  <h3 className="t-title">Long-term goals</h3>
                  <p className="t-meta mt-1 text-muted-foreground">
                    5–10 years
                  </p>
                </div>
              </header>
              <ol className="career-goal-list">
                {c.careerGoals.longTerm.map((goal, index) => (
                  <li key={goal}>
                    <span className="t-meta text-signal">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span>{goal}</span>
                  </li>
                ))}
              </ol>
            </article>
          </div>
        </Section>
      )}
      {selected === "mgmt" && internshipReflection?.reflection && (
        <Section id="reflections" number="11" title="Personal Reflections">
          <div className="internship-reflection" data-reveal>
            <div className="internship-reflection-photo">
              {internshipReflection.reflectionPhoto && (
                <img
                  src={internshipReflection.reflectionPhoto}
                  alt="Harisanth with the internship cohort and faculty at the final pre-PGDM presentation"
                  width={1600}
                  height={1200}
                  loading="lazy"
                  decoding="async"
                />
              )}
            </div>
            <div>
              <div className="reflection-stages">
                {(
                  [
                    internshipReflection.reflection.reporting,
                    internshipReflection.reflection.responding,
                    internshipReflection.reflection.relating,
                    internshipReflection.reflection.reasoning,
                    internshipReflection.reflection.reconstructing,
                  ] as const
                ).map((text) => (
                  <p
                    className="reflection-stage text-sm leading-relaxed"
                    key={text}
                  >
                    {text}
                  </p>
                ))}
              </div>
            </div>
          </div>
          <Accordion
            type="single"
            collapsible
            className="leadership-reflection-panel mt-8 border border-border bg-surface/40"
          >
            <AccordionItem
              value="leadership-lab-reflection"
              className="border-0"
            >
              <AccordionTrigger className="min-h-12 gap-5 px-5 py-4 text-left hover:no-underline sm:px-7">
                <span className="flex flex-1 flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                  <span className="t-title">Leadership Lab</span>
                  <span className="text-sm font-normal text-muted-foreground">
                    A reflection on self-awareness and communication
                  </span>
                </span>
              </AccordionTrigger>
              <AccordionContent className="space-y-4 border-t border-border px-5 pt-5 text-sm leading-relaxed text-muted-foreground sm:px-7 sm:pt-6">
                <p>
                  Leadership Lab at Muthoot Business School felt less like a
                  lecture and more like a chance to notice how I show up. A
                  power walk, receiving criticism constructively, and a series
                  of presentations and activities helped me see how tone,
                  posture, and small choices in delivery shape the way a message
                  lands.
                </p>
                <p>
                  For one analysis presentation, my team compared the same
                  speech delivered by Qasi from Bigg Boss and Coach Jonathan
                  Flowers, and also examined Hitler’s speeches. We focused on
                  rhetoric and delivery—tone, body language, and persuasive
                  technique—not on endorsing the speaker or their ideas. It
                  pushed us to look closely at how a message is delivered, apart
                  from who delivers it.
                </p>
                <p>
                  Much of the learning came from trying, observing, and making
                  mistakes ourselves. Our mentor, Preeti Kumari, helped us make
                  sense of those discoveries instead of simply giving us
                  answers. I also gave a one-to-two-minute speech on “Why Taking
                  Responsibility Matters,” which made me think about how to
                  express an idea clearly when time is limited.
                </p>
                <p>
                  The sessions also introduced us to our Sages and Saboteurs:
                  the strengths and doubts that can both influence our actions.
                  I came away thinking that leadership starts with understanding
                  my habits, strengths, blind spots, and reactions. I want to
                  recognize those patterns and choose how to use them, rather
                  than pretend one side of me is not there.
                </p>
                <Accordion
                  type="single"
                  collapsible
                  className="border border-border bg-background/40"
                >
                  <AccordionItem
                    value="personal-leadership-map"
                    className="border-0"
                  >
                    <AccordionTrigger className="min-h-12 px-4 py-3 text-left hover:no-underline sm:px-5">
                      <span className="flex flex-1 flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                        <span className="t-title">Personal Leadership Map</span>
                        <span className="text-sm font-normal text-muted-foreground">
                          A visual reflection on my growth and values
                        </span>
                      </span>
                    </AccordionTrigger>
                    <AccordionContent className="border-t border-border px-4 pb-4 pt-4 sm:px-5 sm:pb-5">
                      <figure>
                        <div className="overflow-hidden border border-border bg-white">
                          <iframe
                            src="/leadership-map/index.html"
                            title="Personal Leadership Map — B Harisanth Krishna"
                            loading="lazy"
                            className="h-[640px] w-full border-0 bg-white"
                          />
                        </div>
                        <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2">
                          <span className="t-caption">
                            Personal Leadership Map · B Harisanth Krishna
                          </span>
                          <a
                            href="/leadership-map/index.html"
                            target="_blank"
                            rel="noreferrer"
                            className="link-u inline-flex items-center gap-1 text-xs"
                          >
                            Open interactive map <ArrowUpRight size={13} aria-hidden="true" />
                          </a>
                        </figcaption>
                      </figure>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
          <Accordion
            type="single"
            collapsible
            className="leadership-reflection-panel mt-4 border border-border bg-surface/40"
          >
            <AccordionItem
              value="financial-accounting-reflection"
              className="border-0"
            >
              <AccordionTrigger className="min-h-12 gap-5 px-5 py-4 text-left hover:no-underline sm:px-7">
                <span className="t-title">
                  Financial Accounting: Reflective Writing
                </span>
              </AccordionTrigger>
              <AccordionContent className="space-y-4 border-t border-border px-5 pb-6 pt-5 text-sm leading-relaxed text-muted-foreground sm:px-7">
                <p>
                  When we started Financial Accounting, I expected a very
                  mathematics-heavy subject, full of complicated calculations
                  and numerical problems. Prof. Rahul instead introduced the
                  fundamentals through practical examples we could relate to,
                  and since I come from a non-commerce background, almost
                  everything was new and I had to approach the subject with a
                  completely different mindset. So far we have covered the
                  principles and nature of accounting, assets, liabilities,
                  expenses and revenue, then journal entries, ledgers and
                  depreciation.
                </p>
                <p>
                  My first reaction was confusion, mostly because my idea of
                  debit and credit came from bank SMS notifications showing
                  money going out or coming in, and accounting uses those words
                  in a much broader way. Journal entries were where I struggled
                  the most, since deciding which account to debit and which to
                  credit felt overwhelming with so many rules and account names.
                  Ledgers felt comparatively easier, because I could see how
                  individual transactions get sorted into their respective
                  accounts. Depreciation was the one I found easiest, mainly
                  because of the examples discussed in class.
                </p>
                <p>
                  Looking at accounting through my engineering background made
                  it feel like a different kind of learning, because I am used
                  to problems with a calculation and a fixed answer, and here
                  the work is in interpreting a transaction and deciding how it
                  should be treated. It also changed how I look at ordinary
                  business situations. An increase in sales is usually seen as a
                  good sign, but our classroom discussions showed that more
                  business activity also brings obligations and expectations
                  with it, meaning a number that looks positive at first glance
                  can carry a different meaning from an accounting point of
                  view. I had never looked at business this way before.
                </p>
                <p>
                  I think I struggled with journal entries because my difficulty
                  was never really with the idea. Depreciation clicked because
                  the examples gave me something to picture, like a car losing
                  value normally versus deteriorating faster when it is exposed
                  to coastal conditions. Earlier I saw depreciation as an asset
                  simply losing value over time, and now I understand that the
                  conditions in which an asset is used and maintained affect
                  both its value and its useful life. Both experiences point to
                  the same thing, that I learn best when a concept is tied to a
                  real situation, and that is the gap I need to close for
                  journal entries.
                </p>
                <p>
                  Going forward, I need to spend more time practising journal
                  entries, especially identifying the correct account names and
                  understanding how each one is treated the ones done in class,
                  so that applying the rules becomes consistent. I have not
                  mastered every concept yet, but I entered the classroom
                  expecting mathematics and I am now understanding accounting as
                  interpreting transactions and applying the right logic, and my
                  understanding is improving with every class.
                </p>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </Section>
      )}
      {selected === "mgmt" && c.futureDevelopment && (
        <Section id="development" number="12" title="Future Development Plan">
          <p className="t-body mb-7 max-w-[66ch] text-muted-foreground">
            Priorities for the next stage of the PGDM and work-integrated
            experience. I will add outcomes as they become concrete and
            appropriate to share.
          </p>
          <ol className="development-plan">
            {c.futureDevelopment.map((plan, index) => (
              <li key={plan} data-reveal>
                <span className="t-meta text-signal">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <p className="text-sm leading-relaxed sm:text-base">{plan}</p>
              </li>
            ))}
          </ol>
        </Section>
      )}
      <Section
        id="testimonials"
        number={selected === "mgmt" ? "13" : "10"}
        title="Testimonials"
      >
        <figure
          className="border border-border bg-surface/40 p-5 sm:p-7 lg:p-9"
          data-reveal
        >
          <p className="t-meta text-signal">
            Mentor testimonial / EV bike project
          </p>
          <blockquote className="mt-6 grid max-w-[78ch] gap-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
            <p>
              I had the pleasure of mentoring B Harisanth Krishna as my student
              and working closely with him on an electric vehicle (EV) bike
              project. Throughout our association, he demonstrated innovative
              thinking, strong analytical abilities, and impressive management
              skills.
            </p>
            <p>
              What particularly stood out was his ability to look beyond the
              technical aspects of the project and approach challenges from a
              broader business and strategic perspective. His skills in
              financial planning, people management, risk analysis, and
              decision-making were commendable.
            </p>
            <p>
              He has a natural ability to generate ideas, evaluate their
              feasibility, anticipate potential risks, and coordinate
              effectively with team members. His proactive attitude, leadership
              qualities, and willingness to take responsibility make him a
              valuable asset to any team.
            </p>
            <p>
              I strongly recommend Harisanth for opportunities that require
              innovation, strategic thinking, leadership, and business
              management skills. I am confident that he will continue to excel
              in his professional endeavours.
            </p>
          </blockquote>
          <figcaption className="mt-8 border-t border-border pt-5">
            <p className="t-title">Sandeep Brahmadev Kadam</p>
            <p className="t-meta mt-1 text-muted-foreground">
              Project Engineer · Muthoot Institute of Technology and Science
              (CIDRIE)
            </p>
          </figcaption>
        </figure>
      </Section>
      <Section
        id="contact"
        number={selected === "mgmt" ? "14" : "11"}
        title="Let’s connect"
      >
        <ConnectSection selected={selected} />
      </Section>

      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-border pb-24 pt-8 lg:pb-8">
        <p className="t-meta text-muted-foreground">
          B Harisanth Krishna / {c.code}
        </p>
        <Button
          variant="ghost"
          className="h-11 rounded-none px-0"
          onClick={() => scrollToSection("hero")}
        >
          Back to top <ArrowUpRight />
        </Button>
      </footer>

      <Dialog
        open={Boolean(activeCredential)}
        onOpenChange={(open) => {
          if (!open) setActiveCredential(null);
        }}
      >
        <DialogContent className="max-w-4xl rounded-none border-border bg-background p-4 sm:p-6">
          {activeCredential && (
            <>
              <DialogHeader className="pr-10 text-left">
                <DialogTitle className="font-grotesk text-xl font-medium tracking-tight">
                  {activeCredential.name}
                </DialogTitle>
                <p className="t-meta text-muted-foreground">
                  {activeCredential.issuer}
                  {activeCredential.issued ? ` · ${activeCredential.issued}` : ""}
                </p>
              </DialogHeader>
              {activeCredential.image ? (
                <div className="mt-2 overflow-hidden border border-border bg-surface p-2 sm:p-3">
                  <img
                    src={activeCredential.image}
                    alt={`${activeCredential.name} certificate issued by ${activeCredential.issuer}`}
                    className="mx-auto block max-h-[75svh] w-full object-contain"
                  />
                </div>
              ) : activeCredential.credential ? (
                <div className="mt-2 space-y-3">
                  <div className="overflow-hidden border border-border bg-surface">
                    <iframe
                      src={activeCredential.credential}
                      title={`${activeCredential.name} credential`}
                      className="h-[72svh] w-full bg-white"
                    />
                  </div>
                  <div className="flex justify-end">
                    <Button
                      asChild
                      variant="outline"
                      className="min-h-10 rounded-none"
                    >
                      <a
                        href={activeCredential.credential}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Open in new tab <ArrowUpRight size={14} aria-hidden="true" />
                      </a>
                    </Button>
                  </div>
                </div>
              ) : null}
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
