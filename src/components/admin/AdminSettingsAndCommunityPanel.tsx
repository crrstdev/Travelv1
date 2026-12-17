import React, { useEffect, useState } from 'react';
import { Plus, Save, Star, Trash2, UserPlus } from 'lucide-react';
import { apiRequest } from '../../services/api';
import type {
  AdminLogItem,
  AdminUser,
  CustomerItem,
  SiteSettings,
  TestimonialItem,
} from '../../types/rental';

interface AdminSettingsAndCommunityPanelProps {
  mode: 'customers' | 'testimonials' | 'settings' | 'users';
  currentUser: AdminUser;
  customers: CustomerItem[];
  testimonials: TestimonialItem[];
  settings: SiteSettings;
  onRefresh: () => Promise<void>;
}

export const AdminSettingsAndCommunityPanel: React.FC<
  AdminSettingsAndCommunityPanelProps
> = ({
  mode,
  currentUser,
  customers,
  testimonials,
  settings,
  onRefresh,
}) => {
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null,
  );

  // Testimonial form state
  const [tName, setTName] = useState('');
  const [tRole, setTRole] = useState('');
  const [tVehicle, setTVehicle] = useState('Toyota Innova Reborn');
  const [tRating, setTRating] = useState(5);
  const [tQuote, setTQuote] = useState('');

  // Settings form state
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings>(settings);

  // Superadmin user management & logs
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [adminLogs, setAdminLogs] = useState<AdminLogItem[]>([]);
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [newAdminRole, setNewAdminRole] = useState<'admin' | 'superadmin'>('admin');

  useEffect(() => {
    setSettingsDraft(settings);
  }, [settings]);

  useEffect(() => {
    if (mode === 'users') {
      if (currentUser.role === 'superadmin') {
        apiRequest<{ users: AdminUser[] }>('/api/admin/users', {}, true)
          .then((res) => setAdminUsers(res.users))
          .catch(() => {});
      }
      apiRequest<{ logs: AdminLogItem[] }>('/api/admin/logs', {}, true)
        .then((res) => setAdminLogs(res.logs))
        .catch(() => {});
    }
  }, [mode, currentUser.role]);

  const handleAddTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      await apiRequest(
        '/api/admin/testimonials',
        {
          method: 'POST',
          body: JSON.stringify({
            customerName: tName,
            customerRole: tRole,
            vehicleUsed: tVehicle,
            rating: tRating,
            quote: tQuote,
            isPublished: true,
          }),
        },
        true,
      );
      setTName('');
      setTRole('');
      setTQuote('');
      setFeedback({ type: 'ok', text: 'Testimoni berhasil ditambahkan.' });
      await onRefresh();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal menambah testimoni.',
      });
    }
  };

  const handleToggleTestimonial = async (t: TestimonialItem) => {
    await apiRequest(
      `/api/admin/testimonials/${t.id}`,
      {
        method: 'PUT',
        body: JSON.stringify({
          customerName: t.customerName,
          customerRole: t.customerRole,
          rating: t.rating,
          quote: t.quote,
          vehicleUsed: t.vehicleUsed,
          isPublished: !t.isPublished,
        }),
      },
      true,
    );
    await onRefresh();
  };

  const handleDeleteTestimonial = async (id: number) => {
    await apiRequest(`/api/admin/testimonials/${id}`, { method: 'DELETE' }, true);
    await onRefresh();
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      await apiRequest(
        '/api/admin/settings',
        {
          method: 'PUT',
          body: JSON.stringify({ settings: settingsDraft }),
        },
        true,
      );
      setFeedback({
        type: 'ok',
        text: 'Pengaturan WhatsApp, Alamat Malang Kota, dan SEO berhasil disimpan.',
      });
      await onRefresh();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal menyimpan pengaturan.',
      });
    }
  };

  const handleCreateAdminUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      await apiRequest(
        '/api/admin/users',
        {
          method: 'POST',
          body: JSON.stringify({
            name: newAdminName,
            email: newAdminEmail,
            password: newAdminPassword,
            role: newAdminRole,
          }),
        },
        true,
      );
      setNewAdminName('');
      setNewAdminEmail('');
      setNewAdminPassword('');
      setFeedback({ type: 'ok', text: 'Akun admin baru berhasil dibuat.' });
      const res = await apiRequest<{ users: AdminUser[] }>('/api/admin/users', {}, true);
      setAdminUsers(res.users);
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal menambah akun admin.',
      });
    }
  };

  const handleToggleUser = async (userId: number) => {
    try {
      await apiRequest(`/api/admin/users/${userId}/toggle`, { method: 'PATCH' }, true);
      const res = await apiRequest<{ users: AdminUser[] }>('/api/admin/users', {}, true);
      setAdminUsers(res.users);
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal mengubah status akun.',
      });
    }
  };

  if (mode === 'customers') {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-extrabold text-[#20252B]">Data Pelanggan</h2>
          <p className="text-sm text-slate-500">
            Riwayat pelanggan yang pernah mengajukan permintaan booking armada.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs text-slate-600">
                <th className="p-3.5 font-bold">Nama Pelanggan</th>
                <th className="p-3.5 font-bold">WhatsApp / Telepon</th>
                <th className="p-3.5 font-bold">Email</th>
                <th className="p-3.5 font-bold text-right">Total Booking</th>
                <th className="p-3.5 font-bold text-right">Terkonfirmasi</th>
              </tr>
            </thead>
            <tbody>
              {customers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-500">
                    Belum ada data pelanggan tercatat.
                  </td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr key={c.id} className="border-b border-slate-100">
                    <td className="p-3.5 font-semibold text-[#20252B]">{c.fullName}</td>
                    <td className="p-3.5 font-mono-num text-slate-700">{c.phone}</td>
                    <td className="p-3.5 text-slate-500">{c.email || '-'}</td>
                    <td className="p-3.5 text-right font-mono-num font-bold">{c.totalBookings}</td>
                    <td className="p-3.5 text-right font-mono-num font-bold text-[#008B72]">
                      {c.confirmedBookings}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (mode === 'testimonials') {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-extrabold text-[#20252B]">Manajemen Testimoni</h2>
          <p className="text-sm text-slate-500">
            Kelola ulasan pelanggan yang ditampilkan di halaman utama website.
          </p>
        </div>

        {feedback && (
          <div
            className={`px-4 py-3 rounded-xl text-sm font-semibold border ${
              feedback.type === 'ok'
                ? 'bg-[#008B72]/10 border-[#008B72]/30 text-[#008B72]'
                : 'bg-red-50 border-red-200 text-red-700'
            }`}
          >
            {feedback.text}
          </div>
        )}

        <form
          onSubmit={handleAddTestimonial}
          className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4"
        >
          <h3 className="text-sm font-bold text-[#20252B]">Tambah Testimoni Baru</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              type="text"
              required
              placeholder="Nama Pelanggan"
              value={tName}
              onChange={(e) => setTName(e.target.value)}
              className="min-h-[42px] px-3 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Kota / Perjalanan (cth: Wisata Batu)"
              value={tRole}
              onChange={(e) => setTRole(e.target.value)}
              className="min-h-[42px] px-3 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              placeholder="Unit Kendaraan"
              value={tVehicle}
              onChange={(e) => setTVehicle(e.target.value)}
              className="min-h-[42px] px-3 rounded-xl border border-slate-200 text-sm"
            />
            <select
              value={tRating}
              onChange={(e) => setTRating(Number(e.target.value))}
              className="min-h-[42px] px-3 rounded-xl border border-slate-200 text-sm"
            >
              <option value={5}>5 Bintang</option>
              <option value={4}>4 Bintang</option>
              <option value={3}>3 Bintang</option>
            </select>
          </div>
          <textarea
            rows={2}
            required
            placeholder="Isi testimoni pelanggan..."
            value={tQuote}
            onChange={(e) => setTQuote(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#008B72] text-white text-xs font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Testimoni</span>
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {testimonials.map((t) => (
            <div
              key={t.id}
              className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[#20252B]">{t.customerName}</span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#FFA500]">
                    <Star className="w-3.5 h-3.5 fill-[#FFA500]" />
                    {t.rating}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  {t.customerRole} · {t.vehicleUsed}
                </p>
                <p className="text-sm text-slate-700">“{t.quote}”</p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => handleToggleTestimonial(t)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    t.isPublished
                      ? 'bg-[#008B72]/10 text-[#008B72]'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {t.isPublished ? 'Ditampilkan' : 'Disembunyikan'}
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteTestimonial(t.id)}
                  className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                  aria-label="Hapus testimoni"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (mode === 'users') {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-extrabold text-[#20252B]">
            Manajemen Admin & Audit Log
          </h2>
          <p className="text-sm text-slate-500">
            Kelola hak akses Superadmin/Admin serta pantau riwayat perubahan sistem.
          </p>
        </div>

        {feedback && (
          <div
            className={`px-4 py-3 rounded-xl text-sm font-semibold border ${
              feedback.type === 'ok'
                ? 'bg-[#008B72]/10 border-[#008B72]/30 text-[#008B72]'
                : 'bg-red-50 border-red-200 text-red-700'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {currentUser.role === 'superadmin' && (
          <>
            <form
              onSubmit={handleCreateAdminUser}
              className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4"
            >
              <h3 className="text-sm font-bold text-[#20252B]">Tambah Akun Admin Baru</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Nama Admin"
                  value={newAdminName}
                  onChange={(e) => setNewAdminName(e.target.value)}
                  className="min-h-[42px] px-3 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  type="email"
                  required
                  placeholder="Email Admin"
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  className="min-h-[42px] px-3 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  type="password"
                  required
                  minLength={8}
                  placeholder="Password (min. 8 karakter)"
                  value={newAdminPassword}
                  onChange={(e) => setNewAdminPassword(e.target.value)}
                  className="min-h-[42px] px-3 rounded-xl border border-slate-200 text-sm"
                />
                <select
                  value={newAdminRole}
                  onChange={(e) =>
                    setNewAdminRole(e.target.value as 'admin' | 'superadmin')
                  }
                  className="min-h-[42px] px-3 rounded-xl border border-slate-200 text-sm"
                >
                  <option value="admin">Role: Admin</option>
                  <option value="superadmin">Role: Superadmin</option>
                </select>
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#008B72] text-white text-xs font-bold cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>Buat Akun Admin</span>
              </button>
            </form>

            <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs text-slate-600">
                    <th className="p-3.5 font-bold">Nama</th>
                    <th className="p-3.5 font-bold">Email</th>
                    <th className="p-3.5 font-bold">Role</th>
                    <th className="p-3.5 font-bold">Status</th>
                    <th className="p-3.5 font-bold text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {adminUsers.map((u) => (
                    <tr key={u.id} className="border-b border-slate-100">
                      <td className="p-3.5 font-semibold text-[#20252B]">{u.name}</td>
                      <td className="p-3.5 text-slate-600">{u.email}</td>
                      <td className="p-3.5 font-mono-num text-xs uppercase">{u.role}</td>
                      <td className="p-3.5 text-xs font-semibold">
                        {u.isActive ? 'Aktif' : 'Nonaktif'}
                      </td>
                      <td className="p-3.5 text-right">
                        {u.id !== currentUser.id && (
                          <button
                            type="button"
                            onClick={() => handleToggleUser(u.id)}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold cursor-pointer"
                          >
                            {u.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto">
          <div className="p-4 border-b border-slate-100">
            <h3 className="text-sm font-bold text-[#20252B]">Log Aktivitas Admin Terbaru</h3>
          </div>
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="p-3 font-bold">Waktu</th>
                <th className="p-3 font-bold">Admin</th>
                <th className="p-3 font-bold">Aksi</th>
                <th className="p-3 font-bold">Detail</th>
              </tr>
            </thead>
            <tbody>
              {adminLogs.map((log) => (
                <tr key={log.id} className="border-b border-slate-100">
                  <td className="p-3 font-mono-num text-slate-500">{log.created_at}</td>
                  <td className="p-3 font-semibold text-[#20252B]">
                    {log.user_email || '-'}
                  </td>
                  <td className="p-3 font-mono-num">{log.action}</td>
                  <td className="p-3 text-slate-600">{log.details || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // Settings mode: WhatsApp, Address, SEO
  return (
    <form onSubmit={handleSaveSettings} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#20252B]">
            Pengaturan WhatsApp, Alamat & SEO
          </h2>
          <p className="text-sm text-slate-500">
            Atur nomor WhatsApp tujuan booking, alamat kantor resmi Malang Kota, koordinat peta,
            dan metadata SEO.
          </p>
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#008B72] hover:bg-[#00735E] text-white text-sm font-bold cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>Simpan Semua Pengaturan</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`px-4 py-3 rounded-xl text-sm font-semibold border ${
            feedback.type === 'ok'
              ? 'bg-[#008B72]/10 border-[#008B72]/30 text-[#008B72]'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* WhatsApp Section */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <h3 className="text-base font-bold text-[#20252B]">1. Pengaturan WhatsApp Booking</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Nomor WhatsApp Tujuan (Format 62...)
            </label>
            <input
              type="text"
              value={settingsDraft.whatsapp_number || ''}
              onChange={(e) =>
                setSettingsDraft({ ...settingsDraft, whatsapp_number: e.target.value })
              }
              className="w-full min-h-[42px] px-3 rounded-xl border border-slate-200 text-sm font-mono-num"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Format Tampilan Nomor
            </label>
            <input
              type="text"
              value={settingsDraft.whatsapp_display || ''}
              onChange={(e) =>
                setSettingsDraft({ ...settingsDraft, whatsapp_display: e.target.value })
              }
              className="w-full min-h-[42px] px-3 rounded-xl border border-slate-200 text-sm font-mono-num"
            />
          </div>
        </div>
      </div>

      {/* Address & Location Section */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <h3 className="text-base font-bold text-[#20252B]">
          2. Pengaturan Alamat & Peta Malang Kota
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Kota Operasional
            </label>
            <input
              type="text"
              value={settingsDraft.office_city || ''}
              onChange={(e) =>
                setSettingsDraft({ ...settingsDraft, office_city: e.target.value })
              }
              className="w-full min-h-[42px] px-3 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Alamat Lengkap Kantor
            </label>
            <input
              type="text"
              value={settingsDraft.office_address || ''}
              onChange={(e) =>
                setSettingsDraft({ ...settingsDraft, office_address: e.target.value })
              }
              className="w-full min-h-[42px] px-3 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Latitude Peta
            </label>
            <input
              type="text"
              value={settingsDraft.map_lat || ''}
              onChange={(e) =>
                setSettingsDraft({ ...settingsDraft, map_lat: e.target.value })
              }
              className="w-full min-h-[42px] px-3 rounded-xl border border-slate-200 text-sm font-mono-num"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Longitude Peta
            </label>
            <input
              type="text"
              value={settingsDraft.map_lng || ''}
              onChange={(e) =>
                setSettingsDraft({ ...settingsDraft, map_lng: e.target.value })
              }
              className="w-full min-h-[42px] px-3 rounded-xl border border-slate-200 text-sm font-mono-num"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Area Layanan</label>
          <input
            type="text"
            value={settingsDraft.service_areas || ''}
            onChange={(e) =>
              setSettingsDraft({ ...settingsDraft, service_areas: e.target.value })
            }
            className="w-full min-h-[42px] px-3 rounded-xl border border-slate-200 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Informasi Penjemputan
          </label>
          <textarea
            rows={2}
            value={settingsDraft.pickup_instructions || ''}
            onChange={(e) =>
              setSettingsDraft({ ...settingsDraft, pickup_instructions: e.target.value })
            }
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
        </div>
      </div>

      {/* SEO Settings */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <h3 className="text-base font-bold text-[#20252B]">3. Pengaturan SEO & Canonical</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Meta Title</label>
            <input
              type="text"
              value={settingsDraft.seo_title || ''}
              onChange={(e) =>
                setSettingsDraft({ ...settingsDraft, seo_title: e.target.value })
              }
              className="w-full min-h-[42px] px-3 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Canonical Domain URL
            </label>
            <input
              type="url"
              value={settingsDraft.canonical_base || ''}
              onChange={(e) =>
                setSettingsDraft({ ...settingsDraft, canonical_base: e.target.value })
              }
              className="w-full min-h-[42px] px-3 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Meta Description
          </label>
          <textarea
            rows={2}
            value={settingsDraft.seo_description || ''}
            onChange={(e) =>
              setSettingsDraft({ ...settingsDraft, seo_description: e.target.value })
            }
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Keywords Target Malang Kota
          </label>
          <input
            type="text"
            value={settingsDraft.seo_keywords || ''}
            onChange={(e) =>
              setSettingsDraft({ ...settingsDraft, seo_keywords: e.target.value })
            }
            className="w-full min-h-[42px] px-3 rounded-xl border border-slate-200 text-sm"
          />
        </div>
      </div>
    </form>
  );
};
