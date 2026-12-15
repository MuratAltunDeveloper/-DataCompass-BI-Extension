import test from "node:test";
import assert from "node:assert/strict";
import { LANGUAGES, localizeErrorText, localizeText, translate } from "../src/i18n/i18n.mjs";

test("ten supported languages include dashboard, chart, report, and assistant copy",()=>{
  assert.equal(LANGUAGES.length,10);
  for(const language of LANGUAGES){
    for(const key of ["nav.overview","dashboard.automaticKpis","auto.kpi.warehouseSales","auto.chart.warehouseMonthly","chart.type.line","formula.custom","assistant.competitorRun","diagnostics.export","report.generated"]){
      const value=translate(key,language.code);
      assert.ok(value&&value!==key,language.code+" is missing "+key);
    }
  }
});

test("legacy UI phrases can switch languages in both directions without changing the product name",()=>{
  const phrases=["Dosya seç","Hesapla","Sunucudaki tablodan salt okunur kopya al","Kayıtlarda ara"];
  for(const phrase of phrases){
    for(const language of LANGUAGES){
      const localized=localizeText(phrase,language.code);
      assert.ok(localized&&(language.code==="tr"||localized!==phrase),language.code+" did not translate "+phrase);
      assert.equal(localizeText(localized,"tr"),phrase);
    }
  }
  assert.equal(translate("app.title","tr"),"DataCompass BI");
  assert.equal(translate("app.title","ar"),"DataCompass BI");
});

test("automatic KPI and chart labels render localized counts and title keys",()=>{
  assert.equal(translate("dashboard.autoReady","tr",{kpis:9,charts:7}),"9 KPI ve 7 grafik bulundu.");
  assert.equal(translate("auto.chart.warehouseYearly","en"),"Yearly warehouse sales");
  assert.equal(translate("auto.chart.warehouseYearly","tr"),"Yıllık depo satışları");
  assert.ok(translate("chart.completeFields","tr").includes("Önizleme"));
  assert.ok(translate("chart.completeFields","en").includes("required fields"));
});

test("dynamic import and REST status messages can be switched repeatedly",()=>{
  const messages=["Önizleme: 12 kayıt, 4 sütun.","12 tablo bulundu. Seçip kopyalayın.","12 satır, 4 sütun."];
  for(const source of messages)for(const language of LANGUAGES){
    const localized=localizeText(source,language.code);
    assert.ok(localized,language.code+" returned an empty dynamic status");
    assert.equal(localizeText(localized,"tr"),source,"could not restore source after switching via "+language.code);
  }
});

test("unmapped errors in translated interfaces use the localized diagnostics message",()=>{
  assert.equal(localizeErrorText("Unexpected provider response","tr"),"Unexpected provider response");
  assert.equal(localizeErrorText("Unexpected provider response","fr"),"L’opération n’a pas pu aboutir. Consultez le diagnostic local pour plus de détails.");
});
