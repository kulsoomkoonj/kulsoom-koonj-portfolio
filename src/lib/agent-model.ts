import { getEducation, getExperience, getProfile, getServices, getSite, getSkills, getWork } from "@/lib/content";
import type { AgentLink, AgentReply, AgentTurn } from "@/lib/agent";
import { clipInput, estimateTokens, getMaxInputLength } from "@/lib/agent-limits";

const topics = new Set(["skills", "projects", "experience", "contact", "about", "chat", "general", "education", "services"]);

function portfolioFacts() {
  const profile = getProfile();
  const site = getSite();
  const skills = getSkills();
  const work = getWork();
  const { roles } = getExperience();
  const { degrees, certifications } = getEducation();

  const skillLines = skills.groups
    .map((group) => `${group.title}: ${group.items.map((item) => `${item.name} (${item.level})`).join(", ")}`)
    .join("\n");
  const projects = work
    .map((item) => `${item.name} | link /projects/${item.slug} | ${item.tagline} | tools: ${item.tools.join(", ")} | outcome: ${item.outcome} | limit: ${item.limits}`)
    .join("\n");
  const jobs = roles.map((role) => `${role.role} at ${role.company} (${role.startDate}–now). ${role.highlights[0]}`).join("\n");
  const study = degrees.map((degree) => `${degree.credential}, ${degree.institution} (${degree.field})`).join("\n");
  const certs = certifications.map((item) => `${item.title} (${item.issuer})`).join(", ");
  const serviceLines = getServices()
    .items.map((item) => `${item.title} | order /contact?service=${item.id} | ${item.summary}`)
    .join("\n");

  return [
    `Name: ${profile.fullName}`,
    `Headline: ${profile.headline}`,
    `Studio: ${site.studioLabel}`,
    `Studio lead: ${site.studioLead}`,
    `Location: ${profile.location}`,
    `Availability: ${site.availabilityLabel}`,
    `Reply time: ${site.replyLabel}`,
    `Summary: ${profile.summary}`,
    `Spoken languages: ${skills.spokenLanguages.join(", ")}`,
    `Email: Use the contact page. No public email is listed in the site content.`,
    `GitHub: ${profile.links.find((link) => link.label === "GitHub")?.href ?? "https://github.com/kulsoomkoonj"}`,
    `LinkedIn: ${profile.links.find((link) => link.label === "LinkedIn")?.href ?? "https://www.linkedin.com/in/kulsoom-koonj/"}`,
    `CV: ${site.cvPath}`,
    "No public phone number.",
    "This is Kulsoom Koonj's personal portfolio, not an agency.",
    "Current role: Full-Stack Software Engineer at SIBA Testing Services since June 2025.",
    "Education: BS in Software Engineering.",
    "She is targeting international and remote Full-Stack, Backend, Generative AI, and Agentic AI roles.",
    "",
    "She builds full-stack websites, backend APIs, Generative AI features, and Agentic AI / MCP systems.",
    "Verified skills only: Python, Angular, React, .NET, TypeScript, JavaScript, SQL Server, REST APIs, FastAPI, Next.js, Agentic AI, Generative AI, Model Context Protocol (MCP), Computer Vision, Git, GitHub, IIS.",
    "Do not mention LangChain, LangGraph, LlamaIndex, CrewAI, or any skill that is not on that list.",
    "Employer projects must stay high-level. Never invent confidential code, credentials, production database details, or candidate information.",
    "",
    "Skills (core = every day, strong = shipped, working = used on a real project):",
    skillLines,
    "",
    "Jobs:",
    jobs,
    "",
    "Study:",
    study,
    `Certificates: ${certs}`,
    "",
    "Focus areas she can discuss for roles or selected project work:",
    serviceLines,
    "Services page: /services",
    "",
    "Projects:",
    projects,
  ].join("\n");
}

function allowedHrefs() {
  const site = getSite();
  const profile = getProfile();
  const hrefs = new Set<string>(["/about", "/skills", "/projects", "/services", "/contact", site.cvPath]);
  for (const item of getServices().items) hrefs.add(`/contact?service=${item.id}`);
  for (const item of getWork()) hrefs.add(`/projects/${item.slug}`);
  for (const link of profile.links) hrefs.add(link.href);
  return hrefs;
}

