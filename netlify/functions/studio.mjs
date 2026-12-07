import { getDatabase } from '@netlify/database';
import { handle } from '../../server/classroom.mjs';

export default async function studio(request, context) {
  let pool;
  const query = async (sql, values = []) => {
    let index = 0;
    const statement = sql.replace(/\?/g, () => '$' + ++index);
    pool ??= getDatabase().pool;
    const result = await pool.query(statement, values);
    return result.rows;
  };
  try {
    return await handle(request, query, {
      setupCode: process.env.TEACHER_SETUP_CODE,
      client: context.ip || 'classroom',
    });
  } finally {
    if (pool) await pool.end();
  }
}
export const config = { path: '/api/studio' };
