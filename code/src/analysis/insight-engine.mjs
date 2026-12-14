const SEMANTIC_RULES = Object.freeze({
  year:{kind:["number","text"],terms:["year","year number","yil","sene"]},
  month:{kind:["number","text"],terms:["month","ay","month number"]},
  date:{kind:["date"],terms:["date","transaction date","order date","sales date","tarih","islem tarihi","siparis tarihi"]},
  revenue:{kind:["number"],terms:["revenue","turnover","net sales","gross sales","total sales","sales revenue","sales amount","gelir","ciro","satis tutari"]},
  retailSales:{kind:["number"],terms:["retail sales","perakende sales","perakende satis","retail revenue"]},
  warehouseSales:{kind:["number"],terms:["warehouse sales","depot sales","depo satis","warehouse revenue"]},
  retailTransfers:{kind:["number"],terms:["retail transfers","warehouse transfers","transfers","transfer","transfer miktari"]},
  cost:{kind:["number"],terms:["cost","cost amount","total cost","expense","maliyet","masraf"]},
  quantity:{kind:["number"],terms:["quantity","qty","units sold","unit sold","adet","miktar","satilan adet"]},
  rating:{kind:["number"],terms:["rating","satisfaction","customer score","review score","memnuniyet","puan","degerlendirme"]},
  unitPrice:{kind:["number"],terms:["unit price","average price","price","fiyat","birim fiyat"]},
  customer:{kind:["text"],terms:["customer name","customer id","customer","client","musteri","alici"]},
  orderId:{kind:["text","number"],terms:["order id","order number","order no","invoice id","siparis no","fatura no"]},
  product:{kind:["text"],terms:["item description","product description","product name","item name","product","urun adi","urun"]},
  category:{kind:["text"],terms:["item type","product category","category","kategori","urun turu"]},
  warehouse:{kind:["text"],terms:["warehouse name","warehouse id","warehouse","depo adi","depo"]},
  supplier:{kind:["text"],terms:["supplier name","supplier","vendor","tedarikci"]}
});

