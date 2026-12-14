export const ERROR_LOG_KEY="veripusula.errorLog.v1";

function redactText(value){
  return String(value??"")
    .replace(/\bBearer\s+[^\s"']+/gi,"Bearer [redacted]")
    .replace(/((?:api[_-]?key|token|password|secret)\s*[:=]\s*)[^\s,;"']+/gi,"$1[redacted]")
    .slice(0,1200);
}
function safeDetails(value,depth=0){
  if(depth>3||value==null)return value??null;
  if(typeof value==="string")return redactText(value);
  if(typeof value==="number"||typeof value==="boolean")return value;
  if(Array.isArray(value))return value.slice(0,30).map(item=>safeDetails(item,depth+1));
  if(typeof value==="object"){
    const result={};
    for(const [key,item] of Object.entries(value).slice(0,40)){
      if(/api.?key|authorization|token|password|secret|prompt|raw.?data|rows?/i.test(key))continue;
      result[key]=safeDetails(item,depth+1);
    }
    return result;
  }
  return String(value).slice(0,200);
}

export function detectDeveloperEnvironment(runtime=globalThis.chrome?.runtime){
  if(globalThis.process?.env?.NODE_ENV==="development")return true;
  try{return Boolean(runtime?.id&&!runtime.getManifest()?.update_url);}catch{return false;}
}

export function createLogger({development=false,storage=null,consoleTarget=console,clock=()=>new Date(),maxEntries=100}={}){
  let memory=[];
  let writeQueue=Promise.resolve();
  function debug(event,details={}){
    if(!development)return;
    consoleTarget.debug?.(`[VeriPusula] ${event}`,safeDetails(details));
  }
  function error(area,errorValue,details={}){
    const record={
      timestamp:clock().toISOString(),
      level:"error",
      area:redactText(area).slice(0,80),
      message:redactText(errorValue?.message??errorValue),
      details:safeDetails(details)
    };
    if(development&&errorValue?.stack)record.stack=redactText(errorValue.stack);
    consoleTarget.error?.(`[VeriPusula] ${record.area}: ${record.message}`);
    memory=[...memory,record].slice(-maxEntries);
    if(storage?.get&&storage?.set){
      const task=writeQueue.then(async()=>{
        const saved=await storage.get(ERROR_LOG_KEY);
        const current=Array.isArray(saved?.[ERROR_LOG_KEY])?saved[ERROR_LOG_KEY]:[];
        memory=[...current,record].slice(-maxEntries);
        await storage.set({[ERROR_LOG_KEY]:memory});
      });
      writeQueue=task.catch(()=>{});
      return task.then(()=>record,()=>record);
    }
    return Promise.resolve(record);
  }
  async function readErrors(){
    if(storage?.get){
      try{const saved=await storage.get(ERROR_LOG_KEY);return Array.isArray(saved?.[ERROR_LOG_KEY])?saved[ERROR_LOG_KEY]:memory;}
      catch{return memory;}
    }
    return memory;
  }
  async function clearErrors(){
    memory=[];
    if(storage?.remove)await storage.remove(ERROR_LOG_KEY);
    else if(storage?.set)await storage.set({[ERROR_LOG_KEY]:[]});
  }
  return Object.freeze({development,debug,error,readErrors,clearErrors});
}

export const logger=createLogger({
  development:detectDeveloperEnvironment(),
  storage:globalThis.chrome?.storage?.local??null
});

export const logDeveloperEvent=(event,details)=>logger.debug(event,details);
export const logError=(area,errorValue,details)=>logger.error(area,errorValue,details);
export const getErrorLog=()=>logger.readErrors();
export const clearErrorLog=()=>logger.clearErrors();
