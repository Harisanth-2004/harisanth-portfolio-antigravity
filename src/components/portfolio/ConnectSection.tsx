import { useEffect, useRef, useState, type FormEvent } from "react";
import QRCode from "qrcode";
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Mail,
  Phone,
  Send,
  UserPlus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PERSON, type Mode } from "@/lib/portfolio-data";

const SITE_URL = "https://harisanth.vercel.app/";

export function ConnectSection({ selected }: { selected: Mode }) {
  const [senderName, setSenderName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const [copiedMessage, setCopiedMessage] = useState(false);
  const [sendStatus, setSendStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [qrSvg, setQrSvg] = useState<string>("");
  const cardRef = useRef<HTMLDivElement>(null);

  const roleLine =
    selected === "mgmt"
      ? "PGDM · Muthoot Business School"
      : "B.Tech EEE · MITS Graduate";

  useEffect(() => {
    let active = true;
    QRCode.toString(SITE_URL, {
      type: "svg",
      margin: 0,
      width: 112,
      color: {
        dark: "#141413",
        light: "#ffffff",
      },
    })
      .then((svg) => {
        if (active) setQrSvg(svg);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const buildMailPayload = () => {
    const cleanSubject = subject.trim() || "Portfolio inquiry";
    const bodyLines = [
      senderName.trim() ? `From: ${senderName.trim()}` : "",
      senderEmail.trim() ? `Reply-To: ${senderEmail.trim()}` : "",
      message.trim(),
    ]
      .filter(Boolean)
      .join("\n\n");
    return { cleanSubject, bodyLines };
  };

  const getMailtoUrl = () => {
    const { cleanSubject, bodyLines } = buildMailPayload();
    return `mailto:${PERSON.email}?subject=${encodeURIComponent(cleanSubject)}&body=${encodeURIComponent(bodyLines)}`;
  };

  const getGmailComposeUrl = () => {
    const { cleanSubject, bodyLines } = buildMailPayload();
    return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(PERSON.email)}&su=${encodeURIComponent(cleanSubject)}&body=${encodeURIComponent(bodyLines)}`;
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PERSON.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${PERSON.email}`;
    }
  };

  const handleCopyMessage = async () => {
    const { cleanSubject, bodyLines } = buildMailPayload();
    const fullText = `To: ${PERSON.email}\nSubject: ${cleanSubject}\n\n${bodyLines}`;
    try {
      await navigator.clipboard.writeText(fullText);
      setCopiedMessage(true);
      window.setTimeout(() => setCopiedMessage(false), 2000);
    } catch {
      window.location.href = getMailtoUrl();
    }
  };

  const handleSendMail = async (e: FormEvent) => {
    e.preventDefault();
    if (!message.trim() || sendStatus === "sending") return;
    setSendStatus("sending");

    const cleanSubject = subject.trim() || "Portfolio inquiry";
    try {
      const response = await fetch(`https://formsubmit.co/ajax/${PERSON.email}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: senderName.trim() || "Portfolio visitor",
          ...(senderEmail.trim() ? { email: senderEmail.trim() } : {}),
          _subject: cleanSubject,
          message: message.trim(),
          _template: "table",
        }),
      });

      if (!response.ok) throw new Error("Form submit failed");
      const data = await response.json();
      if (data?.success === "false" || data?.success === false) {
        throw new Error("Form submit rejected");
      }

      setSendStatus("sent");
      setSenderName("");
      setSenderEmail("");
      setSubject("");
      setMessage("");
    } catch {
      setSendStatus("error");
    }
  };

  const handleDownloadVCard = () => {
    const vcard = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      `N:Krishna;B Harisanth;;;`,
      `FN:${PERSON.name}`,
      `TITLE:${roleLine}`,
      `EMAIL;TYPE=INTERNET:${PERSON.email}`,
      `TEL;TYPE=CELL:${PERSON.phone.replaceAll(" ", "")}`,
      `TEL;TYPE=VOICE:+91${PERSON.otherPhone}`,
      `ADR;TYPE=HOME:;;Kochi;Kerala;;India`,
      `URL:${SITE_URL}`,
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

  const handleDownloadCardPng = async () => {
    const width = 1080;
    const height = 620;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Matte dark editorial card background
    ctx.fillStyle = "#161614";
    ctx.fillRect(0, 0, width, height);

    // Subtle border & signal accent line
    ctx.strokeStyle = "#2d2d2a";
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, width - 40, height - 40);

    ctx.fillStyle = "#d9383a";
    ctx.fillRect(56, 56, 48, 4);

    // Kicker
    ctx.fillStyle = "#a1a19a";
    ctx.font = "500 20px monospace";
    ctx.fillText("DIGITAL BUSINESS CARD", 56, 98);

    // Name
    ctx.fillStyle = "#f5f5f2";
    ctx.font = "600 54px sans-serif";
    ctx.fillText(PERSON.name, 56, 186);

    // Role
    ctx.fillStyle = "#d9383a";
    ctx.font = "500 24px sans-serif";
    ctx.fillText(roleLine, 56, 230);

    // Contact details
    ctx.fillStyle = "#d4d4ce";
    ctx.font = "400 22px sans-serif";
    ctx.fillText(PERSON.email, 56, 360);
    ctx.fillText(`${PERSON.phone}  ·  +91 ${PERSON.otherPhone}`, 56, 400);
    ctx.fillText(PERSON.linkedin, 56, 440);
    ctx.fillStyle = "#9b9b94";
    ctx.fillText(PERSON.location, 56, 488);

    // Footer URL
    ctx.fillStyle = "#9b9b94";
    ctx.font = "500 18px monospace";
    ctx.fillText("harisanth.vercel.app", 56, 558);

    // QR frame on the right
    const qrBoxSize = 216;
    const qrX = width - 56 - qrBoxSize;
    const qrY = height - 56 - qrBoxSize;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(qrX - 14, qrY - 14, qrBoxSize + 28, qrBoxSize + 28);

    const qrCanvas = document.createElement("canvas");
    await QRCode.toCanvas(qrCanvas, SITE_URL, {
      width: qrBoxSize,
      margin: 0,
      color: { dark: "#141413", light: "#ffffff" },
    });
    ctx.drawImage(qrCanvas, qrX, qrY, qrBoxSize, qrBoxSize);

    ctx.fillStyle = "#9b9b94";
    ctx.font = "500 16px monospace";
    ctx.fillText("SCAN FOR PORTFOLIO", qrX - 14, qrY - 28);

    const dataUrl = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = "B-Harisanth-Krishna-Card.png";
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div data-reveal>
      <p className="t-lede max-w-[34ch]">
        Engineering, management, and the interesting space in between.
      </p>

      <div className="connect-grid mt-10">
        {/* Left: Send a mail + Direct contact details */}
        <div className="connect-mail-col">
          <form
            onSubmit={handleSendMail}
            className="border border-border bg-surface/40 p-5 sm:p-6"
          >
            <p className="t-meta text-signal">Send a mail</p>
            <div className="mt-4 grid gap-3.5">
              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="connect-name"
                    className="t-meta mb-1.5 block text-muted-foreground"
                  >
                    Your name
                  </label>
                  <input
                    id="connect-name"
                    type="text"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="Recruiter, founder, or teammate"
                    className="connect-input"
                  />
                </div>
                <div>
                  <label
                    htmlFor="connect-email"
                    className="t-meta mb-1.5 block text-muted-foreground"
                  >
                    Your email (for reply)
                  </label>
                  <input
                    id="connect-email"
                    type="email"
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="connect-input"
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="connect-subject"
                  className="t-meta mb-1.5 block text-muted-foreground"
                >
                  Subject
                </label>
                <input
                  id="connect-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Internship, role, or collaboration"
                  className="connect-input"
                />
              </div>
              <div>
                <label
                  htmlFor="connect-message"
                  className="t-meta mb-1.5 block text-muted-foreground"
                >
                  Message
                </label>
                <textarea
                  id="connect-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (sendStatus === "sent" || sendStatus === "error") {
                      setSendStatus("idle");
                    }
                  }}
                  placeholder="Write your note here..."
                  className="connect-input min-h-24 resize-y"
                />
              </div>
              <div className="flex flex-wrap gap-3 pt-1">
                <Button
                  type="submit"
                  disabled={sendStatus === "sending"}
                  className="min-h-11 rounded-none bg-foreground px-5 text-background hover:bg-signal disabled:opacity-60"
                >
                  {sendStatus === "sent" ? (
                    <Check size={14} aria-hidden="true" />
                  ) : (
                    <Send size={14} aria-hidden="true" />
                  )}
                  {sendStatus === "sending"
                    ? "Sending..."
                    : sendStatus === "sent"
                      ? "Message sent"
                      : "Send email"}
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="min-h-11 rounded-none"
                >
                  <a
                    href={getGmailComposeUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Mail size={14} aria-hidden="true" />
                    Open in Gmail
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCopyEmail}
                  className="min-h-11 rounded-none"
                >
                  {copied ? (
                    <Check size={14} aria-hidden="true" />
                  ) : (
                    <Copy size={14} aria-hidden="true" />
                  )}
                  {copied ? "Copied email" : "Copy email"}
                </Button>
              </div>
              {sendStatus === "sent" && (
                <div
                  role="status"
                  className="border border-border bg-background/80 px-3.5 py-2.5 text-xs text-foreground"
                >
                  Message sent directly to {PERSON.email}. Thank you for reaching out!
                </div>
              )}
              {sendStatus === "error" && (
                <div
                  role="status"
                  className="flex flex-wrap items-center justify-between gap-2 border border-border bg-background/80 px-3.5 py-2.5 text-xs text-muted-foreground"
                >
                  <span>
                    Couldn&apos;t send directly — use{" "}
                    <a
                      href={getGmailComposeUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-u text-foreground"
                    >
                      Gmail web
                    </a>
                    ,{" "}
                    <a href={getMailtoUrl()} className="link-u text-foreground">
                      your mail app
                    </a>
                    , or copy the note.
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyMessage}
                    className="link-u inline-flex items-center gap-1.5 font-medium text-foreground"
                  >
                    {copiedMessage ? (
                      <Check size={13} aria-hidden="true" />
                    ) : (
                      <Copy size={13} aria-hidden="true" />
                    )}
                    {copiedMessage ? "Copied note" : "Copy message"}
                  </button>
                </div>
              )}
            </div>
          </form>

          <div className="mt-8">
            <p className="t-meta mb-3 text-muted-foreground">Find me</p>
            <div className="flex flex-col items-start gap-2">
              <a
                href={`https://${PERSON.linkedin}`}
                target="_blank"
                rel="noopener noreferrer"
                className="link-u inline-flex min-h-11 items-center gap-2 text-sm"
              >
                LinkedIn <ArrowUpRight className="size-4" />
              </a>
              <a
                href={`mailto:${PERSON.email}`}
                className="link-u inline-flex min-h-11 items-center gap-2 text-sm"
              >
                <Mail className="size-4" aria-hidden="true" /> {PERSON.email}
              </a>
              <a
                href={`tel:${PERSON.phone.replaceAll(" ", "")}`}
                className="link-u inline-flex min-h-11 items-center gap-2 text-sm"
              >
                <Phone className="size-4" aria-hidden="true" /> {PERSON.phone}
              </a>
              <a
                href={`tel:+91${PERSON.otherPhone}`}
                className="link-u inline-flex min-h-11 items-center gap-2 text-sm"
              >
                <Phone className="size-4" aria-hidden="true" /> +91{" "}
                {PERSON.otherPhone}
                <span className="text-muted-foreground">(other)</span>
              </a>
            </div>
            <p className="t-caption mt-3">{PERSON.location}</p>
            <p className="t-caption mt-2">
              Languages: {PERSON.languages.join(" · ")}
            </p>
          </div>
        </div>

        {/* Right: Downloadable Digital Business Card */}
        <div className="connect-card-col">
          <p className="t-meta mb-3 text-muted-foreground">Business card</p>
          <div
            ref={cardRef}
            onPointerMove={(e) => {
              const el = cardRef.current;
              if (!el) return;
              const rect = el.getBoundingClientRect();
              const x = ((e.clientX - rect.left) / rect.width) * 100;
              const y = ((e.clientY - rect.top) / rect.height) * 100;
              el.style.setProperty("--card-mx", `${x.toFixed(1)}%`);
              el.style.setProperty("--card-my", `${y.toFixed(1)}%`);
            }}
            className="business-card"
          >
            <div className="business-card-top">
              <span className="business-card-bar" aria-hidden="true" />
              <span className="t-meta text-muted-foreground">
                Digital Business Card
              </span>
            </div>

            <div className="business-card-identity">
              <h3 className="font-grotesk text-2xl font-semibold tracking-tight sm:text-[1.7rem]">
                {PERSON.name}
              </h3>
              <p className="mt-1 text-sm font-medium text-signal">{roleLine}</p>
            </div>

            <div className="business-card-bottom">
              <div className="space-y-1.5 text-xs sm:text-sm">
                <p className="break-all text-foreground">{PERSON.email}</p>
                <p className="text-muted-foreground">{PERSON.phone}</p>
                <p className="text-muted-foreground">{PERSON.location}</p>
                <p className="t-meta pt-1 text-muted-foreground">
                  harisanth.vercel.app
                </p>
              </div>
              {qrSvg && (
                <div className="business-card-qr" aria-label="Portfolio QR code">
                  <div
                    dangerouslySetInnerHTML={{ __html: qrSvg }}
                    className="h-20 w-20 sm:h-24 sm:w-24 [&>svg]:h-full [&>svg]:w-full"
                  />
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-3">
            <Button
              type="button"
              onClick={handleDownloadCardPng}
              className="min-h-11 rounded-none bg-foreground px-5 text-background hover:bg-signal"
            >
              <Download size={14} aria-hidden="true" />
              Download card (.png)
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleDownloadVCard}
              className="min-h-11 rounded-none"
            >
              <UserPlus size={14} aria-hidden="true" />
              Save contact (.vcf)
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
