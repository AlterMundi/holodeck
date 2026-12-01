import {ActivityError} from './activity.mjs';

const types={html:'text/html; charset=utf-8',script:'text/javascript; charset=utf-8'};
const marker='<!-- atelier-home-context -->';
const csp="default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; font-src 'self'; frame-ancestors 'self'; base-uri 'none'; form-action 'none'";
const workerCsp="default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self' blob:";
const writes=new Set(['select','smooth','stroke','dac.action']);

export function atelierProjectionHandler({authority, scope, authorize, cameraAsset}) {
  return async function atelierProjection(req,res) {
    res.set({'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin'});
    const unavailable=()=>res.status(404).json({error:'workspace-unavailable'});
    const position=scope(req.actor);
    if(!authority?.browserAnchor(req.actor,position))return unavailable();
    if(req.method==='GET'&&cameraAsset&&req.path.startsWith('/camera/')){
      if(!req.actor.rights.includes('edit'))return unavailable();
      try{
        const name=req.path.slice('/camera/'.length);
        const asset=await cameraAsset(name);
        const current=await authorize(req,req.holodeckSession);
        if(!asset||!authority.browserAnchor(current,scope(current))||!current.rights.includes('edit'))return unavailable();
        if(name==='hands-worker.js')res.set('Content-Security-Policy',workerCsp);
        return res.set({'Content-Type':asset.type,'Content-Encoding':'gzip'}).send(asset.body);
      }catch{return res.status(503).json({error:'atelier-camera-unavailable'});}
    }
    const base='/api/workspaces/'+authority.description.workspace;
    const asset=req.path==='/'?'html':req.path==='/workshop.js'?'script':null;
    if(req.path==='/dac/surfaces/workbench'&&req.query.catalog!=='https://altermundi.github.io/proyeccion/catalogs/spatial-hud/1.0')
      return res.status(406).json({ok:false,reason:'invalid'});
    const operation=asset?'projection':req.path===base?'view':req.path===base+'/selection'?'select':
      req.path===base+'/smooth'?'smooth':req.path===base+'/stroke'?'stroke':
      req.path==='/dac/surfaces/workbench'&&req.query.ref===authority.description.workspace?'dac.surface':
      /^\/dac\/actions\/atelier\.(smooth|stroke)$/.test(req.path)?'dac.action':null;
    if(!operation||req.method!==(writes.has(operation)?'POST':'GET'))return unavailable();
    if(writes.has(operation)&&!req.actor.rights.includes('edit'))return unavailable();
    if(req.method==='POST'&&!req.is('application/json'))return res.status(415).json({error:'json-required'});
    try {
      const args=asset?{asset}:operation==='dac.action'?{name:req.path.split('/').at(-1),input:req.body}:
        req.method==='POST'?req.body:{};
      const value=await authority.dispatch(req.actor,position,operation,args);
      const current=await authorize(req,req.holodeckSession);
      if(!authority.browserAnchor(current,scope(current)))return unavailable();
      if(asset==='html'){
        const html=value.toString('utf8');
        if(html.split(marker).length!==2)throw Error('Atelier projection markup does not match its contract');
        return res.set({'Content-Type':types.html,'Content-Security-Policy':csp,
          'Permissions-Policy':'camera=(), microphone=(), geolocation=()'}).send(html.replace(marker,
          `<meta name="atelier-workspace" content="${authority.description.workspace}">`));
      }
      if(asset==='script')return res.set('Content-Type',types.script).send(value);
      return res.json(value);
    } catch(error) {
      if(error instanceof ActivityError){
        if(operation.startsWith('dac.')){
          const [status,reason]=error.code==='stale-revision'?[409,'stale']:error.code==='operation-conflict'?[409,'invalid']:
            error.code==='workspace-unavailable'?[403,'forbidden']:error.code==='workspace-storage-full'?[507,'storage-full']:[400,'invalid'];
          return res.status(status).json({ok:false,reason});
        }
        if(error.code==='workspace-unavailable')return unavailable();
        return res.status(error.status).json({error:error.code});
      }
      return res.status(503).json({error:'atelier-unavailable'});
    }
  };
}
