import test from "node:test";
import assert from "node:assert/strict";
import { AI_PROVIDERS, buildAiRequest, buildModelListRequest, extractAiText, extractModelIds, parseChartSuggestion, parseFlexibleChartSuggestion, providerOrigin } from "../src/integrations/llm/provider-adapter.mjs";

test("AI provider catalog offers ten named providers, EVREN and a custom endpoint", () => {
  assert.equal(AI_PROVIDERS.length, 11);
  assert.equal(new Set(AI_PROVIDERS.map(provider => provider.id)).size, 11);
  assert.equal(AI_PROVIDERS.some(provider => provider.id === "custom"), true);
  assert.equal(AI_PROVIDERS.some(provider => provider.id === "evren"), true);
});

test("OpenAI request carries the conversation and optional built-in web search", () => {
  const request = buildAiRequest({ provider:"openai", apiKey:"secret", model:"gpt-4.1-mini", messages:[{role:"user",content:"Merhaba"}], context:"Özet", webSearch:true });
  const body = JSON.parse(request.init.body);
  assert.equal(request.url, "https://api.openai.com/v1/responses");
  assert.deepEqual(body.tools, [{ type:"web_search" }]);
  assert.equal(body.store, false);
  assert.match(body.instructions, /Özet/);
  assert.equal(request.init.headers.Authorization, "Bearer secret");
  const english=buildAiRequest({provider:"openai",apiKey:"secret",model:"gpt-test",language:"en",messages:[{role:"user",content:"Question"}]});
  assert.match(JSON.parse(english.init.body).instructions,/Always answer in English/);
});

test("Gemini and Anthropic request formats are provider-specific", () => {
  const gemini = buildAiRequest({ provider:"gemini", apiKey:"g-key", model:"gemini-2.5-flash", messages:[{role:"user",content:"Soru"}] });
  assert.match(gemini.url, /models\/gemini-2\.5-flash:generateContent/);
  assert.equal(gemini.init.headers["x-goog-api-key"], "g-key");
  assert.deepEqual(JSON.parse(gemini.init.body).contents[0].parts, [{text:"Soru"}]);

  const claude = buildAiRequest({ provider:"anthropic", apiKey:"a-key", model:"claude-sonnet", messages:[{role:"user",content:"Soru"}] });
  assert.equal(claude.init.headers["x-api-key"], "a-key");
  assert.equal(claude.init.headers["anthropic-dangerous-direct-browser-access"], "true");
  assert.equal(JSON.parse(claude.init.body).messages[0].content, "Soru");
});

test("Cohere and OpenAI-compatible providers build valid request bodies", () => {
  const cohere = buildAiRequest({ provider:"cohere", apiKey:"c-key", model:"command-a-03-2025", messages:[{role:"user",content:"Merhaba"}] });
  assert.equal(cohere.url, "https://api.cohere.com/v2/chat");
  assert.equal(JSON.parse(cohere.init.body).messages[1].role, "user");

  const deepseek = buildAiRequest({ provider:"deepseek", apiKey:"d-key", model:"deepseek-chat", messages:[{role:"user",content:"Merhaba"}] });
  assert.equal(deepseek.url, "https://api.deepseek.com/chat/completions");
  assert.equal(JSON.parse(deepseek.init.body).messages[1].content, "Merhaba");
});

test("custom compatible endpoints only allow HTTPS or localhost HTTP", () => {
  const request = buildAiRequest({ provider:"custom", apiKey:"key", model:"model-1", baseUrl:"https://llm.example/v1", messages:[{role:"user",content:"hi"}] });
  assert.equal(request.url, "https://llm.example/v1/chat/completions");
  assert.equal(providerOrigin("custom", "https://llm.example/v1"), "https://llm.example/*");
  const prompt=[{role:"user",content:"hi"}];
  assert.throws(() => buildAiRequest({ provider:"custom", apiKey:"k", model:"m", baseUrl:"http://llm.example/api", messages:prompt }), /HTTPS/);
  assert.throws(() => buildAiRequest({ provider:"custom", apiKey:"k", model:"m", baseUrl:"https://user:pass@llm.example/api", messages:prompt }), /kullanıcı adı/);
  assert.throws(() => buildAiRequest({ provider:"custom", apiKey:"k", model:"m", baseUrl:"https://llm.example/api?api_key=secret", messages:prompt }), /query parametresi/);
});

test("EVREN uses its OpenAI-compatible base URL and user-owned model id", () => {
  const request=buildAiRequest({provider:"evren",apiKey:"private-key",model:"deepseek-v4.1-flash",messages:[{role:"user",content:"Kısa test"}]});
  assert.equal(request.url,"https://evren-llmapi.ssyz.org.tr/v1/chat/completions");
  assert.equal(request.init.headers.Authorization,"Bearer private-key");
  assert.equal(JSON.parse(request.init.body).model,"deepseek-v4.1-flash");
  assert.equal(JSON.stringify(AI_PROVIDERS).includes("private-key"),false);
});

