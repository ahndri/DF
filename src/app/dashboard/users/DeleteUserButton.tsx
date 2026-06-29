"use client";

import { useState } from "react";
import { deleteUser } from "./actions";

export default function DeleteUserButton({ userId }: { userId: number }) {
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    if (!confirm("Yakin ingin menghapus user ini?")) return;
    setLoading(true);
    await deleteUser(userId);
    setLoading(false);
  }

  return (
    <button 
      onClick={handleDelete} 
      disabled={loading}
      className="btn btn-danger py-1 px-3 text-xs"
    >
      {loading ? "Menghapus..." : "Hapus"}
    </button>
  );
}
