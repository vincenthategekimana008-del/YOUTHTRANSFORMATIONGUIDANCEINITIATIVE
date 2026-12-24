import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const tables = ['resources', 'resource_attachments', 'events', 'geographic_sync_logs', 'co_founders', 'news_articles', 'resource_subtitles'];
for (const table of tables) {
  try {
    const rows = await prisma.$queryRawUnsafe(
      'SELECT column_name, data_type, is_nullable FROM information_schema.columns WHERE table_schema = $1 AND table_name = $2 ORDER BY ordinal_position',
      'public', table
    );
    console.log('\n== ' + table + ' ==');
    console.log(rows.map((r) => `${r.column_name}:${r.data_type}${r.is_nullable === 'YES' ? '?' : ''}`).join(' | '));
  } catch (e) {
    console.log('\n== ' + table + ' == ERROR ' + e.message);
  }
}
await prisma.$disconnect();
