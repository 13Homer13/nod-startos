export const DEFAULT_LANG = 'en_US'

const dict = {
  // main.ts
  'Starting Nod!': 0,
  'Web Interface': 1,
  'The web interface is ready': 2,
  'The web interface is not ready': 3,
  // primaryUrl.ts
  'Set Primary URL': 4,
  'Choose the address Nod serves its interface at. Nod restarts to apply the change.': 5,
  URL: 6,
  // init/index.ts
  'Choose the address Nod serves its interface at.': 7,
  // actions/connect.ts
  'Connect to Nod': 8,
  'Show the sign-in link and token for the Nod web interface. Opening the link signs you in automatically.': 9,
  'Sign-in Link': 10,
  'Open or scan to sign in. The token below is the fallback.': 11,
  'Authentication Token': 12,
  'Paste this on the Nod sign-in page if the link does not work.': 13,
  'Open the link, scan the QR code, or paste the token to sign in to Nod.': 14,
  // init/watchAuthToken.ts
  'Get the sign-in link or token for the Nod web interface.': 15,
  // actions/resetAuthToken.ts
  'Reset Auth Token': 16,
  'Replace the Nod authentication token with a new one and show the new sign-in link.': 17,
  'Every browser signed in to Nod is signed out, and Nod restarts to apply the new token.': 18,
  // interfaces.ts
  'The Nod web interface': 19,
  // actions/connectLocalServices.ts, dependencies.ts
  'AI Engine': 20,
  'An AI engine on this server for Nod to use. It appears in Nod under Settings > Models.': 21,
  None: 22,
  'Connect Local Services': 23,
  'Use an AI engine running on this server (Ollama, llama.cpp or Strata) as a model in Nod.': 24,
  'Nod no longer uses an AI engine from this server. Nod restarts to apply the change.': 25,
  'Nod restarts and connects to the engine. Its models appear in Nod under Settings > Models.': 26,
  'The engine is not installed. Install it, and StartOS will connect it to Nod once it is running.': 27,
  'An AI engine on this server that Nod uses as its model server': 28,
  'To connect n8n, open Apps > n8n in Nod and paste this address, with a token from Settings > Instance-level MCP in n8n.': 30,
  // actions/connectN8n.ts
  'Connect n8n': 31,
  'Show the address for connecting n8n on this server to Nod.': 32,
  'n8n is not installed on this server. Install it, then run this action again.': 33,
  // main.ts
  Database: 34,
  'The database is not ready': 35,
  Browser: 36,
  'The browser is not ready': 37,
  Workspace: 38,
  'The workspace is not ready': 39,
} as const

/**
 * Plumbing. DO NOT EDIT.
 */
export type I18nKey = keyof typeof dict
export type LangDict = Record<(typeof dict)[I18nKey], string>
export default dict
