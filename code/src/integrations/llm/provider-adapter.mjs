import { languageName } from "../../i18n/i18n.mjs";
import { validateFormula } from "../../analysis/formula-engine.mjs";

const CHAT_PROVIDERS = new Set(["deepseek", "groq", "mistral", "xai", "openrouter", "evren", "custom"]);

export const AI_PROVIDERS = Object.freeze([
  { id:"openai", name:"OpenAI", baseUrl:"https://api.openai.com/v1", chatPath:"/responses", modelsPath:"/models", defaultModel:"gpt-4.1-mini", auth:"bearer", format:"responses", webSearch:true },
  { id:"gemini", name:"Google Gemini", baseUrl:"https://generativelanguage.googleapis.com", chatPath:"", modelsPath:"/v1beta/models", defaultModel:"gemini-2.5-flash", auth:"google", format:"gemini" },
  { id:"anthropic", name:"Anthropic Claude", baseUrl:"https://api.anthropic.com", chatPath:"/v1/messages", modelsPath:"/v1/models", defaultModel:"claude-sonnet-4-5", auth:"anthropic", format:"anthropic" },
  { id:"deepseek", name:"DeepSeek", baseUrl:"https://api.deepseek.com", chatPath:"/chat/completions", modelsPath:"/models", defaultModel:"deepseek-chat", auth:"bearer", format:"chat" },
  { id:"cohere", name:"Cohere", baseUrl:"https://api.cohere.com", chatPath:"/v2/chat", modelsPath:"/v1/models?endpoint=chat", defaultModel:"command-a-03-2025", auth:"bearer", format:"cohere" },
  { id:"groq", name:"Groq", baseUrl:"https://api.groq.com/openai/v1", chatPath:"/chat/completions", modelsPath:"/models", defaultModel:"llama-3.3-70b-versatile", auth:"bearer", format:"chat" },
  { id:"mistral", name:"Mistral AI", baseUrl:"https://api.mistral.ai/v1", chatPath:"/chat/completions", modelsPath:"/models", defaultModel:"mistral-small-latest", auth:"bearer", format:"chat" },
  { id:"xai", name:"xAI", baseUrl:"https://api.x.ai/v1", chatPath:"/chat/completions", modelsPath:"/models", defaultModel:"grok-3-mini", auth:"bearer", format:"chat" },
  { id:"openrouter", name:"OpenRouter", baseUrl:"https://openrouter.ai/api/v1", chatPath:"/chat/completions", modelsPath:"/models", defaultModel:"openai/gpt-4.1-mini", auth:"bearer", format:"chat" },
  { id:"evren", name:"EVREN (SSB)", baseUrl:"https://evren-llmapi.ssyz.org.tr/v1", chatPath:"/chat/completions", modelsPath:"/models", defaultModel:"deepseek-v4.1-flash", auth:"bearer", format:"chat", editableBaseUrl:true },
  { id:"custom", name:"Özel OpenAI uyumlu API", baseUrl:"", chatPath:"/chat/completions", modelsPath:"/models", defaultModel:"", auth:"bearer", format:"chat", editableBaseUrl:true }
]);

const providerById = id => AI_PROVIDERS.find(provider => provider.id === id);

export function providerBaseUrl(providerId, baseUrl = "") {
  const provider = providerById(providerId);
  if (!provider) throw new Error("Desteklenmeyen LLM sağlayıcısı.");
  const value = provider.editableBaseUrl ? (baseUrl || provider.baseUrl) : provider.baseUrl;
  if (!value) throw new Error("API Base URL gerekli.");
  let url;
  try { url = new URL(value); } catch { throw new Error("API Base URL geçersiz."); }
  const localHttp = url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (url.protocol !== "https:" && !localHttp) throw new Error("API adresi HTTPS olmalı. HTTP yalnızca bu cihazdaki localhost için kullanılabilir.");
  if (url.username || url.password) throw new Error("API Base URL içine kullanıcı adı veya parola yazmayın.");
  if (url.search) throw new Error("Base URL içine API anahtarı veya query parametresi yazmayın; anahtar ayrı saklanır.");
  if (url.hash) throw new Error("API Base URL içinde # parçası kullanılamaz.");
  url.pathname = url.pathname.replace(/\/+$/, "");
  return url;
}

