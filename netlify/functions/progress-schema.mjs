const record = value => !!value && typeof value === 'object' && !Array.isArray(value);
export function validSnapshot(value) {
  return record(value) && value.version === 1 && record(value.last) &&
    Number.isInteger(value.last.unit) && value.last.unit>=1 && value.last.unit<=48 &&
    Number.isInteger(value.last.session) && value.last.session>=1 && value.last.session<=7 &&
    record(value.sessions) && record(value.evaluations) && record(value.answers) &&
    ['journal','vocabulary','connections'].every(k => Array.isArray(value[k]) && value[k].length<=2000) &&
    Object.keys(value.sessions).length<=336 && Object.keys(value.evaluations).length<=48 &&
    Object.keys(value.answers).length<=48 &&
    (value.project==null || (record(value.project) && Object.entries(value.project).every(([key,text])=>/^[1-7]$/.test(key)&&typeof text==="string"&&text.length<=50000))) &&
    (value.checks==null || (record(value.checks) && Object.keys(value.checks).length<=336 && Object.entries(value.checks).every(([k,q])=>/^(?:[1-9]|[1-3][0-9]|4[0-8])-[1-7]$/.test(k) && record(q) && Array.isArray(q.answers) && q.answers.length<=30 && q.answers.every(a=>a===null||(Number.isInteger(a)&&a>=0&&a<20)) && typeof q.checked==='boolean')));
}
