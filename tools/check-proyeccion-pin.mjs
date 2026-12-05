import {readFileSync} from 'node:fs';

const key='node_modules/proyeccion';
const read=name=>JSON.parse(readFileSync(new URL('../'+name,import.meta.url),'utf8'));

export function checkProyeccionPin(){
  const expected=read('package-lock.json').packages[key];
  const installed=read(key+'/package.json');
  if(installed.version!==expected.version)
    throw Error('Installed Proyeccion '+installed.version+' differs from locked '+expected.version+'. Run npm ci in this checkout.');
  let receipt;
  try{receipt=read('node_modules/.package-lock.json').packages[key];}
  catch(error){if(error.code!=='ENOENT')throw error;}
  if(!receipt||receipt.resolved!==expected.resolved||receipt.integrity!==expected.integrity)
    throw Error('Installed Proyeccion source differs from the lock. Run npm ci in this checkout.');
}
