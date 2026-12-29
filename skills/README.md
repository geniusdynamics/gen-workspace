# Gen Workspace agent skills

[Agent Skills](https://agentskills.io) that teach coding agents how to build for [Gen Workspace](https://github.com/geniusdynamics/gen-workspace).

| Skill | Use it for |
| --- | --- |
| [`create`](skills/create/) | Say what you want Gen Workspace to do. Your agent builds it as a plugin, checks it, and helps you publish it |
| [`publish`](skills/publish/) | Publish an extension release and open a pull request to list it or update its version in the library |
| [`deploy`](skills/deploy/) | Put your own Gen Workspace online (Cloudflare, Docker or Vercel), update it, and install plugins |
| [`manage`](skills/manage/) | Set up and run your Gen Workspace: domains, mailboxes, accounts, plugins, backups |

## Install

Run from the Gen Workspace repository root:

```sh
npx skills add ./skills
```

## Use

Open your agent and ask, for example:

- "Post to my Slack channel when a customer writes to support@"
- "Add a button in the composer that inserts my meeting link"
- "Let me use Zoom for video calls"
- "Deploy Gen Workspace to my Cloudflare account"
- "Install this plugin on my Gen Workspace"
- "Add the domain example.com and make a mailbox"

The agent asks only if something is unclear, tells you what it will build, and waits for your yes.