function normalize(text){
  return String(text??"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase("en-US").replace(/[^a-z0-9]+/g," ").trim();
}

function semanticScore(header, semantic, kind){
  const rule=SEMANTIC_RULES[semantic];
  if(!rule?.kind.includes(kind))return -1;
  const name=normalize(header);
  if(semantic==="revenue"&&/(warehouse|retail|transfer|depo|perakende)/.test(name))return -1;
  if(semantic==="product"&&/(item code|product code|sku|urun kod)/.test(name))return -1;
  if(semantic==="warehouse"&&/(sales|revenue|satis|transfer)/.test(name))return -1;
  let best=-1;
  for(const [index,term] of rule.terms.entries()){
    const normalized=normalize(term);
    if(name===normalized)best=Math.max(best,100+normalized.length);
    else if(name.includes(normalized))best=Math.max(best,40+normalized.length-index*.01);
  }
  if(semantic==="date"&&kind==="date")best=Math.max(best,20);
  return best;
}

export function detectSemanticMappings(dataset,profile){
  const byName=new Map(profile.map(field=>[field.name,field]));
  const result={};
  for(const semantic of Object.keys(SEMANTIC_RULES)){
    const matches=dataset.headers.map((name,index)=>({name,index,field:byName.get(name)}))
      .filter(item=>item.field)
      .map(item=>({...item,score:semanticScore(item.name,semantic,item.field.kind)}))
      .filter(item=>item.score>=0)
      .sort((a,b)=>b.score-a.score||a.index-b.index);
    if(matches.length)result[semantic]=matches[0].name;
  }
  return result;
}

export function datasetStructureKey(dataset,profile){
  const structure=JSON.stringify({headers:dataset.headers,types:profile.map(field=>field.kind)});
  let hash=2166136261;
  for(let index=0;index<structure.length;index++){hash^=structure.charCodeAt(index);hash=Math.imul(hash,16777619);}
  return `schema-${(hash>>>0).toString(16).padStart(8,"0")}`;
}

export function isSemanticMappingValid(mapping,headers){
  return Boolean(mapping&&typeof mapping==="object"&&Object.values(mapping).every(name=>typeof name==="string"&&headers.includes(name)));
}

function numericValues(dataset,field){
  if(!field)return [];
  const values=[];
  for(const row of dataset.rows){
    const raw=row[field];if(raw==null||String(raw).trim()==="")continue;
    const value=typeof raw==="number"?raw:Number(String(raw).replace(/,/g,"").trim());
    if(Number.isFinite(value))values.push(value);
  }
  return values;
}
function numericValue(row,field){
  if(!field)return null;
  const raw=row[field];if(raw==null||String(raw).trim()==="")return null;
  const value=typeof raw==="number"?raw:Number(String(raw).replace(/,/g,"").trim());
  return Number.isFinite(value)?value:null;
}
function sum(dataset,field){return numericValues(dataset,field).reduce((total,value)=>total+value,0);}
function average(dataset,field){const values=numericValues(dataset,field);return values.length?values.reduce((total,value)=>total+value,0)/values.length:null;}
function distinct(dataset,field){return field?new Set(dataset.rows.map(row=>String(row[field]??"").trim()).filter(Boolean)).size:null;}
function kpi(id,labelKey,value,format="number"){return {id,labelKey,value,format};}

function timeChart({id,titleKey,measure,dimension,dimensionFields,dateGrain,dateField="",yearField="",monthField="",formula="",revenueField="",costField=""}){
  return {schemaVersion:2,chartId:`auto:${id}`,datasetId:"active",titleKey,title:titleKey,type:"line",dimension,dimensionFields,dateGrain,dateField,yearField,monthField,measure,aggregate:"sum",formula,revenueField,costField,sort:"label",palette:"blue",limit:null};
}
function groupedChart({id,titleKey,dimension,measure,aggregate="sum",formula="",revenueField="",costField=""}){
  return {schemaVersion:2,chartId:`auto:${id}`,datasetId:"active",titleKey,title:titleKey,type:"bar",dimension,dimensionFields:[dimension],measure,aggregate,formula,revenueField,costField,palette:"blue",limit:10};
}

export function computeAutoInsights(dataset,profile,mappings=detectSemanticMappings(dataset,profile)){
  const kpis=[],charts=[],seenKpis=new Set(),seenCharts=new Set();
  const addKpi=item=>{if(item&&!seenKpis.has(item.id)&&kpis.length<20){seenKpis.add(item.id);kpis.push(item);}};
  const addChart=item=>{if(item&&!seenCharts.has(item.chartId)&&charts.length<20){seenCharts.add(item.chartId);charts.push(item);}};
  const revenueField=mappings.revenue??mappings.retailSales??"";
  addKpi(kpi("record-count","auto.kpi.recordCount",dataset.rows.length));
  if(mappings.revenue)addKpi(kpi("revenue-total","auto.kpi.revenue",sum(dataset,mappings.revenue),"number"));
  if(mappings.retailSales)addKpi(kpi("retail-sales-total","auto.kpi.retailSales",sum(dataset,mappings.retailSales),"number"));
  if(mappings.warehouseSales)addKpi(kpi("warehouse-sales-total","auto.kpi.warehouseSales",sum(dataset,mappings.warehouseSales),"number"));
  if(mappings.retailTransfers)addKpi(kpi("retail-transfers-total","auto.kpi.transfers",sum(dataset,mappings.retailTransfers),"number"));
  if(mappings.cost)addKpi(kpi("cost-total","auto.kpi.cost",sum(dataset,mappings.cost),"number"));
  if(revenueField&&mappings.cost){
    let profit=0,used=0;
    for(const row of dataset.rows){const a=numericValue(row,revenueField),b=numericValue(row,mappings.cost);if(a!==null&&b!==null){profit+=a-b;used++;}}
    if(used){const totalRevenue=sum(dataset,revenueField);addKpi(kpi("profit","auto.kpi.profit",profit));if(totalRevenue!==0)addKpi(kpi("profit-margin","auto.kpi.profitMargin",profit/totalRevenue*100,"percent"));}
  }
  if(mappings.quantity)addKpi(kpi("units-sold","auto.kpi.unitsSold",sum(dataset,mappings.quantity)));
  if(mappings.rating)addKpi(kpi("customer-satisfaction","auto.kpi.customerSatisfaction",average(dataset,mappings.rating),"rating"));
  if(mappings.customer)addKpi(kpi("unique-customers","auto.kpi.customers",distinct(dataset,mappings.customer)));
  if(mappings.orderId){const orders=distinct(dataset,mappings.orderId);addKpi(kpi("order-count","auto.kpi.orders",orders));if(revenueField&&orders)addKpi(kpi("average-order-value","auto.kpi.averageOrderValue",sum(dataset,revenueField)/orders));}
  if(mappings.product)addKpi(kpi("unique-products","auto.kpi.products",distinct(dataset,mappings.product)));
  if(mappings.category)addKpi(kpi("category-count","auto.kpi.categories",distinct(dataset,mappings.category)));
  if(mappings.warehouse)addKpi(kpi("warehouse-count","auto.kpi.warehouses",distinct(dataset,mappings.warehouse)));
  if(mappings.supplier)addKpi(kpi("supplier-count","auto.kpi.suppliers",distinct(dataset,mappings.supplier)));
  if(mappings.unitPrice)addKpi(kpi("average-unit-price","auto.kpi.averageUnitPrice",average(dataset,mappings.unitPrice)));
  if(mappings.year)addKpi(kpi("year-count","auto.kpi.yearCount",distinct(dataset,mappings.year)));
  if(mappings.month)addKpi(kpi("month-count","auto.kpi.monthCount",distinct(dataset,mappings.month)));

  const monthlyDimensions=mappings.date
    ? {dimension:mappings.date,dimensionFields:[mappings.date],dateField:mappings.date}
    : mappings.year&&mappings.month
      ? {dimension:mappings.month,dimensionFields:[mappings.year,mappings.month],yearField:mappings.year,monthField:mappings.month}
      : mappings.month
        ? {dimension:mappings.month,dimensionFields:[mappings.month],monthField:mappings.month}
        : null;
  const yearlyDimensions=mappings.date
    ? {dimension:mappings.date,dimensionFields:[mappings.date],dateField:mappings.date}
    : mappings.year
      ? {dimension:mappings.year,dimensionFields:[mappings.year],yearField:mappings.year}
      : null;

  const measureDefs=[
    ["revenue",mappings.revenue,"auto.chart.revenue"],
    ["retail",mappings.retailSales,"auto.chart.retail"],
    ["warehouse",mappings.warehouseSales,"auto.chart.warehouse"]
  ].filter(([,field])=>field);
  for(const [id,measure,titleKey] of measureDefs){
    if(monthlyDimensions)addChart(timeChart({id:`${id}-monthly`,titleKey:`${titleKey}Monthly`,measure,...monthlyDimensions,dateGrain:"month"}));
    if(yearlyDimensions)addChart(timeChart({id:`${id}-yearly`,titleKey:`${titleKey}Yearly`,measure,...yearlyDimensions,dateGrain:"year"}));
  }
  if(revenueField&&mappings.cost){
    for(const [grain,dimensions] of [["monthly",monthlyDimensions],["yearly",yearlyDimensions]])if(dimensions)addChart(timeChart({id:`profit-${grain}`,titleKey:`auto.chart.profit${grain[0].toUpperCase()}${grain.slice(1)}`,measure:"",...dimensions,dateGrain:grain==="monthly"?"month":"year",formula:"profit",revenueField,costField:mappings.cost}));
  }

  const primaryMeasure=measureDefs[0]?.[1]??mappings.warehouseSales??mappings.retailSales??"";
  if(primaryMeasure){
    if(mappings.customer)addChart(groupedChart({id:"customer-sales",titleKey:"auto.chart.topCustomers",dimension:mappings.customer,measure:primaryMeasure}));
    if(mappings.product)addChart(groupedChart({id:"product-sales",titleKey:"auto.chart.topProducts",dimension:mappings.product,measure:primaryMeasure}));
    if(mappings.category)addChart(groupedChart({id:"category-sales",titleKey:"auto.chart.categories",dimension:mappings.category,measure:primaryMeasure}));
    if(mappings.warehouse)addChart(groupedChart({id:"warehouse-rank",titleKey:"auto.chart.warehouses",dimension:mappings.warehouse,measure:primaryMeasure}));
    if(mappings.supplier)addChart(groupedChart({id:"supplier-sales",titleKey:"auto.chart.suppliers",dimension:mappings.supplier,measure:primaryMeasure}));
  }
  if(mappings.product&&mappings.quantity)addChart(groupedChart({id:"top-products-quantity",titleKey:"auto.chart.topProductsByQuantity",dimension:mappings.product,measure:mappings.quantity}));
  return {mappings,kpis:kpis.slice(0,20),charts:charts.slice(0,20)};
}
