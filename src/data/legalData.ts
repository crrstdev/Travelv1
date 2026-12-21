import type { Locale } from '../types/rental';

export const TERMS_DOC_VERSION = 'v2.0-2026-12';
export const MOU_DOC_VERSION = 'v2.0-2026-12';
export const LEGAL_EFFECTIVE_DATE = {
  id: '21 Desember 2026',
  en: 'December 21, 2026',
} as const;

export interface LegalTableRow {
  vehicle: string;
  price: string;
  status: string;
}

export interface LegalSubsection {
  heading: string;
  items: string[];
}

export interface LegalSection {
  code: string;
  title: string;
  intro?: string;
  items?: string[];
  subsections?: LegalSubsection[];
  table?: {
    headers: [string, string, string];
    rows: LegalTableRow[];
    footnote?: string;
  };
  highlight?: {
    label: string;
    text: string;
  };
  formula?: {
    label: string;
    expressions: string[];
  };
}

export interface MouComponentRow {
  component: string;
  provision: string;
}

export interface MouArticle {
  number: string;
  title: string;
  paragraphs?: string[];
  items?: string[];
}

export interface MouDynamicSummary {
  bookingRefId?: string;
  customerName?: string;
  customerPhone?: string;
  vehicleName?: string;
  orderDate?: string;
  usageDate?: string;
  pickupLocation?: string;
  destination?: string;
  travelRoute?: string;
  estimatedDistance?: string;
  rentalCostLabel?: string;
  driverCostLabel?: string;
  fuelEstimateLabel?: string;
  tollEstimateLabel?: string;
  parkingEstimateLabel?: string;
  bookingFeeLabel?: string;
  agreedTotalLabel?: string;
  dpAmountLabel?: string;
  remainingPaymentLabel?: string;
  consentStatusLabel?: string;
}

