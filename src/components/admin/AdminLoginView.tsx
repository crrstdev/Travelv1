import React, { useEffect, useState } from 'react';
import { ArrowLeft, LockKeyhole, ShieldCheck } from 'lucide-react';
import { apiRequest, setAdminToken } from '../../services/api';
import type { AdminUser } from '../../types/rental';
import { BrandMark } from '../BrandMark';

interface AdminLoginViewProps {
  onSuccess: (user: AdminUser) => void;
  onBackHome: () => void;
}

export const AdminLoginView: React.FC<AdminLoginViewProps> = ({
  onSuccess,
  onBackHome,
}) => {
  const [checking, setChecking] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);

  const [name, setName] = useState('Superadmin Sahabat Holiday');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<{ needsSetup: boolean }>('/api/auth/bootstrap-status')
      .then((res) => setNeedsSetup(res.needsSetup))
      .catch(() => setNeedsSetup(false))
      .finally(() => setChecking(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      if (needsSetup) {
        const res = await apiRequest<{ token: string; user: AdminUser }>(
          '/api/auth/claim-superadmin',
          {
            method: 'POST',
            body: JSON.stringify({ name, email, password }),
          },
        );
        setAdminToken(res.token);
        onSuccess(res.user);
      } else {
        const res = await apiRequest<{ token: string; user: AdminUser }>(
          '/api/auth/login',
          {
            method: 'POST',
            body: JSON.stringify({ email, password }),
          },
        );
        setAdminToken(res.token);
        onSuccess(res.user);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal masuk ke dashboard admin.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8F9] flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <BrandMark />
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#008B72] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Beranda</span>
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
          {checking ? (
            <div className="py-10 text-center text-sm text-slate-500">
              Memeriksa konfigurasi autentikasi...
            </div>
          ) : (
            <>
              <div className="space-y-1.5">
                <div className="w-11 h-11 rounded-xl bg-[#008B72]/10 flex items-center justify-center mb-3">
                  {needsSetup ? (
                    <ShieldCheck className="w-5 h-5 text-[#008B72]" />
                  ) : (
                    <LockKeyhole className="w-5 h-5 text-[#008B72]" />
                  )}
                </div>
                <h1 className="text-xl font-extrabold text-[#20252B]">
                  {needsSetup
                    ? 'Aktivasi Superadmin Pertama'
                    : 'Login Dashboard Admin'}
                </h1>
                <p className="text-sm text-slate-500 leading-relaxed">
                  {needsSetup
                    ? 'Belum ada akun Superadmin terdaftar. Buat akun Superadmin pertama untuk mengamankan panel Sahabat Holiday.'
                    : 'Masuk dengan akun Superadmin atau Admin untuk mengelola armada, tarif, dan booking.'}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {needsSetup && (
                  <div>
                    <label
                      htmlFor="admin-name"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Nama Lengkap
                    </label>
                    <input
                      id="admin-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="admin-email"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Email Admin
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    required
                    placeholder="admin@sahabatholiday.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Password {needsSetup ? '(Minimal 8 karakter)' : ''}
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    required
                    minLength={needsSetup ? 8 : 1}
                    placeholder="Masukkan password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-sm font-medium text-red-600">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[46px] rounded-xl bg-[#008B72] hover:bg-[#00735E] disabled:opacity-50 text-white font-bold text-sm transition-colors cursor-pointer"
                >
                  {submitting
                    ? 'Memproses...'
                    : needsSetup
                      ? 'Aktifkan Akun Superadmin'
                      : 'Masuk ke Dashboard'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
