// Stable room identifiers shared by the world and its character review.
export const ATELIER_FOYER = 'compaii-vestibulo';
export const CHARACTER_STUDIO = 'compaii-character-studio';

export const PERILLAS_ROOM = 'compaii-perillas';

export function withPerillasRoom(rooms,house){
  const foyer=rooms.find(room=>room.id===ATELIER_FOYER&&room.house===house);
  if(!foyer)return rooms;
  if(rooms.some(room=>room.id===PERILLAS_ROOM)||foyer.links.length>=6)
    throw Error('Select an available bridge door for the Perillas room');
  const door=to=>({kind:'door',to});
  return [...rooms.map(room=>room===foyer?{...room,links:[...room.links,door(PERILLAS_ROOM)]}:room),
    {id:PERILLAS_ROOM,house,title:'Perillas',level:foyer.level,entry:false,guests:foyer.guests,
      links:[door(foyer.id)]}];
}

export function residenceHallGuests(foyer,matter,lab){
  const guests=[...new Set([foyer,matter,lab].flatMap(room=>room?.guests??[]))];
  return guests.includes('*')?['*']:guests;
}

export function houseReviewRooms(rooms, house, matterId, labId, perillas) {
  const otherHouses = rooms.filter(room => room.house && room.house !== house);
  const find = id => rooms.find(room => room.id === id && room.house === house);
  const foyer = find(ATELIER_FOYER);
  const matter = find(matterId);
  const lab = find(labId);
  if (!matter) throw Error('The toroidal world requires the Matter room in CompAII’s house');
  // Other toroidal receivers can still select the original single-room edition.
  if (!foyer || !lab || matter===foyer || matter===lab) return [{...matter, entry:true, links:[]}, ...otherHouses];

  const chambers = [
    {...matter, title:'Materializador de Materia'},
    {...lab, title:'Harmonic Lab'},
    {...matter, id:CHARACTER_STUDIO, title:'Taller de personajes'},
  ];
  if(perillas){
    if(find(PERILLAS_ROOM))throw Error('The Perillas chamber already exists');
    chambers.push({id:PERILLAS_ROOM,house,title:'Perillas',guests:residenceHallGuests(foyer,matter,lab)});
  }
  return [...chambers.map(room=>({...room,entry:false,level:foyer.level,links:[]})),...otherHouses];
}

export const characterWorktable=Object.freeze({
  id:'character-worktable', kind:'fixture', widget:'character-review', iconRole:'character', title:'Estación de Char Design', revision:1,
  position:Object.freeze({x:0,y:.88,z:0}),
});
