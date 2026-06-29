"use client";

import { useState } from "react";
import { createUser } from "./actions";

export default function UserForm() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const res = await createUser(formData);

    if (res?.error) {
      setError(res.error);
    } else {
      (e.target as HTMLFormElement).reset();
    }
    setLoading(false);
  }

  return (
    <form onSubmit={handleSubmit} className="form-group">
      {error && <div className="form-error p-2 bg-red-900/30 rounded">{error}</div>}
      
      <div>
        <label className="form-label">Nama Kantor Imigrasi</label>
        <input name="officeName" required type="text" className="form-input mt-1" placeholder="Kanim Jakarta Selatan" />
      </div>
      <div className="mt-4">
        <label className="form-label">Username</label>
        <input name="username" required type="text" className="form-input mt-1" placeholder="kanim_jaksel" />
      </div>
      <div className="mt-4 mb-6">
        <label className="form-label">Password</label>
        <input name="password" required type="password" className="form-input mt-1" />
      </div>
      <button type="submit" className="btn btn-primary w-full" disabled={loading}>
        {loading ? "Menyimpan..." : "Simpan User"}
      </button>
    </form>
  );
}
