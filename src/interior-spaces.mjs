import {CHARACTER_STUDIO,PERILLAS_ROOM,characterWorktable} from './house-review-rooms.mjs';
import {EXHIBIT_LABEL,EXHIBIT_POSITION} from './room-exhibits.mjs';
import {passageAt,passageMarkup,roomFloor,roomPerimeter} from './interior-geometry.mjs';
import {exteriorDoor} from './houses.mjs';
import {attribute} from './workshop-projection.mjs';

export const FOYER_DOOR = Object.freeze({x:0,y:.11,z:4.9});
export const OUTSIDE = 'outside';
export const matterResidenceExit=Object.freeze({
  door:{x:-3,y:.11,z:-4.81,yaw:180},
  landing:{x:-3,y:.11,z:-3.91,yaw:0,doorway:true},
});
export const SPACE_SAVE_BYTES = 16 * 1024;
const MAX_SPACES = 24;
const MAX_ACTIVE = 32;
const TOPIC_ROOM = /^topic-[a-f0-9]{40}$/;
const TOPIC_REF = /^[a-f0-9]{64}$/;
const TOPIC_LEASE_MS = 60000;
const HOUSE = /^house-[a-f0-9]{64}$/;
const SPACE = /^[a-z][a-z0-9-]{0,47}$/;
const ACTOR = /^(?:human:[A-Za-z0-9:_-]{1,130}|dm:being:v1:[A-Za-z0-9_-]{43})$/;
const WINDOW_MS = 30 * 60 * 1000;
const ROOM_MARKER = Object.freeze({id:'room-marker',kind:'cylinder',
  position:Object.freeze({x:0,y:.45,z:-2}),radius:.55,height:.7});

const exact = (value, keys) => value && typeof value === 'object' &&
  !Array.isArray(value) && Object.keys(value).sort().join(',') === keys;
const allowedActor = value => typeof value === 'string' && ACTOR.test(value);
export const validRoomGuests=guests=>Array.isArray(guests)&&guests.length<=16&&
  (guests.length===1&&guests[0]==='*'||guests.every(allowedActor))&&new Set(guests).size===guests.length;
const listedGuest=(room,id)=>room.guests[0]==='*'||room.guests.includes(id);
const label = value => typeof value === 'string' && value.trim().length > 0 &&
  value.length <= 60 && !/[\u0000-\u001f\u007f]/.test(value);

