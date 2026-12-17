import { readFile } from 'node:fs/promises';
import bcrypt from 'bcryptjs';
import { db, rows } from '../lib/db.mjs';
import { saveBank } from '../lib/banks.mjs';

try {
  for (const file of ['001.sql','002.sql','003.sql','004.sql']) {
    const migration = await readFile(new URL(file,import.meta.url),'utf8');
    for (const sql of migration.split(';').filter(s=>s.trim())) await db().query(sql);
  }
  const name = process.env.ADMIN_USER;
  let [admin] = await rows('SELECT id,role FROM users WHERE username=?',[name]);
  if (!admin) {
    const hash = await bcrypt.hash(process.env.ADMIN_PASSWORD,12);
    const {insertId} = await rows("INSERT INTO users(username,password_hash,role) VALUES (?,?,'admin')",[name,hash]);
    admin = {id:insertId,role:'admin'};
  }
  if (admin.role !== 'admin') throw Error('Nombre de administrador ocupado.');
  if (process.argv[2]) {
    const text = await readFile(process.argv[2],'utf8');
    const reasons = process.argv[3] ? (await readFile(process.argv[3],'utf8')).trim().split(/\r?\n/) : [];
    await saveBank(admin.id,'Consolidado de fin de carrera',text,reasons);
  }
  console.log('Esquema, administrador y bancos listos.');
} finally { await db().end(); }
