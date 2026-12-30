# CounselChain

**Find the right lawyer. Pay securely in XLM. Get legal help you can understand.**

CounselChain is a legal marketplace built on the [Stellar](https://stellar.org) network. Clients describe their legal problem, lawyers browse open cases that match their skills, and both sides can chat, share documents and settle payments in XLM through milestone-based escrow. A community feed and an AI assistant make legal help easier to reach, and users can earn XLM for useful contributions.

> **Status:** early-stage / pre-alpha. The design below is the target scope. Everything runs on **Stellar Testnet** only and has **not been audited**. CounselChain does not provide legal advice.

---

## Table of contents

1. [The problem](#the-problem)
2. [The solution](#the-solution)
3. [Core features](#core-features)
4. [Earning XLM](#earning-xlm)
5. [How it works](#how-it-works)
6. [Architecture](#architecture)
7. [Tech stack](#tech-stack)
8. [Smart contracts](#smart-contracts)
9. [Data model](#data-model)
10. [AI assistant](#ai-assistant)
11. [Security and compliance](#security-and-compliance)
12. [Project structure](#project-structure)
13. [Getting started](#getting-started)
14. [Environment variables](#environment-variables)
15. [Roadmap](#roadmap)
16. [Contributing](#contributing)
17. [Disclaimer](#disclaimer)
18. [License](#license)

---

## The problem

- Many people don't know which kind of lawyer they need, or how to find a trustworthy one.
- Lawyers spend time and money chasing clients, while good cases go unseen.
- Clients worry about paying upfront and getting poor work, and lawyers worry about not being paid.
- Cross-border and small-value payments are slow and expensive through banks.
- Legal information is hard to read, and free guidance is scarce.

## The solution

CounselChain connects the two sides in one app:

- **Clients** post a case, chat with lawyers and pay safely through escrow.
- **Lawyers** pick the cases that fit their expertise, and build a verified reputation.
- **Everyone** can join a community feed, ask questions, and get help from an AI assistant.
- **Stellar** provides fast, low-fee payments, and escrow that releases funds only when work is approved.

---

## Core features

### For clients
- Create an account and a profile, with optional email and wallet login.
- **Post a case:** title, category (family, property, employment, business, criminal, immigration, etc.), description, location, budget range, urgency and document attachments.
- AI-assisted intake that turns a rough story into a clear case summary.
- Receive proposals from lawyers, compare their profiles, ratings, price and experience, and pick one.
- Private chat and file sharing with the chosen lawyer.
- Pay in XLM through milestone escrow, and approve each milestone.
- Track case status through a timeline.
- Leave a verified review once a case is closed.

### For lawyers
- Verified profile: bar number, jurisdictions, practice areas, languages, years of experience, fees.
- **Case board** with filters by category, location, budget and urgency, plus "recommended for you" matching.
- Send proposals with price, timeline and milestones.
- Chat with clients, share documents, schedule consultations.
- Receive XLM payments, with a wallet dashboard and earnings history.
- Take pro bono cases and earn rewards from the community fund.
- Build reputation through reviews, completed cases and helpful answers.

### Shared
- **Real-time chat** (text, files, read receipts, notifications).
- **Wallet:** send and receive XLM, view balances and transaction history.
- **Social feed:** posts, comments, likes, follows, topic channels, legal explainers and Q&A.
- **AI assistant** available in the app (see [AI assistant](#ai-assistant)).
- Notifications by email and in the app.

### Extra features
1. **Milestone escrow and disputes:** funds are locked and released step by step, with an arbitration path.
2. **Verified lawyer badges:** a bar-number check plus a reputation score.
3. **Document vault with proof of existence:** the hash of each uploaded file is stored on Stellar to prove it existed at a given time. The file itself is never stored on-chain.
4. **Naira on/off-ramp (planned):** pay in NGN and settle in XLM or USDC through an anchor.
5. **Local language support:** the interface and AI support English, Pidgin, Yoruba, Hausa and Igbo.
6. **Case tracker:** court dates, deadlines and reminders.
7. **Legal aid mode:** free AI guidance for basic rights questions, with a one-tap request for a pro bono lawyer.

---

## Earning XLM

| Who | How they earn | Paid from |
|---|---|---|
| Lawyers | Fees for consultations and cases, released by milestone | Client escrow |
| Lawyers | Pro bono case rewards | Community fund |
| Lawyers and users | Bounty for the best answer to a legal question | The asker's bounty |
| Creators | Tips on posts, explainers and replies | Other users |
| Anyone | Referral reward when an invited user completes a first paid case or consultation | Platform fee pool |
| Clients | Small reward for a verified review after a case closes | Platform fee pool |
| Moderators | Reward for reports that are upheld (fake lawyer, scam, misinformation) | Platform fee pool |

**Anti-abuse rules:** rewards are only paid for verified actions (a closed paid case, an upheld report, an accepted answer). Rewards have daily caps, new accounts have a cooldown, and suspicious patterns are flagged for review.

**Platform fee:** a small percentage of each escrow payment (configurable, default 2%) funds the community pool for pro bono, referrals and rewards.

---

## How it works

```
Client posts case ──► Case board ──► Lawyers send proposals
        │                                   │
        ▼                                   ▼
 AI intake & matching            Client picks a lawyer
                                            │
                                            ▼
                              Escrow created, client funds in XLM
                                            │
                      Chat + documents + milestones completed
                                            │
                          Client approves ──► XLM released
                                            │
                             Reviews and reputation updated
```

If there's a disagreement, either side can open a dispute. An arbitrator reviews the evidence and the contract splits the funds accordingly.

---

## Architecture

```
┌──────────────┐     HTTPS / WebSocket      ┌────────────────────┐
│  Web client  │ ◄────────────────────────► │      API server    │
│  (Next.js)   │                            │  (Node / NestJS)   │
└──────┬───────┘                            └─────┬────────┬─────┘
       │ Freighter                                │        │
       ▼                                          ▼        ▼
┌──────────────┐                          ┌──────────┐ ┌───────────┐
│   Stellar    │ ◄── Soroban RPC/Horizon ─┤ Indexer  │ │ PostgreSQL│
│  Testnet     │                          │ (events) │ │  + Redis  │
│  + Soroban   │                          └──────────┘ └───────────┘
└──────────────┘                                 │
                                           ┌─────┴──────┐
                                           │ AI service │
                                           │ (LLM API)  │
                                           └────────────┘
```

- **Web client:** UI, wallet connection, real-time chat.
- **API server:** authentication, cases, proposals, chat, feed, notifications and the rewards engine.
- **Indexer:** watches Soroban contract events and Stellar payments, and keeps the database in sync.
- **AI service:** a separate module for intake, matching, summaries and Q&A, with guardrails.
- **Storage:** documents live in encrypted object storage. Only hashes go on-chain.

---

## Tech stack

| Layer | Choice |
|---|---|
| Frontend | Next.js (App Router), React, TypeScript, Tailwind CSS, shadcn/ui |
| Wallet | Freighter via Stellar Wallets Kit |
| Backend | Node.js with NestJS (or Fastify), TypeScript |
| Database | PostgreSQL (Prisma ORM), Redis for caching and queues |
| Real-time | WebSockets (Socket.IO) |
| Blockchain | Stellar SDK, Soroban smart contracts in Rust |
| AI | An LLM API behind a provider-agnostic service layer |
| Storage | S3-compatible object storage (encrypted) |
| Auth | Email and password or magic link, plus SEP-10 wallet sign-in |
| Tooling | pnpm workspaces, ESLint, Prettier, Vitest, GitHub Actions |

---

## Smart contracts

Written in Rust for Soroban, in `/contracts`:

1. **`case-escrow`**
   - `create(case_id, client, lawyer, token, milestones[])`
   - `fund(case_id)`: the client deposits the full amount
   - `release(case_id, milestone_index)`: the client approves and pays the lawyer, minus the platform fee
   - `open_dispute(case_id)`, `resolve(case_id, split)`: the arbitrator decides
   - `refund(case_id)`: for unstarted or cancelled cases
2. **`reputation`**
   - Records the outcome of closed cases and verified reviews, and computes a score that can't be edited by the parties.
3. **`rewards-pool`**
   - Holds the community fund, and pays out bounties, pro bono rewards and referrals on instruction from an authorized backend signer, with per-day limits.
4. **`doc-registry`**
   - Stores `hash + timestamp + owner` for document proof of existence.

All contracts must be tested against Testnet, fuzzed, and reviewed before any mainnet use.

---

## Data model

Main entities (simplified):

- `User` (id, role: client | lawyer | admin, email, wallet_address, language, created_at)
- `LawyerProfile` (user_id, bar_number, jurisdictions[], practice_areas[], bio, rate, verified_at)
- `Case` (id, client_id, title, category, description, location, budget_min, budget_max, urgency, status, summary_ai)
- `Proposal` (id, case_id, lawyer_id, price, timeline, milestones[], status)
- `Engagement` (id, case_id, lawyer_id, escrow_contract_id, status)
- `Milestone` (id, engagement_id, title, amount, status)
- `Conversation` and `Message` (conversation_id, sender_id, body, attachments, read_at)
- `Document` (id, owner_id, case_id, storage_key, sha256, on_chain_tx)
- `Post`, `Comment`, `Reaction`, `Follow`, `Channel`
- `Bounty` (id, question_post_id, amount, status, winner_id)
- `Transaction` (id, type, from, to, amount, tx_hash, status)
- `Reward` (id, user_id, kind, amount, reason, tx_hash)
- `Review` (id, engagement_id, rating, text)
- `Report` (id, reporter_id, target, reason, status)
- `Notification`

---

## AI assistant

The AI is used for:

- **Case intake:** turn a free-text story into a structured case with category, key facts and missing details.
- **Lawyer matching:** rank lawyers by category, jurisdiction, language, budget and past results.
- **Plain-language explainers:** simplify a document or clause, and answer "what are my options?" style questions.
- **Chat helper:** draft replies, summarise long conversations and extract action items.
- **Translation:** between English, Pidgin, Yoruba, Hausa and Igbo.

**Guardrails**
- A visible notice on every AI answer: *"This is general information, not legal advice."*
- The AI never replaces a lawyer and suggests booking a consultation for serious issues.
- Sensitive data is minimised before it is sent to a model, and users can opt out of AI processing.
- Answers are logged without personal data to improve quality, and users can report bad answers.

---

## Security and compliance

- **Keys:** the app never stores users' secret keys. Users sign with their own wallet.
- **Backend signer:** the rewards signer is kept in a secrets manager, with spending limits and rotation.
- **Data protection:** encryption in transit and at rest, access controls on case files, and audit logs. Follow the Nigeria Data Protection Act (NDPA) and applicable local rules.
- **Confidentiality:** chats and documents are visible only to the participants. Document hashes on-chain reveal nothing about content.
- **Lawyer verification:** check bar numbers and identity before showing the verified badge.
- **KYC and payments:** holding and moving funds may need KYC/AML and local licensing. Confirm the regulatory position before any production launch.
- **Abuse prevention:** rate limits, reporting tools, moderation queue and reward caps.
- **Smart contracts:** unit and property tests, an independent audit before mainnet.

---

## Project structure

```
counselchain/
├── apps/
│   ├── web/                # Next.js frontend
│   └── api/                # NestJS backend (REST + WebSocket)
├── packages/
│   ├── ui/                 # Shared UI components
│   ├── sdk/                # TypeScript client for the contracts
│   └── config/             # Shared ESLint, TS and Tailwind config
├── contracts/
│   ├── case-escrow/
│   ├── reputation/
│   ├── rewards-pool/
│   └── doc-registry/
├── services/
│   ├── indexer/            # Soroban/Horizon event indexer
│   └── ai/                 # AI intake, matching and Q&A service
├── docs/                   # Architecture notes and design docs
├── .github/workflows/      # CI
├── .env.example
└── README.md
```

---

## Getting started

### Prerequisites

- Node.js 20+ and pnpm
- Rust and the Stellar CLI (for contracts)
- PostgreSQL 15+ and Redis
- A Stellar Testnet account and the [Freighter](https://www.freighter.app/) wallet extension

### Install

```bash
git clone https://github.com/<your-org>/counselchain.git
cd counselchain
pnpm install
cp .env.example .env
```

### Database

```bash
pnpm --filter api prisma migrate dev
pnpm --filter api prisma db seed
```

### Contracts (Testnet)

```bash
cd contracts/case-escrow
stellar contract build
stellar contract deploy \
  --wasm target/wasm32v1-none/release/case_escrow.wasm \
  --source <your-identity> --network testnet
```

Add the deployed contract IDs to `.env`.

### Run

```bash
pnpm dev            # starts web, api and indexer
```

- Web: http://localhost:3000
- API: http://localhost:4000

### Test

```bash
pnpm test           # frontend and backend tests
cargo test          # contract tests, run inside each contracts/* folder
```

---

## Environment variables

```
# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
API_URL=http://localhost:4000
JWT_SECRET=change-me

# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/counselchain
REDIS_URL=redis://localhost:6379

# Stellar
STELLAR_NETWORK=testnet
HORIZON_URL=https://horizon-testnet.stellar.org
SOROBAN_RPC_URL=https://soroban-testnet.stellar.org
ESCROW_CONTRACT_ID=
REPUTATION_CONTRACT_ID=
REWARDS_CONTRACT_ID=
DOC_REGISTRY_CONTRACT_ID=
REWARDS_SIGNER_SECRET=      # keep in a secrets manager, never commit

# AI
AI_PROVIDER=
AI_API_KEY=

# Storage and email
S3_ENDPOINT=
S3_BUCKET=
S3_ACCESS_KEY=
S3_SECRET_KEY=
EMAIL_API_KEY=
```

Never commit real keys. Use Testnet funds only.

---

## Roadmap

**Phase 1: MVP (Testnet)**
- Accounts, lawyer profiles and verification flow
- Case posting, case board and proposals
- Chat and file sharing
- XLM wallet connection and milestone escrow
- Basic reviews

**Phase 2: Community and AI**
- Social feed, comments, follows and channels
- AI intake, matching and plain-language explainers
- Tips, answer bounties and referral rewards
- Notifications by email

**Phase 3: Trust and growth**
- Dispute and arbitration flow
- Document vault with proof of existence
- Pro bono pool and legal aid mode
- Local language support
- Case tracker and reminders

**Phase 4: Production**
- Security audit of the contracts
- Naira on/off-ramp through an anchor
- Mobile app
- Regulatory review and mainnet launch

---

## Contributing

Contributions are welcome.

1. Fork the repository and create a branch: `git checkout -b feat/my-change`
2. Follow the code style (`pnpm lint`) and add tests for new behaviour.
3. Use clear commit messages (Conventional Commits recommended).
4. Open a pull request describing what changed and why.

Look for issues labelled `good first issue` and `help wanted`. Please report security issues privately to the maintainers rather than in a public issue.

---

## Disclaimer

CounselChain is a software platform that connects clients and independent lawyers. It is not a law firm, and nothing on the platform, including AI-generated content, is legal advice. Lawyers are responsible for their own licensing and professional conduct. The project runs on a test network and is provided as is, without warranty.

---

## License

MIT, see [LICENSE](./LICENSE).