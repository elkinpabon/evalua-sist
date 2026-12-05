import { randomBytes, createHash } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { rows, transaction } from './db.mjs';

const digest = value => createHash('sha256').update(value).digest('hex');
const cookieKey = 'educasist_session';
export async function currentUser() {
  const token = (await cookies()).get(cookieKey)?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const [user] = await rows('SELECT u.id,u.username,u.role,COALESCE(u.display_name,u.username) AS displayName,u.avatar FROM sessions s JOIN users u ON u.id=s.user_id WHERE token_hash=? AND expires_at>UTC_TIMESTAMP()', [digest(token)]);
  return user || null;
}
export async function login(name, password) {
  if (typeof name !== 'string' || typeof password !== 'string' || name.length > 80 || password.length > 128) return false;
  const token = randomBytes(32).toString('hex');
  const ok = await transaction(async c => {
    const [u] = await rows('SELECT *, locked_until>UTC_TIMESTAMP() AS locked FROM users WHERE username=? FOR UPDATE',[name],c);
    if (!u || u.locked) return false;
    if (!await bcrypt.compare(password,u.password_hash)) {
      const failures = u.locked_until ? 1 : u.failures+1;
      await rows('UPDATE users SET failures=?,locked_until=IF(? >= 8,UTC_TIMESTAMP()+INTERVAL 10 MINUTE,NULL) WHERE id=?',[failures,failures,u.id],c);
      return false;
    }
    await rows('UPDATE users SET failures=0,locked_until=NULL WHERE id=?',[u.id],c);
    await rows('DELETE FROM sessions WHERE expires_at<=UTC_TIMESTAMP()',[],c);
    await rows('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES (?,?,UTC_TIMESTAMP()+INTERVAL 7 DAY)',[digest(token),u.id],c);
    return true;
  });
  if (ok) (await cookies()).set(cookieKey,token,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',maxAge:604800});
  return ok;
}
export async function logout() {
  const jar=await cookies(), token=jar.get(cookieKey)?.value;
  if (token) await rows('DELETE FROM sessions WHERE token_hash=?',[digest(token)]);
  jar.delete(cookieKey);
}
