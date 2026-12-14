import { logDeveloperEvent, logError } from "../services/logger.mjs";

function formatNumber(value,locale=globalThis.document?.documentElement?.lang??"tr"){return value===null||value===undefined?"—":new Intl.NumberFormat(locale,{maximumFractionDigits:2}).format(value);}

function drawChartInternal(target, schema, values) {
  target.replaceChildren();
  const title=document.createElement("h2");title.textContent=schema.title;target.append(title);
  if(!values.length){const empty=document.createElement("p");empty.className="empty";empty.textContent="Bu grafik için uygun veri bulunamadı.";target.append(empty);return;}
  if(schema.type==="table"){
    const table=document.createElement("table"),thead=document.createElement("thead"),tr=document.createElement("tr");
    const multi=Boolean(values[0]?.series?.length),series=multi?values[0].series:[{label:schema.aggregate==="count"?"Kayıt sayısı":schema.measure}];
    for(const text of ["Grup",...series.map(item=>item.label)]){const th=document.createElement("th");th.textContent=text;tr.append(th);}thead.append(tr);table.append(thead);
    const tbody=document.createElement("tbody");for(const value of values){const row=document.createElement("tr");const cells=[value.label,...(multi?series.map(item=>value.series.find(point=>point.id===item.id)?.value):[value.value])];for(const text of cells){const td=document.createElement("td");td.textContent=text===value.label?String(text):formatNumber(text);row.append(td);}tbody.append(row);}table.append(tbody);target.append(table);return;
  }
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 360 175");svg.setAttribute("class","chart-svg");svg.setAttribute("role","img");svg.setAttribute("aria-label",schema.title);
  const colors=["#4169e8","#18a98c","#f0a23b","#9867d5","#e45b73","#26a6bc","#65758b","#9cae39"];
  if(schema.type==="pie"||schema.type==="donut"){
    const pieValues=values.flatMap(item=>item.series?.length?item.series.map(series=>({label:item.label+" · "+series.label,value:series.value})): [item]);
    const slices=pieValues.length>8?[...pieValues.slice(0,7),{label:"Diğer",value:pieValues.slice(7).reduce((sum,item)=>sum+item.value,0)}]:pieValues;
    const total=slices.reduce((sum,item)=>sum+item.value,0);
    if(total<=0||slices.some(item=>item.value<0)){const warning=document.createElement("p");warning.className="empty";warning.textContent="Pasta ve halka grafiklerinde değerler sıfır veya pozitif olmalı.";target.append(warning);return;}
    let angle=-Math.PI/2;const cx=95,cy=88,r=65,inner=schema.type==="donut"?34:0;
    slices.forEach((item,index)=>{
      const next=angle+(item.value/total)*Math.PI*2,large=next-angle>Math.PI?1:0;
      const sx=cx+Math.cos(angle)*r,sy=cy+Math.sin(angle)*r,ex=cx+Math.cos(next)*r,ey=cy+Math.sin(next)*r;
      const path=inner?`M ${sx} ${sy} A ${r} ${r} 0 ${large} 1 ${ex} ${ey} L ${cx+Math.cos(next)*inner} ${cy+Math.sin(next)*inner} A ${inner} ${inner} 0 ${large} 0 ${cx+Math.cos(angle)*inner} ${cy+Math.sin(angle)*inner} Z`:`M ${cx} ${cy} L ${sx} ${sy} A ${r} ${r} 0 ${large} 1 ${ex} ${ey} Z`;
      svg.append(svgElement("path",{d:path,fill:colors[index%colors.length],class:"slice"}));
      const legend=svgElement("text",{x:180,y:22+index*15});legend.textContent=`${item.label.slice(0,18)} · ${formatNumber(item.value)}`;svg.append(legend);angle=next;
    });
    target.append(svg);return;
  }
  const pad={l:16,r:6,t:10,b:30},width=360-pad.l-pad.r,height=126;
  if(schema.type==="candlestick"){
    const candles=values.slice(-40),min=Math.min(...candles.map(item=>item.low)),max=Math.max(...candles.map(item=>item.high)),range=max-min||1;
    const y=value=>pad.t+(max-value)/range*height,xStep=width/candles.length,barW=Math.max(3,xStep*.58);
    candles.forEach((candle,index)=>{
      const x=pad.l+(index+.5)*xStep,top=y(Math.max(candle.open,candle.close)),bottom=y(Math.min(candle.open,candle.close));
      svg.append(svgElement("line",{x1:x,y1:y(candle.high),x2:x,y2:y(candle.low),class:"candle-wick"}));
      svg.append(svgElement("rect",{x:x-barW/2,y:top,width:barW,height:Math.max(1,bottom-top),class:candle.close>=candle.open?"candle-up":"candle-down"}));
      if(index%Math.ceil(candles.length/8)===0){const label=svgElement("text",{x,y:165,"text-anchor":"middle"});label.textContent=candle.label.slice(0,9);svg.append(label);}
    });
    target.append(svg);return;
  }
  if(schema.type==="scatter"){
    const points=values.slice(0,200),minX=Math.min(...points.map(item=>item.x)),maxX=Math.max(...points.map(item=>item.x)),minY=Math.min(...points.map(item=>item.y)),maxY=Math.max(...points.map(item=>item.y));
    const rangeX=maxX-minX||1,rangeY=maxY-minY||1;
    for(let i=0;i<4;i++){const y=pad.t+height*i/3;svg.append(svgElement("line",{x1:pad.l,y1:y,x2:360-pad.r,y2:y,class:"axis"}));}
    points.forEach(point=>svg.append(svgElement("circle",{cx:pad.l+(point.x-minX)/rangeX*width,cy:pad.t+height-(point.y-minY)/rangeY*height,r:3,class:"point"})));
    target.append(svg);return;
  }
  const multi=Boolean(values[0]?.series?.length);
  const series=multi?values[0].series.map(item=>({id:item.id,label:item.label})): [{id:"value",label:schema.measure??schema.aggregate??"value"}];
  const seriesValue=(item,definition)=>multi?item.series.find(point=>point.id===definition.id)?.value:item.value;
  const numericValues=values.flatMap(item=>series.map(definition=>seriesValue(item,definition))).filter(value=>Number.isFinite(value));
  const dataMin=Math.min(0,...numericValues),dataMax=Math.max(0,...numericValues),range=dataMax-dataMin||1;
  const plotTop=multi?25:pad.t,plotHeight=height-(plotTop-pad.t);
  const y=value=>plotTop+(dataMax-value)/range*plotHeight,zeroY=y(0);
  for(let i=0;i<4;i++){const gy=pad.t+height*i/3;svg.append(svgElement("line",{x1:pad.l,y1:gy,x2:360-pad.r,y2:gy,class:"axis"}));}
  if(schema.type==="line"||schema.type==="area"){
    series.forEach((definition,seriesIndex)=>{
      const pts=values.map((item,index)=>({x:pad.l+(index+.5)*width/values.length,y:y(seriesValue(item,definition)),value:seriesValue(item,definition),item})).filter(point=>Number.isFinite(point.value));
      if(!pts.length)return;
      if(schema.type==="area"&&pts.length>1){const area=`M ${pts[0].x} ${zeroY} L ${pts.map(point=>`${point.x} ${point.y}`).join(" L ")} L ${pts.at(-1).x} ${zeroY} Z`;svg.append(svgElement("path",{d:area,fill:colors[seriesIndex%colors.length],opacity:".16"}));}
      svg.append(svgElement("polyline",{points:pts.map(point=>`${point.x},${point.y}`).join(" "),class:"line",style:`stroke:${colors[seriesIndex%colors.length]}`}));
      pts.forEach(point=>svg.append(svgElement("circle",{cx:point.x,cy:point.y,r:3.5,class:"line-point",style:`fill:${colors[seriesIndex%colors.length]}`})));
    });
  }else{
    values.forEach((item,index)=>{
      const groupW=width/values.length,slotW=groupW/series.length;
      series.forEach((definition,seriesIndex)=>{
        const value=seriesValue(item,definition);if(!Number.isFinite(value))return;
        const x=pad.l+index*groupW+slotW*(seriesIndex+.5),barW=Math.max(2,slotW*.68),barY=Math.min(y(value),zeroY);
        svg.append(svgElement("rect",{x:x-barW/2,y:barY,width:barW,height:Math.max(1,Math.abs(zeroY-y(value))),rx:3,class:"bar",style:`fill:${colors[seriesIndex%colors.length]}`}));
      });
    });
  }
  if(multi)series.forEach((definition,index)=>{const legend=svgElement("text",{x:pad.l+(index%2)*170,y:11+Math.floor(index/2)*11,style:`fill:${colors[index%colors.length]}`});legend.textContent=definition.label.slice(0,26);svg.append(legend);});
  values.forEach((item,index)=>{if(index%Math.ceil(values.length/8)!==0)return;const label=svgElement("text",{x:pad.l+(index+.5)*width/values.length,y:165,"text-anchor":"middle"});label.textContent=item.label.slice(0,11);svg.append(label);});
  target.append(svg);
}

function svgElement(name,attributes){const node=document.createElementNS("http://www.w3.org/2000/svg",name);for(const [key,value] of Object.entries(attributes))node.setAttribute(key,String(value));return node;}

export function drawChart(target,schema,values){
  logDeveloperEvent("chart.render.start",{chartId:schema?.chartId,type:schema?.type,points:values?.length});
  try{
    const rendered=drawChartInternal(target,schema,values);
    logDeveloperEvent("chart.render.complete",{chartId:schema?.chartId,type:schema?.type,points:values?.length});
    return rendered;
  }catch(error){
    void logError("chart.render",error,{chartId:schema?.chartId,type:schema?.type,points:values?.length});
    throw error;
  }
}
