"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createRequest, updateRequest } from "@/app/dashboard/requests/actions";

type Evidence = {
  id?: number;
  type: string;
  modelName: string;
  color: string;
  imei1: string;
  imei2: string;
  condition: string;
  completeness: string;
  existingPhotoUrl?: string;
  photoFile?: File | null;
};

type InitialData = {
  id: number;
  date: string;
  email: string;
  phone: string;
  picName: string;
  caseName: string;
  requestedData: string;
  evidences: Evidence[];
};

export default function RequestForm({ initialData }: { initialData?: InitialData }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  const [date, setDate] = useState(initialData?.date.split("T")[0] || "");
  const [email, setEmail] = useState(initialData?.email || "");
  const [phone, setPhone] = useState(initialData?.phone || "");
  const [picName, setPicName] = useState(initialData?.picName || "");
  const [caseName, setCaseName] = useState(initialData?.caseName || "");
  const [requestedData, setRequestedData] = useState(initialData?.requestedData || "");
  const [letterFile, setLetterFile] = useState<File | null>(null);

  const [evidences, setEvidences] = useState<Evidence[]>(
    initialData?.evidences || [
      { type: "Handphone", modelName: "", color: "", imei1: "", imei2: "", condition: "", completeness: "", photoFile: null }
    ]
  );

  const addEvidence = () => {
    setEvidences([
      ...evidences,
      { type: "Handphone", modelName: "", color: "", imei1: "", imei2: "", condition: "", completeness: "", photoFile: null }
    ]);
  };

  const updateEvidence = (index: number, field: keyof Evidence, value: any) => {
    const newEvs = [...evidences];
    newEvs[index] = { ...newEvs[index], [field]: value };
    // Clear IMEI if type is not Handphone or Tablet
    if (field === "type" && value !== "Handphone" && value !== "Tablet") {
      newEvs[index].imei1 = "";
      newEvs[index].imei2 = "";
    }
    setEvidences(newEvs);
  };

  const removeEvidence = (index: number) => {
    if (evidences.length > 1) {
      setEvidences(evidences.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (!initialData && !letterFile) {
      setError("Surat permintaan wajib diupload");
      setLoading(false);
      return;
    }
    if (letterFile && letterFile.size > 2 * 1024 * 1024) {
      setError("Ukuran surat maksimal 2MB");
      setLoading(false);
      return;
    }

    const formData = new FormData();
    if (letterFile) formData.append("letterFile", letterFile);

    const dataObj = {
      date, email, phone, picName, caseName, requestedData,
      evidences: evidences.map(ev => ({
        type: ev.type,
        modelName: ev.modelName,
        color: ev.color,
        imei1: ev.imei1,
        imei2: ev.imei2,
        condition: ev.condition,
        completeness: ev.completeness,
        existingPhotoUrl: ev.existingPhotoUrl
      }))
    };

    formData.append("data", JSON.stringify(dataObj));

    for (let i = 0; i < evidences.length; i++) {
      const ev = evidences[i];
      if (!initialData && !ev.photoFile && !ev.existingPhotoUrl) {
        setError(`Foto barang bukti ${i + 1} wajib diupload`);
        setLoading(false); return;
      }
      if (ev.photoFile) {
        if (ev.photoFile.size > 2 * 1024 * 1024) {
          setError(`Ukuran foto barang bukti ${i + 1} maksimal 2MB`);
          setLoading(false); return;
        }
        formData.append(`evidencePhoto_${i}`, ev.photoFile);
      }
    }

    try {
      const res = initialData 
        ? await updateRequest(initialData.id, formData)
        : await createRequest(formData);

      if (res.error) {
        setError(res.error);
      } else {
        router.push("/dashboard/requests");
        router.refresh();
      }
    } catch (err) {
      setError("Terjadi kesalahan sistem");
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="glass-card p-6">
      {error && <div className="form-error p-3 bg-red-900/30 rounded mb-4 text-base">{error}</div>}
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="form-group">
          <label className="form-label">Tanggal Permintaan</label>
          <input type="date" required value={date} onChange={e => setDate(e.target.value)} className="form-input" />
        </div>
        <div className="form-group">
          <label className="form-label">Email</label>
          <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="form-input" />
        </div>
        <div className="form-group">
          <label className="form-label">Nomor HP</label>
          <input type="tel" required value={phone} onChange={e => setPhone(e.target.value)} className="form-input" />
        </div>
        <div className="form-group">
          <label className="form-label">Nama PIC</label>
          <input type="text" required value={picName} onChange={e => setPicName(e.target.value)} className="form-input" />
        </div>
        <div className="form-group md:col-span-2">
          <label className="form-label">Nama Kasus</label>
          <input type="text" required value={caseName} onChange={e => setCaseName(e.target.value)} className="form-input" />
        </div>
        <div className="form-group md:col-span-2">
          <label className="form-label">Data yang Diminta</label>
          <textarea required rows={3} value={requestedData} onChange={e => setRequestedData(e.target.value)} className="form-textarea" />
        </div>
        <div className="form-group md:col-span-2">
          <label className="form-label">Upload Surat Permintaan (Max 2MB)</label>
          {initialData && <div className="text-sm text-gray-400 mb-2">Biarkan kosong jika tidak ingin mengubah surat.</div>}
          <input type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" onChange={e => setLetterFile(e.target.files?.[0] || null)} className="form-input" />
        </div>
      </div>

      <hr className="border-t border-white/10 my-8" />
      <h3 className="text-xl mb-4 font-bold text-primary">Data Barang Bukti</h3>

      {evidences.map((ev, index) => {
        const showImei = ev.type === "Handphone" || ev.type === "Tablet";
        
        return (
          <div key={index} className="glass-panel p-4 mb-4 relative">
            {evidences.length > 1 && (
              <button type="button" onClick={() => removeEvidence(index)} className="absolute top-4 right-4 text-red-400 hover:text-red-300">Hapus</button>
            )}
            <h4 className="font-semibold mb-4">Barang Bukti #{index + 1}</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="form-group">
                <label className="form-label">Jenis Barang</label>
                <select required value={ev.type} onChange={e => updateEvidence(index, "type", e.target.value)} className="form-select">
                  <option value="Handphone">Handphone</option>
                  <option value="Tablet">Tablet</option>
                  <option value="Laptop">Laptop</option>
                  <option value="Harddisk">Harddisk</option>
                  <option value="Flashdisk">Flashdisk</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Model Name</label>
                <input type="text" required value={ev.modelName} onChange={e => updateEvidence(index, "modelName", e.target.value)} className="form-input" />
              </div>
              <div className="form-group">
                <label className="form-label">Warna</label>
                <input type="text" required value={ev.color} onChange={e => updateEvidence(index, "color", e.target.value)} className="form-input" />
              </div>
              {showImei && (
                <>
                  <div className="form-group">
                    <label className="form-label">Nomor IMEI1</label>
                    <input type="text" value={ev.imei1} onChange={e => updateEvidence(index, "imei1", e.target.value)} className="form-input" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Nomor IMEI2</label>
                    <input type="text" value={ev.imei2} onChange={e => updateEvidence(index, "imei2", e.target.value)} className="form-input" />
                  </div>
                </>
              )}
              <div className="form-group">
                <label className="form-label">Kondisi Barang</label>
                <input type="text" required value={ev.condition} onChange={e => updateEvidence(index, "condition", e.target.value)} className="form-input" />
              </div>
              <div className="form-group">
                <label className="form-label">Kelengkapan Barang</label>
                <input type="text" required value={ev.completeness} onChange={e => updateEvidence(index, "completeness", e.target.value)} className="form-input" />
              </div>
              <div className="form-group md:col-span-2">
                <label className="form-label">Upload Foto Barang (Max 2MB)</label>
                {ev.existingPhotoUrl && <div className="text-sm text-gray-400 mb-2">Biarkan kosong jika tidak ingin mengubah foto.</div>}
                <input type="file" accept="image/*" onChange={e => updateEvidence(index, "photoFile", e.target.files?.[0] || null)} className="form-input" />
              </div>
            </div>
          </div>
        );
      })}

      <button type="button" onClick={addEvidence} className="btn btn-secondary mb-8">+ Tambah Barang Bukti</button>

      <div className="flex justify-end gap-4">
        <button type="button" onClick={() => router.back()} className="btn btn-secondary">Batal</button>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? "Menyimpan..." : "Simpan Permintaan"}
        </button>
      </div>
    </form>
  );
}
