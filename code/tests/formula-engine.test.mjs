import test from "node:test";
import assert from "node:assert/strict";
import { evaluateFormula, validateFormula } from "../src/analysis/formula-engine.mjs";

const headers=["Sales Revenue","Cost","Count"];
const row={"Sales Revenue":"100.5",Cost:"40",Count:2};

test("custom formulas safely calculate with bracketed column names and supported functions",()=>{
  assert.equal(evaluateFormula("[Sales Revenue] - [Cost]",row,headers),60.5);
  assert.equal(evaluateFormula("round(([Sales Revenue] / [Count]), 1)",row,headers),50.3);
  assert.equal(evaluateFormula("max([Sales Revenue], abs(-10))",row,headers),100.5);
});

test("custom formulas validate fields and reject executable or unsupported syntax",()=>{
  assert.throws(()=>validateFormula("[Unknown] + 1",headers),/bulunamadı/);
  assert.throws(()=>validateFormula("globalThis.alert(1)",headers),/desteklenmeyen karakter/);
  assert.throws(()=>evaluateFormula("[Sales Revenue] / 0",row,headers),/sıfıra bölme/);
});

test("missing values produce null instead of fabricated metric values",()=>{
  assert.equal(evaluateFormula("[Sales Revenue] - [Cost]",{...row,Cost:""},headers),null);
});
