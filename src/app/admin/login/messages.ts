/**
 * The only messages the login page shows. Links carry a code, never text,
 * so nobody can send a travzine.in link that displays words of their own.
 */
export const LOGIN_ERROR_TEXT = {
  credentials: "Incorrect email or password.",
  "not-admin": "This account doesn't have admin access. Log in with the admin account.",
  server: "The login service didn't answer. Try again in a minute.",
} as const;

export type LoginErrorCode = keyof typeof LOGIN_ERROR_TEXT;

export const LOGIN_MESSAGE_TEXT = {
  "password-updated": "Password updated — log in with your new password.",
} as const;

export type LoginMessageCode = keyof typeof LOGIN_MESSAGE_TEXT;

function pick<T extends Record<string, string>>(table: T, code: string | undefined): string | null {
  return code && Object.hasOwn(table, code) ? table[code] : null;
}

export const loginErrorText = (code?: string) => pick(LOGIN_ERROR_TEXT, code);
export const loginMessageText = (code?: string) => pick(LOGIN_MESSAGE_TEXT, code);
