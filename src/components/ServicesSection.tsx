import React, { useState } from 'react';
import { BadgeCheck, Clock3, Headphones, ShieldCheck, UserCheck } from 'lucide-react';

const ADVANTAGES = [
  {
    icon: BadgeCheck,
    title: 'Harga Transparan Dikelola Resmi',
    description:
      'Tarif sewa jelas untuk layanan dengan sopir maupun lepas kunci tanpa biaya tersembunyi.',
  },
  {
    icon: Headphones,
    title: 'Dukungan Operasional Responsif',
    description:
      'Tim admin kami siap membantu koordinasi penjemputan hingga kebutuhan darurat selama perjalanan.',
  },
  {
    icon: Clock3,
    title: 'Antar-Jemput 24 Jam Malang Kota',
    description:
      'Layanan pengantaran unit tepat waktu ke Stasiun Kota Baru, Bandara Abd. Saleh, maupun hotel.',
  },
  {
    icon: UserCheck,
    title: 'Sopir Ramah & Hafal Rute Wisata',
    description:
      'Driver berpengalaman menguasai rute Malang Kota, Kota Batu, Gunung Bromo, hingga antar kota Jawa Timur.',
  },
];

export const ServicesSection: React.FC = () => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section id="layanan" className="py-16 sm:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Studio Angle Vehicle */}
          <div className="lg:col-span-5 flex justify-center">
            {!imgFailed ? (
              <img
                src="/src/assets/images/service_suv_angle_1797512053885.jpg"
                alt="Sudut belakang armada modern Sahabat Holiday"
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full max-w-md h-auto object-contain rounded-2xl"
              />
            ) : (
              <div className="w-full max-w-md aspect-[4/3] rounded-2xl bg-slate-100 flex items-center justify-center">
                <ShieldCheck className="w-16 h-16 text-[#008B72]" />
              </div>
            )}
          </div>

          {/* Right Service Advantages */}
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-3">
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#20252B] text-balance">
                Sewa Mobil di Malang Kota{' '}
                <span className="text-[#008B72]">Lebih Mudah & Nyaman</span>
              </h2>
              <p className="text-slate-600 text-base leading-relaxed max-w-2xl">
                Sahabat Holiday memastikan setiap unit selalu melewati pemeriksaan mesin, AC, ban,
                serta kebersihan kabin sebelum diserahkan kepada pelanggan.
              </p>
            </div>

            <div className="space-y-5">
              {ADVANTAGES.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-full bg-[#FFA500]/15 flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="w-5 h-5 text-[#E69500]" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[#20252B]">{item.title}</h3>
                      <p className="text-sm text-slate-600 leading-relaxed mt-1">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
