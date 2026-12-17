import React, { useState } from 'react';
import { ImagePlus, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import { apiRequest } from '../../services/api';
import type { VehicleItem } from '../../types/rental';
import { formatRupiah, type VehicleCategory } from '../../utils/bookingLogic';

interface AdminFleetPanelProps {
  mode: 'vehicles' | 'pricing';
  vehicles: VehicleItem[];
  onRefresh: () => Promise<void>;
}

const CATEGORIES: VehicleCategory[] = [
  'Toyota Avanza',
  'Toyota Innova Reborn',
  'Toyota Hiace',
  'Isuzu Elf Long',
];

export const AdminFleetPanel: React.FC<AdminFleetPanelProps> = ({
  mode,
  vehicles,
  onRefresh,
}) => {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState('');
  const [category, setCategory] = useState<VehicleCategory>('Toyota Avanza');
  const [transmission, setTransmission] = useState<'Manual' | 'Automatic'>('Automatic');
  const [passengerCapacity, setPassengerCapacity] = useState(7);
  const [year, setYear] = useState(2024);
  const [availabilityStatus, setAvailabilityStatus] = useState<
    'available' | 'rented' | 'maintenance'
  >('available');
  const [isFeatured, setIsFeatured] = useState(false);
  const [description, setDescription] = useState('');
  const [facilitiesText, setFacilitiesText] = useState(
    'AC Double Blower, Audio Bluetooth, USB Charger',
  );

  const [uploadingId, setUploadingId] = useState<number | null>(null);
  const [priceDrafts, setPriceDrafts] = useState<
    Record<
      number,
      {
        basePrice: string;
        withDriverPrice: string;
        selfDrivePrice: string;
        overtimePerHour: string;
        priceNotes: string;
      }
    >
  >({});

  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const openNewForm = () => {
    setEditingId(null);
    setName('');
    setCategory('Toyota Avanza');
    setTransmission('Automatic');
    setPassengerCapacity(7);
    setYear(2024);
    setAvailabilityStatus('available');
    setIsFeatured(false);
    setDescription('');
    setFacilitiesText('AC Double Blower, Audio Bluetooth, USB Charger');
    setShowForm(true);
  };

  const openEditForm = (v: VehicleItem) => {
    setEditingId(v.id);
    setName(v.name);
    setCategory(v.category);
    setTransmission(v.transmission);
    setPassengerCapacity(v.passengerCapacity);
    setYear(v.year);
    setAvailabilityStatus(v.availabilityStatus);
    setIsFeatured(v.isFeatured);
    setDescription(v.description);
    setFacilitiesText(v.facilities.join(', '));
    setShowForm(true);
  };

  const handleSaveVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      const payload = {
        name,
        category,
        transmission,
        passengerCapacity: Number(passengerCapacity),
        year: Number(year),
        availabilityStatus,
        isFeatured,
        description,
        facilities: facilitiesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };

      if (editingId) {
        await apiRequest(
          `/api/admin/vehicles/${editingId}`,
          { method: 'PUT', body: JSON.stringify(payload) },
          true,
        );
        setFeedback({ type: 'ok', text: `Unit ${name} berhasil diperbarui.` });
      } else {
        await apiRequest(
          '/api/admin/vehicles',
          { method: 'POST', body: JSON.stringify(payload) },
          true,
        );
        setFeedback({ type: 'ok', text: `Unit ${name} berhasil ditambahkan.` });
      }
      setShowForm(false);
      await onRefresh();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal menyimpan kendaraan.',
      });
    }
  };

  const handleDeleteVehicle = async (v: VehicleItem) => {
    setFeedback(null);
    try {
      await apiRequest(`/api/admin/vehicles/${v.id}`, { method: 'DELETE' }, true);
      setFeedback({ type: 'ok', text: `Unit ${v.name} dihapus.` });
      await onRefresh();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal menghapus kendaraan.',
      });
    }
  };

  const handleUploadPhotos = async (
    vehicleId: number,
    files: FileList | null,
    setAsMain: boolean,
  ) => {
    if (!files || files.length === 0) return;
    setUploadingId(vehicleId);
    setFeedback(null);
    try {
      const formData = new FormData();
      Array.from(files)
        .slice(0, 6)
        .forEach((f) => formData.append('photos', f));
      formData.append('setAsMain', String(setAsMain));

      await apiRequest(
        `/api/admin/vehicles/${vehicleId}/images`,
        { method: 'POST', body: formData },
        true,
      );
      setFeedback({ type: 'ok', text: 'Foto kendaraan berhasil diunggah.' });
      await onRefresh();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal upload foto.',
      });
    } finally {
      setUploadingId(null);
    }
  };

  const handleDeleteGalleryImage = async (imageId: number) => {
    setFeedback(null);
    try {
      await apiRequest(
        `/api/admin/vehicle-images/${imageId}`,
        { method: 'DELETE' },
        true,
      );
      await onRefresh();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal menghapus foto.',
      });
    }
  };

  const getPriceDraft = (v: VehicleItem) => {
    if (priceDrafts[v.id]) return priceDrafts[v.id];
    return {
      basePrice: v.pricing.basePrice ? String(v.pricing.basePrice) : '',
      withDriverPrice: v.pricing.withDriverPrice ? String(v.pricing.withDriverPrice) : '',
      selfDrivePrice: v.pricing.selfDrivePrice ? String(v.pricing.selfDrivePrice) : '',
      overtimePerHour: v.pricing.overtimePerHour ? String(v.pricing.overtimePerHour) : '',
      priceNotes: v.pricing.priceNotes || '',
    };
  };

  const updatePriceDraft = (
    vehicleId: number,
    field: keyof ReturnType<typeof getPriceDraft>,
    val: string,
    vehicle: VehicleItem,
  ) => {
    const base = getPriceDraft(vehicle);
    setPriceDrafts((prev) => ({
      ...prev,
      [vehicleId]: {
        ...base,
        [field]: val,
      },
    }));
  };

  const handleSavePrice = async (v: VehicleItem) => {
    const draft = getPriceDraft(v);
    setFeedback(null);
    try {
      await apiRequest(
        `/api/admin/vehicles/${v.id}/price`,
        {
          method: 'PUT',
          body: JSON.stringify({
            basePrice: draft.basePrice ? Number(draft.basePrice) : null,
            withDriverPrice: draft.withDriverPrice ? Number(draft.withDriverPrice) : null,
            selfDrivePrice: draft.selfDrivePrice ? Number(draft.selfDrivePrice) : null,
            overtimePerHour: draft.overtimePerHour ? Number(draft.overtimePerHour) : null,
            priceNotes: draft.priceNotes,
          }),
        },
        true,
      );
      setFeedback({ type: 'ok', text: `Harga resmi ${v.name} berhasil disimpan.` });
      await onRefresh();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal menyimpan harga.',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#20252B]">
            {mode === 'pricing' ? 'Manajemen Harga Kendaraan' : 'Manajemen Armada & Galeri Foto'}
          </h2>
          <p className="text-sm text-slate-500">
            {mode === 'pricing'
              ? 'Atur tarif resmi per hari untuk layanan Dengan Sopir dan Lepas Kunci.'
              : 'Tambah, ubah, atur ketersediaan, dan unggah banyak foto kendaraan.'}
          </p>
        </div>

        {mode === 'vehicles' && (
          <button
            type="button"
            onClick={openNewForm}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#008B72] hover:bg-[#00735E] text-white text-sm font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Armada</span>
          </button>
        )}
      </div>

      {feedback && (
        <div
          role="status"
          className={`px-4 py-3 rounded-xl text-sm font-semibold border ${
            feedback.type === 'ok'
              ? 'bg-[#008B72]/10 border-[#008B72]/30 text-[#008B72]'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {showForm && mode === 'vehicles' && (
        <form
          onSubmit={handleSaveVehicle}
          className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#20252B]">
              {editingId ? 'Edit Kendaraan' : 'Tambah Unit Baru'}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="p-2 text-slate-500 hover:text-[#20252B] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Nama Kendaraan
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Toyota Avanza Veloz"
                className="w-full min-h-[42px] px-3 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Kategori</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as VehicleCategory)}
                className="w-full min-h-[42px] px-3 rounded-xl border border-slate-200 text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Transmisi</label>
              <select
                value={transmission}
                onChange={(e) => setTransmission(e.target.value as 'Manual' | 'Automatic')}
                className="w-full min-h-[42px] px-3 rounded-xl border border-slate-200 text-sm"
              >
                <option value="Automatic">Automatic</option>
                <option value="Manual">Manual</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Kapasitas Penumpang
              </label>
              <input
                type="number"
                min={2}
                max={60}
                required
                value={passengerCapacity}
                onChange={(e) => setPassengerCapacity(Number(e.target.value))}
                className="w-full min-h-[42px] px-3 rounded-xl border border-slate-200 text-sm tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Tahun</label>
              <input
                type="number"
                min={2010}
                max={2030}
                required
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="w-full min-h-[42px] px-3 rounded-xl border border-slate-200 text-sm tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Status Ketersediaan
              </label>
              <select
                value={availabilityStatus}
                onChange={(e) =>
                  setAvailabilityStatus(
                    e.target.value as 'available' | 'rented' | 'maintenance',
                  )
                }
                className="w-full min-h-[42px] px-3 rounded-xl border border-slate-200 text-sm"
              >
                <option value="available">Tersedia</option>
                <option value="rented">Sedang Disewa</option>
                <option value="maintenance">Perawatan</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Deskripsi</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Fasilitas (pisahkan dengan koma)
            </label>
            <input
              type="text"
              value={facilitiesText}
              onChange={(e) => setFacilitiesText(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
            />
            <span>Tampilkan sebagai armada unggulan</span>
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#008B72] text-white text-sm font-bold cursor-pointer"
            >
              Simpan Kendaraan
            </button>
          </div>
        </form>
      )}

      {mode === 'pricing' ? (
        <div className="space-y-4">
          {vehicles.map((v) => {
            const draft = getPriceDraft(v);
            return (
              <div
                key={v.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-bold text-[#20252B]">
                      {v.name} <span className="text-xs text-slate-400 font-mono-num">({v.vehicleCode})</span>
                    </h3>
                    <p className="text-xs text-slate-500">
                      Saat ini: Dengan Sopir {formatRupiah(v.pricing.withDriverPrice)} · Lepas Kunci{' '}
                      {formatRupiah(v.pricing.selfDrivePrice)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSavePrice(v)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#008B72] hover:bg-[#00735E] text-white text-xs font-bold cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Simpan Tarif</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Harga Dasar (Rp/hari)
                    </label>
                    <input
                      type="number"
                      min={0}
                      placeholder="Kosong = atur admin"
                      value={draft.basePrice}
                      onChange={(e) =>
                        updatePriceDraft(v.id, 'basePrice', e.target.value, v)
                      }
                      className="w-full min-h-[40px] px-3 rounded-xl border border-slate-200 text-sm font-mono-num"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Dengan Sopir (Rp/hari)
                    </label>
                    <input
                      type="number"
                      min={0}
                      placeholder="Tarif dengan sopir"
                      value={draft.withDriverPrice}
                      onChange={(e) =>
                        updatePriceDraft(v.id, 'withDriverPrice', e.target.value, v)
                      }
                      className="w-full min-h-[40px] px-3 rounded-xl border border-slate-200 text-sm font-mono-num"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Lepas Kunci (Rp/hari)
                    </label>
                    <input
                      type="number"
                      min={0}
                      placeholder="Tarif lepas kunci"
                      value={draft.selfDrivePrice}
                      onChange={(e) =>
                        updatePriceDraft(v.id, 'selfDrivePrice', e.target.value, v)
                      }
                      className="w-full min-h-[40px] px-3 rounded-xl border border-slate-200 text-sm font-mono-num"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Overtime / Jam (Rp)
                    </label>
                    <input
                      type="number"
                      min={0}
                      placeholder="Opsional"
                      value={draft.overtimePerHour}
                      onChange={(e) =>
                        updatePriceDraft(v.id, 'overtimePerHour', e.target.value, v)
                      }
                      className="w-full min-h-[40px] px-3 rounded-xl border border-slate-200 text-sm font-mono-num"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Catatan Tarif
                    </label>
                    <input
                      type="text"
                      placeholder="Termasuk BBM / area Malang"
                      value={draft.priceNotes}
                      onChange={(e) =>
                        updatePriceDraft(v.id, 'priceNotes', e.target.value, v)
                      }
                      className="w-full min-h-[40px] px-3 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {vehicles.map((v) => (
            <div
              key={v.id}
              className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4"
            >
              <div className="flex items-start gap-4">
                <img
                  src={v.mainImage}
                  alt={v.name}
                  className="w-28 h-20 object-contain bg-[#F6F8F9] rounded-xl border border-slate-100 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-[#20252B] truncate">{v.name}</h3>
                    <span className="text-xs font-semibold text-[#008B72] shrink-0">
                      {v.availabilityStatus}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {v.category} · {v.year} · {v.transmission} · {v.passengerCapacity} Kursi
                  </p>
                  <div className="flex items-center gap-2 mt-3">
                    <button
                      type="button"
                      onClick={() => openEditForm(v)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteVehicle(v)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Multi-photo Upload & Gallery */}
              <div className="pt-3 border-t border-slate-100 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-600">
                    Galeri Foto ({v.gallery.length})
                  </span>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-[#20252B] cursor-pointer">
                    <ImagePlus className="w-3.5 h-3.5 text-[#008B72]" />
                    <span>
                      {uploadingId === v.id ? 'Mengunggah...' : 'Upload Banyak Foto'}
                    </span>
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp"
                      className="sr-only"
                      disabled={uploadingId === v.id}
                      onChange={(e) => handleUploadPhotos(v.id, e.target.files, false)}
                    />
                  </label>
                </div>

                {v.gallery.length > 0 && (
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {v.gallery.map((img) => (
                      <div key={img.id} className="relative group shrink-0">
                        <img
                          src={img.imageUrl}
                          alt={img.caption || v.name}
                          className="w-16 h-12 object-contain bg-[#F6F8F9] rounded-lg border border-slate-200"
                        />
                        <button
                          type="button"
                          aria-label="Hapus foto"
                          onClick={() => handleDeleteGalleryImage(img.id)}
                          className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
