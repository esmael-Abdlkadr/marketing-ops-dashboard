import { readFile } from 'node:fs/promises';
import postgres from 'postgres';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is not set');

const sql = postgres(url, { max: 1, prepare: false, onnotice: () => {} });
await sql.unsafe(await readFile(new URL('../db/schema.sql', import.meta.url), 'utf8'));
await sql.end();
console.log('The database is ready.');
