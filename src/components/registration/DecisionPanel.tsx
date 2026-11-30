"use client";

import { useState } from "react";
import { btn, ui } from "./classes";

interface Props {
  onApprove: (note?: string) => void | Promise<void>;
  onReject: (note: string) => void | Promise<void>;
  disabled?: boolean;
}

export function DecisionPanel({ onApprove, onReject, disabled }: Props) {
  const [note, setNote] = useState("");
  const [error, setError] = useState<string>();

  const reject = () => {
    if (!note.trim()) return setError("Enter a reason for rejecting this application.");
    setError(undefined);
    onReject(note.trim());
  };

  return (
    <section className={ui.card}>
      <h2 className="mb-4 mt-0 text-xl font-extrabold">Decision</h2>
      <label className={`${ui.label} mb-4`}>
        Note for MSME
        <textarea
          rows={4}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Required when rejecting"
          aria-invalid={!!error}
          className={ui.field}
        />
        {error && <span className={ui.error}>{error}</span>}
      </label>
      <div className="flex flex-wrap gap-3">
        <button disabled={disabled} onClick={() => onApprove(note.trim() || undefined)} className={btn("teal")}>
          Approve
        </button>
        <button disabled={disabled} onClick={reject} className={btn("danger")}>
          Reject
        </button>
      </div>
    </section>
  );
}
