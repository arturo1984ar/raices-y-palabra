import {getUser,getSettings,signup,login,logout,handleAuthCallback,requestPasswordRecovery,updateUser,acceptInvite,oauthLogin,refreshSession,onAuthChange} from '@netlify/identity';

const app=window.RaicesApp;
const $=id=>document.getElementById(id);
const gate=$('authGate'), school=$('schoolApp'), form=$('authForm'), msg=$('authMessage');
const name=$('authName'), email=$('authEmail'), password=$('authPassword'), confirmPassword=$('authConfirm'), submit=$('authSubmit');
const accountDialog=$('accountDialog'), conflictDialog=$('conflictDialog');
const META='raices-palabra.sync.v1.';
let settings=null,mode='login',inviteToken=null, recovery=false, busy=false;
let session=null,generation=0,revision=0,dirty=false,changed=0,timer=null,inflight=null,conflict=null,lastSynced=null;
let loadedLocal=false, ready=false, savingDisabled=false;
const key=id=>META+encodeURIComponent(id);
const readMeta=id=>{try{const v=JSON.parse(localStorage.getItem(key(id))||'null');if(v&&Number.isInteger(v.revision)&&v.revision>=0)return v;}catch{}return null;};
function persistMeta(){if(session)try{localStorage.setItem(key(session.id),JSON.stringify({revision,dirty,lastSynced}));}catch{}}
function message(text='',error=false){msg.textContent=text;msg.classList.toggle('error',error);}
function status(text,problem=false,retry=false){$('syncStatus').textContent=text;$('syncStrip').dataset.state=problem?'problem':'ok';$('syncRetry').hidden=!retry;$('accountStatus').textContent=text;}
function syncedText(){return lastSynced?'Progreso sincronizado · '+new Date(lastSynced).toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit'}):'Tu cuenta está conectada';}
function setBusy(value){busy=value;submit.disabled=value;$('authSwitch').disabled=value;$('forgotPassword').disabled=value;$('authGoogle').disabled=value;}
function showMode(next){
  mode=next;form.hidden=false;$('authLinks').hidden=false;$('authRetry').hidden=true;
  const create=next==='signup', reset=next==='recovery'||next==='invite', forgot=next==='forgot';
  $('authTitle').textContent=create?'Creá tu cuenta':forgot?'Recuperá el acceso':reset?'Elegí una contraseña':'Bienvenido';
  $('authSubtitle').textContent=create?'Registrate con tu correo y confirmá tu cuenta.':forgot?'Te enviaremos un enlace para cambiar tu contraseña.':reset?'Definí tu nueva contraseña para continuar.':'Iniciá sesión para continuar tu recorrido.';
  $('nameLabel').hidden=name.hidden=!create;name.required=create;
  $('emailLabel').hidden=email.hidden=reset;email.required=!reset;
  $('passwordLabel').hidden=password.hidden=forgot;password.required=!forgot;password.minLength=create||reset?8:0;password.autocomplete=create||reset?'new-password':'current-password';
  $('confirmLabel').hidden=confirmPassword.hidden=!(create||reset);confirmPassword.required=create||reset;confirmPassword.minLength=8;
  password.value=confirmPassword.value='';
  submit.textContent=create?'Crear cuenta':forgot?'Enviar enlace':reset?'Guardar contraseña':'Iniciar sesión';
  $('authSwitch').hidden=reset||(!create&&!forgot&&settings?.disableSignup===true);
  $('authSwitch').textContent=next==='login'?'Crear cuenta':'Volver a iniciar sesión';
  $('forgotPassword').hidden=next!=='login';
  $('authGoogle').hidden=next!=='login'||!settings?.providers?.google;
  setBusy(false);
}
function clearAccount(){
  generation++;clearTimeout(timer);session=null;revision=0;dirty=false;changed=0;conflict=null;lastSynced=null;inflight=null;ready=false;savingDisabled=false;
  if(accountDialog.open)accountDialog.close();if(conflictDialog.open)conflictDialog.close();
  school.hidden=true;gate.hidden=false;app.loadAccount(null);app.onSave(null);
}
async function api(method,body){
  await refreshSession();
  const response=await fetch('/api/progress',{method,credentials:'same-origin',cache:'no-store',headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined});
  let data;try{data=await response.json()}catch{data={};}
  if(!response.ok&&response.status!==409){const error=new Error(data.error||'No se pudo conectar a la nube');error.status=response.status;throw error;}
  return {data,conflict:response.status===409};
}
const localSaved=()=>app.isLocalSaved();
function offlineText(){return localSaved()?'Sin conexión · guardado en este dispositivo':'Sin conexión y sin guardado local. Descargá una copia antes de cerrar.';}
function syncFailureText(){return localSaved()?'No se pudo sincronizar. Los avances quedan guardados en este dispositivo.':'No se pudo guardar ni sincronizar. Descargá una copia antes de cerrar.';}
function reportIssue(error){
  if(error?.status===401){if(dirty&&!localSaved()){status('Tu sesión venció y hay avances sin guardar. Descargá una copia antes de cerrar sesión.',true,true);return;}clearAccount();logout().catch(()=>{});showMode('login');message('Tu sesión venció. Volvé a iniciar sesión; los cambios locales se conservaron.',true);return;}
  if(error?.status===413){status('Tu copia supera el tamaño admitido. Descargala desde Mi cuenta.',true,false);return;}
  status(navigator.onLine?syncFailureText():offlineText(),true,true);
}
function showConflict(remote){
  conflict=remote;
  const hasRemote=!!remote.snapshot;
  $('conflictTitle').textContent=hasRemote?'Hay dos versiones de tus avances':'Falta el respaldo en la nube';
  $('conflictMessage').textContent=hasRemote?'Otra sesión modificó el progreso. Elegí qué versión conservar. Descargá una copia antes de reemplazarla.':'Hay avances en esta sesión, pero el respaldo remoto no está disponible. Podés volver a guardarlos en la nube o decidir más tarde.';
  $('conflictCloud').hidden=!hasRemote;
  $('conflictLocal').textContent=hasRemote?'Guardar mi versión local':'Restaurar mi respaldo en la nube';
  status(hasRemote?'Hay cambios de otra sesión. Elegí qué versión conservar.':'Falta el respaldo remoto. Confirmá si querés restaurarlo.',true,true);
  if(!conflictDialog.open)conflictDialog.showModal();
}
function schedule(){
  clearTimeout(timer);if(!session||conflict||savingDisabled)return;
  status(navigator.onLine?(localSaved()?'Guardando cambios…':'Sin guardado local · sincronización pendiente') :offlineText(),!navigator.onLine||!localSaved(),!navigator.onLine);
  if(navigator.onLine)timer=setTimeout(()=>syncNow(),1800);
}
function receive(snapshot){app.replace(snapshot);loadedLocal=true;}
function checkRemote(data,id,{snapshot=false,expected=null}={}){
  if(data?.userId!==id||!Number.isInteger(data.revision)||data.revision<0||data.revision>2147483646)throw new Error('Respuesta inválida o cuenta no coincidente');
  if(snapshot&&((data.revision===0&&data.snapshot!==null)||(data.revision>0&&(!data.snapshot||typeof data.snapshot!=='object'||Array.isArray(data.snapshot)))))throw new Error('Respaldo remoto inválido');
  if(expected!==null&&data.revision!==expected+1)throw new Error('Confirmación de revisión inválida');
}
async function initializeCloud(epoch){
  try{
    const {data}=await api('GET');
    if(epoch!==generation||!session)return;
    checkRemote(data,session.id,{snapshot:true});
    const remoteRevision=data.revision;
    // If a previously synchronized row disappears, never silently recreate it.
    // This also applies to a clean copy from an earlier successful sync.
    if(loadedLocal&&revision>0&&remoteRevision===0){
      dirty=true;persistMeta();showConflict(data);ready=true;return;
    }
    if(dirty&&revision!==remoteRevision){
      if(remoteRevision===0&&revision===0){/* first write */}
      else {showConflict(data);ready=true;return;}
    }
    if(!dirty&&!savingDisabled){
      if(data.snapshot)receive(data.snapshot);
      else if(!loadedLocal){
        const legacy=app.legacy();
        if(app.isLegacyMeaningful(legacy)&&window.confirm('Encontramos avances de antes de crear tu cuenta. ¿Querés incorporarlos a esta cuenta?')){
          receive(legacy);dirty=true;changed++;
        }
      } else {
        // A local snapshot without a matching cloud row may have been created offline.
        dirty=true;changed++;
      }
    }
    revision=remoteRevision;lastSynced=data.updatedAt;ready=true;persistMeta();
    if(dirty)schedule();else status(syncedText());
  }catch(error){if(epoch===generation)reportIssue(error);}
}
async function syncNow(){
  if(!session||savingDisabled)return;
  if(conflict){showConflict(conflict);return;}
  if(inflight)return inflight;
  if(!navigator.onLine){status(offlineText(),true,true);return;}
  clearTimeout(timer);
  const epoch=generation, id=session.id;
  const work=async()=>{
    if(!ready){await initializeCloud(epoch);if(!ready||conflict||epoch!==generation)return;}
    if(!dirty){status(syncedText());return;}
    const edited=changed, snapshot=app.snapshot(), expected=revision;
    status('Sincronizando tu progreso…');
    try{
      const result=await api('PUT',{userId:id,revision:expected,snapshot});
      if(epoch!==generation||session?.id!==id)return;
      checkRemote(result.data,id,result.conflict?{snapshot:true}:{expected});
      if(result.conflict){showConflict(result.data);return;}
      revision=result.data.revision;lastSynced=result.data.updatedAt;dirty=edited!==changed;persistMeta();
      if(dirty)schedule();else status(syncedText());
    }catch(error){if(epoch===generation)reportIssue(error);}
  };
  inflight=work();
  try{await inflight;}finally{if(epoch===generation)inflight=null;}
}
async function enter(user){
  if(!user?.id)throw new Error('No se encontró la cuenta.');
  if(session?.id===user.id)return;
  clearAccount();session=user;
  const snapshot=app.loadAccount(user.id), meta=readMeta(user.id);
  loadedLocal=!!snapshot;revision=meta?.revision||0;dirty=!!snapshot&&(meta?meta.dirty:true);lastSynced=meta?.lastSynced||null;
  app.onSave(()=>{if(!session)return;dirty=true;changed++;persistMeta();schedule();});
  $('accountName').textContent=user.name||'Estudiante';$('accountEmail').textContent=user.email||'';$('accountLegacy').hidden=!app.isLegacyMeaningful(app.legacy());
  form.hidden=true;gate.hidden=false;school.hidden=true;message('Cargando tu progreso…');
  status('Conectando con tu cuenta…');const epoch=generation;await initializeCloud(epoch);if(epoch===generation&&session){gate.hidden=true;school.hidden=false;}
}
function errorText(error){
  const text=String(error?.message||'').toLowerCase();
  if(text.includes('confirm')||text.includes('not verified'))return 'Confirmá tu correo desde el enlace que recibiste antes de ingresar.';
  if(text.includes('invalid')||text.includes('credentials')||text.includes('password')&&mode==='login')return 'No pudimos iniciar sesión. Revisá tu correo y contraseña.';
  if(text.includes('already')||text.includes('registered')||text.includes('exists'))return 'Ese correo ya puede estar registrado. Probá iniciar sesión o recuperar tu contraseña.';
  if(text.includes('rate')||error?.status===429)return 'Esperá unos minutos antes de volver a intentarlo.';
  if(text.includes('network')||text.includes('fetch')||text.includes('network')||!navigator.onLine)return 'No hay conexión con el servicio de cuentas. Reintentá más tarde.';
  return 'No pudimos completar la solicitud. Revisá los datos y volvé a intentar.';
}
async function startup(){
  clearAccount();form.hidden=true;$('authLinks').hidden=true;$('authRetry').hidden=true;message('Comprobando tu sesión…');
  try{
    const callback=await handleAuthCallback();
    if(callback?.type==='recovery'){recovery=true;showMode('recovery');message('Ingresá tu nueva contraseña.');return;}
    if(callback?.type==='invite'){inviteToken=callback.token;showMode('invite');message('Completá tu registro.');return;}
    const user=callback?.user||await getUser();
    if(user){await enter(user);return;}
  }catch(error){
    if(location.hash&&/token=/.test(location.hash))history.replaceState(null,'',location.pathname+location.search);
    message('El enlace de acceso no es válido o ha vencido. Podés solicitar uno nuevo.',true);
  }
  try{settings=await getSettings();showMode('login');if(msg.textContent==='Comprobando tu sesión…')message('');}
  catch{message('No pudimos conectar con el servicio de cuentas. Verificá tu conexión y reintentá.',true);$('authRetry').hidden=false;}
}
form.addEventListener('submit',async event=>{
  event.preventDefault();if(busy)return;message('');setBusy(true);
  try{
    const mail=email.value.trim();
    if(mode==='signup'||mode==='invite'||mode==='recovery'){
      if(password.value.length<8||password.value!==confirmPassword.value){message('La contraseña debe tener al menos 8 caracteres y ambas deben coincidir.',true);return;}
    }
    if(mode==='signup'){
      await signup(mail,password.value,{full_name:name.value.trim()});
      showMode('login');message('Revisá tu bandeja de entrada y el correo no deseado. Confirmá tu correo desde el enlace recibido y después podrás ingresar.');
    }else if(mode==='forgot'){
      await requestPasswordRecovery(mail);
      showMode('login');message('Si existe una cuenta con ese correo, recibirás un enlace de recuperación.');
    }else if(mode==='recovery'){
      const user=await updateUser({password:password.value});recovery=false;await enter(user);
    }else if(mode==='invite'){
      const user=await acceptInvite(inviteToken,password.value);inviteToken=null;await enter(user);
    }else{
      const user=await login(mail,password.value);await enter(user);
    }
  }catch(error){message(errorText(error),true);}
  finally{password.value=confirmPassword.value='';setBusy(false);}
});
$('authSwitch').addEventListener('click',()=>{message('');showMode(mode==='login'?'signup':'login')});
$('forgotPassword').addEventListener('click',()=>{message('');showMode('forgot')});
$('authGoogle').addEventListener('click',()=>{if(settings?.providers?.google)oauthLogin('google')});
$('authRetry').addEventListener('click',startup);
$('accountButton').addEventListener('click',()=>accountDialog.showModal());
$('accountClose').addEventListener('click',()=>accountDialog.close());
$('accountSync').addEventListener('click',syncNow);
$('syncRetry').addEventListener('click',syncNow);
$('accountLegacy').addEventListener('click',()=>{
  const legacy=app.legacy();if(!app.isLegacyMeaningful(legacy)||!session)return;
  if(!window.confirm('Esto reemplazará los avances de tu cuenta con los guardados antes del registro. ¿Ya descargaste una copia de tu progreso actual y querés continuar?'))return;
  receive(legacy);dirty=true;changed++;persistMeta();schedule();
  status('Avances anteriores incorporados. Pendientes de sincronización.');
});
$('accountLogout').addEventListener('click',async()=>{
  if(!session)return;
  if(dirty&&navigator.onLine&&!conflict)await syncNow();
  if(dirty&&!localSaved()&&!window.confirm('Hay avances que no se pudieron guardar. Descargá una copia antes de salir. Si cerrás sesión ahora, podrías perderlos. ¿Cerrar sesión igualmente?'))return;
  if(dirty&&localSaved()&&!window.confirm('Hay avances pendientes de sincronizar. Se conservarán en este dispositivo para esta cuenta. ¿Cerrar sesión igualmente?'))return;
  const button=$('accountLogout');button.disabled=true;
  try{clearAccount();await logout();message('Cerraste sesión.');showMode('login');}
  catch{message('La sesión se cerró en este dispositivo. Volvé a ingresar cuando tengas conexión.');showMode('login');}
  finally{button.disabled=false;}
});
$('conflictLater').addEventListener('click',()=>conflictDialog.close());
$('conflictCloud').addEventListener('click',()=>{
  if(!conflict?.snapshot)return;if(!window.confirm('¿Reemplazar tu copia local por la versión de la nube? Descargá antes una copia si querés conservarla.'))return;
  receive(conflict.snapshot);revision=conflict.revision;lastSynced=conflict.updatedAt;dirty=false;conflict=null;ready=true;persistMeta();conflictDialog.close();status(syncedText());
});
$('conflictLocal').addEventListener('click',()=>{
  if(!conflict)return;if(!window.confirm(conflict.snapshot?'¿Reemplazar la versión de la nube con tu versión de este dispositivo?':'¿Restaurar el respaldo remoto con tus avances actuales?'))return;
  revision=conflict.revision;conflict=null;ready=true;dirty=true;persistMeta();conflictDialog.close();syncNow();
});
window.addEventListener('beforeunload',event=>{if(session&&dirty&&!localSaved()){event.preventDefault();event.returnValue='';}});
window.addEventListener('online',()=>{if(session)syncNow();else if(gate.hidden===false&&form.hidden)startup()});
window.addEventListener('offline',()=>{if(session)status(offlineText(),true,true)});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&dirty&&navigator.onLine)syncNow();});
onAuthChange((event,user)=>{
  if(event==='logout'&&session){clearAccount();showMode('login');message('La sesión se cerró.');}
  // An account change in another tab must never leave the previous account visible.
  if(event==='login'&&session&&user?.id!==session.id&&!busy){clearAccount();startup();}
});
startup();
