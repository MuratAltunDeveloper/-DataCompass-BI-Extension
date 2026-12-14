import test from "node:test";
import assert from "node:assert/strict";
import { LANGUAGES, translate } from "../src/i18n/i18n.mjs";

test("ten supported languages include dashboard, chart, report, and assistant copy",()=>{
  assert.equal(LANGUAGES.length,10);
  for(const language of LANGUAGES){
    for(const key of ["nav.overview","dashboard.automaticKpis","auto.kpi.warehouseSales","auto.chart.warehouseMonthly","chart.type.line","formula.custom","assistant.competitorRun","diagnostics.export","report.generated"]){
      const value=translate(key,language.code);
      assert.ok(value&&value!==key,language.code+" is missing "+key);
    }
  }
});

test("automatic KPI and chart labels render localized counts and title keys",()=>{
  assert.equal(translate("dashboard.autoReady","tr",{kpis:9,charts:7}),"9 KPI ve 7 grafik bulundu.");
  assert.equal(translate("auto.chart.warehouseYearly","en"),"Yearly warehouse sales");
  assert.equal(translate("auto.chart.warehouseYearly","tr"),"Yıllık depo satışları");
  assert.ok(translate("chart.completeFields","tr").includes("Önizleme"));
  assert.ok(translate("chart.completeFields","en").includes("required fields"));
});