function providerUrl(provider, baseUrl, route) {
  const base = providerBaseUrl(provider.id, baseUrl);
  const [path, query = ""] = route.split("?", 2);
  const prefix=base.pathname.replace(/\/+$/, "");
  base.pathname = `${prefix}${path.startsWith("/") ? path : `/${path}`}` || "/";
  if (query) base.search = query;
  return base;
}

export function providerOrigin(providerId, baseUrl = "") {
  return `${providerBaseUrl(providerId, baseUrl).origin}/*`;
}

function requestHeaders(provider, apiKey) {
  if (!apiKey?.trim()) throw new Error("API anahtarı gerekli.");
  const headers = { "Content-Type":"application/json" };
  if (provider.auth === "google") headers["x-goog-api-key"] = apiKey.trim();
  else if (provider.auth === "anthropic") {
    headers["x-api-key"] = apiKey.trim();
    headers["anthropic-version"] = "2023-06-01";
    headers["anthropic-dangerous-direct-browser-access"] = "true";
  } else headers.Authorization = `Bearer ${apiKey.trim()}`;
  if (provider.id === "openrouter") headers["X-Title"] = "DataCompass BI";
  return headers;
}

export function buildModelListRequest({ provider:providerId, apiKey = "", baseUrl = "" }) {
  const provider = providerById(providerId);
  if (!provider) throw new Error("Desteklenmeyen LLM sağlayıcısı.");
  const url = providerUrl(provider, baseUrl, provider.modelsPath);
  return { url:url.href, init:{ method:"GET", headers:requestHeaders(provider, apiKey), redirect:"error", credentials:"omit", referrerPolicy:"no-referrer" } };
}

