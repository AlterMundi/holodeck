// The readable MML face remains the selection target. Its metal mount is decoration.
export function collectionPlate(document,{title,width,height,fontSize,padding,limit,x,y,z,ry=0}){
  const element=(name,attributes)=>{
    const node=document.createElement(name);
    for(const [key,value] of Object.entries(attributes))node.setAttribute(key,String(value));
    return node;
  };
  const chars=Array.from(title);
  const short=chars.length>limit?chars.slice(0,limit-1).join('').trimEnd()+'…':title;
  const mount=element('m-group',{x,y,z,ry,'data-collection-plate':''});
  const fixture={collide:false,'cast-shadows':false};
  const body=element('m-cube',{...fixture,z:-.013,width:width+.044,height:height+.034,depth:.026,color:'#504037'});
  const rail=element('m-cube',{...fixture,y:-height/2-.009,z:.001,width:width+.024,height:.011,depth:.008,color:'#b58b56'});
  const label=element('m-label',{...fixture,z:.002,content:short,'aria-label':title,width,height,padding,
    'font-size':fontSize,alignment:'center',color:'#171b21','font-color':'#fff0cc',emissive:.12});
  mount.append(body,rail,label);
  return {mount,label};
}