test("model discovery uses provider endpoints and provider-specific authentication", () => {
  const evren=buildModelListRequest({provider:"evren",apiKey:"evren-key"});
  assert.equal(evren.url,"https://evren-llmapi.ssyz.org.tr/v1/models");
  assert.equal(evren.init.headers.Authorization,"Bearer evren-key");
  const gemini=buildModelListRequest({provider:"gemini",apiKey:"google-key"});
  assert.equal(gemini.url,"https://generativelanguage.googleapis.com/v1beta/models");
  assert.equal(gemini.init.headers["x-goog-api-key"],"google-key");
  const anthropic=buildModelListRequest({provider:"anthropic",apiKey:"claude-key"});
  assert.equal(anthropic.url,"https://api.anthropic.com/v1/models");
  assert.equal(anthropic.init.headers["anthropic-version"],"2023-06-01");
});

test("model discovery normalizes provider catalog schemas and filters non-chat Gemini/Cohere models", () => {
  assert.deepEqual(extractModelIds("evren",{data:[{id:"deepseek-v4.1-flash"},{id:"qwen3"}]}),["deepseek-v4.1-flash","qwen3"]);
  assert.deepEqual(extractModelIds("gemini",{models:[{name:"models/gemini-flash",supportedGenerationMethods:["generateContent"]},{name:"models/embedding",supportedGenerationMethods:["embedContent"]}]}),["gemini-flash"]);
  assert.deepEqual(extractModelIds("cohere",{models:[{name:"command-a",endpoints:["chat"]},{name:"embed-a",endpoints:["embed"]},{name:"old",endpoints:["chat"],is_deprecated:true}]}),["command-a"]);
});

test("provider responses normalize text and return useful errors", () => {
  assert.equal(extractAiText("openai", {output:[{content:[{type:"output_text",text:"Yanıt"}]}]}), "Yanıt");
  assert.match(extractAiText("openai",{output:[{content:[{type:"output_text",text:"Güncel bilgi.",annotations:[{type:"url_citation",title:"Resmî kaynak",url:"https://example.com/info"}]}]}]}),/Resmî kaynak — https:\/\/example\.com\/info/);
  assert.equal(extractAiText("gemini", {candidates:[{content:{parts:[{text:"Gemini"}]}}]}), "Gemini");
  assert.equal(extractAiText("anthropic", {content:[{type:"text",text:"Claude"}]}), "Claude");
  assert.equal(extractAiText("deepseek", {choices:[{message:{content:"DeepSeek"}}]}), "DeepSeek");
  assert.throws(() => extractAiText("gemini", {candidates:[]}), /yanıt metni/);
});

test("response extraction accepts text blocks and distinguishes empty, reasoning-only, and refusal replies",()=>{
  assert.equal(extractAiText("deepseek",{choices:[{message:{content:[{type:"text",text:"Bir "},{type:"text",text:"yanıt"}],reasoning_content:"gizli"}}]}),"Bir\nyanıt");
  assert.equal(extractAiText("openai",{output_text:"Responses text"}),"Responses text");
  assert.equal(extractAiText("anthropic",{content:[{type:"thinking",thinking:"özel"},{type:"text",text:"Claude yanıtı"}]}),"Claude yanıtı");
  assert.equal(extractAiText("gemini",{candidates:[{content:{parts:[{text:"özel",thought:true},{text:"Gemini yanıtı"}]}}]}),"Gemini yanıtı");
  assert.throws(()=>extractAiText("openai",{choices:[{message:{reasoning:"thinking"}}]}),error=>error.code==="LLM_REASONING_ONLY");
  assert.throws(()=>extractAiText("openai",{choices:[{message:{refusal:"blocked"}}]}),error=>error.code==="LLM_REFUSAL");
  assert.throws(()=>extractAiText("openai",{choices:[{message:{content:""}}]}),error=>error.code==="LLM_EMPTY_TEXT");
});

test("chart JSON mode requests provider JSON outputs",()=>{
  const openai=buildAiRequest({provider:"openai",apiKey:"k",model:"gpt-test",jsonMode:true,messages:[{role:"user",content:"chart"}]});
  assert.deepEqual(JSON.parse(openai.init.body).text,{format:{type:"json_object"}});
  const gemini=buildAiRequest({provider:"gemini",apiKey:"k",model:"gemini-test",jsonMode:true,messages:[{role:"user",content:"chart"}]});
  assert.equal(JSON.parse(gemini.init.body).generationConfig.responseMimeType,"application/json");
  const custom=buildAiRequest({provider:"custom",apiKey:"k",model:"m",baseUrl:"https://example.test/v1",jsonMode:true,messages:[{role:"user",content:"chart"}]});
  assert.deepEqual(JSON.parse(custom.init.body).response_format,{type:"json_object"});
});

