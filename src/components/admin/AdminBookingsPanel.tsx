import React, { useMemo, useState } from 'react';
import { Calendar, Check, Download, MessageCircle, XCircle } from 'lucide-react';
import { apiRequest } from '../../services/api';
import type { BookingItem, VehicleItem } from '../../types/rental';
import {
  buildWhatsAppBookingUrl,
  formatRupiah,
  type BookingStatus,
} from '../../utils/bookingLogic';

interface AdminBookingsPanelProps {
  mode: 'bookings' | 'calendar' | 'reports';
  bookings: BookingItem[];
  vehicles: VehicleItem[];
  whatsappNumber: string;
  onRefresh: () => Promise<void>;
}

const STATUS_LABELS: Record<BookingStatus, string> = {
  pending: 'Menunggu Konfirmasi',
  confirmed: 'Terkonfirmasi',
  rejected: 'Ditolak',
  completed: 'Selesai',
  cancelled: 'Dibatalkan',
};

const STATUS_CLASSES: Record<BookingStatus, string> = {
  pending: 'text-amber-700 bg-amber-50 border-amber-200',
  confirmed: 'text-[#008B72] bg-[#008B72]/10 border-[#008B72]/30',
  rejected: 'text-red-700 bg-red-50 border-red-200',
  completed: 'text-slate-700 bg-slate-100 border-slate-200',
  cancelled: 'text-slate-500 bg-slate-50 border-slate-200',
};

