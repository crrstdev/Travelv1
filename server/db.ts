import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import mysql from 'mysql2/promise';

export type DbDriver = 'mysql' | 'sqlite';

export interface DbRunResult {
  insertId: number;
  affectedRows: number;
}

const DB_DRIVER: DbDriver =
  process.env.DB_DRIVER === 'mysql' &&
  Boolean(process.env.MYSQL_HOST && process.env.MYSQL_USER && process.env.MYSQL_DATABASE)
    ? 'mysql'
    : 'sqlite';

let mysqlPool: mysql.Pool | null = null;
let sqliteDb: DatabaseSync | null = null;

export function getDbDriver(): DbDriver {
  return DB_DRIVER;
}

function getSqlite(): DatabaseSync {
  if (!sqliteDb) {
    const dataDir = path.resolve(process.cwd(), 'data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    const dbPath = path.join(dataDir, 'sahabatholiday.db');
    sqliteDb = new DatabaseSync(dbPath);
    sqliteDb.exec('PRAGMA foreign_keys = ON;');
    sqliteDb.exec('PRAGMA journal_mode = WAL;');
  }
  return sqliteDb;
}

function getMysqlPool(): mysql.Pool {
  if (!mysqlPool) {
    mysqlPool = mysql.createPool({
      host: process.env.MYSQL_HOST,
      port: Number(process.env.MYSQL_PORT || 3306),
      user: process.env.MYSQL_USER,
      password: process.env.MYSQL_PASSWORD || '',
      database: process.env.MYSQL_DATABASE,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      dateStrings: true,
    });
  }
  return mysqlPool;
}

export async function queryAll<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = [],
): Promise<T[]> {
  if (DB_DRIVER === 'mysql') {
    const [rows] = await getMysqlPool().execute(sql, params as never[]);
    return rows as T[];
  }
  const stmt = getSqlite().prepare(sql);
  return stmt.all(...(params as never[])) as T[];
}