test("failed chat bubbles are not sent back as assistant conversation history", () => {
  const request = buildAiRequest({ provider:"deepseek", apiKey:"d-key", model:"deepseek-chat", messages:[
    {role:"user",content:"İlk soru"}, {role:"assistant",content:"API hatası",error:true}, {role:"user",content:"Tekrar dene"}
  ] });
  const history = JSON.parse(request.init.body).messages;
  assert.equal(history.some(message => message.content === "API hatası"), false);
  assert.equal(history.at(-1).content, "Tekrar dene");
});

test("AI chart suggestion parses JSON and only accepts columns from the local schema", () => {
  const fields={headers:["Month","Revenue","Cost"],numericFields:["Revenue","Cost"]};
  assert.deepEqual(parseChartSuggestion('```json\n{"title":"Gelir","type":"line","dimension":"Month","measure":"Revenue","aggregate":"sum"}\n```',fields),{
    title:"Gelir",type:"line",dimension:"Month",measure:"Revenue",aggregate:"sum",openField:"",highField:"",lowField:"",closeField:""
  });
  assert.throws(()=>parseChartSuggestion('{"title":"Gizli","type":"bar","dimension":"Müşteri e-postası","measure":"Revenue","aggregate":"sum"}',fields),/sütun/);
  assert.throws(()=>parseChartSuggestion('{"title":"Gelir","type":"pie","dimension":"Month","measure":"Revenue","aggregate":"fetch"}',fields),/hesaplama/);
});

test("AI chart suggestion checks scatter and candlestick numeric fields", () => {
  const fields={headers:["Day","Open","High","Low","Close","Revenue"],numericFields:["Open","High","Low","Close","Revenue"]};
  const chart=parseChartSuggestion('{"title":"Fiyat","type":"candlestick","dimension":"Day","openField":"Open","highField":"High","lowField":"Low","closeField":"Close"}',fields);
  assert.equal(chart.closeField,"Close");
  assert.throws(()=>parseChartSuggestion('{"title":"Noktalar","type":"scatter","dimension":"Day","measure":"Revenue"}',fields),/sayısal/);
});

test("flexible chart schemas accept multiple dimensions, color series, formulas, and reject unknown columns",()=>{
  const fields={headers:["Year","Month","Customer","Revenue","Cost","Units"],numericFields:["Year","Month","Revenue","Cost","Units"]};
  const chart=parseFlexibleChartSuggestion(JSON.stringify({
    title:"Customer sales and loss",type:"line",dimensionFields:["Month"],seriesBy:"Year",
    series:[
      {id:"sales",label:"Sales",measure:"Revenue",formula:"sum"},
      {id:"loss",label:"Loss",formula:"loss",revenueField:"Revenue",costField:"Cost"},
      {id:"rate",label:"Revenue per unit",formula:"custom",expression:"[Revenue] / [Units]"}
    ]
  }),fields);
  assert.deepEqual(chart.dimensionFields,["Month"]);
  assert.equal(chart.seriesBy,"Year");
  assert.equal(chart.series.length,3);
  assert.equal(chart.series[1].formula,"loss");
  assert.throws(()=>parseFlexibleChartSuggestion(JSON.stringify({title:"bad",type:"line",dimensionFields:["private"],series:[{measure:"Revenue",formula:"sum"}]}),fields),/sütun/);
});

test("flexible chart schemas validate date dimensions and top-N supplier series",()=>{
  const fields={headers:["Year","Month","Supplier","Sales"],numericFields:["Year","Month","Sales"]};
  const schema=JSON.stringify({title:"Monthly {supplier} sales",type:"line",dimensionFields:["Year","Month"],seriesBy:"Supplier",seriesLimit:8,dateGrain:"month",yearField:"Year",monthField:"Month",series:[{id:"sales",label:"Sales",measure:"Sales",formula:"sum"}]});
  const parsed=parseFlexibleChartSuggestion("Suggested chart: "+schema,fields);
  assert.equal(parsed.seriesLimit,8);
  assert.equal(parsed.dateGrain,"month");
  assert.throws(()=>parseFlexibleChartSuggestion(JSON.stringify({...JSON.parse(schema),seriesLimit:290}),fields),/1–8/);
  assert.throws(()=>parseFlexibleChartSuggestion(JSON.stringify({...JSON.parse(schema),monthField:"Missing"}),fields),/tarih alanı/);
});
