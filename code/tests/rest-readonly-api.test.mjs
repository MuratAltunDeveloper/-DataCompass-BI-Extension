import test from "node:test";
import assert from "node:assert/strict";
import { apiOriginPermission, fetchReadOnlyJson, normalizeApiBaseUrl, parseRowsResponse, parseTableCatalog, resolveReadEndpoint } from "../src/integrations/data/rest-readonly-api.mjs";

test("read-only API URLs require HTTPS except for loopback and remain same-origin",()=>{
  assert.equal(apiOriginPermission("https://bi.example.com"),"https://bi.example.com/*");
  assert.equal(normalizeApiBaseUrl("http://localhost:3000").origin,"http://localhost:3000");
  assert.throws(()=>normalizeApiBaseUrl("http://bi.example.com"),/HTTPS/);
  assert.throws(()=>normalizeApiBaseUrl("https://user:pass@bi.example.com"),/kullanıcı bilgisi/);
  assert.equal(resolveReadEndpoint("https://bi.example.com","/api/tables/{table}/rows","Sales Data").href,"https://bi.example.com/api/tables/Sales%20Data/rows");
  assert.throws(()=>resolveReadEndpoint("https://bi.example.com","//evil.example/tables"),/aynı origin/);
});

test("table and row envelopes normalize into local-copy shapes",()=>{
  assert.deepEqual(parseTableCatalog({data:[{name:"Sales"},{tableName:"Inventory"}]}),["Sales","Inventory"]);
  assert.deepEqual(parseRowsResponse({data:[{id:1,name:"Tea"},{id:2,qty:3}]}),{
    headers:["id","name","qty"],rows:[{id:1,name:"Tea",qty:""},{id:2,name:"",qty:3}]
  });
  assert.deepEqual(parseRowsResponse({columns:["id","sales"],rows:[[1,10],[2,20]]}),{
    headers:["id","sales"],rows:[{id:1,sales:10},{id:2,sales:20}]
  });
  assert.throws(()=>parseRowsResponse({rows:[]}),/satır bulunamadı/);
});

test("remote connector sends only GET without cookies and normalizes bearer auth",async()=>{
  let captured;
  const result=await fetchReadOnlyJson(new URL("https://bi.example.com/api/tables"),{
    token:"local-token",
    fetchImpl:async(url,init)=>{
      captured={url,init};
      return {ok:true,status:200,headers:{get:()=> "15"},text:async()=>'{"tables":["Sales"]}'};
    }
  });
  assert.deepEqual(result,{tables:["Sales"]});
  assert.equal(captured.init.method,"GET");
  assert.equal(captured.init.credentials,"omit");
  assert.equal(captured.init.redirect,"error");
  assert.equal(captured.init.headers.Authorization,"Bearer local-token");
  assert.equal("body" in captured.init,false);
});
