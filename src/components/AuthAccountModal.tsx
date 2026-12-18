import React, { useEffect, useState } from 'react';
import {
  CalendarCheck2,
  Clock3,
  Eye,
  EyeOff,
  History,
  Lock,
  LogOut,
  MessageCircle,
  ShieldCheck,
  UserPlus,
  X,
} from 'lucide-react';
import {
  ApiRequestError,
  cancelMyBooking,
  fetchAuthAttempts,
  fetchMyBookings,
  loginUser,
  registerUser,
  type AuthAttemptLog,
  type AuthUser,
  type SavedBookingItem,
} from '../services/apiClient';
import { formatFeeRupiah, formatRupiah } from '../utils/bookingLogic';

interface AuthAccountModalProps {
  isOpen: boolean;
  authUser: AuthUser | null;
  bookings: SavedBookingItem[];
  onClose: () => void;
  onAuthSuccess: (user: AuthUser) => void;
  onLogout: () => void;
  onBookingsUpdated: (bookings: SavedBookingItem[]) => void;
  onOpenNewBooking: () => void;
}

function formatCountdown(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function formatReasonLabel(reason: string): string {
  switch (reason) {
    case 'ok':
      return 'Berhasil';
    case 'invalid_credentials':
      return 'Kredensial salah';
    case 'rate_limited':
      return 'Dibatasi (tunggu jeda)';
    case 'duplicate_account':
      return 'Akun sudah terdaftar';
    case 'validation_error':
      return 'Validasi gagal';
    default:
      return reason;
  }
}

export const AuthAccountModal: React.FC<AuthAccountModalProps> = ({
  isOpen,
  authUser,
  bookings,
  onClose,
  onAuthSuccess,
  onLogout,
  onBookingsUpdated,
  onOpenNewBooking,
}) => {
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [accountTab, setAccountTab] = useState<'bookings' | 'security'>('bookings');

  // Login form state
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Register form state
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);

  // Rate limit countdown & status
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [remainingAttempts, setRemainingAttempts] = useState<number | null>(null);
  const [waitSeconds, setWaitSeconds] = useState(0);

  // Security logs when logged in
  const [attempts, setAttempts] = useState<AuthAttemptLog[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [cancellingId, setCancellingId] = useState<number | null>(null);

  useEffect(() => {
    if (waitSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setWaitSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [waitSeconds]);

  useEffect(() => {
    if (!authUser) {
      setAuthTab('login');
      setErrorMsg(null);
      return;
    }
    if (!isOpen) return;
    setLoadingLogs(true);
    fetchAuthAttempts()
      .then((logs) => setAttempts(logs))
      .catch(() => setAttempts([]))
      .finally(() => setLoadingLogs(false));
  }, [isOpen, authUser]);

  if (!isOpen) return null;

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (waitSeconds > 0) return;

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await loginUser({
        identifier: loginIdentifier.trim(),
        password: loginPassword,
      });
      setRemainingAttempts(null);
      setWaitSeconds(0);
      setLoginPassword('');
      onAuthSuccess(res.user);
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setErrorMsg(err.message);
        if (err.status === 429 && err.retryAfterSeconds > 0) {
          setWaitSeconds(err.retryAfterSeconds);
          setRemainingAttempts(0);
        } else {
          setRemainingAttempts(err.remainingAttempts);
        }
      } else {
        setErrorMsg('Gagal melakukan login. Silakan coba lagi.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (waitSeconds > 0) return;

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await registerUser({
        fullName: regName.trim(),
        phone: regPhone.trim(),
        email: regEmail.trim(),
        password: regPassword,
      });
      setRemainingAttempts(null);
      setWaitSeconds(0);
      setRegPassword('');
      onAuthSuccess(res.user);
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setErrorMsg(err.message);
        if (err.status === 429 && err.retryAfterSeconds > 0) {
          setWaitSeconds(err.retryAfterSeconds);
        }
      } else {
        setErrorMsg('Gagal melakukan registrasi. Silakan coba lagi.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelBooking = async (bookingId: number) => {
    setCancellingId(bookingId);
    try {
      await cancelMyBooking(bookingId);
      const updated = await fetchMyBookings();
      onBookingsUpdated(updated);
    } catch {
      // Keep UI responsive without breaking modal state
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-account-modal-title"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
    >
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200">
        <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between gap-4 z-10">
          <div>
            <p className="text-xs font-bold text-[#008B72]">
              {authUser ? 'Akun Pelanggan Sahabat Holiday' : 'Akses Akun & Riwayat Booking'}
            </p>
            <h2 id="auth-account-modal-title" className="text-lg sm:text-xl font-extrabold text-[#20252B]">
              {authUser ? authUser.fullName : 'Masuk atau Daftar Akun'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela akun"
            className="w-10 h-10 rounded-xl border border-slate-200 hover:bg-slate-50 flex items-center justify-center text-[#20252B] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {!authUser ? (
            <div className="space-y-5">
              {/* Tabs */}
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('login');
                    setErrorMsg(null);
                  }}
                  className={`py-2.5 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
                    authTab === 'login'
                      ? 'bg-white text-[#20252B] shadow-xs'
                      : 'text-slate-600 hover:text-[#20252B]'
                  }`}
                >
                  Masuk (Login)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('register');
                    setErrorMsg(null);
                  }}
                  className={`py-2.5 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
                    authTab === 'register'
                      ? 'bg-white text-[#20252B] shadow-xs'
                      : 'text-slate-600 hover:text-[#20252B]'
                  }`}
                >
                  Daftar Akun Baru
                </button>
              </div>

              {/* Rate-Limit Wait Countdown Banner */}
              {waitSeconds > 0 && (
                <div
                  role="alert"
                  data-testid="rate-limit-banner"
                  className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 flex items-start gap-3"
                >
                  <Clock3 className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div className="space-y-1 text-xs sm:text-sm">
                    <p className="font-bold">Batas Percobaan Tercapai — Mohon Menunggu</p>
                    <p>
                      Demi keamanan akun dari percobaan berulang, silakan tunggu{' '}
                      <span className="font-mono-num font-extrabold text-amber-950">
                        {formatCountdown(waitSeconds)}
                      </span>{' '}
                      sebelum mencoba kembali.
                    </p>
                  </div>
                </div>
              )}

              {errorMsg && waitSeconds === 0 && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-700 space-y-1"
                >
                  <p className="font-semibold">{errorMsg}</p>
                  {remainingAttempts !== null && remainingAttempts > 0 && (
                    <p className="text-xs text-red-600">
                      Sisa percobaan login sebelum jeda tunggu wajib:{' '}
                      <span className="font-bold">{remainingAttempts} kali</span>.
                    </p>
                  )}
                </div>
              )}

              {authTab === 'login' ? (
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="login-identifier"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Email atau Nomor WhatsApp
                    </label>
                    <input
                      id="login-identifier"
                      type="text"
                      required
                      value={loginIdentifier}
                      onChange={(e) => setLoginIdentifier(e.target.value)}
                      placeholder="contoh@email.com atau 081234567890"
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="login-password"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Kata Sandi
                    </label>
                    <div className="relative">
                      <input
                        id="login-password"
                        type={showLoginPassword ? 'text' : 'password'}
                        required
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="Masukkan kata sandi Anda"
                        className="w-full min-h-[44px] pl-3.5 pr-11 rounded-xl border border-slate-200 text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPassword((prev) => !prev)}
                        aria-label={
                          showLoginPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'
                        }
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-500 hover:text-[#20252B] cursor-pointer"
                      >
                        {showLoginPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#008B72] shrink-0" />
                    <span>
                      Maksimal 5 percobaan login gagal beruntun sebelum jeda tunggu keamanan aktif.
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || waitSeconds > 0}
                    className="w-full min-h-[46px] px-5 py-3 rounded-xl bg-[#008B72] hover:bg-[#00735E] disabled:bg-slate-300 disabled:text-slate-600 text-white font-bold text-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Lock className="w-4 h-4" />
                    <span>
                      {waitSeconds > 0
                        ? `Tunggu ${formatCountdown(waitSeconds)}...`
                        : submitting
                          ? 'Memeriksa...'
                          : 'Masuk ke Akun'}
                    </span>
                  </button>
                </form>
              ) : (
                <form onSubmit={handleRegisterSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="reg-fullname"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Nama Lengkap
                      </label>
                      <input
                        id="reg-fullname"
                        type="text"
                        required
                        minLength={2}
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder="Contoh: Budi Santoso"
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="reg-phone"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Nomor WhatsApp
                      </label>
                      <input
                        id="reg-phone"
                        type="tel"
                        required
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                        placeholder="Contoh: 081234567890"
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 text-sm tabular-nums"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="reg-email"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Alamat Email
                    </label>
                    <input
                      id="reg-email"
                      type="email"
                      required
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="contoh@email.com"
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="reg-password"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Kata Sandi (min. 8 karakter, huruf & angka)
                    </label>
                    <div className="relative">
                      <input
                        id="reg-password"
                        type={showRegPassword ? 'text' : 'password'}
                        required
                        minLength={8}
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="Minimal 8 karakter dengan huruf & angka"
                        className="w-full min-h-[44px] pl-3.5 pr-11 rounded-xl border border-slate-200 text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegPassword((prev) => !prev)}
                        aria-label={
                          showRegPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'
                        }
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-500 hover:text-[#20252B] cursor-pointer"
                      >
                        {showRegPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || waitSeconds > 0}
                    className="w-full min-h-[46px] px-5 py-3 rounded-xl bg-[#FFA500] hover:bg-[#E69500] disabled:bg-slate-300 text-[#20252B] font-bold text-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>
                      {waitSeconds > 0
                        ? `Tunggu ${formatCountdown(waitSeconds)}...`
                        : submitting
                          ? 'Mendaftarkan...'
                          : 'Daftar & Masuk'}
                    </span>
                  </button>
                </form>
              )}
            </div>
          ) : (
            <div className="space-y-5">
              {/* Profile Summary Bar */}
              <div className="p-4 rounded-xl bg-[#F6FBF9] border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <p className="text-sm font-bold text-[#20252B]">{authUser.fullName}</p>
                  <p className="text-xs text-slate-600">
                    {authUser.email} · <span className="font-mono-num">{authUser.phone}</span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onOpenNewBooking}
                    className="px-3.5 py-2 rounded-lg bg-[#FFA500] hover:bg-[#E69500] text-[#20252B] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <CalendarCheck2 className="w-3.5 h-3.5" />
                    <span>Booking Baru</span>
                  </button>
                  <button
                    type="button"
                    onClick={onLogout}
                    className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Keluar</span>
                  </button>
                </div>
              </div>

              {/* Account Tabs */}
              <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
                <button
                  type="button"
                  onClick={() => setAccountTab('bookings')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                    accountTab === 'bookings'
                      ? 'bg-[#008B72] text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <History className="w-3.5 h-3.5" />
                  <span>Riwayat Booking ({bookings.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAccountTab('security')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                    accountTab === 'security'
                      ? 'bg-[#008B72] text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Log Percobaan Login & Daftar</span>
                </button>
              </div>

              {accountTab === 'bookings' ? (
                bookings.length === 0 ? (
                  <div className="text-center py-8 space-y-3 border border-dashed border-slate-200 rounded-xl">
                    <p className="text-sm font-semibold text-slate-600">
                      Belum ada riwayat booking pada akun ini.
                    </p>
                    <button
                      type="button"
                      onClick={onOpenNewBooking}
                      className="px-4 py-2 rounded-lg bg-[#008B72] text-white text-xs font-bold cursor-pointer"
                    >
                      Buat Booking Pertama
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {bookings.map((b) => {
                      const isCancelled = b.status === 'cancelled';
                      const priceLabel =
                        b.priceMode === 'call_me' || b.dailyRate <= 0
                          ? b.locationFee > 0
                            ? `Call Me (+ Wilayah ${formatFeeRupiah(b.locationFee)})`
                            : 'Call Me'
                          : `Mulai ${formatRupiah(b.estimatedTotal)}`;

                      return (
                        <div
                          key={b.id}
                          className="border border-slate-200 rounded-xl p-4 space-y-2.5 bg-white"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="font-mono-num text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-[#20252B]">
                                {b.bookingCode}
                              </span>
                              <span className="text-sm font-bold text-[#20252B]">
                                {b.vehicleName}
                              </span>
                            </div>
                            <span
                              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                                isCancelled
                                  ? 'bg-red-100 text-red-700'
                                  : 'bg-emerald-100 text-[#008B72]'
                              }`}
                            >
                              {isCancelled ? 'Dibatalkan' : 'Menunggu WhatsApp'}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-slate-600">
                            <p>
                              Jadwal: <strong className="text-[#20252B]">{b.startDate}</strong> ·{' '}
                              {b.pickupTime} ({b.durationDays} hari)
                            </p>
                            <p>
                              Estimasi Biaya:{' '}
                              <strong className="text-[#008B72] font-mono-num">{priceLabel}</strong>
                            </p>
                            <p className="sm:col-span-2">
                              Rute: {b.pickupRegion} ({b.pickupAddress}) → {b.dropoffRegion} (
                              {b.dropoffAddress})
                            </p>
                          </div>

                          {!isCancelled && (
                            <div className="flex flex-wrap items-center gap-2 pt-1">
                              {b.whatsappUrl && (
                                <a
                                  href={b.whatsappUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="px-3 py-1.5 rounded-lg bg-[#008B72] hover:bg-[#00735E] text-white text-xs font-bold inline-flex items-center gap-1.5"
                                >
                                  <MessageCircle className="w-3.5 h-3.5" />
                                  <span>Kirim Ulang WhatsApp</span>
                                </a>
                              )}
                              <button
                                type="button"
                                disabled={cancellingId === b.id}
                                onClick={() => handleCancelBooking(b.id)}
                                className="px-3 py-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-red-600 text-xs font-semibold cursor-pointer"
                              >
                                {cancellingId === b.id ? 'Membatalkan...' : 'Batalkan'}
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )
              ) : loadingLogs ? (
                <p className="text-xs text-slate-500 py-6 text-center">
                  Memuat catatan aktivitas keamanan...
                </p>
              ) : attempts.length === 0 ? (
                <p className="text-xs text-slate-500 py-6 text-center">
                  Belum ada log aktivitas tercatat.
                </p>
              ) : (
                <div className="space-y-2">
                  {attempts.map((a) => (
                    <div
                      key={a.id}
                      className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`font-bold px-2 py-0.5 rounded ${
                            a.success
                              ? 'bg-emerald-100 text-[#008B72]'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {a.attemptType === 'register' ? 'Registrasi' : 'Login'}
                        </span>
                        <span className="font-medium text-[#20252B]">
                          {formatReasonLabel(a.statusReason)}
                        </span>
                      </div>
                      <span className="text-slate-500 font-mono-num">
                        {new Date(a.createdAt).toLocaleString('id-ID')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
