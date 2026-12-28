import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createHandler} from '../netlify/functions/progress.mjs';

const source=fs.readFileSync(new URL('../auth-client.mjs',import.meta.url),'utf8')
  .replace(/^import [^\n]+\n/,'')
  .replace(/\nstartup\(\);\s*$/,'\nwindow.startupPromise=startup();');
const clone=x=>JSON.parse(JSON.stringify(x));
const student=id=>({id,email:id+'@example.test',name:id});
const snapshot=note=>({version:1,last:{unit:1,session:1},sessions:{'1-1':{notes:note,done:false,minutes:0}},evaluations:{},answers:{},journal:[],vocabulary:[],connections:[],timer:null});

async function harness({initialUser=null,local={},meta={},remote={},online=true,identity=null,callback=null,server=null}={}){
  const elements=new Map(),store=new Map(),accounts=new Map(Object.entries(local)),cloud=new Map(Object.entries(remote));
  const events={}, confirms=[], requests=[];
  let user=initialUser, saveHandler=null, current=null, value=snapshot(''), localOK=true, writable=true, fail=null, loginCount=0, signupCount=0, recoveryRequests=[];
  for(const [id,v] of Object.entries(meta))store.set('raices-palabra.sync.v1.'+encodeURIComponent(id),JSON.stringify(v));
  function el(id){
    if(!elements.has(id)){
      const handlers={};
      elements.set(id,{id,hidden:false,open:false,disabled:false,dataset:{},value:'',textContent:'',
        classList:{toggle(){}},addEventListener(type,fn){handlers[type]=fn},
        dispatch(type){return handlers[type]?.({preventDefault(){}})},
        showModal(){this.open=true},close(){this.open=false}});
    }
    return elements.get(id);
  }
  const app={
    loadAccount(id){current=id;saveHandler=null;localOK=true;value=accounts.has(id)?clone(accounts.get(id)):snapshot('');return accounts.has(id)?clone(value):null},
    snapshot:()=>clone(value),
    replace(data){value=clone(data);localOK=writable;if(writable)accounts.set(current,clone(value))},
    onSave(fn){saveHandler=fn},
    legacy:()=>null,isLegacyMeaningful:()=>false,isLocalSaved:()=>localOK
  };
  const window={RaicesApp:app,confirm(message){confirms.push(message);return true},addEventListener(type,fn){events[type]=fn}};
  const navigator={onLine:online};
  const ctx=vm.createContext({window,document:{getElementById:el,addEventListener(){}},navigator,
    localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},
    getUser:async()=>user,getSettings:async()=>({disableSignup:false,providers:{}}),
    handleAuthCallback:async()=>callback,
    signup:async(mail,pass,data)=>{signupCount++;if(identity){if(identity.has(mail))throw Error('already registered');identity.set(mail,{id:mail.split('@')[0],email:mail,name:data.full_name,password:pass,confirmed:false});}},login:async(mail,pass)=>{loginCount++;if(identity){const record=identity.get(mail);if(!record||record.password!==pass)throw Error('Invalid credentials');if(!record.confirmed)throw Error('Email not confirmed');const {password,...safe}=record;return user=safe;}return user=student(mail.split('@')[0])},
    logout:async()=>{user=null},refreshSession:async()=>{},onAuthChange(){},
    updateUser:async({password})=>{if(identity&&callback?.user){identity.get(callback.user.email).password=password;user=callback.user}return user},acceptInvite:async()=>user,requestPasswordRecovery:async(mail)=>{recoveryRequests.push(mail)},oauthLogin(){},
    fetch:async(url,options)=>{
      assert.equal(url,'/api/progress');
      const id=user?.id;
      requests.push({id,method:options.method});
      if(fail){return new Response(JSON.stringify({error:'Test failure'}),{status:fail})}
      if(!navigator.onLine)throw Error('Offline');
      if(server){const req=new Request('https://school.example/api/progress',{method:options.method,headers:{...options.headers,Origin:'https://school.example'},body:options.body});return server(user,req);}
      const row=cloud.get(id)||{revision:0,snapshot:null,updatedAt:null};
      let status=200, data={userId:id,...row};
      if(options.method==='PUT'){
        const body=JSON.parse(options.body);assert.equal(body.userId,id);
        if(body.revision!==row.revision)status=409;
        else{const next={revision:row.revision+1,snapshot:body.snapshot,updatedAt:'2026-12-27T12:00:00Z'};cloud.set(id,next);data={userId:id,...next};}
      }
      return new Response(JSON.stringify(data),{status});
    },
    setTimeout:()=>1,clearTimeout(){},console,Date,Response,encodeURIComponent
  });
  vm.runInContext(source,ctx,{filename:'auth-client.mjs'});
  await window.startupPromise;
  return {el,window,navigator,events,accounts,cloud,requests,confirms,app,
    edit(note){value=snapshot(note);localOK=writable;if(writable)accounts.set(current,clone(value));saveHandler()},
    suspendLocal(){writable=false},
    failWith(status){fail=status},
    sync:()=>vm.runInContext('syncNow()',ctx),
    async signIn(id){el('authEmail').value=id+'@example.test';el('authPassword').value='password123';await el('authForm').dispatch('submit')},
    signOut:()=>el('accountLogout').dispatch('click'),
    get loginCount(){return loginCount},get signupCount(){return signupCount},recoveryRequests
  };
}
test('registro abierto, inicio, escritura, cierre y aislamiento entre estudiantes',async()=>{
  const h=await harness();
  assert.equal(h.el('authSwitch').hidden,false);
  await h.el('authSwitch').dispatch('click');
  h.el('authEmail').value='a@example.test';h.el('authName').value='A';h.el('authPassword').value=h.el('authConfirm').value='password123';
  await h.el('authForm').dispatch('submit');
  assert.match(h.el('authMessage').textContent,/Confirmá tu correo/);
  await h.signIn('a');assert.equal(h.el('schoolApp').hidden,false);
  h.edit('privado A');await h.sync();assert.equal(h.cloud.get('a').snapshot.sessions['1-1'].notes,'privado A');
  await h.signOut();assert.equal(h.el('schoolApp').hidden,true);
  await h.signIn('b');assert.equal(h.app.snapshot().sessions['1-1'].notes,'');
  h.edit('privado B');await h.sync();
  await h.signOut();await h.signIn('a');assert.equal(h.app.snapshot().sessions['1-1'].notes,'privado A');
  assert.equal(h.cloud.get('b').snapshot.sessions['1-1'].notes,'privado B');
});
test('sin conexión conserva avances locales y sincroniza al reconectar',async()=>{
  const h=await harness({initialUser:student('a')});
  h.navigator.onLine=false;h.edit('offline');await h.sync();
  assert.match(h.el('syncStatus').textContent,/guardado en este dispositivo/);
  assert.equal(h.accounts.get('a').sessions['1-1'].notes,'offline');
  h.navigator.onLine=true;await h.sync();
  assert.equal(h.cloud.get('a').snapshot.sessions['1-1'].notes,'offline');
});
test('versiones en conflicto no se reemplazan sin una elección',async()=>{
  const h=await harness({initialUser:student('a'),local:{a:snapshot('local')},meta:{a:{revision:1,dirty:true}},remote:{a:{revision:2,snapshot:snapshot('remota')}}});
  assert.equal(h.el('conflictDialog').open,true);
  assert.equal(h.el('conflictCloud').hidden,false);
  assert.equal(h.app.snapshot().sessions['1-1'].notes,'local');
  await h.el('conflictLater').dispatch('click');assert.equal(h.el('conflictDialog').open,false);
  await h.sync();assert.equal(h.el('conflictDialog').open,true);
  await h.el('conflictCloud').dispatch('click');assert.equal(h.app.snapshot().sessions['1-1'].notes,'remota');
});
test('respaldo remoto eliminado: restauración explícita de la versión local',async()=>{
  const h=await harness({initialUser:student('a'),local:{a:snapshot('recuperar')},meta:{a:{revision:3,dirty:true}}});
  assert.equal(h.el('conflictDialog').open,true);
  assert.equal(h.el('conflictCloud').hidden,true);
  assert.match(h.el('conflictTitle').textContent,/Falta el respaldo/);
  await h.el('conflictLocal').dispatch('click');await h.sync();
  assert.equal(h.cloud.get('a').snapshot.sessions['1-1'].notes,'recuperar');
  assert.equal(h.cloud.get('a').revision,1);
});
test('conflicto detectado durante escritura no sobrescribe el cambio remoto',async()=>{
  const h=await harness({initialUser:student('a')});
  h.edit('mi versión');
  h.cloud.set('a',{revision:1,snapshot:snapshot('otra sesión')});
  await h.sync();assert.equal(h.el('conflictDialog').open,true);
  assert.equal(h.cloud.get('a').snapshot.sessions['1-1'].notes,'otra sesión');
  await h.el('conflictLocal').dispatch('click');await h.sync();
  assert.equal(h.cloud.get('a').snapshot.sessions['1-1'].notes,'mi versión');
  assert.equal(h.cloud.get('a').revision,2);
});
test('fallo de disco y de nube no afirma que se guardó ni descarta cambios en memoria con sesión vencida',async()=>{
  const h=await harness({initialUser:student('a')});
  h.suspendLocal();h.navigator.onLine=false;h.edit('todavía en memoria');await h.sync();
  assert.match(h.el('syncStatus').textContent,/sin guardado local/);
  let blocked=false;h.events.beforeunload({preventDefault(){blocked=true}});assert.equal(blocked,true);
  h.navigator.onLine=true;h.failWith(401);await h.sync();
  assert.match(h.el('syncStatus').textContent,/avances sin guardar/);
  assert.equal(h.el('schoolApp').hidden,false);
  assert.equal(h.app.snapshot().sessions['1-1'].notes,'todavía en memoria');
  h.failWith(null);await h.sync();assert.equal(h.cloud.get('a').snapshot.sessions['1-1'].notes,'todavía en memoria');
  blocked=false;h.events.beforeunload({preventDefault(){blocked=true}});assert.equal(blocked,false);
});

