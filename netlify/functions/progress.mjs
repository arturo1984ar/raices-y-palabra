import { getUser, verifyRequestOrigin } from '@netlify/identity';
import { getDatabase } from '@netlify/database';

const MAX_BYTES = 2_000_000;
const headers = {'Cache-Control':'private, no-store', 'Content-Type':'application/json; charset=utf-8', 'X-Content-Type-Options':'nosniff'};
const json = (value,status=200) => new Response(JSON.stringify(value),{status,headers});
const record = value => !!value && typeof value === 'object' && !Array.isArray(value);
export function validSnapshot(value) {
  return record(value) && value.version === 1 && record(value.last) &&
    Number.isInteger(value.last.unit) && value.last.unit>=1 && value.last.unit<=48 &&
    Number.isInteger(value.last.session) && value.last.session>=1 && value.last.session<=7 &&
    record(value.sessions) && record(value.evaluations) && record(value.answers) &&
    ['journal','vocabulary','connections'].every(k => Array.isArray(value[k]) && value[k].length<=2000) &&
    Object.keys(value.sessions).length<=336 && Object.keys(value.evaluations).length<=48 &&
    Object.keys(value.answers).length<=48 &&
    (value.checks==null || (record(value.checks) && Object.keys(value.checks).length<=336 && Object.entries(value.checks).every(([k,q])=>/^(?:[1-9]|[1-3][0-9]|4[0-8])-[1-7]$/.test(k) && record(q) && Array.isArray(q.answers) && q.answers.length<=30 && q.answers.every(a=>a===null||(Number.isInteger(a)&&a>=0&&a<20)) && typeof q.checked==='boolean')));
}
export function createHandler({authenticate=getUser, origin=verifyRequestOrigin, database=getDatabase}={}) {
  return async (req) => {
    if (!['GET','PUT'].includes(req.method)) return json({error:'Método no permitido'},405);
    if (req.method==='PUT') { try { origin(req); } catch { return json({error:'Origen no autorizado'},403); } }
    const user=await authenticate();
    if (!user?.id || typeof user.id!=='string' || user.id.length>200) return json({error:'Iniciá sesión'},401);
    try {
      const db=database();
      const read=async()=>{
        const [row]=await db.sql`SELECT revision, payload, updated_at FROM study_progress WHERE user_id = ${user.id}`;
        return {userId:user.id,revision:row?.revision??0,snapshot:row?.payload??null,updatedAt:row?.updated_at??null};
      };
      if(req.method==='GET') return json(await read());
      if (!req.headers.get('content-type')?.startsWith('application/json')) return json({error:'Formato no admitido'},415);
      if (Number(req.headers.get('content-length'))>MAX_BYTES) return json({error:'Copia demasiado grande'},413);
      const body=await req.text();
      if (new TextEncoder().encode(body).length>MAX_BYTES) return json({error:'Copia demasiado grande'},413);
      let request; try { request=JSON.parse(body); } catch { return json({error:'JSON inválido'},400); }
      if (!record(request)||request.userId!==user.id||!validSnapshot(request.snapshot)||!Number.isInteger(request.revision)||request.revision<0||request.revision>=2147483646) return json({error:'Copia o revisión inválida'},400);
      const snapshot=JSON.stringify(request.snapshot);
      let rows;
      if(request.revision===0) {
        rows=await db.sql`INSERT INTO study_progress (user_id, revision, payload) VALUES (${user.id}, 1, ${snapshot}::jsonb) ON CONFLICT (user_id) DO NOTHING RETURNING revision, updated_at`;
      } else {
        rows=await db.sql`UPDATE study_progress SET revision=revision+1, payload=${snapshot}::jsonb, updated_at=now() WHERE user_id=${user.id} AND revision=${request.revision} RETURNING revision, updated_at`;
      }
      if(!rows.length) return json(await read(),409);
      return json({userId:user.id,revision:rows[0].revision,updatedAt:rows[0].updated_at});
    } catch (error) {
      console.error('Progress storage unavailable',error?.code||error?.name||'unknown');
      return json({error:'No se pudo conectar al almacenamiento. Tu copia local se conserva.'},503);
    }
  };
}
export default createHandler();
export const config={path:'/api/progress'};