export const AdminBookingsPanel: React.FC<AdminBookingsPanelProps> = ({
  mode,
  bookings,
  vehicles,
  whatsappNumber,
  onRefresh,
}) => {
  const [statusFilter, setStatusFilter] = useState<'ALL' | BookingStatus>('ALL');
  const [calendarMonth, setCalendarMonth] = useState(() =>
    new Date().toISOString().slice(0, 7),
  );
  const [reportFrom, setReportFrom] = useState('');
  const [reportTo, setReportTo] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null,
  );

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (mode === 'bookings' && statusFilter !== 'ALL' && b.status !== statusFilter) {
        return false;
      }
      if (mode === 'reports') {
        if (reportFrom && b.startDate < reportFrom) return false;
        if (reportTo && b.startDate > reportTo) return false;
      }
      return true;
    });
  }, [bookings, mode, statusFilter, reportFrom, reportTo]);

  const handleStatusChange = async (
    booking: BookingItem,
    nextStatus: BookingStatus,
  ) => {
    setFeedback(null);
    try {
      await apiRequest(
        `/api/admin/bookings/${booking.id}/status`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            status: nextStatus,
            rejectionReason:
              nextStatus === 'rejected' ? 'Jadwal armada tidak tersedia' : undefined,
          }),
        },
        true,
      );
      setFeedback({
        type: 'ok',
        text: `Booking ${booking.bookingCode} diubah menjadi ${STATUS_LABELS[nextStatus]}.`,
      });
      await onRefresh();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal memperbarui status booking.',
      });
    }
  };

  const handleExportCsv = () => {
    const header = [
      'Kode Booking',
      'Pelanggan',
      'Telepon',
      'Kendaraan',
      'Mulai',
      'Selesai',
      'Durasi (Hari)',
      'Layanan',
      'Estimasi Total',
      'Status',
    ];
    const lines = filteredBookings.map((b) =>
      [
        b.bookingCode,
        b.customerName,
        b.customerPhone,
        b.vehicleName,
        b.startDate,
        b.endDate,
        b.durationDays,
        b.serviceType,
        b.estimatedTotal ?? 0,
        b.status,
      ]
        .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
        .join(','),
    );
    const csv = [header.join(','), ...lines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `laporan-booking-sahabat-holiday-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (mode === 'calendar') {
    const [yearNum, monthNum] = calendarMonth.split('-').map(Number);
    const daysInMonth = new Date(yearNum, monthNum, 0).getDate();
    const dayNumbers = Array.from({ length: daysInMonth }, (_, i) => i + 1);

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-[#20252B]">
              Kalender Ketersediaan Armada
            </h2>
            <p className="text-sm text-slate-500">
              Pantau jadwal terkonfirmasi dan permintaan menunggu konfirmasi per unit kendaraan.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#008B72]" />
            <input
              type="month"
              value={calendarMonth}
              onChange={(e) => setCalendarMonth(e.target.value)}
              className="min-h-[40px] px-3 rounded-xl border border-slate-200 bg-white text-sm font-mono-num"
            />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="text-left p-3 font-bold text-[#20252B] sticky left-0 bg-slate-50 min-w-[180px]">
                  Unit Armada
                </th>
                {dayNumbers.map((d) => (
                  <th
                    key={d}
                    className="p-2 text-center font-semibold text-slate-600 min-w-[30px] tabular-nums"
                  >
                    {d}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {vehicles.map((v) => {
                const vBookings = bookings.filter(
                  (b) =>
                    b.vehicleId === v.id &&
                    (b.status === 'confirmed' || b.status === 'pending'),
                );
                return (
                  <tr key={v.id} className="border-b border-slate-100">
                    <td className="p-3 font-semibold text-[#20252B] sticky left-0 bg-white border-r border-slate-100">
                      {v.name}
                    </td>
                    {dayNumbers.map((d) => {
                      const iso = `${calendarMonth}-${String(d).padStart(2, '0')}`;
                      const match = vBookings.find(
                        (b) => iso >= b.startDate && iso <= b.endDate,
                      );
                      return (
                        <td
                          key={d}
                          title={
                            match
                              ? `${match.bookingCode} (${match.customerName}) - ${STATUS_LABELS[match.status]}`
                              : 'Tersedia'
                          }
                          className={`p-1 text-center border-r border-slate-50 ${
                            match?.status === 'confirmed'
                              ? 'bg-[#008B72] text-white font-bold'
                              : match?.status === 'pending'
                                ? 'bg-[#FFA500]/30 text-[#20252B] font-bold'
                                : ''
                          }`}
                        >
                          {match ? (match.status === 'confirmed' ? 'K' : 'P') : ''}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-slate-600">
          <span className="inline-flex items-center gap-2">
            <span className="w-4 h-4 rounded bg-[#008B72] inline-block" /> K = Terkonfirmasi
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-4 h-4 rounded bg-[#FFA500]/40 inline-block" /> P = Menunggu Konfirmasi
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#20252B]">
            {mode === 'reports' ? 'Laporan Pemesanan Armada' : 'Manajemen Booking'}
          </h2>
          <p className="text-sm text-slate-500">
            {mode === 'reports'
              ? 'Rekapitulasi transaksi sewa dan unduh laporan format CSV.'
              : 'Konfirmasi atau tolak permintaan booking. Sistem mencegah bentrok jadwal terkonfirmasi.'}
          </p>
        </div>

        {mode === 'reports' ? (
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="date"
              value={reportFrom}
              onChange={(e) => setReportFrom(e.target.value)}
              className="min-h-[40px] px-3 rounded-xl border border-slate-200 bg-white text-xs tabular-nums"
            />
            <input
              type="date"
              value={reportTo}
              onChange={(e) => setReportTo(e.target.value)}
              className="min-h-[40px] px-3 rounded-xl border border-slate-200 bg-white text-xs tabular-nums"
            />
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#008B72] text-white text-xs font-bold cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Ekspor CSV</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-1.5">
            {(['ALL', 'pending', 'confirmed', 'completed', 'rejected'] as const).map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    statusFilter === st
                      ? 'bg-[#008B72] text-white'
                      : 'bg-white border border-slate-200 text-slate-600'
                  }`}
                >
                  {st === 'ALL' ? 'Semua' : STATUS_LABELS[st]}
                </button>
              ),
            )}
          </div>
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

      <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs text-slate-600">
              <th className="p-3.5 font-bold">Kode</th>
              <th className="p-3.5 font-bold">Pelanggan</th>
              <th className="p-3.5 font-bold">Kendaraan</th>
              <th className="p-3.5 font-bold">Jadwal</th>
              <th className="p-3.5 font-bold text-right">Estimasi</th>
              <th className="p-3.5 font-bold">Status</th>
              {mode === 'bookings' && <th className="p-3.5 font-bold text-right">Aksi</th>}
            </tr>
          </thead>
          <tbody>
            {filteredBookings.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-slate-500 text-sm">
                  Belum ada data booking pada filter ini.
                </td>
              </tr>
            ) : (
              filteredBookings.map((b) => {
                const waUrl = buildWhatsAppBookingUrl({
                  whatsappNumber: b.customerPhone || whatsappNumber,
                  customerName: b.customerName,
                  vehicleName: b.vehicleName,
                  startDate: b.startDate,
                  endDate: b.endDate,
                  durationDays: b.durationDays,
                  pickupLocation: b.pickupLocation,
                  serviceType: b.serviceType,
                  bookingCode: b.bookingCode,
                });
                return (
                  <tr key={b.id} className="border-b border-slate-100 hover:bg-slate-50/60">
                    <td className="p-3.5 font-mono-num text-xs font-bold text-[#20252B]">
                      {b.bookingCode}
                    </td>
                    <td className="p-3.5">
                      <p className="font-semibold text-[#20252B]">{b.customerName}</p>
                      <p className="text-xs text-slate-500 font-mono-num">{b.customerPhone}</p>
                    </td>
                    <td className="p-3.5">
                      <p className="font-semibold text-[#20252B]">{b.vehicleName}</p>
                      <p className="text-xs text-slate-500">
                        {b.serviceType === 'dengan_sopir' ? 'Dengan Sopir' : 'Lepas Kunci'} ·{' '}
                        {b.pickupLocation}
                      </p>
                    </td>
                    <td className="p-3.5 font-mono-num text-xs text-slate-700">
                      {b.startDate} s/d {b.endDate} ({b.durationDays} hari)
                    </td>
                    <td className="p-3.5 text-right font-mono-num font-bold text-[#20252B]">
                      {formatRupiah(b.estimatedTotal)}
                    </td>
                    <td className="p-3.5">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-lg border text-xs font-semibold whitespace-nowrap ${
                          STATUS_CLASSES[b.status]
                        }`}
                      >
                        {STATUS_LABELS[b.status]}
                      </span>
                    </td>
                    {mode === 'bookings' && (
                      <td className="p-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {b.status === 'pending' && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleStatusChange(b, 'confirmed')}
                                title="Konfirmasi booking"
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#008B72] text-white text-xs font-bold cursor-pointer"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Konfirmasi</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleStatusChange(b, 'rejected')}
                                title="Tolak booking"
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 text-red-600 text-xs font-semibold cursor-pointer"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                <span>Tolak</span>
                              </button>
                            </>
                          )}
                          {b.status === 'confirmed' && (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(b, 'completed')}
                              className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                            >
                              Selesai
                            </button>
                          )}
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Hubungi ${b.customerName} via WhatsApp`}
                            className="p-1.5 rounded-lg border border-slate-200 text-[#008B72] hover:bg-slate-50"
                          >
                            <MessageCircle className="w-4 h-4" />
                          </a>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
