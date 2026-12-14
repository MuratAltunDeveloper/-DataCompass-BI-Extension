import test from "node:test";
import assert from "node:assert/strict";
import { deflateRawSync } from "node:zlib";
import { aggregateChart, calculateMetric, comparePeriods, createHtmlReport, exportRowsAsCsv, parseDataset, parseDelimited, parsePdfWorkbook, parsePptxWorkbook, parseXlsxWorkbook, profileDataset } from "../src/analysis/analysis-engine.mjs";

function makeZip(entries) {
  const localParts=[],centralParts=[];let offset=0;
  for(const [path,content] of entries){
    const name=Buffer.from(path),data=Buffer.from(content),compressed=deflateRawSync(data);
    const local=Buffer.alloc(30+name.length);local.writeUInt32LE(0x04034b50,0);local.writeUInt16LE(20,4);local.writeUInt16LE(0x0800,6);local.writeUInt16LE(8,8);local.writeUInt32LE(compressed.length,18);local.writeUInt32LE(data.length,22);local.writeUInt16LE(name.length,26);name.copy(local,30);localParts.push(local,compressed);
    const central=Buffer.alloc(46+name.length);central.writeUInt32LE(0x02014b50,0);central.writeUInt16LE(20,4);central.writeUInt16LE(20,6);central.writeUInt16LE(0x0800,8);central.writeUInt16LE(8,10);central.writeUInt32LE(compressed.length,20);central.writeUInt32LE(data.length,24);central.writeUInt16LE(name.length,28);central.writeUInt32LE(offset,42);name.copy(central,46);centralParts.push(central);
    offset+=local.length+compressed.length;
  }
  const centralSize=centralParts.reduce((sum,part)=>sum+part.length,0),end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50,0);end.writeUInt16LE(entries.length,8);end.writeUInt16LE(entries.length,10);end.writeUInt32LE(centralSize,12);end.writeUInt32LE(offset,16);
  return Uint8Array.from(Buffer.concat([...localParts,...centralParts,end])).buffer;
}

test("CSV parser handles quoted commas, escaped quotes and line breaks", () => {
  const result = parseDelimited('name,amount,note\r\n"A, B",10,"say ""hi"""\r\nC,20,ok');
  assert.equal(result.rows.length, 2);
  assert.equal(result.rows[0].name, "A, B");
  assert.equal(result.rows[0].note, 'say "hi"');
});

test("PDF text extraction turns text operators into local rows and rejects scanned-only documents",async()=>{
  const pdf=new TextEncoder().encode("%PDF-1.4\n1 0 obj << /Length 43 >> stream\nBT (Supplier) Tj (Sales 120) Tj ET\nendstream\nendobj\n%%EOF");
  const parsed=await parsePdfWorkbook(pdf);
  assert.equal(parsed.headers.join(","),"Page,Text");
  assert.deepEqual(parsed.rows.map(row=>row.Text),["Supplier","Sales 120"]);
  await assert.rejects(parsePdfWorkbook(new TextEncoder().encode("%PDF-1.4\n%%EOF")),/seçilebilir metin bulunamadı/);
});

test("TSV uses tab delimiters and keeps headers", () => {
  const result = parseDataset("sales.tsv", "month\tamount\nJan\t12\nFeb\t13");
  assert.deepEqual(result.headers, ["month", "amount"]);
  assert.equal(result.rows[1].amount, "13");
});

test("JSON and JSONL files normalize to row tables", () => {
  assert.equal(parseDataset("rows.json", '[{"a":1},{"b":2}]').rows.length, 2);
  assert.equal(parseDataset("rows.jsonl", '{"a":1}\n{"a":2}').headers[0], "a");
});

test("profile identifies numeric fields and missing values", () => {
  const dataset = parseDataset("x.csv", "group,value\na,4\nb,\na,6");
  const profile = profileDataset(dataset);
  assert.equal(profile[1].kind, "number");
  assert.equal(profile[1].empty, 1);
});

