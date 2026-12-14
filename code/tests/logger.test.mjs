import test from "node:test";
import assert from "node:assert/strict";
import { createLogger, ERROR_LOG_KEY } from "../src/services/logger.mjs";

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
  assert.equal(calls[0][0],"[VeriPusula] llm.request");
  assert.equal(calls[0][1].apiKey,undefined);
  assert.equal(error.message,"Authorization: Bearer [redacted]");
  assert.equal(error.stack.includes("very-secret"),false);
  assert.equal((await storage.get(ERROR_LOG_KEY))[ERROR_LOG_KEY].length,1);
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
