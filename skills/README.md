# Gen Workspace agent skills

[Agent Skills](https://agentskills.io) that teach coding agents how to build for [Gen Workspace](https://github.com/geniusdynamics/gen-workspace).

| Skill | Use it for |
| --- | --- |
| [`gen-workspace-create`](skills/gen-workspace-create/) | Build, check and document a Gen Workspace plugin |
| [`gen-workspace-publish`](skills/gen-workspace-publish/) | Publish a plugin release or submit a listing to [Gen Workspace Extensions](https://github.com/geniusdynamics/gen-workspace-extensions) |
| [`gen-workspace-deploy`](skills/gen-workspace-deploy/) | Deploy Gen Workspace (Cloudflare, Docker or Vercel), update it, or install an extension |
| [`gen-workspace-manage`](skills/gen-workspace-manage/) | Manage a running Gen Workspace: domains, mailboxes, accounts, plugins and backups |

## Install

For [OpenCode v2](https://opencode.ai/docs/skills), run from the root of your reviewed `geniusdynamics/gen-workspace` checkout. This installs the four skill directories and their references in OpenCode's user-level `~/.agents/skills` directory. Existing paths are left in place.

```sh
mkdir -p "$HOME/.agents/skills"
for id in gen-workspace-create gen-workspace-deploy gen-workspace-manage gen-workspace-publish; do
    target="$HOME/.agents/skills/$id"
    if mkdir "$target"; then
        cp -R "./skills/skills/$id/." "$target/" || exit 1
    else
        printf 'Could not create %s; check the existing path before updating it.\n' "$target" >&2
    fi
done
```

## Use

Open your agent and ask, for example (or mention the skill directly, such as `@gen-workspace-deploy` in OpenCode):

- "Post to my Slack channel when a customer writes to support@"
- "Add a button in the composer that inserts my meeting link"
- "Let me use Zoom for video calls"
- "Deploy Gen Workspace to my Cloudflare account"
- "Install this plugin on my Gen Workspace"
- "Add the domain example.com and make a mailbox"

The agent asks only if something is unclear, tells you what it will build, and waits for your yes.