test("aggregation calculates sum, average and count deterministically", () => {
  const dataset = parseDataset("x.csv", "group,value\na,4\nb,3\na,6");
  const base = { dimension: "group", measure: "value" };
  assert.deepEqual(aggregateChart(dataset, { ...base, aggregate: "sum" }), [{label:"a",value:10},{label:"b",value:3}]);
  assert.deepEqual(aggregateChart(dataset, { ...base, aggregate: "average" }), [{label:"a",value:5},{label:"b",value:3}]);
  assert.deepEqual(aggregateChart(dataset, { ...base, aggregate: "count" }), [{label:"a",value:2},{label:"b",value:1}]);
});

test("time-series aggregation combines year and month, sorts chronologically, and keeps every period", () => {
  const rows=["YEAR,MONTH,WAREHOUSE SALES", ...Array.from({length:25},(_,index)=>`${2020+Math.floor(index/12)},${index%12+1},${index+1}`)].join("\n");
  const dataset=parseDataset("warehouse.csv",rows);
  const monthly=aggregateChart(dataset,{type:"line",dimension:"MONTH",dimensionFields:["YEAR","MONTH"],yearField:"YEAR",monthField:"MONTH",dateGrain:"month",measure:"WAREHOUSE SALES",aggregate:"sum"});
  assert.equal(monthly.length,25);
  assert.deepEqual(monthly.slice(0,3).map(item=>item.label),["2020-01","2020-02","2020-03"]);
  assert.equal(monthly.at(-1).label,"2022-01");
  const yearly=aggregateChart(dataset,{type:"line",dimension:"YEAR",dimensionFields:["YEAR"],yearField:"YEAR",dateGrain:"year",measure:"WAREHOUSE SALES",aggregate:"sum"});
  assert.deepEqual(yearly.map(item=>item.label),["2020","2021","2022"]);
});

test("single-period yearly aggregation returns a visible data point", () => {
  const dataset=parseDataset("warehouse.csv","YEAR,MONTH,WAREHOUSE SALES\n2020,1,12\n2020,2,18");
  assert.deepEqual(aggregateChart(dataset,{type:"line",dimension:"YEAR",dimensionFields:["YEAR"],yearField:"YEAR",dateGrain:"year",measure:"WAREHOUSE SALES",aggregate:"sum"}),[
    {label:"2020",value:30}
  ]);
});

test("multi-series monthly chart colors a separate year series while sorting months chronologically",()=>{
  const dataset=parseDataset("sales.csv","YEAR,MONTH,WAREHOUSE SALES,RETAIL SALES\n2020,10,100,50\n2021,10,200,75\n2020,2,40,20\n2021,2,80,30");
  const values=aggregateChart(dataset,{type:"line",dimension:"MONTH",dimensionFields:["MONTH"],seriesBy:"YEAR",sort:"chronological",series:[
    {id:"warehouse",label:"Warehouse",measure:"WAREHOUSE SALES",formula:"sum"},
    {id:"retail",label:"Retail",measure:"RETAIL SALES",formula:"sum"}
  ]});
  assert.deepEqual(values.map(item=>item.label),["2","10"]);
  assert.deepEqual(values[0].series.map(item=>[item.label,item.value]),[
    ["Warehouse · 2020",40],["Retail · 2020",20],["Warehouse · 2021",80],["Retail · 2021",30]
  ]);
});

