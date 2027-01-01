import { getEducation, getExperience, getProfile, getSite, getSkills, getWork } from "@/lib/content";

export type AgentLink = { href: string; label: string; external?: boolean };
export type AgentReply = { text: string; links: AgentLink[]; suggestions: string[]; topic: string };
export type AgentTurn = { role: "user" | "assistant"; text: string };

const nextSteps = ["See projects", "Her skills", "Contact her"];

function has(text: string, words: string[]) {
  return words.some((word) => new RegExp(`(^|[^a-z])${word}([^a-z]|$)`, "i").test(text));
}

function reply(text: string, links: AgentLink[], suggestions: string[], topic: string): AgentReply {
  return { text, links, suggestions, topic };
}

function matchProject(text: string) {
  const work = getWork();
  return (
    work.find((item) => {
      if (text.includes(item.slug.replace(/-/g, " ")) || text.includes(item.slug)) return true;
      const name = item.name.toLowerCase();
      if (text.includes(name)) return true;
      if (item.slug === "document-quality-gate" && has(text, ["document quality", "quality gate", "scanned document", "opencv"])) return true;
      if (item.slug === "workflow-sla-engine" && has(text, ["workflow sla", "sla engine", "approval workflow", "sla"])) return true;
      if (item.slug === "relaydesk" && has(text, ["relaydesk", "relay desk", "enquiry", "booking assistant"])) return true;
      if (item.slug === "ai-coding-studio" && has(text, ["coding studio", "ai coding"])) return true;
      if (item.slug === "gradely-ai" && has(text, ["gradely", "assignment", "assignments", "evaluator"])) return true;
      if (item.slug === "sehat-companion" && has(text, ["sehat", "calorie", "weight loss", "nutrition"])) return true;
      if (item.slug === "enterprise-candidate-portal" && has(text, ["candidate portal", "candidate"])) return true;
      if (item.slug === "eslip-management-system" && has(text, ["eslip", "e slip", "e-slip"])) return true;
      if (item.slug === "onepay-payment-integration" && has(text, ["onepay", "payment"])) return true;
      if (item.slug === "sql-mcp-server" && has(text, ["sql mcp", "mcp server", "read only sql"])) return true;
      if (item.slug === "elune-beauty-ai" && has(text, ["elune", "eluné", "beauty"])) return true;
      return false;
    }) ?? null
  );
}

function projectReply(slug: string, deeper: boolean): AgentReply {
  const item = getWork().find((work) => work.slug === slug);
  if (!item) return fallback();
  const links: AgentLink[] = [{ href: `/projects/${slug}`, label: "Full story" }];
  if (item.demoUrl) links.push({ href: item.demoUrl, label: "Live demo", external: true });
  else if (item.repoUrl) links.push({ href: item.repoUrl, label: "GitHub", external: true });
  const text = deeper
    ? `${item.outcome}\n\n${item.limits}`
    : `${item.name}: ${item.tagline}\n\nWant a little more, or the full story?`;
  return reply(text, links.slice(0, 2), ["Tell me more", "See projects", "Contact her"], `project:${slug}`);
}

function projectList(): AgentReply {
  const lines = getWork()
    .map((item) => `• ${item.name}`)
    .join("\n");
  return reply(
    `Here are the projects on this site. Tell me which one you want.\n\n${lines}`,
    [{ href: "/projects", label: "All projects" }],
    ["RelayDesk", "Document Quality Gate", "Workflow SLA Engine"],
    "projects",
  );
}

function fallback(): AgentReply {
  return reply("I can help with four things: her projects, her skills, her work, or how to contact her. Which one do you want?", [], nextSteps, "fallback");
}

function normalize(raw: string) {
  const swaps: Record<string, string> = { u: "you", r: "are", ur: "your", pls: "please", plz: "please", thx: "thanks", ty: "thanks" };
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9\s']/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .map((word) => swaps[word] ?? word)
    .join(" ");
}

