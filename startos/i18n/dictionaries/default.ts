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
  // actions/showAuthToken.ts
  'Show Auth Token': 8,
  'Display the token to enter on the Nod sign-in page.': 9,
  'Authentication Token': 10,
  'Enter this token on the Nod sign-in page to connect.': 11,
} as const

/**
 * Plumbing. DO NOT EDIT.
 */
export type I18nKey = keyof typeof dict
export type LangDict = Record<(typeof dict)[I18nKey], string>
export default dict