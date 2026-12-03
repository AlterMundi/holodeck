// A same-origin Home installation revalidates the visiting browser session.
// Home projects the same authorized publications on its web and Holodeck
// surfaces; the house mounts the Holodeck one, which applies the owner's
// Holodeck filter after Home's access decision.
export const HOUSE_SURFACE = 'house-publications';
export function hostedHouseHome(selection, origin) {
  if (selection == null) return null;
  const keys = ['base', 'homeRef', 'owner', 'resource', 'surface'];
  if (typeof selection !== 'object' || Object.keys(selection).sort().join(',') !== keys.join(',') ||
      !/^dm:being:v1:[A-Za-z0-9_-]{43}$/.test(selection.owner) ||
      !/^home:[a-f0-9]{32}$/.test(selection.homeRef) ||
      typeof selection.resource !== 'string' || !/^[A-Za-z0-9:_-]{1,100}$/.test(selection.resource) ||
      selection.surface !== HOUSE_SURFACE ||
      typeof selection.base !== 'string' || !/^http:\/\/127\.0\.0\.1:[0-9]{1,5}\/$/.test(selection.base))
    throw Error('Select one registered loopback Home DAC installation and its house-publications surface');
  const base = new URL(selection.base);
  if (!base.port || new URL(origin).origin !== origin || !origin.startsWith('https://'))
    throw Error('Select the shared HTTPS origin and a private Home DAC listener');
  const {owner, homeRef, resource, surface} = selection;
  function resolve({owner: requestedOwner, actor, cookie}) {
    if (requestedOwner !== owner || actor.kind !== 'human' || actor.id !== actor.ref ||
        typeof cookie !== 'string' || cookie.length > 8192) return null;
    const session = cookie.split(';').map(part => part.trim()).filter(part => part.startsWith('__Host-home='));
    if (session.length !== 1) return null;
    return {owner, homeRef, resource, surface, request(path, {method = 'GET', body, signal}) {
      const access = 'resources/' + encodeURIComponent(resource);
      if (path !== access &&
          !/^(daimon-app\.json|surfaces\/house-publications\?.+|events\?.+|actions\/home\.(publish|set-readers|set-visibility))$/.test(path))
        throw Error('The path is outside the mounted Home publication surface');
      return fetch(new URL(path, base), {
        method, signal, redirect: 'error',
        headers: {Cookie: session[0], ...(method === 'POST' ? {Origin: origin, 'Content-Type': 'application/json'} : {})},
        ...(method === 'POST' ? {body: JSON.stringify(body)} : {}),
      });
    }};
  }
  resolve.supportsOwner = candidate => candidate === owner;
  return resolve;
}
