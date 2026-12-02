import {sourceCookie} from './collection-catalog.mjs';

export function createPerillasReader(origin,resource,request=fetch){
  const home=new URL(origin);
  if(home.protocol!=='https:'||home.origin!==origin||typeof resource!=='string'||!/^[a-f0-9]{32}$/.test(resource))
    throw Error('Select a Home artifact for the Perillas station');
  const entry=new URL('/works/'+resource+'/current/laboratorio.html',home);
  const href='/view/'+resource+'?display=work';
  return async cookie=>{
    const session=sourceCookie(cookie);
    if(!session)return null;
    try{
      const response=await request(entry,{method:'HEAD',headers:{Cookie:session},cache:'no-store',
        redirect:'error',signal:AbortSignal.timeout(3500)});
      return response.ok&&!response.redirected&&
        response.headers.get('content-type')?.split(';')[0]==='text/html'?href:null;
    }catch{return null;}
  };
}