test('registro: validación, correo sin confirmar, confirmación y recuperación simuladas',async()=>{
 const identity=new Map(),h=await harness({identity});
 await h.el('authSwitch').dispatch('click');
 h.el('authEmail').value='student@example.test';h.el('authName').value='Alumno';h.el('authPassword').value='password123';h.el('authConfirm').value='different';
 await h.el('authForm').dispatch('submit');assert.equal(h.signupCount,0);assert.match(h.el('authMessage').textContent,/coincidir/);
 h.el('authPassword').value=h.el('authConfirm').value='password123';await h.el('authForm').dispatch('submit');assert.equal(h.signupCount,1);
 assert.equal(identity.get('student@example.test').confirmed,false);
 await h.signIn('student');assert.equal(h.el('schoolApp').hidden,true);assert.match(h.el('authMessage').textContent,/Confirmá tu correo/);
 identity.get('student@example.test').confirmed=true;
 await h.signIn('student');assert.equal(h.el('schoolApp').hidden,false);
 await h.signOut();await h.el('forgotPassword').dispatch('click');h.el('authEmail').value='student@example.test';
 await h.el('authForm').dispatch('submit');assert.deepEqual(h.recoveryRequests,['student@example.test']);assert.match(h.el('authMessage').textContent,/enlace de recuperación/);
 const reset=await harness({identity,callback:{type:'recovery',user:student('student')}});
 reset.el('authPassword').value=reset.el('authConfirm').value='newpassword123';await reset.el('authForm').dispatch('submit');
 assert.equal(reset.el('schoolApp').hidden,false);assert.equal(identity.get('student@example.test').password,'newpassword123');
});

