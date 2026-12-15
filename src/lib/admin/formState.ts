/**
 * How admin forms report expected problems: a missing field, a duplicate
 * slug, a row the database refuses to delete. Next.js hides the message of
 * an error thrown from a server action in production, so an action stops
 * with fail("…") and the message comes back to the form as a value, which
 * AdminActionForm shows under the button.
 */

export type AdminFormState = { readonly error: string } | null;

/** A server action used with AdminActionForm (bind any leading ids first). */
export type AdminFormAction = (state: AdminFormState, formData: FormData) => Promise<AdminFormState>;

class AdminInputError extends Error {}

/** Stop the action here and show this message on the form. */
export function fail(message: string): never {
  throw new AdminInputError(message);
}

/**
 * Runs the body of an admin action. A fail() becomes the form's message;
 * redirects (thrown by redirect()) and unexpected faults pass through.
 */
export async function runAdminAction(work: () => Promise<void>): Promise<AdminFormState> {
  try {
    await work();
    return null;
  } catch (error) {
    if (error instanceof AdminInputError) return { error: error.message };
    throw error;
  }
}
