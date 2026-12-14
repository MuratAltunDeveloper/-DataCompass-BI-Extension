export function chartRequirementIssue(schema,{hasDataset=true}={}){
  if(!hasDataset)return "dashboard.noData";
  if(!schema?.title?.trim())return "chart.completeFields";
  const dimensions=Array.isArray(schema.dimensionFields)?schema.dimensionFields:[schema.dimension];
  if(schema.type!=="scatter"&&!dimensions.some(Boolean))return "chart.groupFields";
  if(schema.type==="scatter")return schema.dimension&&schema.measure?null:"chart.completeFields";
  if(schema.type==="candlestick")return [schema.openField,schema.highField,schema.lowField,schema.closeField].every(Boolean)?null:"chart.completeFields";
  const series=schema.series??[];
  if(!series.length)return "chart.completeFields";
  for(const item of series){
    const formula=item.formula??item.aggregate??"sum";
    if(["sum","average","growth"].includes(formula)&&!item.measure)return "chart.completeFields";
    if(["profit","loss","margin"].includes(formula)&&(!item.revenueField||!item.costField))return "chart.completeFields";
    if(formula==="custom"&&!item.expression?.trim())return "chart.completeFields";
  }
  return null;
}