export class InteriorSpaces {
  constructor({definitions = [], houses, state, persist, clock = Date.now, guestAccess, houseGuestAccess, homeAccess, upperLanding, pairedHall, exteriorPortals = new Set(), unpublishedHouse = null, registeredPlace = null}) {
    this.exteriorPortals = exteriorPortals;
    this.registeredPlace = registeredPlace;
    if (!Array.isArray(definitions) || definitions.length > MAX_SPACES)
      throw Error('Select bounded authored interior rooms');
    this.houses = houses;
    this.unpublishedHouse = unpublishedHouse;
    this.persist = persist;
    this.clock = clock;
    this.guestAccess = guestAccess;
    this.houseGuestAccess=houseGuestAccess;
    this.homeAccess=homeAccess;
    this.upperLanding = upperLanding;
    this.rooms = new Map();
    this.topicVisits = new Map();
    for (const d of definitions) {
      if (!exact(d,'entry,guests,house,id,level,links,title') ||
          typeof d.id !== 'string' || d.id === OUTSIDE || !SPACE.test(d.id) || this.rooms.has(d.id) ||
          typeof d.house !== 'string' || !HOUSE.test(d.house) || !label(d.title) ||
          !Number.isSafeInteger(d.level) || Math.abs(d.level)>1000 || typeof d.entry !== 'boolean' ||
          !validRoomGuests(d.guests) ||
          !Array.isArray(d.links) || d.links.length > 6 ||
          !d.links.every(link=>exact(link,'kind,to') && typeof link.to === 'string' &&
            SPACE.test(link.to) && link.to !== d.id && ['door','stair','portal'].includes(link.kind)) ||
          new Set(d.links.map(link=>link.to)).size !== d.links.length)
        throw Error('Invalid authored interior room');
      this.rooms.set(d.id,structuredClone(d));
    }
    for (const d of this.rooms.values()) {
      for (const edge of d.links) {
        const other=this.rooms.get(edge.to);
        if (!other || other.house!==d.house ||
            !other.links.some(rev=>rev.to===d.id&&rev.kind===edge.kind) ||
            (edge.kind==='door'&&other.level!==d.level) ||
            (edge.kind==='stair'&&Math.abs(other.level-d.level)!==1))
          throw Error('Interior links must join reciprocal rooms in the same house');
      }
    }
    for (const house of new Set([...this.rooms.values()].map(room=>room.house))) {
      const rooms=[...this.rooms.values()].filter(room=>room.house===house);
      const doors=rooms.filter(room=>room.entry);
      const portals=rooms.filter(room=>this.exteriorPortals.has(room.id));
      if(doors.length===0&&portals.length===rooms.length)continue;
      if(doors.length!==1)throw Error('Choose exactly one exterior entrance per interior');
      const reached=new Set(), queue=[doors[0].id];
      while(queue.length){
        const id=queue.pop();
        if(reached.has(id))continue;
        reached.add(id);
        queue.push(...this.rooms.get(id).links.map(edge=>edge.to));
      }
      if(reached.size!==rooms.length)throw Error('Every interior room needs a route to the entrance');
    }
    if(pairedHall){
      this.pairedHall=pairedHall;
      this.rooms.set(pairedHall.room.id,pairedHall.room);
    }
    const positions=state?.positions ?? [];
    if ((state!=null&&(!exact(state,'positions,schema')||state.schema!=='holodeck.spaces/v1')) ||
        !Array.isArray(positions) || positions.length>MAX_ACTIVE ||
        !positions.every(p=>exact(p,'actor,at,space')&&allowedActor(p.actor)&&
          typeof p.space==='string'&&SPACE.test(p.space)&&Number.isSafeInteger(p.at)&&p.at>=0) ||
        new Set(positions.map(p=>p.actor)).size!==positions.length)
      throw Error('Invalid active-space checkpoint');
    this.positions = positions;
  }

  topicVisit(actor) {
    const visit=this.topicVisits.get(actor?.id);
    if(!visit||visit.until<=this.clock())return null;
    return visit;
  }

  room(id) {
    const authored=this.rooms.get(id);
    if(authored||!TOPIC_ROOM.test(id))return authored;
    for(const visit of this.topicVisits.values()){
      if(visit.room.id===id&&visit.until>this.clock())return visit.room;
    }
  }

  enterTopic(actor, from, selection, returnToBridge=false) {
    const {id,title,topic}=selection;
    if(this.fenced||!allowedActor(actor?.id)||!TOPIC_ROOM.test(id)||!TOPIC_REF.test(topic)
      ||typeof title!=='string'||!title.trim()||this.rooms.has(id)||this.current(actor)!==from)return null;
    const now=this.clock();
    for(const [owner,visit] of this.topicVisits)
      if(visit.until<=now)this.topicVisits.delete(owner);
    const previous=this.topicVisit(actor);
    if(!previous&&this.topicVisits.size>=MAX_ACTIVE)return null;
    this.topicVisits.set(actor.id,{topic,returnTo:previous?.returnTo??from,
      returnToBridge:previous?.returnToBridge??returnToBridge,until:now+TOPIC_LEASE_MS,
      room:{id,title,topic,entry:true,level:0,links:[],...(selection.topicLobby?{topicLobby:true}:{})}});
    return this.view(actor);
  }

  renewTopic(actor,visit) {
    if(this.topicVisit(actor)!==visit)return false;
    visit.until=this.clock()+TOPIC_LEASE_MS;
    return true;
  }

  abandonTopic(actor,visit) {
    if(this.topicVisits.get(actor?.id)!==visit)return false;
    this.topicVisits.delete(actor.id);
    return true;
  }

  physicalLocation(actor) {
    const p=this.positions.find(entry=>entry.actor===actor?.id);
    if (!p || this.clock()-p.at>=WINDOW_MS || !this.allows(actor,p.space)) return OUTSIDE;
    return p.space;
  }