export async function queryOne<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = [],
): Promise<T | null> {
  const rows = await queryAll<T>(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

export async function executeSql(
  sql: string,
  params: unknown[] = [],
): Promise<DbRunResult> {
  if (DB_DRIVER === 'mysql') {
    const [result] = await getMysqlPool().execute(sql, params as never[]);
    const header = result as mysql.ResultSetHeader;
    return {
      insertId: Number(header.insertId || 0),
      affectedRows: Number(header.affectedRows || 0),
    };
  }
  const stmt = getSqlite().prepare(sql);
  const info = stmt.run(...(params as never[]));
  return {
    insertId: Number(info.lastInsertRowid || 0),
    affectedRows: Number(info.changes || 0),
  };
}

const SQLITE_SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('superadmin', 'admin')),
  is_active INTEGER NOT NULL DEFAULT 1,
  last_login_at TEXT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS vehicles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vehicle_code TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Toyota Avanza', 'Toyota Innova Reborn', 'Toyota Hiace', 'Isuzu Elf Long')),
  main_image TEXT NOT NULL,
  passenger_capacity INTEGER NOT NULL,
  transmission TEXT NOT NULL DEFAULT 'Manual' CHECK (transmission IN ('Manual', 'Automatic')),
  year INTEGER NOT NULL,
  description TEXT NOT NULL,
  facilities TEXT NOT NULL,
  availability_status TEXT NOT NULL DEFAULT 'available' CHECK (availability_status IN ('available', 'rented', 'maintenance')),
  is_featured INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS vehicle_images (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vehicle_id INTEGER NOT NULL,
  image_url TEXT NOT NULL,
  caption TEXT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS vehicle_prices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vehicle_id INTEGER NOT NULL UNIQUE,
  base_price REAL NULL,
  with_driver_price REAL NULL,
  self_drive_price REAL NULL,
  overtime_per_hour REAL NULL,
  currency TEXT NOT NULL DEFAULT 'IDR',
  price_notes TEXT NULL,
  updated_by INTEGER NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS customers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL UNIQUE,
  email TEXT NULL,
  city TEXT NULL DEFAULT 'Malang Kota',
  notes TEXT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  booking_code TEXT NOT NULL UNIQUE,
  vehicle_id INTEGER NOT NULL,
  customer_id INTEGER NOT NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  duration_days INTEGER NOT NULL,
  pickup_location TEXT NOT NULL,
  service_type TEXT NOT NULL DEFAULT 'dengan_sopir' CHECK (service_type IN ('dengan_sopir', 'lepas_kunci')),
  unit_price REAL NULL,
  estimated_total REAL NULL,
  notes TEXT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'rejected', 'completed', 'cancelled')),
  whatsapp_opened_at TEXT NULL,
  confirmed_by INTEGER NULL,
  confirmed_at TEXT NULL,
  rejection_reason TEXT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  FOREIGN KEY (confirmed_by) REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS testimonials (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_name TEXT NOT NULL,
  customer_role TEXT NOT NULL,
  rating INTEGER NOT NULL DEFAULT 5,
  quote TEXT NOT NULL,
  vehicle_used TEXT NULL,
  avatar_initials TEXT NULL,
  is_published INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS settings (
  setting_key TEXT PRIMARY KEY,
  setting_value TEXT NOT NULL,
  setting_group TEXT NOT NULL DEFAULT 'general' CHECK (setting_group IN ('whatsapp', 'location', 'seo', 'general')),
  updated_by INTEGER NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS admin_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NULL,
  user_email TEXT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NULL,
  details TEXT NULL,
  ip_address TEXT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE
);
`;

async function seedInitialData(): Promise<void> {
  const defaultSettings: Array<{ key: string; value: string; group: string }> = [
    { key: 'whatsapp_number', value: '6282343717712', group: 'whatsapp' },
    { key: 'whatsapp_display', value: '0823-4371-7712', group: 'whatsapp' },
    {
      key: 'whatsapp_greeting',
      value: 'Halo Sahabat Holiday, saya ingin booking kendaraan.',
      group: 'whatsapp',
    },
    { key: 'office_city', value: 'Malang Kota, Jawa Timur', group: 'location' },
    {
      key: 'office_address',
      value: 'Malang Kota, Jawa Timur (Detail alamat kantor dapat diatur melalui Dashboard Admin)',
      group: 'location',
    },
    {
      key: 'service_areas',
      value:
        'Malang Kota, Stasiun Malang Kota Baru, Bandara Abdulrachman Saleh, Terminal Arjosari, Kota Batu, Bromo & Jawa Timur',
      group: 'location',
    },
    {
      key: 'pickup_instructions',
      value:
        'Penjemputan tersedia di area Malang Kota, Stasiun Kota Baru, Bandara Abdulrachman Saleh, hotel, maupun titik temu yang disepakati bersama tim Sahabat Holiday.',
      group: 'location',
    },
    { key: 'map_lat', value: '-7.9797', group: 'location' },
    { key: 'map_lng', value: '112.6304', group: 'location' },
    {
      key: 'seo_title',
      value: 'Sahabat Holiday – Rental Mobil Malang Kota Terpercaya',
      group: 'seo',
    },
    {
      key: 'seo_description',
      value:
        'Sewa mobil di Malang Kota bersama Sahabat Holiday. Tersedia Toyota Avanza, Innova Reborn, Hiace, dan Isuzu Elf Long lepas kunci atau dengan sopir berpengalaman.',
      group: 'seo',
    },
    {
      key: 'seo_keywords',
      value:
        'Rental Mobil Malang Kota, Sewa Mobil Malang, Rental Avanza Malang, Rental Innova Reborn Malang, Rental Hiace Malang, Rental Elf Malang',
      group: 'seo',
    },
    { key: 'canonical_base', value: 'https://sahabatholiday.com', group: 'seo' },
  ];

  for (const item of defaultSettings) {
    const existing = await queryOne<{ setting_key: string }>(
      'SELECT setting_key FROM settings WHERE setting_key = ?',
      [item.key],
    );
    if (!existing) {
      await executeSql(
        'INSERT INTO settings (setting_key, setting_value, setting_group) VALUES (?, ?, ?)',
        [item.key, item.value, item.group],
      );
    }
  }

  const vehicleCount = await queryOne<{ total: number }>(
    'SELECT COUNT(*) AS total FROM vehicles',
  );
  if (!vehicleCount || Number(vehicleCount.total) === 0) {
    const seedVehicles = [
      {
        code: 'SH-AVZ-01',
        slug: 'toyota-avanza-malang',
        name: 'Toyota Avanza',
        category: 'Toyota Avanza',
        mainImage: '/src/assets/images/fleet_toyota_avanza_1797512052931.jpg',
        capacity: 7,
        transmission: 'Automatic',
        year: 2024,
        description:
          'MPV keluarga 7-penumpang yang lincah, hemat bahan bakar, dan nyaman untuk mobilitas dalam Malang Kota, wisata Kota Batu, hingga perjalanan dinas.',
        facilities: JSON.stringify([
          'AC Double Blower',
          'Audio & Bluetooth',
          'USB Charging Port',
          'Bagasi Fleksibel',
          'Asuransi Perjalanan',
        ]),
        isFeatured: 1,
      },
      {
        code: 'SH-INV-01',
        slug: 'toyota-innova-reborn-malang',
        name: 'Toyota Innova Reborn',
        category: 'Toyota Innova Reborn',
        mainImage: '/src/assets/images/fleet_innova_reborn_1797512053796.jpg',
        capacity: 7,
        transmission: 'Automatic',
        year: 2023,
        description:
          'MPV eksekutif bermesin bertenaga dengan suspensi empuk dan kabin senyap. Ideal untuk perjalanan bisnis, keluarga, serta wisata Bromo dan luar kota.',
        facilities: JSON.stringify([
          'Captain Seat / Kabin Luas',
          'AC Digital Climate',
          'Head Unit Touchscreen',
          'Suspensi Nyaman',
          'Air Mineral & Tisu',
        ]),
        isFeatured: 1,
      },
      {
        code: 'SH-HIA-01',
        slug: 'toyota-hiace-malang',
        name: 'Toyota Hiace',
        category: 'Toyota Hiace',
        mainImage: '/src/assets/images/fleet_toyota_hiace_1797512053643.jpg',
        capacity: 14,
        transmission: 'Manual',
        year: 2023,
        description:
          'Minibus eksekutif berkapasitas hingga 14 penumpang dengan ruang kaki lega dan atap tinggi. Pilihan utama rombongan wisata keluarga, tamu perusahaan, dan ziarah.',
        facilities: JSON.stringify([
          '14 Kursi Reclining',
          'AC Individual Per Baris',
          'Audio Karaoke & Mic',
          'Charger Tiap Baris',
          'Bagasi Belakang Luas',
        ]),
        isFeatured: 1,
      },
      {
        code: 'SH-ELF-01',
        slug: 'isuzu-elf-long-malang',
        name: 'Isuzu Elf Long',
        category: 'Isuzu Elf Long',
        mainImage: '/src/assets/images/fleet_isuzu_elf_1797512054050.jpg',
        capacity: 19,
        transmission: 'Manual',
        year: 2023,
        description:
          'Microbus long-chassis berkapasitas 19 penumpang untuk kebutuhan study tour, gathering kantor, dan rombongan besar di Malang Raya serta seluruh Jawa Timur.',
        facilities: JSON.stringify([
          '19 Kursi Ergonomis',
          'AC Ducting Dingin',
          'TV LED & Sound System',
          'Bagasi Ekstra Besar',
          'Sopir Berpengalaman Rute Jatim',
        ]),
        isFeatured: 0,
      },
    ];

    for (const v of seedVehicles) {
      const res = await executeSql(
        `INSERT INTO vehicles (
          vehicle_code, slug, name, category, main_image,
          passenger_capacity, transmission, year, description,
          facilities, availability_status, is_featured
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'available', ?)`,
        [
          v.code,
          v.slug,
          v.name,
          v.category,
          v.mainImage,
          v.capacity,
          v.transmission,
          v.year,
          v.description,
          v.facilities,
          v.isFeatured,
        ],
      );

      await executeSql(
        'INSERT INTO vehicle_images (vehicle_id, image_url, caption, sort_order) VALUES (?, ?, ?, 0)',
        [res.insertId, v.mainImage, `${v.name} - Tampak Utama`],
      );

      // Harga wajib dikelola admin — tidak mengarang harga statis.
      await executeSql(
        `INSERT INTO vehicle_prices (
          vehicle_id, base_price, with_driver_price, self_drive_price, overtime_per_hour, price_notes
        ) VALUES (?, NULL, NULL, NULL, NULL, ?)`,
        [
          res.insertId,
          'Harga resmi dikelola admin melalui Dashboard Admin -> Manajemen Harga.',
        ],
      );
    }
  }

  const testimonialCount = await queryOne<{ total: number }>(
    'SELECT COUNT(*) AS total FROM testimonials',
  );
  if (!testimonialCount || Number(testimonialCount.total) === 0) {
    const seedTestimonials = [
      {
        name: 'Rizky Pratama',
        role: 'Kunjungan Kerja · Surabaya',
        rating: 5,
        quote:
          'Penjemputan di Stasiun Malang Kota Baru tepat waktu, unit Innova Reborn sangat bersih dan wangi. Sopirnya hafal jalur alternatif ke Batu.',
        vehicle: 'Toyota Innova Reborn',
        initials: 'RP',
      },
      {
        name: 'Nadia Kusuma',
        role: 'Liburan Keluarga · Jakarta',
        rating: 5,
        quote:
          'Proses pemesanan lewat website dan WhatsApp sangat jelas. Kami sewa Toyota Hiace untuk 12 orang selama 3 hari di Malang-Bromo tanpa kendala.',
        vehicle: 'Toyota Hiace',
        initials: 'NK',
      },
      {
        name: 'Hendra Wijaya',
        role: 'Koordinator Gathering · Semarang',
        rating: 5,
        quote:
          'Isuzu Elf Long dalam kondisi prima dan AC dingin merata sampai baris belakang. Pelayanan admin responsif dari konfirmasi jadwal hingga selesai.',
        vehicle: 'Isuzu Elf Long',
        initials: 'HW',
      },
    ];

    for (const t of seedTestimonials) {
      await executeSql(
        `INSERT INTO testimonials (
          customer_name, customer_role, rating, quote, vehicle_used, avatar_initials, is_published
        ) VALUES (?, ?, ?, ?, ?, ?, 1)`,
        [t.name, t.role, t.rating, t.quote, t.vehicle, t.initials],
      );
    }
  }
}

const MYSQL_TABLE_STATEMENTS: string[] = [
  `CREATE TABLE IF NOT EXISTS users (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('superadmin', 'admin') NOT NULL DEFAULT 'admin',
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    last_login_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_users_email (email)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS vehicles (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    vehicle_code VARCHAR(32) NOT NULL,
    slug VARCHAR(160) NOT NULL,
    name VARCHAR(160) NOT NULL,
    category ENUM('Toyota Avanza', 'Toyota Innova Reborn', 'Toyota Hiace', 'Isuzu Elf Long') NOT NULL,
    main_image VARCHAR(500) NOT NULL,
    passenger_capacity TINYINT UNSIGNED NOT NULL,
    transmission ENUM('Manual', 'Automatic') NOT NULL DEFAULT 'Manual',
    year SMALLINT UNSIGNED NOT NULL,
    description TEXT NOT NULL,
    facilities JSON NOT NULL,
    availability_status ENUM('available', 'rented', 'maintenance') NOT NULL DEFAULT 'available',
    is_featured TINYINT(1) NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_vehicles_code (vehicle_code),
    UNIQUE KEY uk_vehicles_slug (slug),
    KEY idx_vehicles_category (category),
    KEY idx_vehicles_status (availability_status)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS vehicle_images (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    vehicle_id INT UNSIGNED NOT NULL,
    image_url VARCHAR(500) NOT NULL,
    caption VARCHAR(200) NULL,
    sort_order INT NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_vehicle_images_vehicle_id (vehicle_id),
    CONSTRAINT fk_vehicle_images_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicles (id) ON DELETE CASCADE ON UPDATE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS vehicle_prices (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    vehicle_id INT UNSIGNED NOT NULL,
    base_price DECIMAL(12, 2) NULL,
    with_driver_price DECIMAL(12, 2) NULL,
    self_drive_price DECIMAL(12, 2) NULL,
    overtime_per_hour DECIMAL(12, 2) NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'IDR',
    price_notes VARCHAR(255) NULL,
    updated_by INT UNSIGNED NULL,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_vehicle_prices_vehicle (vehicle_id),
    CONSTRAINT fk_vehicle_prices_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicles (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_vehicle_prices_user FOREIGN KEY (updated_by) REFERENCES users (id) ON DELETE SET NULL ON UPDATE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS customers (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    full_name VARCHAR(150) NOT NULL,
    phone VARCHAR(32) NOT NULL,
    email VARCHAR(160) NULL,
    city VARCHAR(100) NULL DEFAULT 'Malang Kota',
    notes TEXT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_customers_phone (phone)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS bookings (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    booking_code VARCHAR(32) NOT NULL,
    vehicle_id INT UNSIGNED NOT NULL,
    customer_id INT UNSIGNED NOT NULL,
    customer_name VARCHAR(150) NOT NULL,
    customer_phone VARCHAR(32) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    duration_days INT UNSIGNED NOT NULL,
    pickup_location VARCHAR(255) NOT NULL,
    service_type ENUM('dengan_sopir', 'lepas_kunci') NOT NULL DEFAULT 'dengan_sopir',
    unit_price DECIMAL(12, 2) NULL,
    estimated_total DECIMAL(12, 2) NULL,
    notes TEXT NULL,
    status ENUM('pending', 'confirmed', 'rejected', 'completed', 'cancelled') NOT NULL DEFAULT 'pending',
    whatsapp_opened_at DATETIME NULL,
    confirmed_by INT UNSIGNED NULL,
    confirmed_at DATETIME NULL,
    rejection_reason VARCHAR(255) NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_bookings_code (booking_code),
    KEY idx_bookings_vehicle_dates (vehicle_id, start_date, end_date, status),
    KEY idx_bookings_customer (customer_id),
    KEY idx_bookings_status (status),
    CONSTRAINT fk_bookings_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicles (id) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_bookings_customer FOREIGN KEY (customer_id) REFERENCES customers (id) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_bookings_confirmed_by FOREIGN KEY (confirmed_by) REFERENCES users (id) ON DELETE SET NULL ON UPDATE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS testimonials (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    customer_name VARCHAR(120) NOT NULL,
    customer_role VARCHAR(120) NOT NULL,
    rating TINYINT UNSIGNED NOT NULL DEFAULT 5,
    quote TEXT NOT NULL,
    vehicle_used VARCHAR(120) NULL,
    avatar_initials VARCHAR(8) NULL,
    is_published TINYINT(1) NOT NULL DEFAULT 1,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_testimonials_published (is_published)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS settings (
    setting_key VARCHAR(100) NOT NULL,
    setting_value TEXT NOT NULL,
    setting_group ENUM('whatsapp', 'location', 'seo', 'general') NOT NULL DEFAULT 'general',
    updated_by INT UNSIGNED NULL,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (setting_key),
    CONSTRAINT fk_settings_user FOREIGN KEY (updated_by) REFERENCES users (id) ON DELETE SET NULL ON UPDATE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS admin_logs (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id INT UNSIGNED NULL,
    user_email VARCHAR(160) NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(60) NOT NULL,
    entity_id VARCHAR(60) NULL,
    details TEXT NULL,
    ip_address VARCHAR(64) NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_admin_logs_user (user_id),
    KEY idx_admin_logs_created (created_at),
    CONSTRAINT fk_admin_logs_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL ON UPDATE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
];

export async function initializeDatabase(): Promise<void> {
  if (DB_DRIVER === 'sqlite') {
    getSqlite().exec(SQLITE_SCHEMA);
  } else {
    const pool = getMysqlPool();
    for (const ddl of MYSQL_TABLE_STATEMENTS) {
      await pool.query(ddl);
    }
  }
  await seedInitialData();
}
