# Manof — physiotherapy clinic demo

A fictional physiotherapy clinic in Modi'in, Israel, built to show what a small business gets from Ronvox:
a Hebrew (RTL) website, an AI receptionist that books real slots, and an owner dashboard.

| Path | What |
|---|---|
| `src/app.tsx` | The clinic's website |
| `src/chat.tsx` | Chat UI: live answers, tappable time slots, on-screen booking confirmation |
| `src/dashboard.tsx` | Owner dashboard (`#dashboard`) |
| `src/server.ts` | `ChatAgent` (one per visitor) and `Backoffice` (the clinic's shared records) |
| `src/content.ts` | Clinic facts shared by the site and the agent, so both say the same thing |

## Run it

```bash
npm install
npm run dev        # local, needs a Cloudflare login for Workers AI
npm run build && npx wrangler deploy
```

Portions are derived from [cloudflare/agents-starter](https://github.com/cloudflare/agents-starter), used under its MIT
license (see `LICENSE-agents-starter`).
