import {Group, InstancedMesh, Matrix4, Quaternion, Vector3} from 'three';

const UP = new Vector3(0, 1, 0);

// The server derives these two parts from the verified resident kit. The
// exterior scene places only the hull; every interior scene places only
// furniture, floors and fittings.
export const SHIP_PARTS = Object.freeze({exterior: 'exterior.glb', interior: 'interior.glb'});
// The selected v10 walk-in: the public hull and hall every admitted visitor
// crosses, the private Bridge fittings, and the 1.1 kit parts the Bridge still
// uses (the Pilot and the topic cabin).
export const WALK_IN_PARTS = Object.freeze({shell: 'walk-in.glb', bridge: 'bridge.glb', crew: 'crew.glb'});
export const shipPartFor = (scene, edition) => edition === 'v10' ? WALK_IN_PARTS.crew :
  scene === 'exterior' ? SHIP_PARTS.exterior : SHIP_PARTS.interior;

function placementMatrix({position, yawRad, scale = 1}) {
  const rotation = new Quaternion().setFromAxisAngle(UP, yawRad);
  return new Matrix4().compose(new Vector3(...position), rotation, new Vector3(scale, scale, scale));
}

// The Pilot cradle with one appendage in each of its arm sockets.
export function pilotPlacements(kit, pilot) {
  const host = placementMatrix(pilot);
  const scale = pilot.scale ?? 1;
  const anchors = kit.hardware.pilot.anchors;
  const childAnchor = new Vector3(...kit.hardware.appendage.anchors.anchor_mount);
  const placements = [{asset: 'pilot', position: pilot.position, yawRad: pilot.yawRad, scale}];
  for (const port of kit.pilot.ports) {
    const socket = new Vector3(...anchors[port]);
    const yaw = Math.PI / 2 - Math.atan2(socket.z, socket.x);
    const rotation = new Quaternion().setFromAxisAngle(UP, yaw);
    const position = socket.clone().sub(childAnchor.clone().applyQuaternion(rotation)).applyMatrix4(host);
    placements.push({asset: 'appendage', position: position.toArray(), yawRad: yaw + pilot.yawRad, scale});
  }
  return placements;
}

export function shipPlacements(kit, profile, name) {
  const scene = profile.scenes[name];
  if (!scene) throw new Error('Unknown Moia Trek room');
  const fixture = scene.fixture ? kit.fixtures[scene.fixture].placements : [];
  const placements = [...fixture, ...(scene.place ?? [])];
  if (name !== 'bridge') return placements;

  const pilot = placements.find(part => part.asset === 'pilot');
  return [...placements.filter(part => part !== pilot), ...pilotPlacements(kit, pilot)];
}

export function shipPassages(profile, room) {
  const passages = [];
  for (const portal of profile.portals) {
    if (room === portal.from) {
      passages.push({
        id: portal.id, to: portal.destination, at: portal.plane.at, forward: portal.plane.forward,
        feet: portal.arriveFeet, yawRad: portal.arriveYawRad,
      });
    }
    if (room === portal.destination) {
      passages.push({
        id: portal.id + '.return', to: portal.from, at: portal.return.plane, forward: portal.return.forward,
        feet: portal.return.feet, yawRad: portal.return.yawRad,
      });
    }
  }
  return passages;
}

export function shipRoom(model, placements, lod = 0) {
  const parts = new Map();
  model.traverse(part => {
    if (part.userData.part_id) parts.set(part.userData.part_id, part);
  });
  model.updateMatrixWorld(true);

  const placementsByAsset = new Map();
  for (const placement of placements) {
    let matrices = placementsByAsset.get(placement.asset);
    if (!matrices) placementsByAsset.set(placement.asset, matrices = []);
    matrices.push(placementMatrix(placement));
  }

  const room = new Group();
  const matrix = new Matrix4();
  for (const [asset, matrices] of placementsByAsset) {
    const part = parts.get(asset);
    const detail = part?.children.find(child => child.userData.lod === lod);
    if (!detail) throw new Error(`Missing Moia Trek part ${asset} at LOD ${lod}`);
    const inversePart = part.matrixWorld.clone().invert();
    detail.traverse(primitive => {
      if (!primitive.isMesh) return;
      const local = new Matrix4().multiplyMatrices(inversePart, primitive.matrixWorld);
      const batch = new InstancedMesh(primitive.geometry, primitive.material, matrices.length);
      batch.name = asset;
      batch.castShadow = batch.receiveShadow = true;
      for (const [index, placement] of matrices.entries()) {
        batch.setMatrixAt(index, matrix.multiplyMatrices(placement, local));
      }
      batch.computeBoundingBox();
      batch.computeBoundingSphere();
      room.add(batch);
    });
  }
  return room;
}
