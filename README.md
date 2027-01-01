# Kulsoom Koonj — Portfolio

Personal portfolio for **Kulsoom Koonj**, Full-Stack Software Engineer at SIBA Testing Services. The site presents verified skills, public projects, and high-level professional work for international and remote Full-Stack, Backend, Generative AI, and Agentic AI roles.

- GitHub: [github.com/kulsoomkoonj](https://github.com/kulsoomkoonj)
- LinkedIn: [linkedin.com/in/kulsoom-koonj](https://www.linkedin.com/in/kulsoom-koonj/)

## Stack

- Next.js 15
- React 19
- TypeScript
- Bootstrap and Tailwind CSS

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run lint` | Run ESLint |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |

## Content

Site copy and structured data live in `content/`:

- `profile.json` — name, headline, summary, and public links
- `site.json` — branding, navigation, and availability
- `skills.json` — verified skills only
- `work.json` — public projects and high-level professional summaries
- `experience.json` — current role
- `education.json` — degree
- `services.json` — focus areas

Employer systems are described without confidential code, credentials, production database details, or candidate information.

## Environment

Copy `.env.example` and set:

- `NEXT_PUBLIC_SITE_URL` — public site URL
- `NEXT_PUBLIC_CONTACT_EMAIL` — address used by the contact form
- `OPENAI_API_KEY` — optional server key for the portfolio assistant in `src/lib/agent-model.ts`. If it is empty, the assistant uses the built-in deterministic answers.
- `OPENAI_MODEL` — optional model name for that assistant. Defaults to `gpt-4o-mini` when unset.

The contact form opens the visitor’s email app. It does not send mail from the server. When `NEXT_PUBLIC_CONTACT_EMAIL` is empty, the form points the visitor to LinkedIn instead.

## License

MIT © 2026 Kulsoom Koonj