export function getTermsContent(locale: Locale): {
  title: string;
  kicker: string;
  subtitle: string;
  sections: LegalSection[];
} {
  if (locale === 'en') {
    return {
      title: 'SAHABAT HOLIDAY SERVICE TERMS AND CONDITIONS',
      kicker: 'Official Legal Document',
      subtitle:
        'Comprehensive service terms covering chauffeur-driven operation, Malang & Batu service zones, vehicle pricing, driver fees, route-based fuel (BBM), tolls, parking, booking fee, 50% DP, route changes, and cancellation/refund rules.',
      sections: [
        {
          code: 'ARTICLE 1',
          title: 'General Provisions',
          items: [
            'Sahabat Holiday is a vehicle rental service provider operating strictly with a driver.',
            'All vehicle services are operated by an assigned Sahabat Holiday driver.',
            'Sahabat Holiday does not provide self-drive (keyless / driverless) rentals.',
            'Customers must provide accurate and complete booking information.',
            'Reservations are processed through Sahabat Holiday’s official WhatsApp.',
            'Vehicle availability must be confirmed before any payment is made.',
            'A booking is not considered confirmed until the initial payment is received and verified.',
            'Customers are deemed to have agreed to these terms after reading and providing active consent via the website.',
          ],
        },
        {
          code: 'ARTICLE 2',
          title: 'Service Coverage Area',
          items: [
            'Sahabat Holiday’s primary operating area is Malang Kota.',
            'Pickup and drop-off services in Kota Batu carry an additional fee in accordance with company policy.',
            'Travel outside Malang Raya requires confirmation of route, schedule, and additional costs prior to booking.',
            'Pricing may vary depending on travel route, distance, service duration, and destination.',
            'Customers must confirm pickup and drop-off locations before obtaining a final quotation.',
          ],
        },
        {
          code: 'ARTICLE 3',
          title: 'Vehicle Rental Pricing',
          table: {
            headers: ['Vehicle Model', 'Starting Rate / Day', 'Availability Status'],
            rows: [
              { vehicle: 'Toyota Avanza', price: 'Rp700,000 / day', status: 'Starting Rate' },
              { vehicle: 'Toyota Innova Reborn', price: 'Rp1,100,000 / day', status: 'Starting Rate' },
              { vehicle: 'Toyota Innova Zenix', price: 'Rp1,200,000 / day', status: 'Starting Rate' },
              { vehicle: 'Toyota Hiace Premio', price: 'Confirm via WhatsApp', status: 'Confirm via WA' },
              { vehicle: 'Toyota Hiace Premio Luxury', price: 'Confirm via WhatsApp', status: 'Confirm via WA' },
              { vehicle: 'Toyota Hiace Commuter', price: 'Confirm via WhatsApp', status: 'Confirm via WA' },
              { vehicle: 'Toyota Alphard', price: 'Coming Soon', status: 'Coming Soon' },
              { vehicle: 'Toyota Fortuner', price: 'Coming Soon', status: 'Coming Soon' },
              { vehicle: 'Honda Brio', price: 'Coming Soon', status: 'Coming Soon' },
            ],
            footnote:
              'Starting prices apply to base vehicle rental with driver service and are confirmed prior to payment.',
          },
          items: [
            'Displayed vehicle prices are starting daily rates (where published) and exclude driver fee, fuel (BBM), tolls, parking, and booking service fee.',
            'Vehicles marked "Confirm via WhatsApp" require direct confirmation of route and date to obtain the applicable rate.',
            'Vehicles marked "Coming Soon" cannot be booked or used in payment simulations.',
            'Final rental pricing must always be confirmed via WhatsApp before making any payment.',
          ],
        },
        {
          code: 'ARTICLE 4',
          title: 'Driver Service Fee',
          items: [
            'The driver service fee is Rp250,000 per day.',
            'The driver fee is billed separately from the base vehicle rental rate.',
            'Driver service duration must be agreed upon before booking confirmation.',
            'Any extension of driver usage hours or days must be confirmed beforehand and may incur additional charges.',
            'If a specific package expressly includes driver service in writing, no duplicate driver fee will be charged.',
          ],
        },
        {
          code: 'ARTICLE 5',
          title: 'Fuel (BBM) Fee Based on Travel Route',
          highlight: {
            label: 'Official Fuel Policy Statement',
            text: 'Fuel (BBM) costs are calculated based on the customer’s travel route and destinations. An estimated fuel cost will be communicated by Sahabat Holiday before the booking is confirmed.',
          },
          items: [
            'Vehicle rental rates do not automatically include fuel (BBM) unless explicitly agreed otherwise in an All-In package.',
            'Fuel costs are calculated according to the customer’s travel route, pickup point, destinations, distance, road terrain, and vehicle type.',
            'Fuel costs may vary across trips within Malang Kota, Kota Batu, Bromo, Surabaya, Juanda Airport, South Malang beaches, and other out-of-town destinations.',
            'Estimated fuel cost must be discussed and communicated to the customer prior to booking confirmation and payment.',
            'If the customer’s itinerary or stops are not yet finalized, fuel costs will not be estimated arbitrarily or assumed to be Rp0.',
            'Should the website not yet display an automatic fuel calculation, the system will explicitly show "Awaiting Route and Fuel (BBM) Confirmation".',
            'Changes to route, additional destinations, or round-trip adjustments may change the fuel estimate.',
            'Fuel charges may be settled under an agreed scheme (pre-estimated route calculation, actual refueling receipts, or an agreed all-in package).',
            'Any fuel settlement method must be approved by the customer before the trip begins.',
            'Sahabat Holiday will not charge undisclosed or unagreed fuel costs.',
          ],
        },
        {
          code: 'ARTICLE 6',
          title: 'Toll and Parking Fees',
          subsections: [
            {
              heading: 'A. Toll Fees',
              items: [
                'Vehicle rental rates exclude highway toll fees unless stated otherwise in writing.',
                'Toll charges are determined by the pickup point, drop-off point, and toll gates traversed along the route.',
                'An initial toll estimate may be shared beforehand; actual toll charges follow official tariff gates.',
                'Route modifications involving additional toll segments may alter toll charges.',
              ],
            },
            {
              heading: 'B. Parking Fees',
              items: [
                'Vehicle rental rates exclude parking fees.',
                'Parking charges follow actual fees at hotels, tourist attractions, airports, stations, restaurants, or stops visited.',
                'Customers pay parking directly on-site or according to the agreed settlement arrangement.',
                'Unknown parking charges will not be treated as Rp0 prior to route confirmation.',
              ],
            },
          ],
        },
        {
          code: 'ARTICLE 7',
          title: 'Booking Service Fee',
          items: [
            'The booking service fee starts from Rp25,000 per reservation.',
            'The booking service fee is a separate component from the vehicle rental rate and driver fee.',
            'The final booking service fee amount is confirmed by Sahabat Holiday prior to payment.',
            'The booking service fee is excluded from the 50% down payment (DP) calculation.',
            'The booking service fee is non-refundable under any circumstance.',
          ],
        },
        {
          code: 'ARTICLE 8',
          title: 'Down Payment (DP) Terms',
          formula: {
            label: 'Official Payment Formulas',
            expressions: [
              'DP = 50% × Agreed total booking cost',
              'Initial payment = DP + booking service fee',
              'Remaining payment = Agreed total booking cost − DP',
            ],
          },
          items: [
            'Customers must pay a minimum down payment (DP) of 50% of the total booking cost agreed upon.',
            'The agreed total may cover vehicle rental, driver fee, route surcharge, and other agreed charges.',
            'If fuel (BBM), tolls, or parking are not yet confirmed, they must NOT be included as Rp0 or treated as final charges.',
            'Where fuel, tolls, or parking are not yet available, Sahabat Holiday confirms the DP calculation basis before requesting payment.',
            'The initial payment follows: Initial payment = DP + booking service fee.',
            'The remaining balance is calculated as: Remaining payment = Agreed total − DP, payable before or during service as agreed.',
            'Customers must only transfer via official payment channels shared by Sahabat Holiday and submit proof of payment for verification.',
            'No reservation is confirmed until payment verification is completed.',
          ],
        },
        {
          code: 'ARTICLE 9',
          title: 'Route and Duration Changes',
          items: [
            'Customers must inform Sahabat Holiday via official WhatsApp regarding any changes to route, destinations, pickup/drop-off points, or rental duration.',
            'Route or duration changes may adjust vehicle rental, driver fee, fuel (BBM), toll charges, and parking costs.',
            'Any cost adjustment must be communicated and confirmed to the customer before being applied.',
            'Extension of rental duration is subject to vehicle and driver schedule availability.',
            'Drivers are not permitted to unilaterally alter pricing without official confirmation from Sahabat Holiday.',
          ],
        },
        {
          code: 'ARTICLE 10',
          title: 'Cancellation and Refund Policy',
          items: [
            'Booking cancellations must be submitted via Sahabat Holiday’s official WhatsApp.',
            'If a customer cancels after DP payment has been received, the maximum refund is 25% of the rental DP paid.',
            'The booking service fee is excluded from refund calculations and is non-refundable.',
            'The final refund amount is confirmed by Sahabat Holiday after verifying the cancellation.',
            'A maximum 25% refund is not an automatic guarantee that every cancellation receives 25%.',
            'Estimated refund processing timeframes must be communicated to the customer prior to payment.',
            'In the event of force majeure or cancellations/changes initiated by Sahabat Holiday, resolution is reached transparently by mutual agreement.',
          ],
        },
        {
          code: 'ARTICLE 11',
          title: 'Customer Obligations',
          items: [
            'Provide accurate name, active WhatsApp contact, schedule, and route details.',
            'Adhere to passenger capacity and luggage limits for each vehicle model.',
            'Refrain from transporting illegal, hazardous, or prohibited items under applicable law.',
            'Maintain cleanliness and refrain from damaging vehicle facilities.',
            'Comply with traffic laws and safety instructions provided by the driver.',
            'Complete initial payment and remaining balance strictly as agreed.',
            'Inform Sahabat Holiday immediately of any schedule or route updates.',
          ],
        },
        {
          code: 'ARTICLE 12',
          title: 'Sahabat Holiday Obligations',
          items: [
            'Provide clean, roadworthy, well-maintained vehicles in line with booking details.',
            'Assign polite, experienced drivers who do not provide unapproved self-drive access.',
            'Communicate all pricing components, additional charges, and DP terms transparently before payment.',
            'Confirm route-based fuel (BBM), toll, and parking estimates honestly without hidden charges.',
            'Notify customers promptly of schedule adjustments or operational force majeure.',
            'Protect customer booking data responsibly.',
          ],
        },
        {
          code: 'ARTICLE 13',
          title: 'Consent',
          items: [
            'Customers must actively check all mandatory agreement boxes on the website before continuing to WhatsApp booking.',
            'Opening documents or calculators does not automatically tick consent checkboxes.',
            'By completing booking confirmation, the customer declares they have read, understood, and accepted all Sahabat Holiday Service Terms and Conditions.',
          ],
        },
      ],
    };
  }

  return {
    title: 'SYARAT DAN KETENTUAN LAYANAN SAHABAT HOLIDAY',
    kicker: 'Dokumen Hukum Resmi Layanan',
    subtitle:
      'Ketentuan lengkap operasional rental mobil dengan driver, cakupan Malang & Kota Batu, tarif unit, jasa driver, perhitungan BBM berdasarkan rute, tol, parkir, biaya layanan booking, pembayaran DP 50%, perubahan rute, serta kebijakan pembatalan dan refund.',
    sections: [
      {
        code: 'PASAL 1',
        title: 'Ketentuan Umum',
        items: [
          'Sahabat Holiday merupakan penyedia layanan rental kendaraan dengan pengemudi.',
          'Seluruh layanan kendaraan menggunakan driver dari Sahabat Holiday.',
          'Sahabat Holiday tidak menyediakan layanan rental lepas kunci.',
          'Pelanggan wajib memberikan informasi pemesanan secara benar dan lengkap.',
          'Pemesanan dilakukan melalui WhatsApp resmi Sahabat Holiday.',
          'Ketersediaan kendaraan wajib dikonfirmasi sebelum pembayaran.',
          'Pemesanan belum dianggap terkonfirmasi sebelum pembayaran awal diterima dan diverifikasi.',
          'Pelanggan dianggap menyetujui ketentuan setelah membaca dan memberikan persetujuan aktif melalui website.',
        ],
      },
      {
        code: 'PASAL 2',
        title: 'Wilayah Layanan',
        items: [
          'Area layanan utama Sahabat Holiday adalah Malang Kota.',
          'Layanan penjemputan dan pengantaran ke Kota Batu dapat dikenakan biaya tambahan sesuai ketentuan perusahaan.',
          'Perjalanan ke luar area Malang Raya memerlukan konfirmasi rute, jadwal, dan biaya tambahan sebelum pemesanan.',
          'Harga layanan dapat berbeda tergantung rute perjalanan, jarak tempuh, durasi penggunaan, dan tujuan perjalanan.',
          'Pelanggan wajib menginformasikan lokasi penjemputan dan tujuan perjalanan secara jelas sebelum memperoleh estimasi harga.',
        ],
      },
      {
        code: 'PASAL 3',
        title: 'Harga Rental Kendaraan',
        table: {
          headers: ['Armada Kendaraan', 'Harga Mulai / Hari', 'Status Harga'],
          rows: [
            { vehicle: 'Toyota Avanza', price: 'Rp700.000 / hari', status: 'Harga Mulai' },
            { vehicle: 'Toyota Innova Reborn', price: 'Rp1.100.000 / hari', status: 'Harga Mulai' },
            { vehicle: 'Toyota Innova Zenix', price: 'Rp1.200.000 / hari', status: 'Harga Mulai' },
            { vehicle: 'Toyota Hiace Premio', price: 'Konfirmasi WhatsApp', status: 'Konfirmasi WA' },
            { vehicle: 'Toyota Hiace Premio Luxury', price: 'Konfirmasi WhatsApp', status: 'Konfirmasi WA' },
            { vehicle: 'Toyota Hiace Commuter', price: 'Konfirmasi WhatsApp', status: 'Konfirmasi WA' },
            { vehicle: 'Toyota Alphard', price: 'Coming Soon', status: 'Coming Soon' },
            { vehicle: 'Toyota Fortuner', price: 'Coming Soon', status: 'Coming Soon' },
            { vehicle: 'Honda Brio', price: 'Coming Soon', status: 'Coming Soon' },
          ],
          footnote:
            'Harga mulai berlaku untuk sewa unit dasar dengan layanan driver dan wajib dikonfirmasi sebelum pembayaran.',
        },
        items: [
          'Harga kendaraan yang tertera merupakan harga mulai per hari dan belum termasuk biaya driver, BBM, tol, parkir, dan biaya layanan booking.',
          'Kendaraan dengan keterangan "Konfirmasi WhatsApp" wajib dikonfirmasi terlebih dahulu berdasarkan rute dan tanggal.',
          'Kendaraan berstatus "Coming Soon" tidak dapat dipesan maupun disimulasikan.',
          'Harga final selalu dikonfirmasi oleh Sahabat Holiday melalui WhatsApp sebelum pembayaran.',
        ],
      },
      {
        code: 'PASAL 4',
        title: 'Biaya Driver',
        items: [
          'Biaya jasa driver sebesar Rp250.000 per hari.',
          'Biaya driver merupakan komponen terpisah dari harga sewa kendaraan.',
          'Durasi penggunaan jasa driver harus disepakati sebelum pemesanan dikonfirmasi.',
          'Penambahan jam atau hari pemakaian driver harus dikonfirmasi terlebih dahulu dan dapat dikenakan biaya tambahan sesuai kesepakatan.',
          'Apabila terdapat paket khusus yang secara tertulis sudah termasuk driver, maka biaya driver tidak ditagihkan dua kali.',
        ],
      },
      {
        code: 'PASAL 5',
        title: 'Biaya BBM Berdasarkan Rute Perjalanan',
        highlight: {
          label: 'Penjelasan Resmi Kebijakan BBM',
          text: 'Biaya BBM dihitung berdasarkan rute dan tujuan perjalanan pelanggan. Estimasi biaya akan diinformasikan oleh Sahabat Holiday sebelum pemesanan dikonfirmasi.',
        },
        items: [
          'Harga rental kendaraan belum termasuk biaya BBM, kecuali disepakati secara tertulis dalam paket All-In tertentu.',
          'Biaya BBM dihitung berdasarkan rute perjalanan pelanggan, lokasi penjemputan, lokasi tujuan, estimasi jarak tempuh, medan perjalanan, dan jenis kendaraan.',
          'Biaya BBM dapat berbeda antara perjalanan dalam Malang Kota, Kota Batu, Bromo, Surabaya, Bandara Juanda, Pantai Malang Selatan, maupun tujuan luar kota lainnya.',
          'Estimasi biaya BBM wajib didiskusikan dan diinformasikan kepada pelanggan sebelum pemesanan dikonfirmasi dan dibayarkan.',
          'Jika pelanggan belum menentukan tujuan atau rute perjalanan secara jelas, biaya BBM tidak boleh dibuat secara sembarangan.',
          'Apabila website belum dapat menghitung biaya BBM secara otomatis, website harus menampilkan keterangan "Menunggu Konfirmasi Rute dan Biaya BBM".',
          'Perubahan rute, penambahan tujuan wisata, atau perjalanan pulang-pergi dapat memengaruhi estimasi biaya BBM.',
          'Pembayaran BBM dapat dilakukan berdasarkan kesepakatan, baik melalui estimasi rute sebelum berangkat, pengisian aktual sesuai kebutuhan perjalanan, maupun paket yang disepakati bersama.',
          'Semua skema pembayaran BBM harus disetujui pelanggan sebelum perjalanan dimulai.',
          'Sahabat Holiday tidak membebankan biaya BBM yang tidak diinformasikan atau tidak disetujui.',
        ],
      },
      {
        code: 'PASAL 6',
        title: 'Biaya Tol dan Parkir',
        subsections: [
          {
            heading: 'A. Biaya Tol',
            items: [
              'Harga rental kendaraan belum termasuk biaya tol.',
              'Biaya tol menyesuaikan lokasi penjemputan, lokasi tujuan, dan ruas tol yang dilalui.',
              'Estimasi biaya tol diinformasikan sebelum perjalanan apabila tersedia, sedangkan biaya aktual mengikuti tarif resmi gerbang tol.',
              'Perubahan rute yang melewati ruas tol berbeda dapat mengubah total biaya tol.',
            ],
          },
          {
            heading: 'B. Biaya Parkir',
            items: [
              'Harga rental kendaraan belum termasuk biaya parkir.',
              'Biaya parkir mengikuti tarif aktual di lokasi wisata, hotel, bandara, stasiun, restoran, atau area pemberhentian lainnya.',
              'Pelanggan membayar biaya parkir sesuai kondisi aktual atau sesuai kesepakatan perjalanan.',
              'Biaya parkir yang belum diketahui tidak boleh dihitung sebagai Rp0 sebelum rute dikonfirmasi.',
            ],
          },
        ],
      },
      {
        code: 'PASAL 7',
        title: 'Biaya Layanan Booking',
        items: [
          'Biaya layanan booking mulai Rp25.000 per pemesanan.',
          'Biaya layanan booking merupakan biaya administrasi pemesanan yang terpisah dari harga sewa kendaraan dan biaya driver.',
          'Nominal biaya layanan booking dikonfirmasi sebelum pembayaran.',
          'Biaya layanan booking tidak termasuk dalam perhitungan DP 50%.',
          'Biaya layanan booking tidak dapat dikembalikan dalam kondisi apa pun.',
        ],
      },
      {
        code: 'PASAL 8',
        title: 'Ketentuan Pembayaran DP',
        formula: {
          label: 'Rumus Perhitungan Pembayaran',
          expressions: [
            'DP = 50% × Total biaya yang telah disepakati',
            'Pembayaran awal = DP + biaya layanan booking',
            'Sisa pembayaran = Total biaya yang disepakati − DP',
          ],
        },
        items: [
          'Pelanggan wajib membayar DP minimal 50% dari total biaya pemesanan yang telah disepakati.',
          'Total biaya yang disepakati dapat mencakup harga rental kendaraan, biaya driver, biaya rute/wilayah, serta biaya lain yang sudah disetujui bersama.',
          'Apabila biaya BBM, tol, dan parkir belum diketahui atau belum dikonfirmasi, komponen tersebut TIDAK boleh dimasukkan sebagai Rp0 atau dianggap sebagai tagihan final.',
          'Jika estimasi BBM, tol, atau parkir belum tersedia, Sahabat Holiday wajib mengonfirmasi dasar perhitungan DP terlebih dahulu sebelum pelanggan melakukan pembayaran.',
          'Pembayaran awal pelanggan dihitung dengan rumus: Pembayaran awal = DP + biaya layanan booking.',
          'Sisa pembayaran adalah: Total biaya yang disepakati − DP, dan dilunasi sesuai kesepakatan sebelum atau saat layanan berlangsung.',
          'Pembayaran hanya sah melalui rekening atau metode pembayaran resmi yang diinformasikan Sahabat Holiday serta wajib disertai bukti transfer.',
          'Pemesanan belum dikonfirmasi sebelum pembayaran awal diverifikasi oleh Sahabat Holiday.',
        ],
      },
      {
        code: 'PASAL 9',
        title: 'Perubahan Rute dan Durasi',
        items: [
          'Pelanggan wajib menginformasikan perubahan rute, tujuan, lokasi jemput/antar, atau durasi rental melalui WhatsApp resmi Sahabat Holiday.',
          'Perubahan rute atau durasi dapat memengaruhi biaya sewa kendaraan, jasa driver, BBM, tol, dan parkir.',
          'Setiap penyesuaian biaya wajib diinformasikan dan disepakati bersama sebelum diberlakukan.',
          'Perpanjangan durasi penggunaan bergantung pada ketersediaan unit kendaraan dan jadwal driver.',
          'Driver tidak diperkenankan menetapkan perubahan tarif sepihak tanpa konfirmasi resmi Sahabat Holiday.',
        ],
      },
      {
        code: 'PASAL 10',
        title: 'Ketentuan Pembatalan dan Refund',
        items: [
          'Permohonan pembatalan booking wajib disampaikan melalui WhatsApp resmi Sahabat Holiday.',
          'Jika pelanggan membatalkan pemesanan setelah pembayaran DP diterima, pengembalian dana maksimal adalah 25% dari DP rental yang telah dibayarkan.',
          'Biaya layanan booking tidak termasuk dalam perhitungan refund dan tidak dapat dikembalikan.',
          'Nominal refund final ditentukan dan dikonfirmasi oleh Sahabat Holiday setelah verifikasi pembatalan.',
          'Ketentuan refund maksimal 25% bukan jaminan bahwa setiap pembatalan otomatis mendapatkan pengembalian dana sebesar 25%.',
          'Estimasi waktu pengembalian dana diinformasikan kepada pelanggan sebelum pembayaran dilakukan.',
          'Apabila terjadi pembatalan atau penyesuaian operasional dari pihak Sahabat Holiday maupun keadaan memaksa (force majeure), penyelesaian dilakukan secara transparan melalui kesepakatan kedua belah pihak.',
        ],
      },
      {
        code: 'PASAL 11',
        title: 'Kewajiban Pelanggan',
        items: [
          'Memberikan data nama, nomor WhatsApp aktif, jadwal, lokasi jemput, dan tujuan secara jujur serta akurat.',
          'Mematuhi batas kapasitas penumpang dan bagasi sesuai spesifikasi kendaraan yang dipesan.',
          'Tidak membawa barang terlarang, berbahaya, berbau menyengat, atau melanggar hukum.',
          'Menjaga kebersihan serta tidak merusak fasilitas interior dan eksterior kendaraan.',
          'Mematuhi peraturan lalu lintas dan arahan keselamatan dari driver selama perjalanan.',
          'Melakukan pembayaran DP, biaya layanan, serta pelunasan sesuai kesepakatan.',
          'Menginformasikan perubahan jadwal atau rute sedini mungkin kepada Sahabat Holiday.',
        ],
      },
      {
        code: 'PASAL 12',
        title: 'Kewajiban Sahabat Holiday',
        items: [
          'Menyediakan unit kendaraan yang bersih, layak jalan, dan sesuai pesanan yang telah dikonfirmasi.',
          'Menugaskan driver profesional yang berpengalaman, ramah, dan patuh standar layanan (tanpa lepas kunci).',
          'Menyampaikan rincian tarif sewa, jasa driver, jasa booking, dan ketentuan DP secara transparan sebelum pembayaran.',
          'Mengonfirmasi estimasi biaya BBM berdasarkan rute, tol, dan parkir secara jujur tanpa biaya tersembunyi.',
          'Memberikan informasi tepat waktu apabila terjadi penyesuaian operasional atau kendala tak terduga.',
          'Menjaga kerahasiaan data pemesanan pelanggan secara wajar.',
        ],
      },
      {
        code: 'PASAL 13',
        title: 'Persetujuan',
        items: [
          'Pelanggan wajib membaca ketentuan serta mencentang seluruh persetujuan aktif pada website sebelum melanjutkan pemesanan ke WhatsApp.',
          'Membuka halaman syarat, MOU, maupun kalkulator estimasi tidak otomatis menandai persetujuan pelanggan.',
          'Dengan melanjutkan pemesanan hingga konfirmasi melalui WhatsApp resmi, pelanggan menyatakan telah membaca, memahami, dan menyetujui seluruh Syarat dan Ketentuan Layanan Sahabat Holiday.',
        ],
      },
    ],
  };
}

