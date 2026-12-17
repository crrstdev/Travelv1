import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  Car,
  ClipboardList,
  DollarSign,
  FileBarChart2,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Settings,
  Shield,
  Users,
  X,
} from 'lucide-react';
import { apiRequest, setAdminToken } from '../../services/api';
import type {
  AdminUser,
  BookingItem,
  CustomerItem,
  DashboardStats,
  SiteSettings,
  TestimonialItem,
  VehicleItem,
} from '../../types/rental';
import { formatRupiah } from '../../utils/bookingLogic';
import { BrandMark } from '../BrandMark';
import { AdminBookingsPanel } from './AdminBookingsPanel';
import { AdminFleetPanel } from './AdminFleetPanel';
import { AdminLoginView } from './AdminLoginView';
import { AdminSettingsAndCommunityPanel } from './AdminSettingsAndCommunityPanel';

type AdminTab =
  | 'overview'
  | 'vehicles'
  | 'pricing'
  | 'bookings'
  | 'calendar'
  | 'customers'
  | 'testimonials'
  | 'reports'
  | 'settings'
  | 'users';

interface AdminDashboardAppProps {
  onBackHome: () => void;
  onPublicDataChanged: () => void;
}

export const AdminDashboardApp: React.FC<AdminDashboardAppProps> = ({
  onBackHome,
  onPublicDataChanged,
}) => {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [vehicles, setVehicles] = useState<VehicleItem[]>([]);
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [customers, setCustomers] = useState<CustomerItem[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [settings, setSettings] = useState<SiteSettings>({});
  const [loading, setLoading] = useState(false);

  const loadAllAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [dashRes, vehRes, bookRes, custRes, testRes, setRes] = await Promise.all([
        apiRequest<{ stats: DashboardStats }>('/api/admin/dashboard', {}, true),
        apiRequest<{ vehicles: VehicleItem[] }>('/api/admin/vehicles', {}, true),
        apiRequest<{ bookings: BookingItem[] }>('/api/admin/bookings', {}, true),
        apiRequest<{ customers: CustomerItem[] }>('/api/admin/customers', {}, true),
        apiRequest<{ testimonials: TestimonialItem[] }>('/api/admin/testimonials', {}, true),
        apiRequest<{ settings: SiteSettings }>('/api/admin/settings', {}, true),
      ]);
      setStats(dashRes.stats);
      setVehicles(vehRes.vehicles);
      setBookings(bookRes.bookings);
      setCustomers(custRes.customers);
      setTestimonials(testRes.testimonials);
      setSettings(setRes.settings);
      onPublicDataChanged();
    } catch (err) {
      console.error('Failed loading admin workspace:', err);
    } finally {
      setLoading(false);
    }
  }, [onPublicDataChanged]);

  useEffect(() => {
    if (user) {
      loadAllAdminData();
    }
  }, [user, loadAllAdminData]);

  const handleLogout = () => {
    setAdminToken(null);
    setUser(null);
  };

  if (!user) {
    return (
      <AdminLoginView
        onSuccess={(loggedInUser) => setUser(loggedInUser)}
        onBackHome={onBackHome}
      />
    );
  }

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'overview', label: 'Statistik', icon: LayoutDashboard },
    { id: 'bookings', label: 'Manajemen Booking', icon: ClipboardList },
    { id: 'calendar', label: 'Kalender Armada', icon: CalendarDays },
    { id: 'vehicles', label: 'Armada & Foto', icon: Car },
    { id: 'pricing', label: 'Manajemen Harga', icon: DollarSign },
    { id: 'customers', label: 'Data Pelanggan', icon: Users },
    { id: 'testimonials', label: 'Testimoni', icon: MessageSquareQuote },
    { id: 'reports', label: 'Laporan Pemesanan', icon: FileBarChart2 },
    { id: 'settings', label: 'WhatsApp, Alamat & SEO', icon: Settings },
    { id: 'users', label: 'Admin & Log', icon: Shield },
  ];

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full justify-between p-4">
      <div className="space-y-6">
        <div className="px-2 pt-1">
          <BrandMark />
        </div>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#008B72] text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-[#20252B]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 pt-4 border-t border-slate-200">
        <div className="px-2">
          <p className="text-xs font-bold text-[#20252B] truncate">{user.name}</p>
          <p className="text-xs text-slate-500 uppercase font-mono-num">{user.role}</p>
        </div>
        <button
          type="button"
          onClick={onBackHome}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Lihat Website</span>
        </button>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl border border-red-200 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F8F9] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 bg-white border-r border-slate-200 shrink-0 sticky top-0 h-screen overflow-y-auto">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 bg-white h-full shadow-xl border-r border-slate-200 overflow-y-auto">
            {renderSidebarContent()}
          </div>
          <button
            type="button"
            aria-label="Tutup menu admin"
            onClick={() => setMobileMenuOpen(false)}
            className="flex-1 bg-black/40"
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b border-slate-200 px-4 sm:px-8 h-16 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Menu navigasi admin"
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-[#20252B]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <span className="text-sm font-bold text-[#20252B]">
              Portal Admin Sahabat Holiday
            </span>
          </div>

          <span className="text-xs text-slate-500 hidden sm:inline">
            {loading ? 'Menyinkronkan data...' : `${vehicles.length} Armada · ${bookings.length} Booking`}
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto">
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div>
                <h1 className="text-2xl font-extrabold text-[#20252B]">
                  Statistik Operasional
                </h1>
                <p className="text-sm text-slate-500">
                  Ringkasan armada, permintaan booking pending, dan konfirmasi jadwal Malang Kota.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-slate-200 rounded-2xl p-5">
                  <p className="text-xs font-semibold text-slate-500">Total Armada</p>
                  <p className="text-2xl font-extrabold text-[#20252B] font-mono-num mt-1">
                    {stats?.totalVehicles ?? vehicles.length}
                  </p>
                  <p className="text-xs text-[#008B72] mt-1">
                    {stats?.availableVehicles ?? 0} unit siap jalan
                  </p>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-5">
                  <p className="text-xs font-semibold text-slate-500">Menunggu Konfirmasi</p>
                  <p className="text-2xl font-extrabold text-[#FFA500] font-mono-num mt-1">
                    {stats?.pendingBookings ?? 0}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">Perlu verifikasi admin</p>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-5">
                  <p className="text-xs font-semibold text-slate-500">Booking Terkonfirmasi</p>
                  <p className="text-2xl font-extrabold text-[#008B72] font-mono-num mt-1">
                    {stats?.confirmedBookings ?? 0}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {stats?.totalCustomers ?? 0} pelanggan tercatat
                  </p>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-5">
                  <p className="text-xs font-semibold text-slate-500">
                    Estimasi Nilai Terkonfirmasi
                  </p>
                  <p className="text-xl font-extrabold text-[#20252B] font-mono-num mt-1">
                    {stats?.confirmedRevenue
                      ? formatRupiah(stats.confirmedRevenue)
                      : 'Rp 0'}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">Berdasarkan tarif resmi</p>
                </div>
              </div>

              <AdminBookingsPanel
                mode="bookings"
                bookings={bookings.slice(0, 6)}
                vehicles={vehicles}
                whatsappNumber={settings.whatsapp_number || '6282343717712'}
                onRefresh={loadAllAdminData}
              />
            </div>
          )}

          {(activeTab === 'vehicles' || activeTab === 'pricing') && (
            <AdminFleetPanel
              mode={activeTab}
              vehicles={vehicles}
              onRefresh={loadAllAdminData}
            />
          )}

          {(activeTab === 'bookings' ||
            activeTab === 'calendar' ||
            activeTab === 'reports') && (
            <AdminBookingsPanel
              mode={activeTab}
              bookings={bookings}
              vehicles={vehicles}
              whatsappNumber={settings.whatsapp_number || '6282343717712'}
              onRefresh={loadAllAdminData}
            />
          )}

          {(activeTab === 'customers' ||
            activeTab === 'testimonials' ||
            activeTab === 'settings' ||
            activeTab === 'users') && (
            <AdminSettingsAndCommunityPanel
              mode={activeTab}
              currentUser={user}
              customers={customers}
              testimonials={testimonials}
              settings={settings}
              onRefresh={loadAllAdminData}
            />
          )}
        </main>
      </div>
    </div>
  );
};