function smallTalk(text: string): AgentReply | null {
  if (has(text, ["how are you", "how are u", "how r you", "how do you do", "whats up", "what is up", "sup"])) {
    return reply("I am good, thank you.\n\nI can chat a little, and I know Kulsoom's work. Ask me about her projects, or ask a simple question like “what is AI?”", [], ["What is AI?", "See projects", "Contact her"], "chat");
  }
  if (has(text, ["thank", "thanks"])) {
    return reply("You are welcome. I am here if you want another question.", [], nextSteps, "chat");
  }
  if (has(text, ["bye", "goodbye", "good night", "see you"])) {
    return reply("Bye. You can open the chat again any time, or send Kulsoom a note.", [{ href: "/contact", label: "Contact" }], ["See projects"], "chat");
  }
  if (has(text, ["good morning", "good afternoon", "good evening"])) {
    return reply("Hello. I hope your day is going well. What would you like to know?", [], nextSteps, "chat");
  }
  if (has(text, ["your name", "who are you", "what are you"])) {
    return reply("I am the assistant on Kulsoom Koonj's website. I can answer everyday questions in simple words, and I know her projects, skills, and work.", [{ href: "/about", label: "About her" }], nextSteps, "chat");
  }
  if (has(text, ["help", "what can you do"])) {
    return reply("I can do two things.\n\nI can explain simple ideas, like AI, MCP, or REST APIs.\nI can also show Kulsoom's projects, skills, work, and contact details.", [], ["What is MCP?", "See projects", "Contact her"], "chat");
  }
  if (has(text, ["joke"])) {
    return reply("A small one: I do not drink coffee, but I can still help you find the right project.\n\nWant to see her work?", [], ["See projects", "What is AI?"], "chat");
  }
  if (has(text, ["weather"])) {
    return reply("I cannot see the weather from this page. I can still help you with Kulsoom's work, or with a simple tech question.", [], ["See projects", "What is AI?"], "chat");
  }
  if (has(text, ["your age", "how old", "her age"])) {
    return reply("I do not share private details like age. She is a Full-Stack Software Engineer and works from Pakistan, open to remote roles.", [{ href: "/about", label: "About her" }], ["See projects", "Contact her"], "chat");
  }
  return null;
}