export function extractModelIds(providerId, response) {
  const provider = providerById(providerId);
  if (!provider) throw new Error("Desteklenmeyen LLM sağlayıcısı.");
  let models = Array.isArray(response?.data) ? response.data : Array.isArray(response?.models) ? response.models : [];
  if (providerId === "gemini") models = models.filter(model => !Array.isArray(model.supportedGenerationMethods) || model.supportedGenerationMethods.includes("generateContent"));
  if (providerId === "cohere") models = models.filter(model => !model.is_deprecated && (!Array.isArray(model.endpoints) || model.endpoints.includes("chat")));
  const ids = models.map(model => typeof model === "string" ? model : model?.id ?? model?.name ?? model?.model ?? model?.slug)
    .filter(value => typeof value === "string" && value.trim())
    .map(value => value.replace(/^models\//, "").trim());
  return [...new Set(ids)];
}

function cleanMessages(messages) {
  if (!Array.isArray(messages)) return [];
  return messages.slice(-12).filter(message => !message.error && ["user", "assistant"].includes(message.role) && typeof message.content === "string")
    .map(message => ({ role:message.role, content:message.content.slice(0, 6000) }));
}

function getSystemPrompt(systemPrompt, context, language) {
  const safeContext = typeof context === "string" ? context.slice(0, 12000) : "";
  const outputLanguage=languageName(language);
  return [
    systemPrompt || "You are a business intelligence assistant in DataCompass BI.",
    `Always answer in ${outputLanguage}, including explanations and chart titles.`,
    "Sayıları kendin hesaplama ve tahmin etme. Toplam, kâr/zarar, marj ve dönem karşılaştırması sonuçları için uygulamanın sabit formüllerini kullandır; eksik alan varsa kullanıcıdan sütun adını sor.",
    "Kullanıcıya kısa ve anlaşılır yanıt ver. Uygulama ham satırları otomatik eklemez; aşağıdaki bağlam yalnızca sütun profilleri ve yerel hesaplanmış özetlerden oluşur.",
    safeContext ? `YEREL ÖZET BAĞLAMI:\n${safeContext}` : ""
  ].filter(Boolean).join("\n\n");
}

export function buildAiRequest({ provider:providerId, apiKey = "", model = "", baseUrl = "", messages = [], context = "", systemPrompt = "", webSearch = false, jsonMode = false, language = "tr", maxOutputTokens = 900 }) {
  const provider = providerById(providerId);
  if (!provider) throw new Error("Desteklenmeyen LLM sağlayıcısı.");
  if (!model.trim()) throw new Error("Model adı gerekli.");
  const conversation = cleanMessages(messages);
  if (!conversation.length || conversation.at(-1).role !== "user") throw new Error("Gönderilecek kullanıcı mesajı bulunamadı.");
  const url = provider.format === "gemini"
    ? providerUrl(provider, baseUrl, `/v1beta/models/${encodeURIComponent(model.trim())}:generateContent`)
    : providerUrl(provider, baseUrl, provider.chatPath);
  const headers = requestHeaders(provider, apiKey);
  const instructions = getSystemPrompt(systemPrompt, context, language);
  let body;

  if (provider.format === "responses") {
    body = {
      model:model.trim(), instructions,
      input:conversation.map(message => `${message.role === "assistant" ? "Asistan" : "Kullanıcı"}: ${message.content}`).join("\n\n"),
      store:false, max_output_tokens:maxOutputTokens
    };
    if (webSearch) body.tools = [{ type:"web_search" }];
    if (jsonMode) body.text = { format:{ type:"json_object" } };
  } else if (provider.format === "gemini") {
    body = {
      systemInstruction:{ parts:[{ text:instructions }] },
      contents:conversation.map(message => ({ role:message.role === "assistant" ? "model" : "user", parts:[{ text:message.content }] })),
      generationConfig:{ maxOutputTokens, ...(jsonMode ? { responseMimeType:"application/json" } : {}) }
    };
  } else if (provider.format === "anthropic") {
    body = { model:model.trim(), max_tokens:maxOutputTokens, system:instructions, messages:conversation };
  } else if (provider.format === "cohere") {
    body = { model:model.trim(), max_tokens:maxOutputTokens, messages:[{ role:"system", content:instructions }, ...conversation] };
  } else if (CHAT_PROVIDERS.has(provider.id)) {
    body = { model:model.trim(), max_tokens:maxOutputTokens, messages:[{ role:"system", content:instructions }, ...conversation] };
    if (jsonMode) body.response_format = { type:"json_object" };
  } else {
    throw new Error("Bu sağlayıcının istek biçimi henüz desteklenmiyor.");
  }
  return { url:url.href, init:{ method:"POST", headers, body:JSON.stringify(body), redirect:"error", credentials:"omit", referrerPolicy:"no-referrer" } };
}

function textBlocks(value, result = []) {
  if (typeof value === "string") { if (value.trim()) result.push(value); return result; }
  if (!Array.isArray(value)) return result;
  for (const block of value) {
    if (!block || typeof block !== "object") continue;
    if (typeof block.text === "string" && !block.thought && !["thinking", "reasoning", "refusal"].includes(block.type)) result.push(block.text);
    else if (typeof block.content === "string" && ["text", "output_text"].includes(block.type)) result.push(block.content);
  }
  return result;
}

function emptyResponseError(code, message) {
  const error = new Error(message);
  error.code = code;
  return error;
}

export function extractAiText(providerId, response) {
  let pieces = [], citations = [], hasReasoning = false, refusal = "";
  const output = Array.isArray(response?.output) ? response.output : [];
  const outputContent = output.flatMap(item => Array.isArray(item?.content) ? item.content : []);
  if (typeof response?.output_text === "string") pieces.push(response.output_text);
  pieces.push(...textBlocks(outputContent));
  citations = outputContent.flatMap(item => item?.annotations ?? []).filter(item => item?.type === "url_citation" && typeof item.url === "string" && typeof item.title === "string")
    .filter(item => { try { return new URL(item.url).protocol === "https:"; } catch { return false; } });
  hasReasoning ||= outputContent.some(item => ["reasoning", "summary_text"].includes(item?.type));
  refusal ||= outputContent.find(item => item?.type === "refusal")?.refusal ?? "";

  if (providerId === "gemini") {
    const candidates = response?.candidates ?? [];
    for (const candidate of candidates) {
      const parts = candidate?.content?.parts ?? [];
      hasReasoning ||= parts.some(part => part?.thought === true || part?.type === "reasoning");
      pieces.push(...textBlocks(parts));
    }
    refusal ||= response?.promptFeedback?.blockReason ?? "";
    refusal ||= candidates.find(candidate => ["SAFETY", "BLOCKLIST", "PROHIBITED_CONTENT", "RECITATION"].includes(candidate?.finishReason))?.finishReason ?? "";
  } else if (providerId === "anthropic") {
    pieces.push(...textBlocks(response?.content));
    hasReasoning ||= (response?.content ?? []).some(item => item?.type === "thinking" || item?.type === "redacted_thinking");
    refusal ||= response?.stop_reason === "refusal" ? "refusal" : "";
  } else if (providerId === "cohere") {
    const content = response?.message?.content;
    pieces.push(...textBlocks(content));
    hasReasoning ||= Array.isArray(content) && content.some(item => ["thinking", "reasoning"].includes(item?.type));
  } else {
    const choices = response?.choices ?? [];
    for (const choice of choices) {
      const message = choice?.message ?? choice?.delta ?? {};
      pieces.push(...textBlocks(message.content));
      refusal ||= message.refusal ?? "";
      hasReasoning ||= typeof message.reasoning === "string" || typeof message.reasoning_content === "string";
      const legacy = choice?.text;
      if (typeof legacy === "string") pieces.push(legacy);
    }
  }
  const result = [...new Set(pieces.map(piece => piece.trim()).filter(Boolean))].join("\n").trim();
  if (result) {
    const sources = [...new Map(citations.map(item => [item.url, item])).values()];
    return sources.length ? `${result}\n\nKaynaklar:\n${sources.map(item => `• ${item.title} — ${item.url}`).join("\n")}` : result;
  }
  if (refusal) throw emptyResponseError("LLM_REFUSAL", "LLM sağlayıcısı isteği içerik politikası nedeniyle yanıtlamadı.");
  if (hasReasoning) throw emptyResponseError("LLM_REASONING_ONLY", "LLM yalnızca muhakeme bilgisi döndürdü; yanıt metni oluşturmadı. Modelin yanıt biçimini veya model seçimini kontrol edin.");
  const message = response?.error?.message ?? response?.message;
  if (typeof message === "string" && message.trim()) throw emptyResponseError("LLM_PROVIDER_ERROR", message.slice(0, 800));
  throw emptyResponseError("LLM_EMPTY_TEXT", "LLM sağlayıcısından tanınan bir yanıt metni alınamadı. Model yanıt biçimi desteklenmiyor veya içerik boş olabilir.");
}

export function aiErrorMessage(response, body) {
  if (body?.error?.message) return String(body.error.message).slice(0, 800);
  if (typeof body?.message === "string") return body.message.slice(0, 800);
  return `LLM isteği başarısız oldu (HTTP ${response.status}). API anahtarını, model adını ve sağlayıcı kotasını kontrol edin.`;
}

function parseFirstJsonObject(text){
  const source=String(text??""),start=source.indexOf("{");
  if(start<0)throw new Error("AI yanıtında grafik şeması JSON olarak bulunamadı.");
  let depth=0,quoted=false,escaped=false;
  for(let index=start;index<source.length;index++){
    const char=source[index];
    if(quoted){if(escaped)escaped=false;else if(char==="\\")escaped=true;else if(char==='"')quoted=false;continue;}
    if(char==='"'){quoted=true;continue;}
    if(char==="{")depth++;
    else if(char==="}"&&--depth===0)return source.slice(start,index+1);
  }
  throw new Error("AI yanıtındaki JSON nesnesi tamamlanmamış.");
}

export function parseChartSuggestion(text, { headers = [], numericFields = [] } = {}) {
  const json=parseFirstJsonObject(text);
  let value;
  try { value = JSON.parse(json); }
  catch { throw new Error("AI grafik önerisinin JSON biçimi okunamadı."); }
  const allowedTypes = ["bar", "line", "area", "pie", "donut", "scatter", "candlestick", "table"];
  const title = typeof value.title === "string" ? value.title.trim().slice(0, 80) : "";
  const type = String(value.type ?? "");
  const dimension = String(value.dimension ?? "");
  const measure = String(value.measure ?? "");
  if (!title) throw new Error("AI önerisinde grafik başlığı yok.");
  if (!allowedTypes.includes(type)) throw new Error("AI önerisindeki grafik türü desteklenmiyor.");
  if (!headers.includes(dimension)) throw new Error("AI önerisindeki gruplama sütunu veri kümesinde yok.");
  const chart = { title, type, dimension, measure, aggregate:null, openField:"", highField:"", lowField:"", closeField:"" };
  if (type === "scatter") {
    if (!numericFields.includes(dimension) || !numericFields.includes(measure)) throw new Error("Dağılım grafiğinde X ve Y sütunları sayısal olmalı.");
    return chart;
  }
  if (type === "candlestick") {
    const fields = ["openField", "highField", "lowField", "closeField"].map(key => String(value[key] ?? ""));
    if (fields.some(field => !numericFields.includes(field)) || new Set(fields).size !== fields.length) throw new Error("Mum grafiğinde farklı ve sayısal OHLC sütunları seçilmeli.");
    [chart.openField, chart.highField, chart.lowField, chart.closeField] = fields;
    chart.measure = "";
    return chart;
  }
  const aggregate = String(value.aggregate ?? "");
  if (!["sum", "average", "count"].includes(aggregate)) throw new Error("AI önerisindeki hesaplama toplam, ortalama veya kayıt sayısı olmalı.");
  if (aggregate !== "count" && !numericFields.includes(measure)) throw new Error("Grafik ölçü sütunu sayısal sütunlardan biri olmalı.");
  chart.aggregate = aggregate;
  if (aggregate === "count") chart.measure = "";
  return chart;
}

export function parseFlexibleChartSuggestion(text,{headers=[],numericFields=[]}={}){
  let value;
  try{value=JSON.parse(parseFirstJsonObject(text));}catch(error){if(error.message.includes("JSON nesnesi"))throw error;throw new Error("AI grafik önerisinin JSON biçimi okunamadı.");}
  const title=typeof value.title==="string"?value.title.trim().slice(0,80):"";
  const type=String(value.type??"");
  const allowedTypes=["bar","line","area","pie","donut","scatter","candlestick","table"];
  if(!title)throw new Error("AI önerisinde grafik başlığı yok.");
  if(!allowedTypes.includes(type))throw new Error("AI önerisindeki grafik türü desteklenmiyor.");
  const dimensionFields=Array.isArray(value.dimensionFields)?value.dimensionFields.map(String):[String(value.dimension??"")];
  if(!dimensionFields.length||dimensionFields.length>4||new Set(dimensionFields).size!==dimensionFields.length||dimensionFields.some(field=>!headers.includes(field)))throw new Error("AI önerisindeki gruplama sütunları veri kümesinde yok veya geçersiz.");
  const dimension=dimensionFields[0],seriesBy=String(value.seriesBy??"");
  if(seriesBy&&(!headers.includes(seriesBy)||dimensionFields.includes(seriesBy)))throw new Error("AI önerisindeki renk/seri sütunu veri kümesinde yok veya gruplamayla çakışıyor.");
  const dateGrain=["month","year"].includes(value.dateGrain)?value.dateGrain:"";
  const dateField=String(value.dateField??""),yearField=String(value.yearField??""),monthField=String(value.monthField??"");
  if([dateField,yearField,monthField].some(field=>field&&!headers.includes(field)))throw new Error("AI önerisindeki tarih alanı veri kümesinde yok.");
  if(dateGrain==="month"&&!dateField&&!monthField&&dimensionFields.length<2)throw new Error("Aylık grafik için tarih veya yıl/ay sütunları gerekli.");
  if(dateGrain==="year"&&!dateField&&!yearField)throw new Error("Yıllık grafik için tarih veya yıl sütunu gerekli.");
  const seriesLimit=value.seriesLimit==null?undefined:Number(value.seriesLimit);
  if(seriesLimit!==undefined&&(!Number.isInteger(seriesLimit)||seriesLimit<1||seriesLimit>8||!seriesBy))throw new Error("Renk serisi sınırı 1–8 arasında olmalı ve seri sütunu seçilmeli.");
  if(type==="scatter"&&(!numericFields.includes(dimension)||!numericFields.includes(String(value.measure??""))))throw new Error("Dağılım grafiğinde X ve Y sütunları sayısal olmalı.");
  if(type==="candlestick"){
    const fields=["openField","highField","lowField","closeField"].map(key=>String(value[key]??""));
    if(dimensionFields.length!==1||fields.some(field=>!numericFields.includes(field))||new Set(fields).size!==4)throw new Error("Mum grafiğinde farklı ve sayısal OHLC sütunları seçilmeli.");
    return {title,type,dimension,dimensionFields,seriesBy:"",measure:"",aggregate:null,series:[],openField:fields[0],highField:fields[1],lowField:fields[2],closeField:fields[3]};
  }
  const allowedFormulas=["sum","average","count","profit","loss","margin","growth","custom"];
  const proposed=Array.isArray(value.series)&&value.series.length?value.series:[{
    id:"value",label:value.measure??value.formula??value.aggregate??"Sonuç",measure:value.measure,
    formula:value.formula??value.aggregate??"sum",aggregate:value.aggregate,
    revenueField:value.revenueField,costField:value.costField,expression:value.expression
  }];
  if(proposed.length>8)throw new Error("Bir grafikte en fazla 8 hesap serisi seçilebilir.");
  const series=proposed.map((entry,index)=>{
    const formula=String(entry.formula??entry.aggregate??"sum"),measure=String(entry.measure??"");
    if(!allowedFormulas.includes(formula))throw new Error("AI önerisindeki hesaplama formülü desteklenmiyor.");
    if(["sum","average","growth"].includes(formula)&&!numericFields.includes(measure))throw new Error("AI önerisinde hesaplanacak alan sayısal sütunlardan biri olmalı.");
    const revenueField=String(entry.revenueField??""),costField=String(entry.costField??"");
    if(["profit","loss","margin"].includes(formula)&&(!numericFields.includes(revenueField)||!numericFields.includes(costField)))throw new Error("Kâr/zarar için gelir ve maliyet sayısal sütunları gerekli.");
    const expression=String(entry.expression??"");
    if(formula==="custom")validateFormula(expression,headers);
    return {id:String(entry.id??("metric-"+index)).slice(0,40),label:String(entry.label??measure??formula).trim().slice(0,60),measure,formula,aggregate:formula,revenueField,costField,expression};
  });
  if(series.some((entry,index)=>series.findIndex(other=>other.id===entry.id)!==index))throw new Error("Grafik serilerinin kimlikleri benzersiz olmalı.");
  const sort=value.sort==="label"?"label":value.sort==="chronological"||seriesBy||series.some(item=>item.formula==="growth")?"chronological":undefined;
  return {title,type,dimension,dimensionFields,seriesBy,seriesLimit,dateGrain,dateField,yearField,monthField,sort,measure:series[0]?.measure??"",aggregate:series[0]?.formula??"sum",series,openField:"",highField:"",lowField:"",closeField:""};
}