test('dos clientes aislados, mismo endpoint real de aplicación, conflicto, resolución y tercera cuenta',async()=>{
 const rows=new Map();
 const database=()=>({sql:async(parts,...args)=>{
   const q=parts.join('?');
   if(q.includes('SELECT'))return rows.has(args[0])?[rows.get(args[0])]:[];
   if(q.includes('INSERT')){
    const [id,payload]=args;if(rows.has(id))return [];
    const row={revision:1,payload:JSON.parse(payload),updated_at:'2026-12-28T01:00:00Z'};rows.set(id,row);return [row];
   }
   if(q.includes('UPDATE')){
    const [payload,id,revision]=args,old=rows.get(id);if(!old||old.revision!==revision)return [];
    const row={revision:revision+1,payload:JSON.parse(payload),updated_at:'2026-12-28T01:01:00Z'};rows.set(id,row);return [row];
   }
   throw Error('Unexpected query');
 }});
 const server=(user,req)=>createHandler({authenticate:async()=>user,database})(req);
 const a=await harness({initialUser:student('a'),server});
 a.edit('Escritorio');await a.sync();assert.equal(rows.get('a').revision,1);
 const b=await harness({initialUser:student('a'),server});
 assert.equal(b.app.snapshot().sessions['1-1'].notes,'Escritorio');
 b.navigator.onLine=false;b.edit('Celular sin conexión');await b.sync();
 a.edit('Cambio en escritorio');await a.sync();assert.equal(rows.get('a').revision,2);
 b.navigator.onLine=true;await b.sync();assert.equal(b.el('conflictDialog').open,true);
 assert.equal(rows.get('a').payload.sessions['1-1'].notes,'Cambio en escritorio');
 await b.el('conflictLocal').dispatch('click');await b.sync();assert.equal(rows.get('a').revision,3);
 const c=await harness({initialUser:student('a'),server});assert.equal(c.app.snapshot().sessions['1-1'].notes,'Celular sin conexión');
 const other=await harness({initialUser:student('b'),server});assert.equal(other.app.snapshot().sessions['1-1'].notes,'');
 other.edit('Otro estudiante');await other.sync();assert.equal(rows.get('a').payload.sessions['1-1'].notes,'Celular sin conexión');assert.equal(rows.get('b').payload.sessions['1-1'].notes,'Otro estudiante');
});

