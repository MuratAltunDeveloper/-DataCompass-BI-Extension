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
    if (!response.ok) throw new Error(aiErrorMessage(response, body));
    return body;
  } finally {
    clearTimeout(timeout);
  }
}

async function assertProviderPermission(provider, baseUrl, permissionApi) {
  const origins = [providerOrigin(provider, baseUrl)];
  if (!permissionApi || !await permissionApi.contains({ origins })) {
    throw new Error("Sağlayıcı izni yok. Model bağlantısını yeniden ayarlayın.");
  }
}

export async function requestAiProvider(config, messages, { context = "", systemPrompt = "", webSearch = false } = {}, dependencies = {}) {
  if (!config.apiKey) throw new Error("Önce sağlayıcı ve API anahtar ayarlarını yapın.");
  const permissionApi = dependencies.permissionApi ?? globalThis.chrome?.permissions;
  await assertProviderPermission(config.provider, config.baseUrl, permissionApi);
  const request = buildAiRequest({ ...config, messages, context, systemPrompt, webSearch });
  const started=Date.now(),trace={provider:config.provider,model:config.model,messageCount:messages?.length??0,contextChars:context.length,webSearch};
  logDeveloperEvent("llm.request.start",trace);
  try{
    const body = await checkedFetch(request.url, request.init, dependencies);
    const text=extractAiText(config.provider, body);
    logDeveloperEvent("llm.request.complete",{...trace,elapsedMs:Date.now()-started,responseChars:text.length});
    return text;
  }catch(error){
    void logError("llm.request",error,trace);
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
