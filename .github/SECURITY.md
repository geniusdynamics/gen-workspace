# Security policy

## Reporting a vulnerability

Please don't report security vulnerabilities in public issues or pull requests.
Use [GitHub private vulnerability reporting](https://github.com/geniusdynamics/gen-workspace/security/advisories/new)
when available. If GitHub does not offer that option, contact a Genius Dynamics
maintainer privately.

Include as much of this as you can:

* the Gen Workspace version (from `package.json`) or the commit you tested
* how it is deployed: Cloudflare Workers, Node.js or Docker
* steps to reproduce, or a proof of concept
* what an attacker can do with it, and what they need first (a mailbox account, an API
  or MCP key, or only the ability to send an email)

Follow-up stays private. Once a fix is released, the advisory can
be published with credit to you, unless you'd rather stay anonymous.

## Supported versions

Gen Workspace is self-hosted and maintained on `main`. Keep your installation up
to date with **Update Gen Workspace** in the admin dashboard or by redeploying. See
[Updating Gen Workspace](../docs/deployment.md#updating-gen-workspace).

## Scope

In scope: the code in this repository, including the Cloudflare Worker, the Node.js
server, the Docker setup, the web app and the API and MCP endpoints.

Out of scope:

* vulnerabilities in Cloudflare, Resend, AWS or other providers; please report those to
  the provider
* spam or phishing that reaches an inbox without exploiting a bug; open a normal issue
* behaviour documented as a design choice in
   [Security notes for inbound mail](../docs/security.md),
  such as attachments not being scanned by an antivirus engine
