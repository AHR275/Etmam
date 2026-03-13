import { useState } from "react";
import {SERVER_URL} from "../middleware/config.js"

export default function MutemInput() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setResult(null);

    if (!text.trim()) {
      setError("Please enter a task request.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${SERVER_URL}/mutem/from-text`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          // Replace with your real auth flow
          "x-user-id": "YOUR_USER_UUID",
        },
         
        credentials: "include",
        body: JSON.stringify({
          text,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.ok) {
        throw new Error(data.error || "Failed to create tasks.");
      }

      setResult(data);
      setText("");
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-2xl rounded-2xl border p-4 shadow-sm bg-white">
      <h2 className="text-xl font-semibold mb-2">Create tasks with Mutem</h2>
      <p className="text-sm text-gray-600 mb-4">
        Example: “Tomorrow at 8pm pay rent and email landlord, and every Monday
        go to the gym at 7am.”
      </p>

      <form onSubmit={handleSubmit} className="space-y-3">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={5}
          placeholder="Type your task request..."
          className="w-full rounded-xl border p-3 outline-none focus:ring"
        />

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl px-4 py-2 bg-black text-white disabled:opacity-60"
          >
            {loading ? "Creating..." : "Create tasks"}
          </button>

          <button
            type="button"
            onClick={() =>
              setText(
                "Tomorrow at 8pm pay rent and email landlord, and every Monday and Wednesday go to the gym at 7am"
              )
            }
            className="rounded-xl px-4 py-2 border"
          >
            Fill example
          </button>
        </div>
      </form>

      {error ? (
        <div className="mt-4 rounded-xl border border-red-300 bg-red-50 p-3 text-red-700">
          {error}
        </div>
      ) : null}

      {result?.tasks?.length ? (
        <div className="mt-5 space-y-3">
          <h3 className="font-semibold">
            Created {result.created_count} task
            {result.created_count > 1 ? "s" : ""}
          </h3>

          {result.tasks.map((task) => (
            <div key={task.id} className="rounded-xl border p-3">
              <div className="font-medium">{task.title}</div>

              <div className="mt-1 text-sm text-gray-600">
                Type: {task.type}
              </div>

              {task.due_at ? (
                <div className="text-sm text-gray-600">
                  Due: {new Date(task.due_at).toLocaleString()}
                </div>
              ) : null}

              {task.recurrence_frequency ? (
                <div className="text-sm text-gray-600">
                  Recurs: every {task.recurrence_interval}{" "}
                  {task.recurrence_frequency}
                </div>
              ) : null}

              {task.description ? (
                <div className="mt-2 text-sm">{task.description}</div>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}