export function getMouContent(locale: Locale): {
  title: string;
  kicker: string;
  partyFirstLabel: string;
  partyFirstDesc: string;
  partySecondLabel: string;
  partySecondDesc: string;
  componentTableHeading: string;
  componentHeaders: [string, string];
  componentTable: MouComponentRow[];
  fuelTollParkingClauseLabel: string;
  fuelTollParkingClause: string;
  articles: MouArticle[];
  summaryHeading: string;
  disclaimerNote: string;
  fieldLabels: {
    customerName: string;
    customerPhone: string;
    vehicleName: string;
    usageDate: string;
    pickupLocation: string;
    destination: string;
    travelRoute: string;
    estimatedDistance: string;
    rentalCost: string;
    driverCost: string;
    fuelEstimate: string;
    tollEstimate: string;
    parkingEstimate: string;
    bookingFee: string;
    agreedTotal: string;
    dpAmount: string;
    remainingPayment: string;
    consentStatus: string;
  };
} {
  if (locale === 'en') {
    return {
      title: 'MEMORANDUM OF UNDERSTANDING (MOU) — SAHABAT HOLIDAY CAR RENTAL BOOKING',
      kicker: 'Booking Agreement Summary',
      partyFirstLabel: 'FIRST PARTY',
      partyFirstDesc:
        'Sahabat Holiday, acting as the provider of chauffeur-driven vehicle rental and travel services.',
      partySecondLabel: 'SECOND PARTY',
      partySecondDesc:
        'The customer placing a booking request with Sahabat Holiday via official WhatsApp.',
      componentTableHeading: 'MOU Cost Component Summary',
      componentHeaders: ['Cost Component', 'Applicable Provision'],
      componentTable: [
        { component: 'Vehicle rental rate', provision: 'Starting price per vehicle model / Confirm via WhatsApp' },
        { component: 'Driver fee', provision: 'Rp250,000 per day (separate from vehicle rate)' },
        { component: 'Fuel (BBM)', provision: 'Calculated by travel route & confirmed prior to booking' },
        { component: 'Tolls', provision: 'Based on route & official toll gates traversed' },
        { component: 'Parking', provision: 'Actual fees according to trip destinations & locations' },
        { component: 'Booking service fee', provision: 'From Rp25,000 (non-refundable & excluded from DP base)' },
        { component: 'Total booking cost', provision: 'Confirmed by Sahabat Holiday prior to payment' },
        { component: 'Minimum DP', provision: '50% of agreed total cost' },
        { component: 'Initial payment', provision: 'DP + booking service fee' },
        { component: 'Remaining balance', provision: 'Agreed total cost − DP' },
      ],
      fuelTollParkingClauseLabel: 'Clause on Fuel (BBM), Tolls & Parking Separation',
      fuelTollParkingClause:
        'Both parties agree that fuel (BBM), tolls, and parking are separate cost components calculated based on the route and trip requirements. Any cost estimate or adjustment must be communicated to and approved by the customer before taking effect.',
      articles: [
        {
          number: '1',
          title: 'Article 1 – Scope of Chauffeur-Driven Booking',
          paragraphs: [
            'The customer agrees to the vehicle model, travel date, rental duration, pickup location, destination, route, and rates confirmed by Sahabat Holiday. All services strictly operate with a driver (no self-drive).',
          ],
        },
        {
          number: '2',
          title: 'Article 2 – Route-Based Fuel (BBM), Tolls & Parking',
          items: [
            'Vehicle rental rates exclude fuel (BBM), tolls, and parking unless stated otherwise in a written All-In agreement.',
            'Fuel estimates are based on route, destination, distance, and vehicle type, and are communicated before booking confirmation.',
            'If route-based fuel, toll, or parking estimates are unavailable at simulation, they are shown as unconfirmed rather than Rp0.',
          ],
        },
        {
          number: '3',
          title: 'Article 3 – Down Payment (DP) & Payment Verification',
          items: [
            'Minimum down payment (DP) of 50% of the agreed total cost.',
            'Booking service fee starting from Rp25,000 is added separately to the initial payment (Initial payment = DP + booking service fee).',
            'Remaining balance is Total agreed cost − DP, settled before or during service as agreed.',
            'Payments are valid only through official payment channels provided by Sahabat Holiday with verified transfer proof.',
          ],
        },
        {
          number: '4',
          title: 'Article 4 – Route & Duration Adjustments',
          paragraphs: [
            'Any route, extra stop, pickup/drop-off, or duration change must be coordinated via official WhatsApp and agreed by both parties prior to execution. Drivers cannot unilaterally change pricing.',
          ],
        },
        {
          number: '5',
          title: 'Article 5 – Cancellation and Refund Policy',
          items: [
            'Customer cancellations via official WhatsApp follow Sahabat Holiday’s refund rules.',
            'Maximum refund is 25% of the rental DP paid (not an automatic guarantee).',
            'The booking service fee is excluded from refund calculations and is non-refundable.',
            'The final refund nominal and processing timeframe are confirmed after cancellation verification.',
          ],
        },
        {
          number: '6',
          title: 'Article 6 – Active Customer Consent',
          paragraphs: [
            'By checking all three active agreement boxes and continuing booking via WhatsApp, the customer confirms having read, understood, and accepted Sahabat Holiday’s Service Terms and this MOU.',
          ],
        },
      ],
      summaryHeading: 'Complete Booking MOU Information (18 Fields)',
      disclaimerNote:
        'This MOU serves as a binding booking summary and reference, not a digital signature or automatic proof of payment. Final booking confirmation occurs only after payment verification by Sahabat Holiday.',
      fieldLabels: {
        customerName: '1. Customer Name',
        customerPhone: '2. WhatsApp Number',
        vehicleName: '3. Vehicle Type',
        usageDate: '4. Travel Date',
        pickupLocation: '5. Pickup Location',
        destination: '6. Destination',
        travelRoute: '7. Travel Route',
        estimatedDistance: '8. Estimated Distance (if available)',
        rentalCost: '9. Vehicle Rental Cost',
        driverCost: '10. Driver Cost',
        fuelEstimate: '11. Fuel (BBM) Estimate',
        tollEstimate: '12. Toll Estimate',
        parkingEstimate: '13. Parking Estimate',
        bookingFee: '14. Booking Service Fee',
        agreedTotal: '15. Total Cost',
        dpAmount: '16. Down Payment (DP 50%)',
        remainingPayment: '17. Remaining Payment',
        consentStatus: '18. Consent Status',
      },
    };
  }

  return {
    title: 'MEMORANDUM OF UNDERSTANDING (MOU) PEMESANAN LAYANAN RENTAL MOBIL SAHABAT HOLIDAY',
    kicker: 'Ringkasan Kesepakatan Pemesanan',
    partyFirstLabel: 'PIHAK PERTAMA',
    partyFirstDesc:
      'Sahabat Holiday sebagai penyedia layanan rental kendaraan dengan driver dan perjalanan wisata.',
    partySecondLabel: 'PIHAK KEDUA',
    partySecondDesc:
      'Pelanggan yang melakukan pemesanan layanan Sahabat Holiday melalui WhatsApp resmi.',
    componentTableHeading: 'Ringkasan Komponen Biaya MOU Pemesanan',
    componentHeaders: ['Komponen', 'Ketentuan'],
    componentTable: [
      { component: 'Harga kendaraan', provision: 'Sesuai harga mulai / konfirmasi WhatsApp' },
      { component: 'Driver', provision: 'Rp250.000 per hari (terpisah dari harga kendaraan)' },
      { component: 'BBM', provision: 'Berdasarkan rute dan tujuan perjalanan' },
      { component: 'Tol', provision: 'Berdasarkan rute dan gerbang tol yang dilalui' },
      { component: 'Parkir', provision: 'Berdasarkan lokasi dan tarif aktual tujuan' },
      { component: 'Jasa booking', provision: 'Mulai Rp25.000 (tidak termasuk DP & non-refundable)' },
      { component: 'Total biaya', provision: 'Dikonfirmasi Sahabat Holiday sebelum pembayaran' },
      { component: 'DP minimum', provision: '50% dari total biaya yang telah disepakati' },
      { component: 'Pembayaran awal', provision: 'DP + biaya layanan booking' },
      { component: 'Sisa pembayaran', provision: 'Total biaya yang disepakati − DP' },
    ],
    fuelTollParkingClauseLabel: 'Klausul Pemisahan Biaya BBM, Tol, dan Parkir',
    fuelTollParkingClause:
      'Para pihak menyepakati bahwa biaya BBM, tol, dan parkir merupakan komponen biaya terpisah yang dihitung berdasarkan rute dan kebutuhan perjalanan. Setiap estimasi atau perubahan biaya harus dikomunikasikan dan disetujui oleh pelanggan sebelum diberlakukan.',
    articles: [
      {
        number: '1',
        title: 'Pasal 1 – Kesepakatan Layanan Dengan Driver',
        paragraphs: [
          'Pelanggan menyetujui jenis kendaraan, tanggal perjalanan, durasi pemakaian, lokasi penjemputan, lokasi tujuan, rute, serta biaya yang telah dikonfirmasi oleh Sahabat Holiday. Seluruh layanan wajib menggunakan driver dan tidak melayani lepas kunci.',
        ],
      },
      {
        number: '2',
        title: 'Pasal 2 – Komponen BBM, Tol, dan Parkir Berdasarkan Rute',
        items: [
          'Harga rental kendaraan belum termasuk biaya BBM, tol, dan parkir, kecuali disepakati tertulis dalam paket All-In.',
          'Estimasi BBM dihitung berdasarkan rute, jarak, medan perjalanan, serta jenis kendaraan dan diinformasikan sebelum konfirmasi.',
          'Jika estimasi BBM, tol, atau parkir belum tersedia pada website, statusnya dinyatakan belum dikonfirmasi (tidak dihitung sebagai Rp0).',
        ],
      },
      {
        number: '3',
        title: 'Pasal 3 – Pembayaran DP 50% & Verifikasi',
        items: [
          'DP minimal 50% dari total biaya pemesanan yang telah disepakati.',
          'Biaya layanan booking mulai Rp25.000 ditambahkan terpisah (Pembayaran awal = DP + biaya layanan booking).',
          'Sisa pembayaran adalah Total biaya yang disepakati − DP dan dilunasi sesuai kesepakatan.',
          'Pembayaran hanya dilakukan melalui metode pembayaran resmi Sahabat Holiday disertai bukti transfer untuk verifikasi.',
        ],
      },
      {
        number: '4',
        title: 'Pasal 4 – Perubahan Rute & Durasi',
        paragraphs: [
          'Setiap perubahan rute, penambahan tujuan, lokasi jemput/antar, atau perpanjangan waktu harus dikonfirmasikan melalui WhatsApp resmi dan disetujui bersama. Driver tidak berwenang mengubah tarif secara sepihak.',
        ],
      },
      {
        number: '5',
        title: 'Pasal 5 – Pembatalan dan Pengembalian Dana (Refund)',
        items: [
          'Pembatalan oleh pelanggan melalui WhatsApp resmi mengikuti kebijakan refund Sahabat Holiday.',
          'Pengembalian dana maksimal 25% dari DP rental yang telah dibayarkan (bukan jaminan otomatis).',
          'Biaya layanan booking tidak termasuk perhitungan refund dan tidak dapat dikembalikan.',
          'Nominal refund final dan estimasi waktu proses dikonfirmasi setelah verifikasi pembatalan.',
        ],
      },
      {
        number: '6',
        title: 'Pasal 6 – Persetujuan Aktif Pelanggan',
        paragraphs: [
          'Dengan mencentang ketiga kotak persetujuan secara aktif dan melanjutkan pemesanan via WhatsApp, pelanggan menyatakan telah membaca, memahami, dan menyetujui Syarat & Ketentuan Layanan serta MOU Pemesanan Sahabat Holiday.',
        ],
      },
    ],
    summaryHeading: 'Kolom Informasi Lengkap MOU Pemesanan (18 Poin)',
    disclaimerNote:
      'MOU ini menjadi ringkasan kesepakatan pemesanan yang mengacu pada Syarat & Ketentuan Layanan Sahabat Holiday, bukan tanda tangan digital atau bukti pembayaran otomatis. Pemesanan terkonfirmasi setelah pembayaran awal diverifikasi.',
    fieldLabels: {
      customerName: '1. Nama Pelanggan',
      customerPhone: '2. Nomor WhatsApp',
      vehicleName: '3. Jenis Kendaraan',
      usageDate: '4. Tanggal Perjalanan',
      pickupLocation: '5. Lokasi Penjemputan',
      destination: '6. Lokasi Tujuan',
      travelRoute: '7. Rute Perjalanan',
      estimatedDistance: '8. Estimasi Jarak (jika tersedia)',
      rentalCost: '9. Biaya Rental Kendaraan',
      driverCost: '10. Biaya Driver',
      fuelEstimate: '11. Estimasi Biaya BBM',
      tollEstimate: '12. Estimasi Biaya Tol',
      parkingEstimate: '13. Estimasi Biaya Parkir',
      bookingFee: '14. Biaya Layanan Booking',
      agreedTotal: '15. Total Biaya',
      dpAmount: '16. DP (50%)',
      remainingPayment: '17. Sisa Pembayaran',
      consentStatus: '18. Status Persetujuan',
    },
  };
}
