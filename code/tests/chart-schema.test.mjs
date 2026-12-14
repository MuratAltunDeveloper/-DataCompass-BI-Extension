import test from "node:test";
import assert from "node:assert/strict";
import { chartRequirementIssue } from "../src/charts/chart-schema.mjs";

test("chart preview waits for every required series field",()=>{
  const base={title:"Monthly sales",type:"line",dimension:"month",dimensionFields:["month"],seriesBy:"year",series:[
    {id:"retail",measure:"retail",formula:"sum"},
    {id:"warehouse",measure:"",formula:"sum"}
  ]};
  assert.equal(chartRequirementIssue(base),"chart.completeFields");
  assert.equal(chartRequirementIssue({...base,series:[...base.series.slice(0,1),{id:"warehouse",measure:"warehouse",formula:"sum"}]}),null);
});

test("chart requirements cover grouping, data, formula inputs and chart-specific fields",()=>{
  assert.equal(chartRequirementIssue({title:"",type:"bar",dimensionFields:[],series:[]}),"chart.completeFields");
  assert.equal(chartRequirementIssue({title:"Chart",type:"bar",dimensionFields:[],series:[]}),"chart.groupFields");
  assert.equal(chartRequirementIssue({title:"Chart",type:"bar",dimensionFields:["group"],series:[]}),"chart.completeFields");
  assert.equal(chartRequirementIssue({title:"Chart",type:"bar",dimensionFields:["group"],series:[{formula:"profit",revenueField:"sales"}]}),"chart.completeFields");
  assert.equal(chartRequirementIssue({title:"Chart",type:"scatter",dimension:"x",dimensionFields:["x"],series:[]}),"chart.completeFields");
  assert.equal(chartRequirementIssue({title:"Chart",type:"candlestick",dimensionFields:["date"],series:[],openField:"open",highField:"high",lowField:"low",closeField:"close"}),null);
  assert.equal(chartRequirementIssue({title:"Chart",type:"bar",dimensionFields:["group"],series:[{formula:"count"}]},{hasDataset:false}),"dashboard.noData");
});
