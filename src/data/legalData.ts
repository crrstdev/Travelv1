import type { Locale } from '../types/rental';

export const TERMS_DOC_VERSION = 'v1.0-2026-12';
export const MOU_DOC_VERSION = 'v1.0-2026-12';
export const LEGAL_EFFECTIVE_DATE = {
  id: '20 Desember 2026',
  en: 'December 20, 2026',
} as const;

export interface LegalSection {
  code: string;
  title: string;
  items: string[];
  formula?: {
    label: string;
    expression: string;
  };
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
  agreedTotalLabel?: string;
  dpAmountLabel?: string;
  bookingFeeLabel?: string;
  remainingPaymentLabel?: string;
}

export function getTermsContent(locale: Locale): {
  title: string;
  kicker: string;
  subtitle: string;
  sections: LegalSection[];
} {
  if (locale === 'en') {
    return {
      title: 'Sahabat Holiday Service Terms and Conditions',
      kicker: 'Official Legal Document',
      subtitle:
        'Please read these service terms carefully covering chauffeur-driven rental rules, pricing, down payments, booking fees, cancellations, refunds, and schedule changes.',
      sections: [
        {
          code: 'A',
          title: 'General Provisions',
          items: [
            'Sahabat Holiday provides vehicle rental services strictly with a driver.',
            'All available vehicles operate as chauffeur-driven services; self-drive rentals are not offered.',
            'Customers must provide accurate and complete booking information.',
            'Displayed vehicle rates are starting prices and may vary by date, duration, location, and trip requirements.',
            'The final price must be confirmed via WhatsApp before any payment is made.',
            'Vehicle availability must be confirmed in advance.',
          ],
        },
        {
          code: 'B',
          title: 'Pricing and Additional Fees',
          items: [
            'Vehicle rental rates exclude driver fees, tolls, and parking.',
            'The driver service fee is Rp250,000 per day.',
            'Toll charges vary depending on the pickup location and travel route.',
            'Parking fees follow actual charges at each location.',
            'The booking service fee starts from Rp25,000 and the final amount is confirmed prior to payment.',
            'All additional fees must be communicated to the customer before being agreed upon.',
          ],
        },
        {
          code: 'C',
          title: 'Down Payment (DP) Terms',
          formula: {
            label: 'Initial Payment Formula',
            expression: 'Initial payment = 50% DP + booking service fee',
          },
          items: [
            'Customers must pay a minimum down payment (DP) of 50% of the agreed total booking cost.',
            'The Rp25,000 booking service fee is added separately to the initial payment.',
            'The initial payment is calculated using the formula: Initial payment = 50% DP + booking service fee.',
            'The DP is calculated from the total vehicle rental, driver fee, and other agreed charges included in the booking price.',
            'Unknown toll and parking charges are excluded from the provisional DP calculation.',
            'The remaining balance must be settled as agreed before or during the service.',
            'A booking is not considered confirmed until payment is received and verified by Sahabat Holiday.',
            'Customers must retain proof of payment.',
          ],
        },
        {
          code: 'D',
          title: 'Cancellation and Refund Policy',
          items: [
            'Booking cancellations must be submitted via Sahabat Holiday’s official WhatsApp.',
            'If a customer cancels after DP payment has been received, the maximum refund is 25% of the rental DP paid.',
            'The booking service fee is excluded from refund calculations and is non-refundable.',
            'A maximum 25% refund is not a guarantee that every cancellation automatically receives 25%.',
            'The final refund amount is determined and communicated by Sahabat Holiday after cancellation verification.',
            'Refunds are processed via an agreed payment method.',
            'The estimated refund processing time must be communicated to the customer before payment.',
            'In special circumstances or changes initiated by Sahabat Holiday, resolution is reached by mutual agreement under applicable terms.',
          ],
        },
        {
          code: 'E',
          title: 'Schedule Changes',
          items: [
            'Any schedule change must be communicated via WhatsApp.',
            'Schedule changes are subject to vehicle availability.',
            'Changes to pickup location, duration, or route may result in price adjustments.',
            'Modifications are valid only after confirmation from Sahabat Holiday.',
          ],
        },
      ],
    };
  }

  return {
    title: 'Syarat dan Ketentuan Layanan Sahabat Holiday',
    kicker: 'Dokumen Resmi Layanan',
    subtitle:
      'Mohon membaca seluruh ketentuan layanan rental dengan pengemudi, rincian biaya tambahan, pembayaran DP 50%, pembatalan, refund, dan perubahan jadwal berikut ini.',
    sections: [
      {
        code: 'A',
        title: 'Ketentuan Umum',
        items: [
          'Sahabat Holiday menyediakan layanan rental kendaraan dengan pengemudi.',
          'Seluruh kendaraan yang tersedia merupakan layanan dengan driver dan tidak melayani rental lepas kunci.',
          'Pelanggan wajib memberikan informasi pemesanan yang benar.',
          'Harga kendaraan merupakan harga mulai dan dapat berubah sesuai tanggal, durasi, lokasi, serta kebutuhan perjalanan.',
          'Harga final wajib dikonfirmasi melalui WhatsApp sebelum pembayaran.',
          'Ketersediaan kendaraan harus dikonfirmasi terlebih dahulu.',
        ],
      },
      {
        code: 'B',
        title: 'Ketentuan Harga dan Biaya Tambahan',
        items: [
          'Harga rental kendaraan belum termasuk biaya driver, tol, dan parkir.',
          'Biaya driver sebesar Rp250.000 per hari.',
          'Biaya tol menyesuaikan lokasi penjemputan dan rute perjalanan.',
          'Biaya parkir mengikuti tarif aktual di lokasi.',
          'Biaya layanan booking mulai Rp25.000 dan nominalnya dikonfirmasi sebelum pembayaran.',
          'Biaya tambahan wajib diinformasikan kepada pelanggan sebelum disepakati.',
        ],
      },
      {
        code: 'C',
        title: 'Ketentuan Pembayaran DP',
        formula: {
          label: 'Rumus Pembayaran Awal',
          expression: 'Pembayaran awal = DP 50% + biaya layanan booking',
        },
        items: [
          'Pelanggan wajib membayar DP minimal 50% dari total biaya pemesanan yang telah disepakati.',
          'Biaya layanan booking Rp25.000 ditambahkan secara terpisah pada pembayaran awal.',
          'Pembayaran awal dihitung dengan rumus: Pembayaran awal = DP 50% + biaya layanan booking.',
          'DP dihitung dari total biaya rental dan driver serta biaya lain yang sudah disepakati sebagai bagian dari harga pemesanan.',
          'Biaya tol dan parkir yang belum diketahui tidak dimasukkan ke perhitungan DP sementara.',
          'Sisa pembayaran wajib dilunasi sesuai kesepakatan sebelum atau saat layanan berlangsung.',
          'Pemesanan belum dianggap terkonfirmasi sebelum pembayaran diterima dan diverifikasi oleh Sahabat Holiday.',
          'Pelanggan wajib menyimpan bukti pembayaran.',
        ],
      },
      {
        code: 'D',
        title: 'Ketentuan Pembatalan dan Refund',
        items: [
          'Pembatalan booking wajib disampaikan melalui WhatsApp resmi Sahabat Holiday.',
          'Jika pelanggan membatalkan pesanan setelah pembayaran DP diterima, pengembalian dana maksimal sebesar 25% dari nominal DP rental yang telah dibayarkan.',
          'Biaya layanan booking tidak termasuk dalam perhitungan refund dan tidak dikembalikan.',
          'Refund maksimal 25% bukan jaminan bahwa setiap pembatalan otomatis mendapatkan refund sebesar 25%.',
          'Nominal refund final ditentukan dan diinformasikan oleh Sahabat Holiday setelah verifikasi pembatalan.',
          'Proses refund dilakukan melalui metode pembayaran yang disepakati.',
          'Estimasi waktu pengembalian dana harus diinformasikan kepada pelanggan sebelum pembayaran.',
          'Apabila terdapat keadaan khusus atau perubahan dari pihak Sahabat Holiday, penyelesaian dilakukan melalui kesepakatan dengan pelanggan sesuai ketentuan yang berlaku.',
        ],
      },
      {
        code: 'E',
        title: 'Perubahan Jadwal',
        items: [
          'Perubahan jadwal wajib diinformasikan melalui WhatsApp.',
          'Perubahan jadwal bergantung pada ketersediaan kendaraan.',
          'Perubahan lokasi, durasi, dan rute dapat menyebabkan perubahan biaya.',
          'Perubahan pesanan hanya berlaku setelah mendapatkan konfirmasi dari Sahabat Holiday.',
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
  articles: MouArticle[];
  summaryHeading: string;
  disclaimerNote: string;
  fieldLabels: {
    customerName: string;
    customerPhone: string;
    vehicleName: string;
    orderDate: string;
    usageDate: string;
    agreedTotal: string;
    dpAmount: string;
    bookingFee: string;
    remainingPayment: string;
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
      articles: [
        {
          number: '1',
          title: 'Article 1 – Booking Agreement',
          paragraphs: [
            'The customer agrees to the vehicle type, travel date, rental duration, pickup location, destination, and pricing confirmed by Sahabat Holiday.',
          ],
        },
        {
          number: '2',
          title: 'Article 2 – Payment',
          items: [
            'Minimum down payment (DP) of 50% of the agreed total cost.',
            'The booking service fee is added separately.',
            'The remaining balance is settled as agreed.',
            'Payments are made strictly through official payment methods communicated by Sahabat Holiday.',
            'Proof of payment must be submitted for verification.',
          ],
        },
        {
          number: '3',
          title: 'Article 3 – Cancellation and Refund',
          items: [
            'Cancellations by the customer follow Sahabat Holiday’s refund policy.',
            'Maximum refund is 25% of the rental DP paid.',
            'The booking service fee is non-refundable.',
            'The final refund amount is confirmed after cancellation verification.',
          ],
        },
        {
          number: '4',
          title: 'Article 4 – Additional Charges',
          paragraphs: [
            'Driver fees, tolls, parking, and any other charges excluded from the vehicle rental rate will be communicated separately and agreed upon by both parties.',
          ],
        },
        {
          number: '5',
          title: 'Article 5 – Consent',
          paragraphs: [
            'By agreeing to this document, the customer confirms having read and understood Sahabat Holiday’s booking, payment, cancellation, and refund terms.',
          ],
        },
      ],
      summaryHeading: 'Booking Information Summary',
      disclaimerNote:
        'This MOU serves as a booking agreement summary, not a digital signature or automatic proof of payment.',
      fieldLabels: {
        customerName: 'Customer Name',
        customerPhone: 'WhatsApp Number',
        vehicleName: 'Booked Vehicle',
        orderDate: 'Booking Date',
        usageDate: 'Usage Date',
        agreedTotal: 'Agreed Total Cost',
        dpAmount: 'Down Payment (DP) Amount',
        bookingFee: 'Booking Service Fee',
        remainingPayment: 'Remaining Balance',
      },
    };
  }

  return {
    title:
      'MEMORANDUM OF UNDERSTANDING (MOU) PEMESANAN LAYANAN RENTAL MOBIL SAHABAT HOLIDAY',
    kicker: 'Ringkasan Kesepakatan Pemesanan',
    partyFirstLabel: 'PIHAK PERTAMA',
    partyFirstDesc:
      'Sahabat Holiday sebagai penyedia layanan rental kendaraan dan perjalanan.',
    partySecondLabel: 'PIHAK KEDUA',
    partySecondDesc:
      'Pelanggan yang melakukan pemesanan layanan Sahabat Holiday melalui WhatsApp.',
    articles: [
      {
        number: '1',
        title: 'Pasal 1 – Kesepakatan Pemesanan',
        paragraphs: [
          'Pelanggan menyetujui jenis kendaraan, tanggal pemakaian, durasi rental, lokasi penjemputan, tujuan perjalanan, serta biaya yang telah dikonfirmasi oleh Sahabat Holiday.',
        ],
      },
      {
        number: '2',
        title: 'Pasal 2 – Pembayaran',
        items: [
          'DP minimal 50% dari total biaya yang disepakati.',
          'Biaya layanan booking ditambahkan secara terpisah.',
          'Sisa pembayaran dilunasi sesuai kesepakatan.',
          'Pembayaran hanya dilakukan melalui metode pembayaran resmi yang diinformasikan Sahabat Holiday.',
          'Bukti pembayaran wajib disampaikan untuk verifikasi.',
        ],
      },
      {
        number: '3',
        title: 'Pasal 3 – Pembatalan dan Pengembalian Dana',
        items: [
          'Pembatalan oleh pelanggan mengikuti kebijakan refund Sahabat Holiday.',
          'Pengembalian dana maksimal 25% dari DP rental yang telah dibayarkan.',
          'Biaya layanan booking tidak dikembalikan.',
          'Nominal refund final dikonfirmasi setelah verifikasi pembatalan.',
        ],
      },
      {
        number: '4',
        title: 'Pasal 4 – Biaya Tambahan',
        paragraphs: [
          'Biaya driver, tol, parkir, dan biaya lain yang belum termasuk dalam harga rental akan diinformasikan secara terpisah dan disepakati oleh kedua pihak.',
        ],
      },
      {
        number: '5',
        title: 'Pasal 5 – Persetujuan',
        paragraphs: [
          'Dengan menyetujui dokumen ini, pelanggan menyatakan telah membaca dan memahami ketentuan pemesanan, pembayaran, pembatalan, serta refund Sahabat Holiday.',
        ],
      },
    ],
    summaryHeading: 'Kolom Informasi Pemesanan',
    disclaimerNote:
      'MOU ini menjadi ringkasan kesepakatan pemesanan, bukan tanda tangan digital atau bukti pembayaran otomatis.',
    fieldLabels: {
      customerName: 'Nama Pelanggan',
      customerPhone: 'Nomor WhatsApp',
      vehicleName: 'Kendaraan yang Dipesan',
      orderDate: 'Tanggal Pemesanan',
      usageDate: 'Tanggal Penggunaan',
      agreedTotal: 'Total Biaya yang Disepakati',
      dpAmount: 'Nominal DP',
      bookingFee: 'Biaya Layanan Booking',
      remainingPayment: 'Sisa Pembayaran',
    },
  };
}
