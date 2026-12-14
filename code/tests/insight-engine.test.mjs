import test from "node:test";
import assert from "node:assert/strict";
import { parseDataset, profileDataset, aggregateChart } from "../src/analysis/analysis-engine.mjs";
import { computeAutoInsights, datasetStructureKey, detectSemanticMappings } from "../src/analysis/insight-engine.mjs";

test("retail and warehouse headers map to their actual meaning without guessing profit or satisfaction", () => {
  const dataset=parseDataset("Retail and warehouse Sales.csv","YEAR,MONTH,SUPPLIER,ITEM DESCRIPTION,ITEM TYPE,RETAIL SALES,RETAIL TRANSFERS,WAREHOUSE SALES\n2020,7,S1,Tea,Drink,100,4,50");
  const mappings=detectSemanticMappings(dataset,profileDataset(dataset));
  assert.equal(mappings.year,"YEAR");
  assert.equal(mappings.month,"MONTH");
  assert.equal(mappings.warehouseSales,"WAREHOUSE SALES");
  assert.equal(mappings.product,"ITEM DESCRIPTION");
  assert.equal(mappings.category,"ITEM TYPE");
  const insights=computeAutoInsights(dataset,profileDataset(dataset),mappings);
  assert.equal(insights.charts.some(chart=>chart.chartId==="auto:warehouse-monthly"),true);
  assert.equal(insights.charts.some(chart=>chart.chartId==="auto:warehouse-yearly"),true);
  assert.equal(insights.charts.some(chart=>chart.chartId.includes("customer")),false);
  assert.equal(insights.kpis.some(kpi=>kpi.id==="profit"),false);
  assert.equal(insights.kpis.some(kpi=>kpi.id==="customer-satisfaction"),false);
});

test("warehouse month chart uses combined periods and keeps two years separate", () => {
  const dataset=parseDataset("warehouse.csv","YEAR,MONTH,WAREHOUSE SALES\n2020,1,10\n2021,1,30\n2020,2,20\n2021,2,40");
  const profile=profileDataset(dataset),mappings=detectSemanticMappings(dataset,profile),insights=computeAutoInsights(dataset,profile,mappings);
  const chart=insights.charts.find(item=>item.chartId==="auto:warehouse-monthly");
  assert.ok(chart);
  assert.deepEqual(aggregateChart(dataset,chart).map(item=>[item.label,item.value]),[["2020-01",10],["2020-02",20],["2021-01",30],["2021-02",40]]);
});

test("only available, numeric sales measures produce automatic cards and charts", () => {
  const dataset=parseDataset("minimal.csv","Month,Warehouse Sales\n1,10\n2,15");
  const profile=profileDataset(dataset),insights=computeAutoInsights(dataset,profile,detectSemanticMappings(dataset,profile));
  assert.ok(insights.kpis.some(kpi=>kpi.id==="warehouse-sales-total"));
  assert.ok(insights.charts.some(chart=>chart.chartId==="auto:warehouse-monthly"));
  assert.ok(!insights.kpis.some(kpi=>kpi.id==="profit"));
  assert.ok(!insights.charts.some(chart=>chart.chartId.includes("customer")));
});

test("dataset structure keys remain stable for the same schema and change when a field changes", () => {
  const first=parseDataset("sales.csv","Year,Month,Warehouse Sales\n2020,1,1");
  const same=parseDataset("sales.csv","Year,Month,Warehouse Sales\n2021,2,2");
  const changed=parseDataset("sales.csv","Year,Month,Retail Sales\n2021,2,2");
  const renamed=parseDataset("renamed.csv","Year,Month,Warehouse Sales\n2022,3,4");
  assert.equal(datasetStructureKey(first,profileDataset(first)),datasetStructureKey(same,profileDataset(same)));
  assert.equal(datasetStructureKey(first,profileDataset(first)),datasetStructureKey(renamed,profileDataset(renamed)));
  assert.notEqual(datasetStructureKey(first,profileDataset(first)),datasetStructureKey(changed,profileDataset(changed)));
});
