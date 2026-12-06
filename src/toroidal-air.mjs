// Linear-light horizon radiance shared by the sky, terrain and water.
// Low-altitude sun warms the air without tinting the entire sky orange.
export const toroidalAirColor = `
vec3 toroidalAir(float facing, float daylight) {
  float radial = clamp(facing,0.0,1.0);
  float square = radial*radial;
  float forward = square*square*radial;
  vec3 warm = mix(vec3(.98,.47,.24),vec3(.86,.69,.50),smoothstep(.28,.88,daylight));
  vec3 air = mix(vec3(.46,.57,.70),warm,forward*.72);
  return mix(vec3(.016,.024,.054),air,daylight);
}
`;

// The camera sky and the water use the same world-space equirectangular
// coordinates, seam and night visibility.
export const toroidalCosmosColor = `
vec3 toroidalCosmos(sampler2D panorama, vec3 direction, mat3 equatorial) {
  vec3 eq=equatorial*direction;
  // ICRS to Galactic, with Galactic centre in the middle of ESO eso0932a.
  vec3 gal=vec3(dot(eq,vec3(-.05487556,-.87343709,-.48383502)),
    dot(eq,vec3(.49410943,-.44482963,.74698224)),
    dot(eq,vec3(-.86766615,-.19807637,.45598378)));
  vec2 uv=vec2(fract(.5-atan(gal.y,gal.x)/6.2831853),.5+asin(clamp(gal.z,-1.0,1.0))/3.1415927);
  return texture2D(panorama,uv).rgb;
}

float toroidalCosmosNightWeight(float daylight) {
  return 1.0-smoothstep(.21,.85,daylight);
}

float toroidalStarlight(float luminance) {
  return smoothstep(.10,.32,luminance);
}

// A longer path through the air softens the low Galactic band. Both
// views reuse their existing atmospheric colour where the atlas recedes.
const float toroidalCosmosAirShare = .31;

float toroidalCosmosHorizonAir(float elevation, float nightDepth) {
  return (1.0-smoothstep(.045,.38,elevation))*nightDepth;
}

vec3 toroidalCosmosRadiance(vec3 atlas, float luminance, float nightDepth, float horizonAir) {
  // Grade the diffuse band while preserving stellar cores, then attenuate
  // all celestial light by the same angular air path.
  float diffuseGain=.51+.14/(1.0+luminance/.05);
  float gain=mix(diffuseGain,1.0,toroidalStarlight(luminance));
  vec3 extinction=1.0-vec3(.035,.095,.22)*horizonAir;
  return atlas*mix(1.0,gain,nightDepth)*extinction;
}

float toroidalCosmosWindow(float elevation, float daylight) {
  return mix(.98,.27,smoothstep(.15,.82,daylight))*smoothstep(-.025,.16,elevation);
}
`;
