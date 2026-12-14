import test from "node:test";
import assert from "node:assert/strict";
import { createLogger, detectDeveloperEnvironment, ERROR_LOG_KEY } from "../src/services/logger.mjs";
import { cutoffForOneMonth } from "../src/services/local-log-store.mjs";

function makeStorage(){
  const values=new Map();
  return {
    async get(key){return {[key]:values.get(key)};},
    async set(value){for(const [key,item] of Object.entries(value))values.set(key,item);},
    async remove(key){values.delete(key);}
  };
}

test("developer logger records detailed events while redacting credentials", async()=>{
  const calls=[],storage=makeStorage(),target={debug:(...args)=>calls.push(args),error:(...args)=>calls.push(args)};
  const logger=createLogger({development:true,storage,consoleTarget:target,clock:()=>new Date("2026-12-14T00:00:00.000Z")});
  logger.debug("llm.request",{provider:"openai",apiKey:"sk-secret",count:3});
  const error=await logger.error("llm",new Error("Authorization: Bearer very-secret"),{model:"gpt-test",apiKey:"secret"});
  assert.equal(calls[0][0],"[DataCompass] llm.request");
  assert.equal(calls[0][1].apiKey,undefined);
  assert.equal(error.message,"Authorization: Bearer [redacted]");
  assert.equal(error.stack.includes("very-secret"),false);
  assert.equal((await storage.get(ERROR_LOG_KEY))[ERROR_LOG_KEY].length,2);
});

test("production logger stores errors only and can export/clear them", async()=>{
  const calls=[],storage=makeStorage(),logger=createLogger({development:false,storage,consoleTarget:{debug:(...a)=>calls.push(a),error:(...a)=>calls.push(a)}});
  logger.debug("analysis.formula",{formula:"sum"});
  const record=await logger.error("chart.render",new Error("bad chart"),{chartId:"auto:warehouse-monthly"});
  assert.equal(calls.length,1);
  assert.equal(record.stack,undefined);
  assert.equal((await logger.readErrors()).length,1);
  await logger.clearErrors();
  assert.deepEqual(await logger.readErrors(),[]);
});

test("developer details persist locally while user mode writes errors only",async()=>{
  const records=[],eventStore={append:async value=>records.push(value),list:async()=>records.slice(),clear:async()=>{records.length=0;}};
  const developer=createLogger({development:true,eventStore,consoleTarget:{debug(){},error(){}}});
  await developer.debug("llm.request.payload",{body:{messages:[{content:"local question"}]}});
  await developer.error("chart.render",new Error("renderer failed"));
  assert.deepEqual(records.map(record=>record.level),["debug","error"]);
  assert.equal((await developer.readErrors()).length,1);
  assert.equal((await developer.readEntries())[0].environment,"developer");
  const user=createLogger({development:false,eventStore,consoleTarget:{debug(){},error(){}}});
  await user.debug("mapping.complete",{columns:["Sales"]});
  await user.error("chart.render",new Error("failed"));
  assert.equal(records.at(-1).environment,"user");
  assert.equal(records.at(-1).level,"error");
  assert.equal(records.some(record=>record.category==="mapping.complete"),false);
});

test("developer mode is an explicit manifest build flag",()=>{
  assert.equal(detectDeveloperEnvironment({getManifest:()=>({version_name:"Developer Build"})}),true);
  assert.equal(detectDeveloperEnvironment({getManifest:()=>({version:"1.0.0"})}),false);
});

test("local logs expire at one calendar month with end-of-month clamping",()=>{
  assert.equal(cutoffForOneMonth(new Date("2026-03-31T12:00:00.000Z")),"2026-02-28T12:00:00.000Z");
  assert.equal(cutoffForOneMonth(new Date("2026-01-15T12:00:00.000Z")),"2025-12-15T12:00:00.000Z");
});