function findKnownSkill(text: string, groups: { items: { name: string; level: string }[] }[]) {
  let best: { name: string; level: string; score: number } | null = null;
  for (const item of groups.flatMap((group) => group.items)) {
    const name = item.name.toLowerCase();
    let score = 0;
    if (text.includes(name)) score = name.length + 5;
    else {
      const parts = name.split(/[^a-z0-9+#]+/).filter((part) => part.length >= 3 || ["c#", "mcp", "api", "sql", "iis"].includes(part));
      const hit = parts.find((part) => text.includes(part) || (part.endsWith("s") && text.includes(part.slice(0, -1))));
      if (hit) score = hit.length;
    }
    if (score > (best?.score ?? 0)) best = { name: item.name, level: item.level, score };
  }
  return best && best.score >= 3 ? best : null;
}

function generalFact(text: string): AgentReply | null {
  const facts: { keys: string[]; text: string; suggestions: string[] }[] = [
    {
      keys: ["artificial intelligence", "what is ai", "what's ai"],
      text: "AI is a computer system that can do work which usually needs a person, like reading text, choosing a next step, or answering a question.\n\nKulsoom builds Generative AI and Agentic AI features alongside full-stack products.",
      suggestions: ["What is MCP?", "See projects"],
    },
    {
      keys: ["llm", "language model", "generative ai"],
      text: "Generative AI uses models that can write, summarize, or evaluate text and other content.\n\nKulsoom uses Generative AI in public projects such as RelayDesk, Gradely AI, and Sehat Companion.",
      suggestions: ["RelayDesk", "See projects"],
    },
    {
      keys: ["mcp", "model context protocol"],
      text: "MCP is a way for an AI to use a tool safely, like a database, instead of guessing.\n\nKulsoom built a read-only SQL MCP server for controlled data access.",
      suggestions: ["SQL MCP", "See projects"],
    },
    {
      keys: ["ai agent", "what is an agent", "what is agent", "agentic"],
      text: "An agent is an AI that can take steps, not only reply once. It can call a tool, check the result, and then continue.\n\nThat is the kind of system Kulsoom builds, including approval-gated coding workflows.",
      suggestions: ["See projects", "What is MCP?"],
    },
    {
      keys: ["api", "rest"],
      text: "An API is a door between two programs. One program asks for data, and the other sends it back in a clear format.\n\nKulsoom builds REST APIs for web apps and backend services.",
      suggestions: ["Her skills", "See projects"],
    },
    {
      keys: ["portfolio"],
      text: "A portfolio is a site that shows a person's work. This one shows Kulsoom Koonj's projects, skills, and current role.",
      suggestions: ["See projects", "Contact her"],
    },
  ];

  const found = facts.find((fact) => fact.keys.some((key) => text.includes(key)));
  if (!found) return null;
  return reply(`${found.text}\n\nWant me to connect this to her work?`, [], found.suggestions, "general");
}

export function answerPortfolio(raw: string, history: AgentTurn[] = [], topic = ""): AgentReply {
  const text = normalize(raw);
  const profile = getProfile();
  const site = getSite();
  const skills = getSkills();
  const { roles } = getExperience();
  const { degrees } = getEducation();
  const more = text.split(" ").filter(Boolean).length <= 5 && has(text, ["more", "yes", "yeah", "sure", "detail", "deeper", "go on", "continue", "tell me"]);
  const project = matchProject(text);
  const chat = smallTalk(text);
  if (chat && !more) return chat;

  const ability = has(text, ["ate", "aati", "aata", "ati", "banane", "bana", "jaanti", "janti", "seekhi", "sikhi", "know", "knows", "able"]);
  const known = findKnownSkill(text, skills.groups);
  if (known && (ability || !project)) {
    const levelLine =
      known.level === "core"
        ? "This is daily work for her."
        : known.level === "strong"
          ? "She has shipped real work with this."
          : "She has used this on a real project.";
    return reply(
      `Yes. Kulsoom can work with ${known.name}.\n\n${levelLine}`,
      [{ href: "/skills", label: "All skills" }, { href: "/projects", label: "See projects" }],
      ["See projects", "Full-stack languages"],
      "skills",
    );
  }
  const fact = /^(what|whats|explain|define|how does|how do)\b/.test(text) ? generalFact(text) : null;
  if (fact) return fact;

  if (more && topic.startsWith("project:") && !project) {
    return projectReply(topic.slice("project:".length), true);
  }

  if (more && topic === "projects") {
    return reply("Which project should I explain: RelayDesk, Document Quality Gate, or Workflow SLA Engine?", [{ href: "/projects", label: "All projects" }], ["RelayDesk", "Document Quality Gate", "Workflow SLA Engine"], "projects");
  }

  if (more && topic === "experience") {
    const role = roles[0];
    return reply(
      role
        ? `${role.role} at ${role.company} since ${role.startDate}.`
        : "She is a Full-Stack Software Engineer at SIBA Testing Services.",
      [{ href: "/about", label: "About her" }],
      ["See projects", "Contact her"],
      "experience",
    );
  }

  if (more && topic === "skills") {
    return reply("The skills page lists every verified tool. Core means she uses it in day-to-day work. Strong means she has shipped with it.", [{ href: "/skills", label: "All skills" }], ["See projects", "Contact her"], "skills");
  }

  if (project && !has(text, ["all project", "see project", "show project", "projects"])) {
    return projectReply(project.slug, more && topic === `project:${project.slug}`);
  }

  if ((text === "1" || has(text, ["first"])) && topic === "projects") return projectReply("document-quality-gate", false);
  if ((text === "2" || has(text, ["second"])) && topic === "projects") return projectReply("workflow-sla-engine", false);
  if ((text === "3" || has(text, ["third"])) && topic === "projects") return projectReply("relaydesk", false);

  if (has(text, ["service", "services", "order", "orders", "kaam", "client"])) {
    return reply(
      "Kulsoom builds full-stack web applications, backend APIs, Generative AI features, and Agentic AI or MCP systems. She is open to international and remote roles.\n\nOpen Services for the focus areas, or send a note on the contact page.",
      [
        { href: "/services", label: "Services" },
        { href: "/contact", label: "Contact" },
      ],
      ["See projects", "Contact her"],
      "services",
    );
  }

  if (has(text, ["contact", "email", "hire", "reach", "freelance", "available", "linkedin", "github"])) {
    const github = profile.links.find((link) => link.label === "GitHub");
    const linkedin = profile.links.find((link) => link.label === "LinkedIn");
    const links: AgentLink[] = [{ href: "/contact", label: "Contact" }];
    if (github) links.push({ href: github.href, label: "GitHub", external: true });
    else if (linkedin) links.push({ href: linkedin.href, label: "LinkedIn", external: true });
    return reply(
      `${profile.fullName.split(" ")[0]} is open to international and remote Full-Stack, Backend, Generative AI, and Agentic AI roles.\n\nSend a note on the contact page. GitHub and LinkedIn are listed there too.`,
      links.slice(0, 2),
      ["See projects", "Contact her"],
      "contact",
    );
  }

  if (has(text, ["cv", "resume"])) {
    if (site.cvPath) {
      return reply("Her CV is a PDF. You can download it here.", [{ href: site.cvPath, label: "Download CV", external: true }], ["See projects", "Contact her"], "cv");
    }
    return reply("A CV file is not published on this site yet. You can use GitHub, LinkedIn, or the contact page.", [{ href: "/contact", label: "Contact" }], ["See projects", "Her skills"], "cv");
  }

  const asksSpoken = has(text, ["speak", "spoken", "boli", "mother tongue"]);
  const asksCode = has(text, ["full stack", "fullstack", "programming", "coding", "frontend", "backend", "framework", "language", "languages", "konse", "konsi", "python", "typescript", "javascript"]);
  const asksAi = has(text, ["ai", "ml", "llm", "agent", "agents", "machine learning", "computer vision", "generative"]);

  if (asksAi && (asksCode || has(text, ["skill", "skills", "tool", "tools"]))) {
    const aiNames = skills.groups.find((group) => group.id === "ai")?.items.map((item) => item.name) ?? [];
    return reply(
      `For AI work, Kulsoom writes in Python and JavaScript. She also uses TypeScript when the product needs a website or an API.\n\nAI skills on her list:\n\n• ${aiNames.join("\n• ")}`,
      [{ href: "/skills", label: "All skills" }],
      ["See projects", "Full-stack languages"],
      "skills",
    );
  }

  if (asksSpoken && !has(text, ["full stack", "fullstack", "programming", "coding", "frontend", "backend"])) {
    return reply(`Kulsoom speaks ${skills.spokenLanguages.join(", ")}.`, [{ href: "/skills", label: "All skills" }], ["Full-stack languages", "See projects"], "skills");
  }

  if (asksCode) {
    const names = new Set(skills.groups.flatMap((group) => group.items.map((item) => item.name)));
    const languages = ["Python", "TypeScript", "JavaScript", ".NET"].filter((name) => names.has(name));
    const screens = ["React", "Next.js", "Angular"].filter((name) => names.has(name));
    const servers = ["FastAPI", ".NET"].filter((name) => names.has(name));
    const data = ["SQL Server", "REST APIs"].filter((name) => names.has(name));
    const join = (items: string[]) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`);
    return reply(
      `For full-stack work, Kulsoom writes in:\n\n• ${languages.join("\n• ")}\n\nShe builds screens with ${join(screens)}. On the server she uses ${join(servers)}. For data and APIs she uses ${join(data)}.`,
      [{ href: "/skills", label: "All skills" }],
      ["Her skills", "See projects"],
      "skills",
    );
  }

  if (has(text, ["skill", "skills", "stack", "tool"])) {
    const daily = skills.groups
      .flatMap((group) => group.items)
      .filter((item) => item.level === "core")
      .slice(0, 8)
      .map((item) => item.name)
      .join(", ");
    return reply(
      `Every day she uses ${daily}.\n\nShe also works with Generative AI, Agentic AI, MCP, and computer vision. She speaks ${skills.spokenLanguages.join(", ")}.\n\nWant the full skill list?`,
      [{ href: "/skills", label: "All skills" }],
      ["See projects", "Contact her"],
      "skills",
    );
  }

  if (has(text, ["experience", "job", "jobs", "role", "career", "company"])) {
    const lines = roles
      .map((role) => `• ${role.role} at ${role.company} (${role.startDate}–${role.current ? "now" : role.endDate ?? ""})`)
      .join("\n");
    return reply(
      `Current work:\n\n${lines || "• Full-Stack Software Engineer at SIBA Testing Services (2025-06–now)"}\n\nShe is targeting international and remote Full-Stack, Backend, Generative AI, and Agentic AI roles.`,
      [
        { href: "/about", label: "About her" },
        { href: "/contact", label: "Contact" },
      ],
      ["See projects", "Her skills", "Contact her"],
      "experience",
    );
  }

  if (has(text, ["education", "degree", "university", "certificate", "school", "study"])) {
    const study = degrees.map((degree) => `• ${degree.credential}, ${degree.institution}`).join("\n");
    return reply(
      study || "• BS in Software Engineering",
      [{ href: "/about", label: "About her" }],
      ["Her skills", "See projects"],
      "education",
    );
  }

  if (has(text, ["project", "projects", "portfolio", "built", "build"])) {
    if (topic === "projects") {
      return reply("The list is just above. Which one should I explain: RelayDesk, Document Quality Gate, or Workflow SLA Engine?", [{ href: "/projects", label: "All projects" }], ["RelayDesk", "Document Quality Gate", "Workflow SLA Engine"], "projects");
    }
    return projectList();
  }

  if (has(text, ["who", "about", "hello", "hi", "hey"])) {
    const askedBefore = history.some((turn) => turn.role === "user" && has(turn.text.toLowerCase(), ["who", "about", "hello", "hi"]));
    return reply(
      askedBefore
        ? "I am still here. Do you want projects, skills, her work, or her contact details?"
        : `Hi. I am Kulsoom's site assistant.\n\nShe is a Full-Stack Software Engineer at SIBA Testing Services. She works from ${profile.location} and is open to international and remote roles.\n\nWhat do you want to know?`,
      [{ href: "/about", label: "About her" }],
      nextSteps,
      "about",
    );
  }

  if (more) return reply("Tell me which part you want: a project, her skills, her work, or how to contact her.", [], nextSteps, topic || "fallback");

  const looseFact = generalFact(text);
  if (looseFact) return looseFact;

  if (ability) {
    return reply(
      "That one is not on her skill list.\n\nYes for the work she does: she writes Python, TypeScript, and JavaScript, and she builds full-stack, backend, and AI systems.",
      [{ href: "/skills", label: "All skills" }],
      ["Full-stack languages", "See projects"],
      "skills",
    );
  }

  return reply(
    "I can explain simple ideas like AI, MCP, and REST APIs, and I know Kulsoom's projects, skills, work, and contact details. What should we look at?",
    [],
    ["What is AI?", "See projects", "Contact her"],
    "fallback",
  );
}
