import 'dotenv/config';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import pg from 'pg';

const { Client } = pg;
const databaseUrl = process.env.DATABASE_URL;
const retentionDays = Number(process.env.BACKUP_RETENTION_DAYS);
if (!databaseUrl || !Number.isInteger(retentionDays) || retentionDays < 1) {
  throw new Error('DATABASE_URL and BACKUP_RETENTION_DAYS are required');
}
const connectionString = databaseUrl;

const database = new URL(databaseUrl);
const databaseName = decodeURIComponent(database.pathname.slice(1));
const backupDir = path.join(process.cwd(), 'backups');
fs.mkdirSync(backupDir, { recursive: true });

const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
const restorePointLabel = `rp_${databaseName}_${timestamp}`;
const backupFile = path.join(backupDir, `db_backup_${databaseName}_${timestamp}.dump`);
const metaFile = path.join(backupDir, `db_backup_${databaseName}_${timestamp}.meta.json`);

function cleanOldBackups(daysToKeep: number): void {
  const cutoff = Date.now() - daysToKeep * 24 * 60 * 60 * 1000;
  for (const file of fs.readdirSync(backupDir)) {
    const filePath = path.join(backupDir, file);
    if (fs.statSync(filePath).mtimeMs < cutoff) fs.unlinkSync(filePath);
  }
}

async function runBackup(): Promise<void> {
  let walLsn: string | null = null;
  const client = new Client({ connectionString });

  try {
    await client.connect();
    const result = await client.query(
      'SELECT pg_create_restore_point($1) AS restore_point, pg_current_wal_lsn()::text AS lsn',
      [restorePointLabel],
    );
    walLsn = result.rows[0]?.lsn ?? null;
  } catch (error) {
    console.warn(`Could not register PostgreSQL restore point: ${(error as Error).message}`);
  } finally {
    await client.end().catch(() => undefined);
  }

  await new Promise<void>((resolve, reject) => {
    const dump = spawn('pg_dump', ['--dbname', connectionString, '--format=c', '--blobs', '--verbose', '--file', backupFile]);
    dump.once('error', reject);
    dump.once('close', (code) => (code === 0 ? resolve() : reject(new Error(`pg_dump exited with code ${code}`))));
  });

  const sizeMb = Number((fs.statSync(backupFile).size / 1024 / 1024).toFixed(2));
  fs.writeFileSync(metaFile, JSON.stringify({
    database: databaseName,
    timestamp: new Date().toISOString(),
    backup_file: path.basename(backupFile),
    size_mb: sizeMb,
    restore_point: restorePointLabel,
    wal_lsn: walLsn,
  }, null, 2));
  cleanOldBackups(retentionDays);
  console.log(`Database backup created: ${backupFile}`);
}

runBackup().catch((error: Error) => {
  console.error(`Database backup failed: ${error.message}`);
  process.exitCode = 1;
});
