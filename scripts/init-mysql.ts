import 'dotenv/config';
import { getDbDriver, initializeDatabase } from '../server/db.ts';

async function main() {
  console.log(`Menginisialisasi database dengan driver: ${getDbDriver()}...`);
  await initializeDatabase();
  console.log('Inisialisasi tabel dan data awal Sahabat Holiday selesai.');
  process.exit(0);
}

main().catch((err) => {
  console.error('Gagal menginisialisasi database:', err);
  process.exit(1);
});