function cleanText(value: string) {
  return value
    .replace(/\+?\d[\d\s()-]{8,}\d/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, 900);
}

export function replyFromModel(raw: string): AgentReply | null {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  let parsed: { text?: unknown; links?: unknown; suggestions?: unknown; topic?: unknown };
  try {
    parsed = JSON.parse(raw.slice(start, end + 1)) as typeof parsed;
  } catch {
    return null;
  }
  const text = cleanText(String(parsed.text ?? ""));
  if (text.length < 2) return null;
  const allowed = allowedHrefs();
  const links = (Array.isArray(parsed.links) ? parsed.links : [])
    .flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const href = String((item as { href?: unknown }).href ?? "");
      const label = String((item as { label?: unknown }).label ?? "").trim().slice(0, 40);
      if (!label || !allowed.has(href)) return [];
      const external = href.startsWith("http") || href.startsWith("mailto") || href.endsWith(".pdf");
      const link: AgentLink = external ? { href, label, external: true } : { href, label };
      return [link];
    })
    .slice(0, 3);
  const suggestions = (Array.isArray(parsed.suggestions) ? parsed.suggestions : [])
    .map((item) => String(item).trim().slice(0, 40))
    .filter((item) => item.length > 1)
    .slice(0, 3);
  const topic = topics.has(String(parsed.topic)) ? String(parsed.topic) : "general";
  return { text, links, suggestions, topic };
}

const instructions = `You are the assistant on Kulsoom Koonj's portfolio. Visitors write in English or Roman Urdu. Reply in easy English.

Answer the question they actually asked. A yes/no question starts with Yes or No. Do not paste a skill list unless they asked which skills, tools, or languages.

When they ask which full-stack languages she knows, the answer must include all four groups below. Do not stop after the language names.
Languages: Python, TypeScript, JavaScript, .NET.
Screens: React, Next.js, Angular.
Servers: FastAPI, .NET.
Data: SQL Server, REST APIs.
Use a short heading and bullets for each group. Do not use markdown or asterisks.

If the facts say she can do it, say yes. If it is not in the facts, say it is not on her list. Never invent a skill, job, number, age, or phone number.
Never mention LangChain, LangGraph, LlamaIndex, or CrewAI.
Never share confidential employer code, credentials, production database details, or candidate information.

Use only these facts:
${portfolioFacts()}

Return JSON only:
{"text":"short answer","links":[{"href":"/projects","label":"See projects"}],"suggestions":["Her skills","Contact her"],"topic":"projects"}
topic is one of: skills, projects, services, experience, contact, about, chat, general, education.
If they ask what she can build, list the focus areas and link /services.
links href must be copied from the facts. At most 2 links and 3 suggestions.`;

export type ModelAskResult = { reply: AgentReply | null; tokens: number };

export async function askModel(message: string, history: AgentTurn[]): Promise<AgentReply | null> {
  const result = await askModelWithUsage(message, history);
  return result.reply;
}

export async function askModelWithUsage(message: string, history: AgentTurn[]): Promise<ModelAskResult> {
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key) return { reply: null, tokens: 0 };
  const model = process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";
  const maxLength = getMaxInputLength();
  const clippedHistory = history.slice(-6).map((turn) => clipInput(turn.text, maxLength));
  const clippedMessage = clipInput(message, maxLength);
  const messages = [
    { role: "system", content: instructions },
    ...history.slice(-6).map((turn, index) => ({
      role: turn.role === "assistant" ? "assistant" : "user",
      content: clippedHistory[index] ?? "",
    })),
    { role: "user", content: clippedMessage },
  ];
  const fallbackTokens = estimateTokens(clippedMessage, clippedHistory);

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        max_tokens: 600,
        response_format: { type: "json_object" },
        messages,
      }),
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) return { reply: null, tokens: fallbackTokens };
    const data = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
      usage?: { total_tokens?: number };
    };
    const tokens = Number(data.usage?.total_tokens);
    return {
      reply: replyFromModel(data.choices?.[0]?.message?.content ?? ""),
      tokens: Number.isFinite(tokens) && tokens > 0 ? tokens : fallbackTokens,
    };
  } catch {
    return { reply: null, tokens: fallbackTokens };
  }
}