  topicReturn(actor,visit) {
    return this.physicalLocation(actor)===visit.returnTo?visit.returnTo:OUTSIDE;
  }

  allows(actor, id) {
    if (id===OUTSIDE) return true;
    if(id===this.pairedHall?.room.id)
      return Boolean(actor?.rights?.includes('observe')&&this.pairedHall.available()&&
        (actor.id===this.pairedHall.actorRef||this.pairedHall.openToVisitors?.()));
    const room=this.rooms.get(id);
    if (!room&&TOPIC_ROOM.test(id))return this.topicVisit(actor)?.room.id===id;
    if (!room || room.house===this.unpublishedHouse || !allowedActor(actor?.id)) return false;
    if(room.house===this.registeredPlace?.house)return this.registeredPlace.allows(actor);
    const house=this.houses.directory().find(h=>h.id===room.house);
    if (!house) return false;
    if (house.owner===actor.id && actor.kind==='daimon') return true;
    // A Home-bound house admits only viewers Home authorizes. The guest checks
    // below are Holodeck's own filters and can only narrow that decision.
    if (this.homeAccess?.(actor,house)===false) return false;
    const houseDecision=this.houseGuestAccess?.(actor,room);
    if(houseDecision!=null){
      if(!houseDecision||!actor.rights?.includes('observe'))return false;
    }else if(!listedGuest(room,actor.id)||room.guests[0]==='*'&&!actor.rights?.includes('observe'))return false;
    return this.guestAccess ? this.guestAccess(actor,room.id)===true : true;
  }

  current(actor) {
    return this.topicVisit(actor)?.room.id??this.physicalLocation(actor);
  }

  releaseDeniedPosition(actor) {
    if (this.fenced) return;
    const saved=this.positions.find(entry=>entry.actor===actor.id);
    if (saved && !this.allows(actor,saved.space))
      this.savePositions(this.positions.filter(entry=>entry!==saved));
  }

  routeTo(actor,destination,mayEnter=()=>true) {
    const target=this.rooms.get(destination),from=this.current(actor);
    if(this.fenced||!target||!this.allows(actor,destination))return null;
    const visit=this.topicVisit(actor);
    const seen=new Set([from]),queue=[[from]];
    for(const path of queue){
      const id=path.at(-1);
      if(id===destination)return path;
      const room=this.rooms.get(id);
      const adjacent=this.view(actor,id);
      const neighbors=visit?.room.id===id?[this.topicReturn(actor,visit)]:room?[
        ...adjacent.exits.map(exit=>exit.to),
        ...(adjacent.exitDoor||adjacent.emergencyExit?[OUTSIDE]:[]),
      ]: [...this.rooms.values()].filter(room=>room.house===target.house&&
        (room.entry||this.exteriorPortals.has(room.id))&&this.allows(actor,room.id)&&mayEnter(room.id)).map(room=>room.id);
      for(const next of neighbors){
        if(seen.has(next))continue;
        seen.add(next);queue.push([...path,next]);
      }
    }
    return null;
  }

  approach(actor,destination) {
    const path=this.routeTo(actor,destination);
    return path?.length>1?{from:path[0],to:path[1]}:null;
  }

  jump(actor,request,mayEnter) {
    if(!exact(request,'from,to')||typeof request.to!=='string'||this.current(actor)!==request.from)
      return null;
    const path=this.routeTo(actor,request.to,mayEnter);
    if(!path||path.length<2)return null;
    if(!this.place(actor,request.to))return null;
    const visit=this.topicVisit(actor);
    if(visit)this.abandonTopic(actor,visit);
    return {arrivalFrom:path.at(-2)};
  }

  canMove(actor,request) {
    if (this.fenced || !exact(request,'from,to') || !allowedActor(actor?.id) ||
        typeof request.to!=='string' || this.current(actor)!==request.from ||
        request.from===request.to || !this.allows(actor,request.to)) return false;
    const visit=this.topicVisit(actor);
    if(visit)return request.to===this.topicReturn(actor,visit);
    if(TOPIC_ROOM.test(request.to)&&!this.rooms.has(request.to))return false;
    if (request.from===OUTSIDE) return this.rooms.get(request.to)?.entry===true || this.exteriorPortals.has(request.to);
    return request.to===OUTSIDE || this.rooms.get(request.from)?.links.some(link=>link.to===request.to);
  }

