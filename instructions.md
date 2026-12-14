# Nod

Nod is a personal AI agent you chat with in your browser, using the AI model you choose.
On StartOS it is a preview: chat works, but tasks that need Nod's own workspace or web
browser (running tools, browsing real websites) do not run yet.

## Documentation

- [Nod documentation](https://nod.n8n.io/docs/): using Nod, connecting models and apps.
- [Nod on GitHub](https://github.com/n8n-io/nod): source code, releases and issues.

## What you get on StartOS

- A **Web Interface** that you sign in to with a link or token from the **Connect to Nod**
  action.
- Nod's database, settings and files, kept on your server and included in StartOS backups.

## Getting set up

1. After install, run the **Connect to Nod** task. Nod won't start until you do.
2. Run the **Set Primary URL** task and choose the address you will use for Nod. Nod only
   answers on that address; other addresses show "This host is not permitted." To connect
   apps like Gmail or Google Calendar, pick a `.local` or domain address, not an IP.
3. Run **Connect to Nod** again whenever you need the link. Open the **Sign-in Link** (or scan
   its QR code on your phone) to sign in. If the link doesn't work, paste the
   **Authentication Token** on Nod's sign-in page.
4. In Nod, open **Settings → Models** and connect an AI provider or key, or use an AI engine
   on this server (below).

## Use an AI engine on this server

Run **Connect Local Services** and pick Ollama, llama.cpp or Strata. Nod restarts, and the engine's
models show up in **Settings → Models**. The engine must be installed and running; StartOS
tells you if it isn't. Pick **None** to stop using it.

## Connect n8n on this server

Run **Connect n8n** to get n8n's address. In Nod, open **Apps → n8n**, paste that address,
and add a token from **Settings → Instance-level MCP** in n8n.

## Good to know

- Running **Connect to Nod** again shows the same link and doesn't sign anyone out.
- **Reset Auth Token** makes a new token and signs out every browser. Use it if the link
  or token may have leaked.
- Changing the primary URL restarts Nod; sign in again at the new address.
