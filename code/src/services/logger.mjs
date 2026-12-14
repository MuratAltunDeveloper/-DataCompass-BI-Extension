import { createIndexedDbLogStore } from "./local-log-store.mjs";

export const ERROR_LOG_KEY="veripusula.errorLog.v1";

function redactText(value,limit=1200){
  return String(value??"")
    .replace(/\bBearer\s+[^\s"']+/gi,"Bearer [redacted]")
    .replace(/((?:api[_-]?key|token|password|secret)\s*[:=]\s*)[^\s,;"']+/gi,"$1[redacted]")
    .slice(0,limit);
}
function safeDetails(value,depth=0,stringLimit=1200){
  if(depth>3||value==null)return value??null;
  if(typeof value==="string")return redactText(value,stringLimit);
  if(typeof value==="number"||typeof value==="boolean")return value;
  if(Array.isArray(value))return value.slice(0,50).map(item=>safeDetails(item,depth+1,stringLimit));
  if(typeof value==="object"){
    const result={};
    for(const [key,item] of Object.entries(value).slice(0,40)){
      if(/api.?key|authorization|token|password|secret|prompt|raw.?data|rows?/i.test(key))continue;
      result[key]=safeDetails(item,depth+1,stringLimit);
    }
    return result;
  }
  return String(value).slice(0,200);
}

export function detectDeveloperEnvironment(runtime=globalThis.chrome?.runtime){
  if(globalThis.process?.env?.NODE_ENV==="development")return true;
  try{return runtime?.getManifest()?.version_name==="Developer Build";}catch{return false;}
}

export function createLogger({development=false,storage=null,eventStore=null,consoleTarget=console,clock=()=>new Date(),maxEntries=100}={}){
  let memory=[];
  let writeQueue=Promise.resolve();
  let migrationPromise=null;
  async function migrateLegacy(){
    if(!eventStore||!storage?.get)return;
    if(!migrationPromise)migrationPromise=(async()=>{
      const saved=await storage.get([ERROR_LOG_KEY,"datacompass.logs.migrated.v1"]);
      if(saved?.["datacompass.logs.migrated.v1"])return;
      const legacy=Array.isArray(saved?.[ERROR_LOG_KEY])?saved[ERROR_LOG_KEY]:[];
      for(const entry of legacy)await eventStore.append({...entry,environment:entry.environment??"user",category:entry.category??entry.area??"legacy",level:entry.level??"error"});
      await storage.set({"datacompass.logs.migrated.v1":true});
    })().catch(()=>{migrationPromise=null;});
    await migrationPromise;
  }
  async function append(record){
    if(eventStore){await migrateLegacy();await eventStore.append(record);return;}
    if(!storage?.get||!storage?.set){memory=[...memory,record].slice(-maxEntries);return;}
    const task=writeQueue.then(async()=>{
      const saved=await storage.get(ERROR_LOG_KEY),current=Array.isArray(saved?.[ERROR_LOG_KEY])?saved[ERROR_LOG_KEY]:[];
      memory=[...current,record].slice(-maxEntries);
      await storage.set({[ERROR_LOG_KEY]:memory});
    });
    writeQueue=task.catch(()=>{});
    await task;
  }
  function debug(event,details={}){
    if(!development)return;
    const category=redactText(event).slice(0,100);
    const record={timestamp:clock().toISOString(),environment:"developer",level:"debug",category,message:category,details:safeDetails(details,0,12000)};
    consoleTarget.debug?.("[DataCompass] "+category,record.details);
    return append(record).catch(()=>null);
  }
  function error(area,errorValue,details={}){
    const category=redactText(area).slice(0,80);
    const record={timestamp:clock().toISOString(),environment:development?"developer":"user",level:"error",area:category,category,message:redactText(errorValue?.message??errorValue),details:safeDetails(details)};
    if(development&&errorValue?.stack)record.stack=redactText(errorValue.stack);
    consoleTarget.error?.("[DataCompass] "+record.area+": "+record.message);
    memory=[...memory,record].slice(-maxEntries);
    return append(record).then(()=>record,()=>record);
  }
  async function readEntries(){
    if(eventStore){await migrateLegacy();return eventStore.list();}
    if(storage?.get){try{const saved=await storage.get(ERROR_LOG_KEY);return Array.isArray(saved?.[ERROR_LOG_KEY])?saved[ERROR_LOG_KEY]:memory;}catch{return memory;}}
    return memory;
  }
  async function readErrors(){return (await readEntries()).filter(record=>record.level==="error");}
  async function clearErrors(){
    memory=[];
    if(eventStore){await eventStore.clear();return;}
    if(storage?.remove)await storage.remove(ERROR_LOG_KEY);
    else if(storage?.set)await storage.set({[ERROR_LOG_KEY]:[]});
  }
  return Object.freeze({development,debug,error,readEntries,readErrors,clearErrors});
}

let defaultEventStore=null;
try{if(globalThis.indexedDB)defaultEventStore=createIndexedDbLogStore();}catch{}
export const logger=createLogger({
  development:detectDeveloperEnvironment(),
  storage:globalThis.chrome?.storage?.local??null,
  eventStore:defaultEventStore
});

export const logDeveloperEvent=(event,details)=>logger.debug(event,details);
export const logError=(area,errorValue,details)=>logger.error(area,errorValue,details);
export const getErrorLog=()=>logger.readErrors();
export const getLogEntries=()=>logger.readEntries();
export const clearErrorLog=()=>logger.clearErrors();