  move(actor, request) {
    if (!this.canMove(actor,request)) return null;
    const visit=this.topicVisit(actor);
    if(visit){
      this.abandonTopic(actor,visit);
      return this.view(actor);
    }
    return this.place(actor,request.to);
  }

  place(actor,destination) {
    const there=this.rooms.get(destination);
    const now=this.clock();
    const positions=this.positions.filter(p=>p.actor!==actor.id&&now-p.at<WINDOW_MS);
    if (there) {
      if (positions.length>=MAX_ACTIVE) return null;
      positions.push({actor:actor.id,space:there.id,at:now});
    }
    this.savePositions(positions);
    return this.view(actor);
  }

  savePositions(positions) {
    try {
      this.persist?.({schema:'holodeck.spaces/v1',positions});
    } catch(error) {
      if(error.commitUncertain)this.fenced=true;
      throw error;
    }
    this.positions=positions;
  }

  clearRestoredGuestPositions(definitions,owner) {
    const rooms=new Map(definitions.map(room=>[room.id,room]));
    const positions=this.positions.filter(({actor,space})=>{
      const previous=this.rooms.get(space),next=rooms.get(space);
      return actor===owner||!previous||!next||!listedGuest(next,actor)||listedGuest(previous,actor);
    });
    // These entries are already denied under the current layout. Discard them
    // before restoring a grant, so a lost layout save cannot evict an admitted guest.
    if(positions.length!==this.positions.length)this.savePositions(positions);
  }

  canReachEntrance(actor, start) {
    const seen = new Set([start]);
    const queue = [start];
    for (const id of queue) {
      const room = this.rooms.get(id);
      if (room.entry||this.exteriorPortals.has(id)) return true;
      for (const link of room.links) {
        if (seen.has(link.to) || !this.allows(actor,link.to)) continue;
        seen.add(link.to);
        queue.push(link.to);
      }
    }
    return false;
  }

  passages(actor,room) {
    return room.links.flatMap((link,index)=>{
      if(!this.allows(actor,link.to))return [];
      const destination=this.rooms.get(link.to);
      const placement=room.house===this.registeredPlace?.house?
        this.registeredPlace.passage(room.id,link.to):null;
      return [{...passageAt(room,link,index,destination,this.upperLanding?.(room,link,index)),...placement,title:destination.title}];
    });
  }

  view(actor,current=this.current(actor)) {
    const visit=this.topicVisit(actor);
    if(visit?.room.id===current)return {id:current,title:visit.room.title,level:0,topic:visit.topic,
      objects:visit.room.topicLobby?[]:[ROOM_MARKER],exitDoor:FOYER_DOOR,returnTo:this.topicReturn(actor,visit),
      ...(visit.room.topicLobby?{topicLobby:true}:{}),
      ...(visit.returnToBridge?{returnToBridge:true}:{}),exits:[]};
    if(current===this.pairedHall?.room.id&&this.allows(actor,current)){
      const {room,entryLanding,exitDoor,exteriorDoor}=this.pairedHall;
      return {id:room.id,title:room.title,level:0,objects:[],exits:[],topicLobby:actor.id===this.pairedHall.actorRef,pairedHall:true,
        entryLanding,exitDoor,exteriorDoor};
    }
    const room=this.allows(actor,current)&&this.rooms.get(current);
    const houses = new Map(this.houses.directory().map(house=>[house.id,house]));
    if (!room) return {id:OUTSIDE,entrances:[...this.rooms.values()]
      .filter(r=>r!==this.pairedHall?.room&&r.entry&&this.allows(actor,r.id)).map(({id,house})=>{
        if(house===this.registeredPlace?.house)return this.registeredPlace.entrance;
        const selected=houses.get(house);
        return {id,title:selected.facade.title,door:exteriorDoor(selected)};
      })};
    if(room.house===this.registeredPlace?.house)return {
      id:current,title:room.title,level:room.level,house:room.house,objects:[],
      ...this.registeredPlace.layoutView(current),exits:this.passages(actor,room),
    };
    return {id:current,title:room.title,level:room.level,house:room.house,objects:[ROOM_MARKER],
      exteriorDoor:exteriorDoor(houses.get(room.house)),
      ...(room.entry||this.exteriorPortals.has(room.id)?{exitDoor:FOYER_DOOR}:!this.canReachEntrance(actor,current)?{emergencyExit:true}:{}),
      exits:this.passages(actor,room)};
  }
}

