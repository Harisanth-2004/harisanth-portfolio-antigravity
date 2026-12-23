import { useState } from "react";
import {
  ArrowUpRight,
  Check,
  Copy,
  Eye,
  Mail,
  Moon,
  Sun,
  UserPlus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CONTENT, PERSON, type Mode } from "@/lib/portfolio-data";
import { usePortfolio } from "./state";

export function CompactView() {
  const { mode, setMode, theme, toggleTheme, setCompact } = usePortfolio();
  const selected: Mode = mode === "eng" ? "eng" : "mgmt";
  const c = CONTENT[selected];
  const [copied, setCopied] = useState(false);
  const [activeCredential, setActiveCredential] = useState<{
    name: string;
    issuer: string;
    issued?: string;
    image?: string;
    credential?: string;
  } | null>(null);

  const summary =
    selected === "mgmt"
      ? "Manager shaped by engineering background: I began noticing the people, projects and resources behind every technical outcome."
      : c.about.lede;

  const skills = Array.from(
    new Set([
      ...c.experience.flatMap((e) => e.skills ?? []),
      ...c.projects.flatMap((p) => p.skills ?? []),
    ]),
  );

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PERSON.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${PERSON.email}`;
    }
  };

  const handleSaveVCard = () => {
    const roleLine =
      selected === "mgmt"
        ? "PGDM · Muthoot Business School"
        : "B.Tech EEE · MITS Graduate";
    const vcard = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      "N:Krishna;B Harisanth;;;",
      `FN:${PERSON.name}`,
      `TITLE:${roleLine}`,
      `EMAIL;TYPE=INTERNET:${PERSON.email}`,
      `TEL;TYPE=CELL:${PERSON.phone.replaceAll(" ", "")}`,
      "ADR;TYPE=HOME:;;Kochi;Kerala;;India",
      "URL:https://harisanth.vercel.app/",
      `NOTE:LinkedIn: https://${PERSON.linkedin}`,
      "END:VCARD",
    ].join("\r\n");

    const blob = new Blob([vcard], { type: "text/vcard;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "B-Harisanth-Krishna.vcf";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="relative z-10 mx-auto max-w-[1060px] px-5 py-8 sm:px-8 sm:py-12">
      {/* Compact Header */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-5">
        <div>
          <p className="font-grotesk text-sm font-medium">
            {PERSON.name}
            <span className="text-signal">.</span>
          </p>
          <p className="t-meta mt-0.5 text-muted-foreground">
            {PERSON.location} · Compact view
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label="Choose perspective"
            className="flex border border-border"
          >
            {(["eng", "mgmt"] as const).map((m) => (
              <Button
                key={m}
                variant="ghost"
                onClick={() => setMode(m)}
                aria-pressed={selected === m}
                className={`h-9 rounded-none px-2.5 font-mono text-[0.7rem] tracking-wider ${
                  selected === m
                    ? "bg-foreground text-background hover:bg-foreground hover:text-background"
                    : "text-muted-foreground"
                }`}
              >
                {m === "eng" ? "B.Tech" : "PGDM"}
              </Button>
            ))}
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => toggleTheme({ x: e.clientX, y: e.clientY })}
            aria-label={
              theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
            }
            className="h-9 w-9 rounded-none border border-border"
          >
            {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
          </Button>

          <Button
            variant="outline"
            onClick={() => setCompact(false)}
            className="h-9 rounded-none px-3 text-xs"
          >
            Full site <ArrowUpRight size={13} aria-hidden="true" />
          </Button>
        </div>
      </header>

      {/* Intro */}
      <section className="py-8 border-b border-border">
        <p className="t-meta text-signal">{c.hero.meta}</p>
        <h1 className="mt-2 font-grotesk text-3xl font-semibold tracking-tight sm:text-4xl">
          {PERSON.name}
        </h1>
        <p className="mt-3 max-w-[58ch] text-base leading-relaxed text-muted-foreground">
          {summary}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          <Button
            asChild
            className="h-10 rounded-none bg-foreground px-4 text-xs text-background hover:bg-signal"
          >
            <a
              href={`https://${PERSON.linkedin}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn <ArrowUpRight size={13} aria-hidden="true" />
            </a>
          </Button>
          <Button
            asChild
            variant="outline"
            className="h-10 rounded-none px-4 text-xs"
          >
            <a href={`mailto:${PERSON.email}`}>
              <Mail size={13} aria-hidden="true" />
              Email
            </a>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={handleCopyEmail}
            className="h-10 rounded-none px-4 text-xs"
          >
            {copied ? (
              <Check size={13} aria-hidden="true" />
            ) : (
              <Copy size={13} aria-hidden="true" />
            )}
            {copied ? "Copied email" : "Copy email"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={handleSaveVCard}
            className="h-10 rounded-none px-4 text-xs"
          >
            <UserPlus size={13} aria-hidden="true" />
            Save contact (.vcf)
          </Button>
        </div>
      </section>

      {/* Experience */}
      <section className="py-7 border-b border-border">
        <h2 className="t-meta text-signal">Experience</h2>
        <div className="mt-4 space-y-5">
          {c.experience.map((item) => (
            <article key={item.id} className="grid gap-1 sm:grid-cols-[1fr_auto] sm:items-baseline">
              <div>
                <h3 className="text-base font-medium text-foreground">
                  {item.title}{" "}
                  <span className="font-normal text-muted-foreground">
                    — {item.org}
                  </span>
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {item.summary}
                </p>
              </div>
              <span className="t-meta text-muted-foreground sm:text-right">
                {item.date}
              </span>
            </article>
          ))}
        </div>
      </section>

      {/* Projects & Highlights */}
      {c.projects.length > 0 && (
        <section className="py-7 border-b border-border">
          <h2 className="t-meta text-signal">Key Projects</h2>
          <div className="mt-4 space-y-4">
            {c.projects.map((project) => (
              <article key={project.id}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-base font-medium text-foreground">
                    {project.title}
                  </h3>
                  <span className="t-meta text-muted-foreground">
                    {project.kind}
                  </span>
                </div>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {project.summary}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Education */}
      <section className="py-7 border-b border-border">
        <h2 className="t-meta text-signal">Education</h2>
        <div className="mt-4 space-y-3.5">
          {c.education.map((edu) => (
            <div
              key={edu.degree}
              className="grid gap-1 sm:grid-cols-[1fr_auto] sm:items-baseline"
            >
              <div>
                <p className="text-sm font-medium text-foreground">
                  {edu.degree}
                </p>
                <p className="text-sm text-muted-foreground">
                  {edu.institution}
                  {edu.note ? ` · ${edu.note}` : ""}
                </p>
              </div>
              <span className="t-meta text-muted-foreground sm:text-right">
                {edu.period}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Skills & Credentials */}
      <section className="py-7 border-b border-border">
        <h2 className="t-meta text-signal">Skills & Credentials</h2>
        {skills.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {skills.map((skill) => (
              <li
                key={skill}
                className="border border-border bg-surface/50 px-2.5 py-1 text-xs text-foreground"
              >
                {skill}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-5 divide-y divide-border border-t border-border">
          {c.certifications.map((cert) => (
            <div
              key={cert.name}
              className="grid grid-cols-1 items-center gap-3 py-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-6"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">
                  {cert.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {cert.issuer}
                  {cert.issued ? ` · ${cert.issued}` : ""}
                  {cert.note ? ` · ${cert.note}` : ""}
                </p>
              </div>
              {(cert.image || cert.credential) ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setActiveCredential(cert)}
                  className="h-9 w-full justify-center rounded-none px-3 text-xs sm:w-40"
                >
                  <Eye size={13} aria-hidden="true" />
                  Show credential
                </Button>
              ) : (
                <span className="hidden sm:block sm:w-40" aria-hidden="true" />
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Beyond Work */}
      <section className="py-7 border-b border-border">
        <h2 className="t-meta text-signal">Leadership & Interests</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {selected === "mgmt"
            ? "Elected Class Representative (MBS) · MBS Media Club (Christmas Program organiser & full media coverage) · Photography · Trinity Grade 4 Electronic Keyboards · Automotive enthusiast."
            : "IEEE / IEDC Leadership · Tarang Tech Fest · YESS 2024 · NSS Volunteer · Photography · Trinity Grade 4 Electronic Keyboards · Automotive enthusiast."}
        </p>
      </section>

      {/* Footer */}
      <footer className="flex flex-wrap items-center justify-between gap-4 pt-6">
        <Button
          type="button"
          variant="outline"
          onClick={() => setCompact(false)}
          className="h-10 rounded-none px-4 text-xs"
        >
          Open full portfolio <ArrowUpRight size={13} aria-hidden="true" />
        </Button>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span>{PERSON.phone}</span>
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="link-u"
          >
            Back to top ↑
          </a>
        </div>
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
                <div className="mt-2 flex justify-end">
                  <Button asChild variant="outline" className="min-h-10 rounded-none">
                    <a
                      href={activeCredential.credential}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Open in new tab <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  </Button>
                </div>
              ) : null}
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
