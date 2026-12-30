<img src="public/icon-192.png" alt="Gen Workspace" width="96" />

# Gen Workspace

Gen Workspace is Genius Dynamics' self-hosted workspace for **Email** on your own domains, **Calendar, Contacts, Drive, Booking and Calls**, with a built-in AI assistant. Deploy it to Cloudflare, Vercel or Docker, or use [skills](#skills) to build your own apps and plugins.

Gen Workspace builds its starter plugins from Genius Dynamics repositories at the commits in the [Workspace lock](scripts/workspace-plugin-lock.json). Browse the [extensions catalog](https://github.com/geniusdynamics/gen-workspace-extensions) or [build a plugin](docs/releasing-a-plugin.md) against the bundled `@genius/workspace-plugin-sdk`. Existing `mailflare.config.json` files and legacy SDK imports remain supported.

<img src="screenshots/cover.png" alt="Mail">

<table>
  <tr>
    <td align="center" valign="top"><img src="screenshots/inbox.png" alt="Inbox" width="320"><br>Inbox</td>
    <td align="center" valign="top"><img src="screenshots/assistant.png" alt="Manage domains" width="320"><br>Assistant</td>
    <td align="center" valign="top"><img src="screenshots/user-settings.png" alt="Calendar" width="320"><br>Settings</td>
    <td align="center" valign="top"><img src="screenshots/admin.png" alt="Calendar" width="320"><br>Admin</td>
    <td align="center" valign="top"><img src="screenshots/extensions.png" alt="Booking" width="320"><br>Extensions</td>
  </tr>
</table>

## Developer review

- [Product requirements and delivery plan](docs/prd/README.md)
- [Proposed Inbuxa pilot](docs/prd/INBUXA-PILOT.md)
- [Gen Workspace specifications](docs/specs/gen-workspace/README.md)
- [Workspace audit and evidence](docs/audit/README.md)
- [Task ledger](docs/prd/tasks.json) and [review handoff](docs/prd/LOCAL-HANDOFF.md)

These documents describe planned work and acceptance criteria. Publication is for review; implementation and sandbox runs require separate approval.

## Skills

Teach your AI agent to work with Gen Workspace ([Agent Skills](skills/README.md)):

| Skill | Use it for |
| --- | --- |
| [`gen-workspace-create`](skills/skills/gen-workspace-create/SKILL.md) | Say what you want. Your agent builds it as a plugin. |
| [`gen-workspace-deploy`](skills/skills/gen-workspace-deploy/SKILL.md) | Put Gen Workspace online, update it and install plugins. |
| [`gen-workspace-manage`](skills/skills/gen-workspace-manage/SKILL.md) | Domains, mailboxes, accounts, plugins and backups. |
| [`gen-workspace-publish`](skills/skills/gen-workspace-publish/SKILL.md) | Publish a plugin release and submit it to the plugin library. |

For OpenCode v2, follow the [user-level install instructions](skills/README.md#install) from the repository root. If you use the [Skills CLI](https://github.com/vercel-labs/skills), you can also run this from the repository root:

```bash
npx skills add ./skills
```

## Features

Gen Workspace has a built-in AI assistant. Connect external AI tools through MCP (Model Context Protocol).

Admins get an activity log, with a switch for each type of activity.

It is modular. The default apps are Email, Calendar, Contacts, Booking, Drive and Video calls. Add or remove apps, or ask your AI agent to build a new one with [skills](#skills).

Below are apps and plugins available

<details>
<summary><strong>Apps</strong></summary>

| App | What you get |
| --- | --- |
| Email | Personal or shared mailboxes on your domain, with access you control. |
| Calendar | Repeating events with time zones. Attendees get email invitations. |
| Contacts | An address book that fills itself from your mail. |
| Booking | A public link so anyone can book a free time on your calendar. |
| Drive | Store and share files. |
| Video calls | Add a meeting link to any event. |
| Launcher | One home screen for all your apps. |
| Email accounts | Add Gmail or any other IMAP/SMTP email and use it in your inbox. |

</details>

<details>
<summary><strong>Plugins</strong></summary>

Plugins add to Gen Workspace. Turn them on or off in Admin.

| Type | Available |
| --- | --- |
| Send and receive mail | Cloudflare Email, Resend, Amazon SES, SMTP, IMAP |
| Email extras | Spam filter (default, learns from your mail), read receipts, conversation notes, unified inbox |
| Databases | Cloudflare D1 (default), PostgreSQL, MySQL, Neon, PlanetScale, Turso / libSQL and PGlite. See [databases](docs/databases.md). |
| File storage | Cloudflare R2 (default), [Backblaze B2](docs/deployment.md#object-storage-r2-backblaze-b2-or-aws-s3), [AWS S3 and S3-compatible services](#file-storage) |
| Video calls | Cloudflare Realtime, Jitsi Meet |

</details>

Gen Workspace supports 34 languages: English, Português (Brasil), Português (Portugal), Español, Français, Deutsch, Italiano, Nederlands, Polski, Українська, Русский, Türkçe, 中文（简体）, 日本語, 한국어, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, हिन्दी, বাংলা, मराठी, తెలుగు, தமிழ், ગુજરાતી, ಕನ್ನಡ, മലയാളം, ਪੰਜਾਬੀ, සිංහල, Kiswahili, Hausa, plus العربية, اردو and فارسی (right-to-left).

## File storage

Mail and files are stored in Cloudflare R2 by default. You can use AWS S3 or an S3-compatible service instead through the included S3 storage plugin:

<table>
  <tr>
    <td align="center" width="120"><picture><source media="(prefers-color-scheme: dark)" srcset="screenshots/storage/aws-dark.svg"><img src="screenshots/storage/aws.svg" alt="AWS S3" width="48" height="48"></picture><br>AWS S3</td>
    <td align="center" width="120"><img src="screenshots/storage/backblaze.svg" alt="Backblaze B2" width="48" height="48"><br>Backblaze B2</td>
    <td align="center" width="120"><img src="screenshots/storage/wasabi.svg" alt="Wasabi" width="48" height="48"><br>Wasabi</td>
    <td align="center" width="120"><img src="screenshots/storage/digitalocean.svg" alt="DigitalOcean Spaces" width="48" height="48"><br>DigitalOcean Spaces</td>
    <td align="center" width="120"><img src="screenshots/storage/cloudflare.svg" alt="Cloudflare R2" width="48" height="48"><br>Cloudflare R2</td>
    <td align="center" width="120"><img src="screenshots/storage/minio.svg" alt="MinIO" width="48" height="48"><br>MinIO</td>
  </tr>
</table>

| Service | `COWORKINC_S3_PROVIDER` | Also set |
| --- | --- | --- |
| AWS S3 | `aws` (default) | `COWORKINC_S3_REGION` |
| Backblaze B2 | `backblaze` | `COWORKINC_S3_REGION` |
| Wasabi | `wasabi` | `COWORKINC_S3_REGION` |
| DigitalOcean Spaces | `digitalocean` | `COWORKINC_S3_REGION` |
| Cloudflare R2 (over its S3 address), MinIO and others | `custom` | `COWORKINC_S3_ENDPOINT` |

Every service also needs:

```bash
COWORKINC_S3_BUCKET=gen-workspace
COWORKINC_S3_ACCESS_KEY_ID=your_key_id
COWORKINC_S3_SECRET_ACCESS_KEY=your_secret_key
```

Changing storage does not move existing files; copy them first. Details: [storage guide](docs/deployment.md#object-storage-r2-backblaze-b2-or-aws-s3).

## Deployment

<details>
<summary><strong>Deploy to Cloudflare</strong></summary>

You need:

- A Cloudflare account with your domain on it.
- A Cloudflare API token for `CF_TOKEN` (**required**). [Create it here](https://dash.cloudflare.com/?to=/:account/api-tokens&permissionGroupKeys=%5B%7B%22key%22%3A%225df633d6b41c42bcaf5b4a62b9d14b64%22%2C%22type%22%3A%22edit%22%7D%2C%7B%22key%22%3A%22dc44f27f48ab405392a5f69fe822bd01%22%2C%22type%22%3A%22edit%22%7D%2C%7B%22key%22%3A%22e4589eb09e63436686cd64252a3aebeb%22%2C%22type%22%3A%22edit%22%7D%2C%7B%22key%22%3A%22c4df38be41c247b3b4b7702e76eadae0%22%2C%22type%22%3A%22edit%22%7D%2C%7B%22key%22%3A%2279b3ec0d10ce4148a8f8bdc0cc5f97f2%22%2C%22type%22%3A%22edit%22%7D%2C%7B%22key%22%3A%223030687196b94b638145a3953da2b699%22%2C%22type%22%3A%22edit%22%7D%2C%7B%22key%22%3A%224755a26eedb94da69e1066d98aa820be%22%2C%22type%22%3A%22edit%22%7D%2C%7B%22key%22%3A%22c8fed203ed3043cba015a93ad1616f1f%22%2C%22type%22%3A%22read%22%7D%5D&name=gen-workspace-runtime) with the permissions already filled in, or add them yourself:
  - All accounts: Email Sending:Edit, DNS Settings:Edit, Email Routing Addresses:Edit
  - All zones: DNS Settings:Edit, Email Routing Rules:Edit, Zone Settings:Edit, DNS:Edit

Steps:

1. Click the button below. Keep the Worker name `mailflare` to match the self-reference used by Cloudflare Email Routing.
2. Add your `CF_TOKEN` when asked.
3. Open the app at `/setup` and create your admin account.
4. Add a domain from the same Cloudflare account.
5. Create your first mailbox and send it a test message.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/geniusdynamics/gen-workspace)

Details: [Cloudflare guide](docs/deploy-cloudflare.md). Problems: [troubleshooting](docs/troubleshooting.md).

</details>

<details>
<summary><strong>Deploy to Vercel</strong></summary>

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fgeniusdynamics%2Fgen-workspace&env=CRON_SECRET&envDescription=See%20docs%2Fdeploy-vercel.md&envLink=https%3A%2F%2Fgithub.com%2Fgeniusdynamics%2Fgen-workspace%2Fblob%2Fmain%2Fdocs%2Fdeploy-vercel.md)

| Need | Options |
| --- | --- |
| Database | A hosted one, such as Turso from the Vercel Marketplace |
| Storage | Vercel Blob (**must be private**; check the [free limits](docs/deploy-vercel.md#storage)), AWS S3 or an [S3-compatible service](#file-storage) |
| Queues | Vercel Queues (beta) |
| Receiving mail | [Email relay Worker](deploy/cloudflare-email-relay/README.md), Resend or Amazon SES |

The Hobby plan is for non-commercial use. After deploying, add the database and storage, then start the [five-minute schedule](docs/deploy-vercel.md#five-minute-schedule). Keep the database in the same region as the functions, or [first setup](docs/deploy-vercel.md#first-setup) can take many minutes.

Next: [Vercel guide](docs/deploy-vercel.md).

</details>

<details>
<summary><strong>Self-host with Docker</strong></summary>

Runs as one container on any server, with SQLite and local files.

```bash
git clone https://github.com/geniusdynamics/gen-workspace && cd gen-workspace
cp .env.docker.example .env.docker
```

Edit `.env.docker` to set how mail is received and sent, then run `docker compose up -d --build`. Once a prebuilt release image is available, you can use `docker compose -f docker-compose.image.yml up -d` instead.

Next: [self-hosting guide](docs/deploy-docker.md).

</details>

<details>
<summary><strong>Deploy with an AI agent</strong></summary>

Paste this into an AI agent that has terminal access (Claude Code, Codex, Cursor and similar):

```text
Install Gen Workspace for me from https://github.com/geniusdynamics/gen-workspace.

1. Read README.md and the guides in docs/ first.
2. Ask me these, one at a time. Offer the default (first option) and let me choose:
   - Where to deploy: Cloudflare (default), Docker or Vercel.
   - Database: Cloudflare D1 (default), PostgreSQL, MySQL, Turso or SQLite.
   - File storage: Cloudflare R2 (default), AWS S3 or an S3-compatible service.
   - Receiving mail: Cloudflare Email (default), Resend or Amazon SES.
   - Sending mail: Resend (default), Amazon SES or Cloudflare Email.
   - Apps and plugins to keep. Default is all.
3. If the host needs tokens, tell me exactly which ones and send me the link to
   create each. On Cloudflare that is two: a deploy token (for Wrangler, permissions
   in docs/deploy-cloudflare.md) and a runtime token for CF_TOKEN (use the "Create it
   here" link in the README). Ask me to paste them using a secret input, then fill
   them in yourself. Never print them, commit them, or pass them as command arguments.
4. Deploy with my choices. Keep the Worker name exactly "mailflare" on Cloudflare.
   Do not run remote database migrations yourself. The /setup page does that.
5. Give me the app URL and anything I still need to do. I will open /setup, create
   the admin account and connect my domain.
```

Token permissions: [deployment guide](docs/deploy-cloudflare.md#deploy-with-an-ai-coding-agent).

</details>

<details>
<summary><strong>Local development</strong></summary>

```bash
cp .dev.vars.example .dev.vars
npm install
npm run db:migrate:local
npm run dev
```

Add your Cloudflare credentials to `.dev.vars`, then open [localhost:3000](http://localhost:3000).

| Command | What it does |
| --- | --- |
| `npm run db:seed` | Load sample data (the app must be running) |
| `npm run build` | Build the Worker |
| `npm run deploy` | Build and deploy |
| `npm run lint` | Lint |

A schema change needs a migration for each database type. See [migrations](docs/databases.md#migrations).

</details>

## Documentation

- [Architecture decisions](ARCHITECTURE-DECISIONS.md) — shared deployment, identity, storage and licensing boundaries for Gen Workspace, Gen Drive and Gen Drive Desktop.
- [Gen Workspace Extensions](https://github.com/geniusdynamics/gen-workspace-extensions) — browse the Genius Dynamics catalog or submit a listing. The Admin library still reads the upstream catalog.

### Using Gen Workspace

- [Getting started](docs/usage/getting-started.md)
- [Writing and sending email](docs/usage/email.md)
- [Organizing your mail](docs/usage/organize.md)
- [Contacts](docs/usage/contacts.md)
- [Calendar](docs/usage/calendar.md)
- [Calendar and contacts sync](docs/caldav-carddav.md)
- [Booking pages](docs/usage/booking.md)
- [Drive](docs/usage/drive.md)
- [Account security](docs/usage/account-security.md)
- [Mail apps](docs/usage/mail-apps.md)
- [Managing people and mailboxes](docs/usage/admin-users.md)
- [Backup and restore](docs/usage/admin-backups.md)

### Setup and reference

- [Deployment and configuration](docs/deployment.md)
- [Deploying to Cloudflare](docs/deploy-cloudflare.md)
- [Self-hosting with Docker](docs/deploy-docker.md)
- [Deploying to Vercel](docs/deploy-vercel.md)
- [Databases](docs/databases.md)
- [Sending and receiving providers](docs/providers.md)
- [Cloudflare mail](docs/provider-cloudflare.md)
- [Resend](docs/provider-resend.md)
- [Amazon SES](docs/provider-ses.md)
- [Troubleshooting](docs/troubleshooting.md)
- [Importing from Google Takeout](docs/import.md)
- [Email assistant and MCP](docs/email-assistant-and-mcp.md)
- [Spam protection](docs/spam-protection.md)
- [Promotions and subscriptions](docs/promotions.md)
- [Bounce and complaint suppression list](docs/deliverability.md)
- [DMARC aggregate reports](docs/dmarc-reports.md)
- [MTA-STS and TLS reports](docs/mta-sts.md)
- [Security notes](docs/security.md)
- [API and integrations](docs/api.md)
- [Interface languages](docs/localization.md)

## License

See [LICENSE](LICENSE).
