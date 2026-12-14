const ALLOWED_FUNCTIONS=new Set(["abs","min","max","round"]);

function tokenize(source){
  const text=String(source??"");
  if(text.length>500)throw new Error("Özel formül en fazla 500 karakter olabilir.");
  const tokens=[];let index=0;
  while(index<text.length){
    if(/\s/.test(text[index])){index++;continue;}
    const rest=text.slice(index);
    if(text[index]==="["){
      const end=text.indexOf("]",index+1);if(end<0)throw new Error("Köşeli parantez içindeki sütun adı kapanmadı.");
      const name=text.slice(index+1,end).trim();if(!name)throw new Error("Sütun adı boş olamaz.");
      tokens.push({type:"field",value:name});index=end+1;continue;
    }
    const number=rest.match(/^(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?/i);
    if(number){tokens.push({type:"number",value:Number(number[0])});index+=number[0].length;continue;}
    const word=rest.match(/^[a-z_][a-z0-9_]*/i);
    if(word){tokens.push({type:"word",value:word[0].toLowerCase()});index+=word[0].length;continue;}
    if("+-*/(),".includes(text[index])){tokens.push({type:text[index],value:text[index]});index++;continue;}
    throw new Error(`Özel formülde desteklenmeyen karakter: ${text[index]}`);
  }
  tokens.push({type:"eof"});return tokens;
}

function parse(source,headers){
  const tokens=tokenize(source);let cursor=0;
  const peek=()=>tokens[cursor];const take=type=>{if(peek().type!==type)throw new Error("Özel formülde sözdizimi hatası.");return tokens[cursor++];};
  function expression(){let node=term();while(peek().type==="+"||peek().type==="-"){const op=tokens[cursor++].type;node={type:"binary",op,left:node,right:term()};}return node;}
  function term(){let node=factor();while(peek().type==="*"||peek().type==="/"){const op=tokens[cursor++].type;node={type:"binary",op,left:node,right:factor()};}return node;}
  function factor(){
    if(peek().type==="+"){cursor++;return factor();}
    if(peek().type==="-"){cursor++;return {type:"unary",op:"-",value:factor()};}
    if(peek().type==="number")return {type:"number",value:take("number").value};
    if(peek().type==="field"){
      const field=take("field").value;if(!headers.includes(field))throw new Error(`Formüldeki sütun bulunamadı: ${field}`);return {type:"field",value:field};
    }
    if(peek().type==="("){take("(");const node=expression();take(")");return node;}
    if(peek().type==="word"){
      const name=take("word").value;if(!ALLOWED_FUNCTIONS.has(name))throw new Error(`Özel formülde '${name}' işlevine izin verilmiyor.`);
      take("(");const args=[expression()];while(peek().type===","){take(",");args.push(expression());}take(")");
      const bounds=name==="round"?[1,2]:name==="abs"?[1,1]:[1,16];if(args.length<bounds[0]||args.length>bounds[1])throw new Error(`${name} işlevinin parametre sayısı geçersiz.`);
      return {type:"call",name,args};
    }
    throw new Error("Özel formülde sayı, sütun veya parantez bekleniyordu.");
  }
  const ast=expression();if(peek().type!=="eof")throw new Error("Özel formülde fazladan metin var.");return ast;
}

function numeric(value,field){
  if(value==null||String(value).trim()==="")return null;
  const number=typeof value==="number"?value:Number(String(value).replace(/,/g,"").trim());
  if(!Number.isFinite(number))throw new Error(`'${field}' sütunu formülde sayısal değil.`);
  return number;
}
function evaluate(node,row){
  if(node.type==="number")return node.value;
  if(node.type==="field")return numeric(row[node.value],node.value);
  if(node.type==="unary"){const value=evaluate(node.value,row);return value==null?null:-value;}
  if(node.type==="binary"){
    const left=evaluate(node.left,row),right=evaluate(node.right,row);if(left==null||right==null)return null;
    if(node.op==="+")return left+right;if(node.op==="-")return left-right;if(node.op==="*")return left*right;
    if(right===0)throw new Error("Özel formülde sıfıra bölme yapılamaz.");return left/right;
  }
  const values=node.args.map(arg=>evaluate(arg,row));if(values.some(value=>value==null))return null;
  if(node.name==="abs")return Math.abs(values[0]);if(node.name==="min")return Math.min(...values);if(node.name==="max")return Math.max(...values);
  const places=values[1]??0;if(!Number.isInteger(places)||Math.abs(places)>8)throw new Error("round için basamak sayısı -8 ile 8 arasında tam sayı olmalı.");
  const factor=10**places;return Math.round((values[0]+Number.EPSILON)*factor)/factor;
}

export function evaluateFormula(expression,row,headers){return evaluate(parse(expression,headers),row);}
export function validateFormula(expression,headers){parse(expression,headers);return true;}
