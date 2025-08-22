import React, { useRef, useState } from "react";

interface Ad {
  id: string;
  title: string;
  description: string;
  fileUrl: string; // blob or data URL
  scheduledTime: string; // ISO string
  createdAt: string; // ISO string
  playedAt?: string;
}

interface AdManagerModalProps {
  open: boolean;
  onClose: () => void;
  ads: Ad[];
  onAdsChange: (next: Ad[]) => void;
}

export default function AdManagerModal({ open, onClose, ads, onAdsChange }: AdManagerModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!fileInputRef.current?.files?.[0]) return;
    const file = fileInputRef.current.files[0];
    // Convert to data URL for in-memory storage
    const reader = new FileReader();
    reader.onload = () => {
      const fileUrl = reader.result as string;
      const newAd: Ad = {
        id: `${Date.now()}`,
        title,
        description,
        fileUrl,
        scheduledTime,
        createdAt: new Date().toISOString(),
      };
      onAdsChange([newAd, ...ads]);
      setTitle("");
      setDescription("");
      setScheduledTime("");
      if (fileInputRef.current) fileInputRef.current.value = "";
    };
    reader.readAsDataURL(file);
  }

  function deleteAd(id: string) {
    const next = ads.filter((ad) => ad.id !== id);
    onAdsChange(next);
  }

  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-40">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6 relative">
        <h2 className="text-lg font-bold mb-4">Gestión de Anuncios</h2>
        <button
          className="absolute top-3 right-3 text-gray-500 hover:text-gray-900 text-2xl font-bold"
          onClick={onClose}
        >
          ×
        </button>
        <form onSubmit={handleSubmit} className="space-y-4 mb-6">
          <input
            ref={fileInputRef}
            type="file"
            accept=".mp3,audio/*"
            required
            className="block w-full border p-2 rounded"
          />
          <input
            type="text"
            placeholder="Título"
            value={title}
            onChange={e => setTitle(e.target.value)}
            required
            className="block w-full border p-2 rounded"
          />
          <textarea
            placeholder="Descripción"
            value={description}
            onChange={e => setDescription(e.target.value)}
            className="block w-full border p-2 rounded"
            required
          />
          <input
            type="datetime-local"
            value={scheduledTime}
            onChange={e => setScheduledTime(e.target.value)}
            required
            className="block w-full border p-2 rounded"
          />
          <button
            type="submit"
            className="w-full bg-blue-600 text-white rounded px-4 py-2 font-medium hover:bg-blue-700 transition"
          >
            Subir anuncio
          </button>
        </form>

        <h3 className="text-md font-semibold mb-2 mt-2">Anuncios programados</h3>
        <ul className="space-y-4 max-h-40 overflow-auto">
          {ads.length === 0 && (
            <li className="text-gray-400 text-center">Sin anuncios.</li>
          )}
          {ads.map((ad) => (
            <li key={ad.id} className="rounded bg-gray-50 shadow p-2 flex items-center gap-3">
              <audio src={ad.fileUrl} controls className="h-8" preload="none" />
              <div className="flex-1">
                <div className="font-semibold">{ad.title}</div>
                <div className="text-xs text-gray-500">{ad.description}</div>
                <div className="text-xs text-gray-500">
                  {new Date(ad.scheduledTime).toLocaleString()}
                  {ad.playedAt && (
                    <span className="ml-2 px-2 py-0.5 bg-green-200 text-green-900 rounded text-[10px]">Reproducido</span>
                  )}
                </div>
              </div>
              <button
                className="text-red-600 font-bold text-xl px-2"
                onClick={() => deleteAd(ad.id)}
                title="Eliminar"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