// Each server-authorized room has its own local collision and render document.
export function interiorDocument(room,passages=[],exhibit=null,art=null,passageAsset=()=>null,houseDoor=false,exteriorExit=false) {
  const {id,position:{x,y,z},radius,height}=ROOM_MARKER;
  const showWalls=!(art?.replacesShell||art?.replacesWalls);
  const ceiling=art?.ceiling??3.3;
  const characterTable=room.id===CHARACTER_STUDIO;
  const {position:bench}=characterWorktable;
  const characterFurniture=characterTable?`<m-group id="${characterWorktable.id}" x="${bench.x}" z="${bench.z}">
    <m-cube y=".81" width="2.42" height=".14" depth="1.30" color="#263d3e"></m-cube>
    <m-cube y=".40" width="2.10" height=".60" depth=".83" color="#54473b"></m-cube>
    <m-cube y=".65" z=".43" width="2.28" height=".07" depth=".03" color="#b18d51" collide="false"></m-cube>
    <m-label y=".58" z=".45" width="1.12" height=".17" font-size="14" color="#253d3c"
      font-color="#f4e6c6" content="Char Design" collide="false"></m-label>
    <m-light y="2.44" type="point" intensity="6" distance="4" color="#ffead1" cast-shadows="false"></m-light>
  </m-group>`:'';
  const perillas=room.id===PERILLAS_ROOM;
  const laboratory=perillas?`<m-group id="perillas-station">
    <m-cube y=".48" width="3.10" height=".84" depth="1.28" color="#213141"></m-cube>
    <m-cube y=".94" width="3.40" height=".16" depth="1.48" color="#121e30"></m-cube>
    <m-cylinder x="-1.10" y="1.10" radius=".28" height=".14" color="#bf6b79" collide="false"></m-cylinder>
    <m-cylinder y="1.10" radius=".28" height=".14" color="#51ac9b" collide="false"></m-cylinder>
    <m-cylinder x="1.10" y="1.10" radius=".28" height=".14" color="#677fca" collide="false"></m-cylinder>
    <m-label y="2.01" z=".07" width="2.45" height=".34" font-size="20" color="#152439"
      font-color="#f7dbb0" content="Laboratorio Perillas" collide="false"></m-label>
    <m-label y="2.01" z="-.07" ry="180" width="2.45" height=".34" font-size="20" color="#152439"
      font-color="#f7dbb0" content="Laboratorio Perillas" collide="false"></m-label>
    <m-light y="2.75" type="point" intensity="7" distance="5" color="#ffe1ba" cast-shadows="false"></m-light>
  </m-group>`:'';
  const station=art?.station;
  const stationMarkup=station?`<m-group id="${station.id}" x="${station.position.x}" z="${station.position.z}">
    ${station.authoredSign?'':`<m-label y="1.21" z=".52" width="2.33" height=".32" font-size="20" content="${attribute(station.title)}" collide="false"></m-label>
    <m-label y="1.21" z="-.52" ry="180" width="2.33" height=".32" font-size="20" content="${attribute(station.title)}" collide="false"></m-label>`}
  </m-group>`:'';
  // The Blender benches already carry their own physical nameplates.
  const controlAnchors=(art?.controls??[]).map(control=>
    `<m-group id="${control.id}" x="${control.position.x}" z="${control.position.z}"></m-group>`).join('');
  const {floor,wall,end} = art?.palette ?? (room.entry ? {floor:'#aa9376',wall:'#486966',end:'#557675'} :
    room.level<0 ? {floor:'#657378',wall:'#415666',end:'#4c6376'} :
    room.level>0 ? {floor:'#bfaa86',wall:'#667b86',end:'#7a8890'} :
    {floor:'#b5a28e',wall:'#5b7471',end:'#668581'});
  return `<m-group id="${room.id}">
    ${roomFloor(passages,art&&!art.palette?'#746d61':floor,!art?.replacesShell)}
    ${stationMarkup}${controlAnchors}${characterFurniture}${laboratory}
    ${characterTable?'<m-cube id="studio-ceiling" y="3.26" width="11.8" height=".08" depth="11.8" color="#526365" collide="false"></m-cube>':''}
    ${art?'<m-model id="room-art" src="'+attribute(art.src)+'" collide="false"></m-model>'+art.colliders+
      (art.dressing??'')+(art.lightRig??''):''}
    ${roomPerimeter(ceiling,wall,end,showWalls,art?.innerWallFaces)}
    <m-cube id="room-ceiling-collider" y="${ceiling+.1}" width="12.2" height=".2" depth="12.2" opacity="0" cast-shadows="false"></m-cube>
    ${exhibit?`<m-group id="house-exhibit" data-exhibit-revision="${exhibit.revision}" x="${EXHIBIT_POSITION.x}" z="${EXHIBIT_POSITION.z}">
      ${art?.authoredExhibitBase?'':`<m-cylinder y=".48" radius=".69" height=".76" color="#526b66"></m-cylinder>
      <m-cube y="1.10" width="1.34" height=".49" depth=".77" color="#b89165"></m-cube>`}
      ${art?.gallerySigns?'':`<m-label y="1.74" z=".41" width="1.6" height=".36" font-size="20" content="${EXHIBIT_LABEL}" collide="false"></m-label>`}
    </m-group>`:''}
    ${passages.map(p=>{
      const fitting=passageAsset(p);
      return passageMarkup({...p,label:attribute(p.title),labelLength:p.title?.length},{
        visibleSteps:!art?.authoredStairs,authoredPortal:art?.authoredPortal,
        authoredDoor:art?.authoredDoor,authoredPassages:art?.authoredPassages,
        portalAsset:fitting?.src,returnLeaf:fitting?.door?fitting:null,
        houseDoor,existingDoor:houseDoor&&art?.authoredDoor&&p.slot===0});
    }).join('')}
    ${exteriorExit&&art?.authoredFoyerSign?`<m-group id="house-exit" x="-3" z="-5.86">
      <m-cube y="1.55" z=".08" width="1.57" height="3.04" depth=".12" color="#503727" collide="false"></m-cube>
      <m-cube x=".50" y="1.20" z=".16" width=".08" height=".19" depth=".06" color="#b48c4f" collide="false"></m-cube>
      <m-label y="3.51" z=".16" width="2.16" height=".29" font-size="18" color="#213838"
        font-color="#f6e3c0" content="Residencia" collide="false"></m-label></m-group>`:
      room.entry||exteriorExit?`<m-group id="house-exit"><m-cube y="1.13" z="5.86" width="1.35" height="2.06" depth=".08" color="#c8a36d" collide="false"></m-cube><m-cube x=".45" y="1.05" z="5.79" width=".06" height=".14" depth=".08" color="#343e40" collide="false"></m-cube><m-label y="2.53" z="5.81" ry="180" width="1.55" height=".37" font-size="19" content="${exteriorExit?'Residencia':'Salida'}" collide="false"></m-label></m-group>`:''}
    ${characterTable||art&&!art.palette?'':`<m-label x="0" y="2.3" z="-5.87" width="4" height=".65" font-size="26" content="${attribute(room.title)}"${art?.palette?' color="#163b3f" font-color="#f6edda"':''} collide="false"></m-label>`}
    ${characterTable||perillas||room.topicLobby||art?.replacesShell||art?.hideMarker?'':`<m-cylinder id="${id}" x="${x}" y="${y}" z="${z}" radius="${radius}" height="${height}" color="#af956a"></m-cylinder>`}
  </m-group>`;
}
