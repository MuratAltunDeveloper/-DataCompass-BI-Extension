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