test("series colors use a stable numeric category order and reject more than eight groups",()=>{
  const dataset=parseDataset("sales.csv","year,month,sales\n2021,1,10\n2020,1,20");
  const values=aggregateChart(dataset,{dimension:"month",dimensionFields:["month"],seriesBy:"year",series:[{id:"sales",label:"Sales",measure:"sales",formula:"sum"}]});
  assert.deepEqual(values[0].series.map(item=>item.label),["Sales · 2020","Sales · 2021"]);
  const many={headers:["group","month","sales"],rows:Array.from({length:9},(_,index)=>({group:"g"+index,month:"1",sales:"1"}))};
  assert.throws(()=>aggregateChart(many,{dimension:"month",dimensionFields:["month"],seriesBy:"group",measure:"sales",aggregate:"sum"}),/en fazla 8 renk serisi/);
  const tied={headers:["category","month","sales"],rows:[{category:"1",month:"Jan",sales:"1"},{category:"01",month:"Jan",sales:"1"}]};
  const tiedValues=aggregateChart(tied,{dimension:"month",dimensionFields:["month"],seriesBy:"category",measure:"sales",aggregate:"sum"});
  assert.deepEqual(tiedValues[0].series.map(item=>item.label),["sales · 01","sales · 1"]);
});

test("high-cardinality supplier charts can show the top eight local sales series",()=>{
  const dataset={headers:["Month","Supplier","Sales"],rows:Array.from({length:10},(_,index)=>({Month:"1",Supplier:"S"+(index+1),Sales:(10-index)*100}))};
  const values=aggregateChart(dataset,{type:"line",dimension:"Month",dimensionFields:["Month"],seriesBy:"Supplier",seriesLimit:8,series:[{id:"sales",label:"Sales",measure:"Sales",formula:"sum"}]});
  assert.equal(values[0].series.length,8);
  assert.equal(values[0].series[0].id,"sales:S1");
  assert.equal(values[0].series.some(item=>item.id==="sales:S9"),false);
});

test("multi-series calculations support customer loss, growth and safe custom formulas",()=>{
  const dataset=parseDataset("sales.csv","customer,month,revenue,cost,units\nA,1,100,120,2\nA,2,150,100,3\nB,1,60,50,1");
  const values=aggregateChart(dataset,{dimension:"customer",dimensionFields:["customer"],sort:"label",series:[
    {id:"sales",label:"Sales",measure:"revenue",formula:"sum"},
    {id:"loss",label:"Loss",revenueField:"revenue",costField:"cost",formula:"loss"},
    {id:"margin",label:"Margin",revenueField:"revenue",costField:"cost",formula:"margin"},
    {id:"custom",label:"Revenue per unit",formula:"custom",expression:"[revenue] / [units]"}
  ]});
  assert.deepEqual(values[0].series.map(item=>item.value),[250,20,12,100]);
  const growth=aggregateChart(dataset,{dimension:"month",dimensionFields:["month"],sort:"chronological",series:[
    {id:"sales-growth",label:"Growth",measure:"revenue",formula:"growth"}
  ]});
  assert.equal(growth[0].value,null);
  assert.equal(growth[1].value,-6.25);
});

test("aggregation rejects unknown fields and file parser rejects unsupported types", () => {
  const dataset = parseDataset("x.csv", "a,b\nx,1");
  assert.throws(() => aggregateChart(dataset, { dimension:"missing", measure:"b", aggregate:"sum" }), /Gruplama sütunu/);
  assert.throws(() => parseDataset("x.xls", ""), /desteklenmiyor/);
});

test("metric engine computes profit, loss and margin with fixed formulas", () => {
  const dataset = parseDataset("sales.csv", "revenue,cost\n100,70\n50,60\n");
  assert.equal(calculateMetric(dataset, { formula: "profit", revenueField: "revenue", costField: "cost" }), 20);
  assert.equal(calculateMetric(dataset, { formula: "loss", revenueField: "revenue", costField: "cost" }), -10);
  assert.equal(calculateMetric(dataset, { formula: "margin", revenueField: "revenue", costField: "cost" }), 13.333333333333334);
});

test("period comparison returns fixed current and previous aggregates", () => {
  const dataset = parseDataset("sales.csv", "date,revenue\n2025-01-05,10\n2024-01-05,6\n2025-02-05,99\n");
  assert.deepEqual(comparePeriods(dataset, {
    dateField: "date", measure: "revenue", aggregate: "sum",
    current: { from: "2025-01-01", to: "2025-01-31" },
    previous: { from: "2024-01-01", to: "2024-01-31" }
  }), { current: 10, previous: 6, difference: 4, percentChange: 66.66666666666666 });
});

