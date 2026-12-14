import test from "node:test";
import assert from "node:assert/strict";
import { requestAiProvider, requestProviderModels } from "../src/services/llm-service.mjs";

const allowed = { contains: async () => true };

test("LLM service fetches fresh models only after origin permission is available", async () => {
  let captured;
  const models = await requestProviderModels(
    { provider:"evren", baseUrl:"https://evren-llmapi.ssyz.org.tr/v1", apiKey:"test-key" },
    {
      permissionApi:allowed,
      fetchImpl:async (url, init) => {
        captured = { url, init };
        return new Response(JSON.stringify({ data:[{ id:"deepseek-v4.1-flash" }, { id:"new-model" }] }), { status:200 });
      },
      timeoutMs:100
    }
  );
  assert.equal(captured.url, "https://evren-llmapi.ssyz.org.tr/v1/models");
  assert.equal(captured.init.cache, "no-store");
  assert.deepEqual(models, ["deepseek-v4.1-flash", "new-model"]);
});

test("LLM service refuses calls without the provider host permission", async () => {
  await assert.rejects(
    requestAiProvider(
      { provider:"openai", apiKey:"key", model:"gpt-4.1-mini", baseUrl:"https://api.openai.com/v1" },
      [{ role:"user", content:"hello" }],
      {},
      { permissionApi:{ contains:async()=>false }, fetchImpl:async()=>{ throw new Error("must not fetch"); } }
    ),
    /Sağlayıcı izni yok/
  );
});

test("LLM service retries JSON chart requests when a model rejects forced JSON mode",async()=>{
  const requests=[];
  const answer=await requestAiProvider(
    {provider:"custom",baseUrl:"https://models.example/v1",apiKey:"local-secret",model:"chart-model"},
    [{role:"user",content:"monthly supplier sales"}],
    {jsonMode:true,systemPrompt:"Return one JSON object."},
    {permissionApi:allowed,fetchImpl:async(url,init)=>{
      requests.push(JSON.parse(init.body));
      if(requests.length===1)return new Response(JSON.stringify({error:{message:"response_format is not supported"}}),{status:400});
      return new Response(JSON.stringify({choices:[{message:{content:"{\"title\":\"Sales\",\"type\":\"line\"}"}}]}),{status:200});
    }}
  );
  assert.equal(requests.length,2);
  assert.deepEqual(requests[0].response_format,{type:"json_object"});
  assert.equal("response_format" in requests[1],false);
  assert.match(answer,/"title":"Sales"/);
});

test("LLM service returns a typed error for reasoning-only successful responses",async()=>{
  await assert.rejects(requestAiProvider(
    {provider:"deepseek",baseUrl:"https://api.deepseek.com",apiKey:"key",model:"deepseek-chat"},
    [{role:"user",content:"hello"}],
    {},
    {permissionApi:allowed,fetchImpl:async()=>new Response(JSON.stringify({choices:[{message:{reasoning_content:"internal only"}}]}),{status:200})}
  ),error=>error.code==="LLM_REASONING_ONLY");
});
