import React from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Forbidden() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-6">
      <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-8 shadow-sm text-center">
        <div className="text-6xl font-bold text-red-500">403</div>

        <h1 className="mt-3 text-2xl font-semibold">Access denied</h1>
        <p className="mt-2 text-muted-foreground">
          You don’t have permission to view this page.
        </p>

        <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => navigate(-1)}
            className="px-4 py-2 rounded-lg border border-border hover:bg-muted transition"
          >
            Go back
          </button>

          <Link
            to="/"
            className="px-4 py-2 rounded-lg bg-[var(--primary0)] text-[var(--primary0-foreground)] hover:opacity-90 transition"
          >
            Go home
          </Link>
        </div>

        <div className="mt-5 text-xs text-muted-foreground">
          If you think this is a mistake, sign in with another account or contact support.
        </div>
      </div>
    </div>
  );
}