test('una copia limpia previamente sincronizada no reconstruye la nube sin consentimiento',async()=>{
  const h=await harness({initialUser:student('a'),local:{a:snapshot('respaldo confirmado')},meta:{a:{revision:3,dirty:false}}});
  assert.equal(h.el('conflictDialog').open,true);
  assert.equal(h.el('conflictCloud').hidden,true);
  assert.equal(h.app.snapshot().sessions['1-1'].notes,'respaldo confirmado');
  assert.ok(h.requests.every(r=>r.method==='GET'));
  await h.el('conflictLater').dispatch('click');
  await h.sync();assert.equal(h.el('conflictDialog').open,true);
  assert.equal(h.cloud.has('a'),false);
  await h.el('conflictLocal').dispatch('click');
  await h.sync();assert.equal(h.cloud.get('a').snapshot.sessions['1-1'].notes,'respaldo confirmado');
});

test('una confirmación de guardado incompleta no se anuncia como éxito',async()=>{
  let writes=0;
  const server=async(user,req)=>{
    if(req.method==='GET')return new Response(JSON.stringify({userId:user.id,revision:0,snapshot:null,updatedAt:null}));
    writes++;const body=await req.json();
    return new Response(JSON.stringify(writes===1?{userId:user.id,revision:0}:{userId:user.id,revision:body.revision+1,updatedAt:'2026-12-28T12:00:00Z'}));
  };
  const h=await harness({initialUser:student('a'),server});
  h.edit('no perder');await h.sync();
  assert.match(h.el('syncStatus').textContent,/No se pudo sincronizar/);
  assert.equal(h.accounts.get('a').sessions['1-1'].notes,'no perder');
  await h.sync();assert.equal(writes,2);assert.match(h.el('syncStatus').textContent,/Progreso sincronizado/);
});
