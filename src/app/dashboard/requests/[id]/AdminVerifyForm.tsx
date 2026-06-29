"use client";

import { useState } from "react";
import { verifyRequest } from "../actions";

export default function AdminVerifyForm({ requestId }: { requestId: number }) {
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  const handleVerify = async (status: string) => {
    if (status === "REJECTED" && !note) {
      alert("Catatan wajib diisi jika Perlu Perbaikan");
      return;
    }
    
    setLoading(true);
    await verifyRequest(requestId, status, note);
    setLoading(false);
  };

  return (
    <div className="glass-panel p-6">
      <div className="form-group mb-6">
        <label className="form-label">Catatan Hasil Verifikasi (Wajib jika Perlu Perbaikan)</label>
        <textarea 
          rows={3} 
          value={note} 
          onChange={e => setNote(e.target.value)} 
          className="form-textarea"
          placeholder="Misal: Surat belum ditandatangani kepala kanim, foto barang bukti kurang jelas."
        />
      </div>
      <div className="flex gap-4">
        <button 
          onClick={() => handleVerify("APPROVED")} 
          disabled={loading}
          className="btn btn-primary bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/30"
        >
          {loading ? "Menyimpan..." : "Setujui Permintaan"}
        </button>
        <button 
          onClick={() => handleVerify("REJECTED")} 
          disabled={loading}
          className="btn btn-danger"
        >
          {loading ? "Menyimpan..." : "Perlu Perbaikan"}
        </button>
      </div>
    </div>
  );
}
