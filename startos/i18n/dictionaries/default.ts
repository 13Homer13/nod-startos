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
  // init/watchConnect.ts
  'Get the sign-in link or token for the Nod web interface.': 15,
} as const

/**
 * Plumbing. DO NOT EDIT.
 */
export type I18nKey = keyof typeof dict
export type LangDict = Record<(typeof dict)[I18nKey], string>
export default dict