import { getDb, runMigrations } from './connection.js';

const db = getDb();
const applied = runMigrations(db);
if (applied.length === 0) {
  console.log('[db:migrate] Database schema is already up to date.');
} else {
  console.log('[db:migrate] Applied migrations:', applied.join(', '));
}
