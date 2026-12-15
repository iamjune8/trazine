"use client";

import { useEffect } from "react";
import { Icon } from "@/components/ui/Icon";
import { AdminButton } from "@/components/admin/ui/AdminButton";

/**
 * Last resort for unexpected faults in admin pages and actions. Expected
 * problems (a missing field, a duplicate slug) never reach here: actions
 * return them to the form (see lib/admin/formState). In production Next.js
 * hides the real message, so show a reference code the developer can look up
 * in the server logs instead of React's minified error text.
 */
export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-lg flex-col items-center gap-4 py-24 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-admin-danger/10">
        <Icon name="close" size={22} className="text-admin-danger" />
      </div>
      <h1 className="text-xl font-semibold text-admin-text">Something went wrong</h1>
      <p className="whitespace-pre-line text-sm text-admin-text-3">
        {process.env.NODE_ENV === "development"
          ? error.message || "An unexpected error occurred."
          : "This action couldn't finish. Try again; if it keeps happening, send your developer the time and the code below."}
      </p>
      {error.digest ? <p className="font-mono text-xs text-admin-text-3">Code {error.digest}</p> : null}
      <AdminButton onClick={reset} variant="outline">
        Try again
      </AdminButton>
    </div>
  );
}
