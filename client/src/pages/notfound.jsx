import React from "react";
import { Link, useNavigate } from "react-router-dom";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-6">
      <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-8 shadow-sm text-center">
        <div className="text-6xl font-bold text-primary">404</div>

        <h1 className="mt-3 text-2xl font-semibold">Page not found</h1>
        <p className="mt-2 text-muted-foreground">
          The page you’re looking for doesn’t exist or was moved.
        </p>

        <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => navigate(-1)}
            className=" px-4 py-2 rounded-2 border border-primary hover:bg-primary hover:text-white transition"
          >
            Go back
          </button>
          <button
            onClick={() => navigate("/")}
            className="px-4 py-2 rounded-2 border  border-primary hover:bg-primary hover:text-white transition"
          >
            Go home
          </button>

        </div>
      </div>
    </div>
  );
}