test("period end dates include timestamps throughout that calendar day", () => {
  const dataset = parseDataset("sales.csv", "date,revenue\n2025-01-31T23:59:59,5\n2024-01-31T23:59:59,0\n");
  const result = comparePeriods(dataset, {
    dateField: "date", measure: "revenue", aggregate: "sum",
    current: { from: "2025-01-01", to: "2025-01-31" },
    previous: { from: "2024-01-01", to: "2024-01-31" }
  });
  assert.equal(result.current, 5);
  assert.equal(result.previous, 0);
  assert.equal(result.percentChange, null);
});

test("CSV import accepts a chosen separator and header row", () => {
  const result = parseDataset("sales.csv", "Report export\nSource: test\nmonth;revenue\nJan;20\nFeb;30", { delimiter: ";", headerRow: 3 });
  assert.deepEqual(result.headers, ["month", "revenue"]);
  assert.deepEqual(result.rows, [{ month: "Jan", revenue: "20" }, { month: "Feb", revenue: "30" }]);
});

test("CSV export quotes cells and protects spreadsheet formulas", () => {
  const dataset = parseDataset("sales.csv", 'name,note\n"=SUM(A1:A2)","A, ""quote"""');
  assert.equal(exportRowsAsCsv(dataset), '\uFEFFname,note\r\n\'=SUM(A1:A2),"A, ""quote"""');
});

test("HTML report escapes untrusted dataset text", () => {
  const dataset = parseDataset("sales.csv", "group,value\nA,5");
  const html = createHtmlReport(dataset, [{title:"<script>alert(1)</script>",type:"bar",aggregate:"sum",dimension:"group",measure:"value"}], "2026-12-13T00:00:00.000Z");
  assert.match(html, /&lt;script&gt;/);
  assert.match(html, /&lt;script&gt;/);
  assert.doesNotMatch(html, /<script>/);
});

test("XLSX reader lists worksheets and parses the selected sheet", async () => {
  const workbook=makeZip([
    ["xl/workbook.xml",'<workbook xmlns:r="r"><sheets><sheet name="Orders" sheetId="1" r:id="rId1"/><sheet name="Notes" sheetId="2" r:id="rId2"/></sheets></workbook>'],
    ["xl/_rels/workbook.xml.rels",'<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Target="worksheets/sheet2.xml"/></Relationships>'],
    ["xl/sharedStrings.xml",'<sst><si><t>Product</t></si><si><t>Revenue</t></si><si><t>Coffee</t></si><si><t>Tea</t></si></sst>'],
    ["xl/worksheets/sheet1.xml",'<worksheet><sheetData><row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c></row><row r="2"><c r="A2" t="s"><v>2</v></c><c r="B2"><v>25</v></c></row><row r="3"><c r="A3" t="s"><v>3</v></c><c r="B3"><v>12</v></c></row></sheetData></worksheet>'],
    ["xl/worksheets/sheet2.xml",'<worksheet><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>Other</t></is></c></row><row r="2"><c r="A2" t="inlineStr"><is><t>ignored</t></is></c></row></sheetData></worksheet>']
  ]);
  const result=await parseXlsxWorkbook(workbook);
  assert.deepEqual(result.sheetNames,["Orders","Notes"]);
  assert.deepEqual(result.sheets.Orders.headers,["Product","Revenue"]);
  assert.deepEqual(result.sheets.Orders.rows,[{Product:"Coffee",Revenue:25},{Product:"Tea",Revenue:12}]);
  assert.deepEqual(result.sheets.Notes.rows,[{Other:"ignored"}]);
});

