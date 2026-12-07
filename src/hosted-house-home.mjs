// Each house mounts its own owner's Home. A Home revalidates the visiting
// browser session and projects the same authorized publications on its web
// and Holodeck surfaces; the house mounts the Holodeck one, which applies the
// owner's Holodeck filter after Home's access decision.
export const HOUSE_SURFACE = 'house-publications';
// Names this Holodeck's origin to a Home served on another origin. That Home
// accepts it only if it selected this origin, and its shared authority then
// revalidates the forwarded session for this origin.
export const PROJECTION_HEADER = 'X-Home-Projection-Origin';
const KEYS = ['base', 'homeRef', 'owner', 'resource', 'surface'].join(',');
const MAX_HOMES = 64;

function installation(selection) {
  if (selection === null || typeof selection !== 'object' || Array.isArray(selection) ||
      Object.keys(selection).sort().join(',') !== KEYS ||
      !/^dm:being:v1:[A-Za-z0-9_-]{43}$/.test(selection.owner) ||
      !/^home:[a-f0-9]{32}$/.test(selection.homeRef) ||
      typeof selection.resource !== 'string' || !/^[A-Za-z0-9:_-]{1,100}$/.test(selection.resource) ||
      selection.surface !== HOUSE_SURFACE ||
      typeof selection.base !== 'string' || !/^http:\/\/127\.0\.0\.1:[0-9]{1,5}\/$/.test(selection.base))
    throw Error('Select each registered loopback Home DAC installation and its house-publications surface');
  const base = new URL(selection.base);
  if (!base.port) throw Error('Select a private Home DAC listener');
  return {owner: selection.owner, homeRef: selection.homeRef, resource: selection.resource,
    surface: selection.surface, base};
}

// selection: one installation, or a list with one installation per owner.
export function hostedHouseHome(selection, origin) {
  if (selection == null) return null;
  const list = Array.isArray(selection) ? selection : [selection];
  if (list.length === 0 || list.length > MAX_HOMES)
    throw Error('Select between one and ' + MAX_HOMES + ' Home DAC installations');
  if (typeof origin !== 'string' || !origin.startsWith('https://') || new URL(origin).origin !== origin)
    throw Error('Select the shared HTTPS origin and a private Home DAC listener');
  const homes = new Map();
  for (const item of list) {
    const home = installation(item);
    if (homes.has(home.owner)) throw Error('Select one Home DAC installation per owner');
    homes.set(home.owner, home);
  }
  function resolve({owner: requestedOwner, actor, cookie}) {
    const selected = homes.get(requestedOwner);
    if (!selected || actor.kind !== 'human' || actor.id !== actor.ref ||
        typeof cookie !== 'string' || cookie.length > 8192) return null;
    const session = cookie.split(';').map(part => part.trim()).filter(part => part.startsWith('__Host-home='));
    if (session.length !== 1) return null;
    const {owner, homeRef, resource, surface, base} = selected;
    return {owner, homeRef, resource, surface, request(path, {method = 'GET', body, signal}) {
      const access = 'resources/' + encodeURIComponent(resource);
      if (path !== access &&
          !/^(daimon-app\.json|surfaces\/house-publications\?.+|events\?.+|actions\/home\.(publish|set-readers|set-visibility))$/.test(path))
        throw Error('The path is outside the mounted Home publication surface');
      return fetch(new URL(path, base), {
        method, signal, redirect: 'error',
        headers: {Cookie: session[0], [PROJECTION_HEADER]: origin,
          ...(method === 'POST' ? {Origin: origin, 'Content-Type': 'application/json'} : {})},
        ...(method === 'POST' ? {body: JSON.stringify(body)} : {}),
      });
    }};
  }
  resolve.supportsOwner = candidate => homes.has(candidate);
  return resolve;
}
