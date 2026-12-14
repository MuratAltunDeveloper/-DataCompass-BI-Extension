import {
  aiErrorMessage,
  buildAiRequest,
  buildModelListRequest,
  extractAiText,
  extractModelIds,
  providerOrigin
} from "../integrations/llm/provider-adapter.mjs";
import { logDeveloperEvent, logError } from "./logger.mjs";

async function checkedFetch(url, init, { fetchImpl = globalThis.fetch, timeoutMs = 60000 } = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(url, { ...init, signal: controller.signal });
    let body;
    try { body = await response.json(); } catch { body = {}; }
    if (!response.ok) {
      const error=new Error(aiErrorMessage(response, body));
      error.status=response.status;
      error.code=`LLM_HTTP_${response.status}`;
      throw error;
    }
    return body;
  } finally {
    clearTimeout(timeout);
  }
}

function isJsonModeUnsupported(error){
  return /^LLM_HTTP_4\d\d$/.test(error?.code??"")&&/(response[_ .-]?format|json[_ .-]?object|responsemime|text\.format|unsupported|unknown parameter|not supported)/i.test(error.message??"");
}

async function assertProviderPermission(provider, baseUrl, permissionApi) {
  const origins = [providerOrigin(provider, baseUrl)];
  if (!permissionApi || !await permissionApi.contains({ origins })) {
    throw new Error("Sağlayıcı izni yok. Model bağlantısını yeniden ayarlayın.");
  }
}

export async function requestAiProvider(config, messages, { context = "", systemPrompt = "", webSearch = false, jsonMode = false, maxOutputTokens = 900 } = {}, dependencies = {}) {
  if (!config.apiKey) throw new Error("Önce sağlayıcı ve API anahtar ayarlarını yapın.");
  const permissionApi = dependencies.permissionApi ?? globalThis.chrome?.permissions;
  await assertProviderPermission(config.provider, config.baseUrl, permissionApi);
  let request = buildAiRequest({ ...config, messages, context, systemPrompt, webSearch, jsonMode, maxOutputTokens });
  const started=Date.now(),trace={provider:config.provider,model:config.model,messageCount:messages?.length??0,contextChars:context.length,webSearch,jsonMode};
  logDeveloperEvent("llm.request.start",trace);
  let requestBody={};
  try{requestBody=JSON.parse(request.init.body);}catch{}
  logDeveloperEvent("llm.request.payload",{provider:config.provider,model:config.model,url:request.url,method:request.init.method,headers:request.init.headers,body:requestBody});
  try{
    let body;
    try{body=await checkedFetch(request.url,request.init,dependencies);}
    catch(error){
      if(!jsonMode||!isJsonModeUnsupported(error))throw error;
      logDeveloperEvent("llm.request.json-mode-fallback",{provider:config.provider,model:config.model,status:error.status});
      request=buildAiRequest({...config,messages,context,systemPrompt,webSearch,jsonMode:false,maxOutputTokens});
      try{requestBody=JSON.parse(request.init.body);}catch{requestBody={};}
      logDeveloperEvent("llm.request.payload.retry",{provider:config.provider,model:config.model,url:request.url,method:request.init.method,headers:request.init.headers,body:requestBody});
      body=await checkedFetch(request.url,request.init,dependencies);
    }
    logDeveloperEvent("llm.response.payload",{provider:config.provider,model:config.model,response:body});
    const text=extractAiText(config.provider, body);
    logDeveloperEvent("llm.request.complete",{...trace,elapsedMs:Date.now()-started,responseChars:text.length,jsonMode});
    return text;
  }catch(error){
    void logError("llm.request",error,{...trace,errorCode:error?.code??"LLM_REQUEST_FAILED",elapsedMs:Date.now()-started,jsonMode});
    throw error;
  }
}

export async function requestProviderModels(config, dependencies = {}) {
  if (!config.apiKey) throw new Error("API anahtarı gerekli.");
  const permissionApi = dependencies.permissionApi ?? globalThis.chrome?.permissions;
  await assertProviderPermission(config.provider, config.baseUrl, permissionApi);
  const request = buildModelListRequest(config);
  const started=Date.now(),trace={provider:config.provider,modelCatalog:true};
  logDeveloperEvent("llm.models.start",trace);
  try{
    const body = await checkedFetch(request.url, { ...request.init, cache: "no-store" }, { ...dependencies, timeoutMs: dependencies.timeoutMs ?? 30000 });
    const models=extractModelIds(config.provider, body);
    logDeveloperEvent("llm.models.complete",{...trace,elapsedMs:Date.now()-started,count:models.length});
    return models;
  }catch(error){
    void logError("llm.models",error,trace);
    throw error;
  }
}
