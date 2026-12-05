import mysql from 'mysql2/promise';

export function config() {
  return {
    host: process.env.DB_HOST, port: Number(process.env.DB_PORT || 4000),
    user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME,
    ssl: { rejectUnauthorized: true, ca: Buffer.from(process.env.DB_CA || '', 'base64').toString() },
    timezone: 'Z', dateStrings: true, connectionLimit: 4, connectTimeout: 12000
  };
}
export function db() { return globalThis.educaPool ??= mysql.createPool(config()); }
export async function rows(sql, params = [], executor = db()) {
  const [result] = await executor.execute(sql, params);
  return result;
}
export async function transaction(fn) {
  const conn = await db().getConnection();
  try {
    await conn.beginTransaction();
    const result = await fn(conn);
    await conn.commit();
    return result;
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally { conn.release(); }
}
