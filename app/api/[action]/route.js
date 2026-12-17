import { currentUser,login,logout } from '../../../lib/auth.mjs';
import { newRound, saveBank } from '../../../lib/banks.mjs';
import { dashboard,failedQuestions,getRound,respond } from '../../../lib/rounds.mjs';
import { InputError } from '../../../lib/parser.mjs';
import { rows } from '../../../lib/db.mjs';
import { isEmblem } from '../../emblems';

const fail=(error,status)=>Response.json({error},{status});
export async function POST(req,{params}) {
  const {action}=await params;
  if (req.headers.get('origin')!==new URL(req.url).origin && req.headers.get('origin')!==`https://${req.headers.get('host')}`) return fail('Origen no permitido.',403);
  if (!req.headers.get('content-type')?.startsWith('application/json')) return fail('Formato no permitido.',415);
  try {
    if (Number(req.headers.get('content-length'))>3200000) return fail('Archivo demasiado grande.',413);
    const body=await req.json();
    if (!body || typeof body!=='object') throw new InputError('Petición inválida.');
    if (action==='login') return await login(body.name,body.password) ? Response.json({ok:true}) : fail('Acceso denegado. Revisa tus datos o espera si hubo varios intentos.',401);
    const user=await currentUser();
    if (!user) return fail('Inicia sesión para continuar.',401);
    let data;
    switch(action) {
      case 'profile': {
        const name = typeof body.displayName === 'string' ? body.displayName.trim() : '';
        if (!name || name.length > 64 || !isEmblem(body.avatar)) throw new InputError('Revisa el nombre (1–64 caracteres) y selecciona un avatar.');
        await rows('UPDATE users SET display_name=?, avatar=? WHERE id=?',[name,body.avatar,user.id]);
        data={displayName:name,avatar:body.avatar};
        break;
      }
      case 'logout': await logout(); data={ok:true}; break;
      case 'dashboard': data=await dashboard(user.id); break;
      case 'failed': data=await failedQuestions(user.id,body.bank); break;
      case 'upload':
        if (user.role!=='admin') return fail('Se requiere un administrador.',403);
        if (typeof body.text!=='string' || Buffer.byteLength(body.text)>2_000_000 || !body.title?.trim() || body.title.length>180) throw new InputError('Revisa el título y el límite de 2 MB.');
        data={id:await saveBank(user.id,body.title.trim(),body.text)}; break;
      case 'start': data={id:await newRound(user.id,body.bank,body.count,body.requestId,body.mode)}; break;
      case 'round': data=await getRound(user.id,body.id); break;
      case 'answer':
        await respond(user.id,body.id,body.position,body.choice);
        data=await getRound(user.id,body.id); break;
      case 'reason':
        if (user.role!=='admin' || typeof body.reason!=='string' || !body.reason.trim() || body.reason.length>4000) throw new InputError('Escribe una justificación de hasta 4000 caracteres.');
        await rows(`UPDATE questions q JOIN round_items i ON i.question_id=q.id JOIN rounds r ON r.id=i.round_id
          SET q.reason=? WHERE r.id=? AND r.user_id=? AND i.position=? AND i.chosen IS NOT NULL`,[body.reason.trim(),body.id,user.id,body.position]);
        data=await getRound(user.id,body.id); break;
      default: return fail('Recurso no disponible.',404);
    }
    return Response.json(data,{headers:{'Cache-Control':'private, no-store'}});
  } catch(e) {
    if (e instanceof InputError || e instanceof SyntaxError) return fail(e instanceof InputError?e.message:'Formato inválido.',400);
    console.error('EducaSist:',action,e.code || e.name);
    return fail('No se pudo guardar o consultar la información. Inténtalo de nuevo.',500);
  }
}