test("XLSX reader converts cells with Excel date formatting to ISO dates", async () => {
  const workbook=makeZip([
    ["xl/workbook.xml",'<workbook xmlns:r="r"><sheets><sheet name="Calendar" sheetId="1" r:id="rId1"/></sheets></workbook>'],
    ["xl/_rels/workbook.xml.rels",'<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>'],
    ["xl/sharedStrings.xml",'<sst><si><t>Date</t></si><si><t>Revenue</t></si></sst>'],
    ["xl/styles.xml",'<styleSheet><cellXfs><xf numFmtId="0"/><xf numFmtId="14"/></cellXfs></styleSheet>'],
    ["xl/worksheets/sheet1.xml",'<worksheet><sheetData><row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c></row><row r="2"><c r="A2" s="1"><v>45662</v></c><c r="B2"><v>25</v></c></row></sheetData></worksheet>']
  ]);
  const result=await parseXlsxWorkbook(workbook);
  assert.deepEqual(result.sheets.Calendar.rows,[{Date:"2025-01-05",Revenue:25}]);
});

test("PowerPoint parser extracts slide tables and falls back to slide text",async()=>{
  const tableWorkbook=makeZip([
    ["ppt/presentation.xml",'<p:presentation xmlns:r="r"><p:sldIdLst><p:sldId id="256" r:id="rId1"/></p:sldIdLst></p:presentation>'],
    ["ppt/_rels/presentation.xml.rels",'<Relationships><Relationship Id="rId1" Target="slides/slide1.xml"/></Relationships>'],
    ["ppt/slides/slide1.xml",'<p:sld><a:tbl><a:tr><a:tc><a:p><a:r><a:t>Supplier</a:t></a:r></a:p></a:tc><a:tc><a:p><a:r><a:t>Sales</a:t></a:r></a:p></a:tc></a:tr><a:tr><a:tc><a:p><a:r><a:t>North</a:t></a:r></a:p></a:tc><a:tc><a:p><a:r><a:t>42</a:t></a:r></a:p></a:tc></a:tr></a:tbl></p:sld>']
  ]);
  const table=await parsePptxWorkbook(tableWorkbook);
  assert.deepEqual(table.headers,["Slide","Supplier","Sales"]);
  assert.deepEqual(table.rows,[{Slide:1,Supplier:"North",Sales:"42"}]);
  const textWorkbook=makeZip([
    ["ppt/presentation.xml",'<p:presentation xmlns:r="r"><p:sldIdLst><p:sldId id="256" r:id="rId1"/></p:sldIdLst></p:presentation>'],
    ["ppt/_rels/presentation.xml.rels",'<Relationships><Relationship Id="rId1" Target="slides/slide1.xml"/></Relationships>'],
    ["ppt/slides/slide1.xml",'<p:sld><a:p><a:r><a:t>Quarterly sales</a:t></a:r></a:p></p:sld>']
  ]);
  assert.deepEqual(await parsePptxWorkbook(textWorkbook),{headers:["Slide","Text"],rows:[{Slide:1,Text:"Quarterly sales"}]});
});

test("scatter charts preserve one numeric point per input row", () => {
  const dataset=parseDataset("points.csv","distance,revenue\n2,5\n4,9");
  assert.deepEqual(aggregateChart(dataset,{type:"scatter",dimension:"distance",measure:"revenue"}),[
    {label:"2",x:2,y:5},{label:"4",x:4,y:9}
  ]);
});

test("candlestick charts require and return real OHLC source fields", () => {
  const dataset=parseDataset("prices.csv","day,open,high,low,close\nMon,10,13,9,12\nTue,12,15,11,14");
  assert.deepEqual(aggregateChart(dataset,{type:"candlestick",dimension:"day",openField:"open",highField:"high",lowField:"low",closeField:"close"}),[
    {label:"Mon",open:10,high:13,low:9,close:12},{label:"Tue",open:12,high:15,low:11,close:14}
  ]);
  assert.throws(()=>aggregateChart(dataset,{type:"candlestick",dimension:"day",openField:"open"}),/OHLC/);
});
