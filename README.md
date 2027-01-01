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
| `npm test` | Run assistant limit and route tests |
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
- `OPENAI_API_KEY` — optional server key for the portfolio assistant. If it is empty, the assistant uses the built-in deterministic answers.
- `OPENAI_MODEL` — optional model name for that assistant. Defaults to `gpt-4o-mini` when unset.
- `AGENT_MAX_INPUT_LENGTH` — optional max characters accepted for one assistant question. Defaults to `500`.
- `AGENT_DAILY_REQUEST_CAP` — optional global daily cap on model requests. Defaults to `80`.
- `AGENT_DAILY_TOKEN_CAP` — optional global daily cap on model tokens. Defaults to `50000`.

The contact form opens the visitor’s email app. It does not send mail from the server.

When the daily model cap is reached, the assistant keeps answering with the built-in deterministic replies and does not call the model.

## License

MIT © 2026 Kulsoom Koonj
