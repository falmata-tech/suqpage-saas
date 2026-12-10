import assert from 'node:assert/strict';
import {test} from 'node:test';
import {SCALE_DEMO_BUSINESSES, STANDALONE_DEMO_LOCATIONS} from '../lib/scale-demo-seed';
import {SEEDED_MARKETPLACE_PROFILES} from '../lib/marketplace-seed';
import {findKnownPlaceByName} from '../lib/place-catalog';
import {mapClusterIndex, mapClusterMarkers, normalizeNativeMapZoom, type MapClusterBounds} from '../lib/map/map-clustering';
import {demoShowroomAbout} from '../lib/demo-showroom-stories';
const world: MapClusterBounds = [-180,-85,180,85];
const entries = Object.entries(SEEDED_MARKETPLACE_PROFILES);
const index = mapClusterIndex(entries.map(([,profile],i)=>({id:i+1,...profile})));

test('six isolated catalog towns retain location-neutral identities and distinct canonical anchors',()=>{
  assert.equal(Object.keys(STANDALONE_DEMO_LOCATIONS).length,6);
  assert.equal(new Set(Object.values(STANDALONE_DEMO_LOCATIONS).map(p=>p.city)).size,6);
  for(const [handle,location] of Object.entries(STANDALONE_DEMO_LOCATIONS)){
    const business=SCALE_DEMO_BUSINESSES.find(b=>b.handle===handle)!;
    assert.ok(business,handle);
    assert.doesNotMatch(JSON.stringify(business),/Addis|Finfinne/i);
    const place=findKnownPlaceByName(location.city,location.region);
    assert.ok(place,location.city);
    assert.equal(location.latitude,place.latitude);
    assert.equal(location.longitude,place.longitude);
    assert.deepEqual(SEEDED_MARKETPLACE_PROFILES[handle],business.profile);
    assert.equal(entries.filter(([,p])=>p.city===location.city).length,1,location.city+' has only this example');
    assert.ok(business.heroPath.includes(handle),'Existing media remains bound to the existing handle');
  }
});

test('regional zoom shows all six individual showrooms alongside dense groups; every ID survives zoom and return',()=>{
  const ids=entries.map((_,i)=>i+1);
  for(const zoom of [7,8,6,5,4,3,6,7]){
    const markers=mapClusterMarkers(index,world,zoom);
    assert.deepEqual(markers.flatMap(m=>m.ids).sort((a,b)=>a-b),ids);
    assert.ok(markers.some(m=>m.count>1),'Dense examples remain numbered groups');
    for(const handle of Object.keys(STANDALONE_DEMO_LOCATIONS)){
      const id=entries.findIndex(([h])=>h===handle)+1;
      const marker=markers.find(m=>m.ids.includes(id))!;
      if(zoom>=7){assert.equal(marker.kind,'shop',handle);assert.equal(marker.count,1);}
    }
  }
  assert.ok(mapClusterMarkers(index,world,3).some(m=>m.kind==='aggregate'));
  const shared=['demo-aster-device-workshop','demo-lume-solar-repair'].map(h=>SEEDED_MARKETPLACE_PROFILES[h]);
  assert.equal(shared[0].latitude,shared[1].latitude);
  assert.equal(shared[0].longitude,shared[1].longitude);
});

test('two isolated showroom frames merge only across their actual screen-width boundary, consistently on native',()=>{
  // Two towns one degree apart: at zoom 7 their 102px frames collide;
  // at 7.25 their centers are 108px apart, so they must remain separate.
  const pair=mapClusterIndex([{id:1,latitude:10,longitude:35},{id:2,latitude:10,longitude:36}]);
  for(const zoom of [6,7,7.25,8,7,6]){
    const distance=256*2**zoom/360;
    const markers=mapClusterMarkers(pair,world,zoom);
    assert.equal(markers.length,distance<102?1:2,'Screen separation '+distance+'px at '+zoom);
    assert.deepEqual(mapClusterMarkers(pair,world,normalizeNativeMapZoom(zoom-1)),markers);
  }
});

test('a lone showroom joins a nearby dense circle only while their visible footprints overlap',()=>{
  const mixed=mapClusterIndex([{id:1,latitude:10,longitude:35},{id:2,latitude:10,longitude:37},{id:3,latitude:10,longitude:37},{id:4,latitude:10,longitude:37}]);
  assert.equal(mapClusterMarkers(mixed,world,5).length,1,'45.5px separation collides with the 51+28px half-widths');
  const clear=mapClusterMarkers(mixed,world,6);
  assert.equal(clear.length,2,'91px separation leaves room for both frames');
  assert.equal(clear.find(m=>m.ids.includes(1))?.kind,'shop');
});

test('north/south towns respect the full named-marker height across fractional zoom',()=>{
  const pair=mapClusterIndex([{id:1,latitude:0,longitude:35},{id:2,latitude:1,longitude:35}]);
  for(const zoom of [7,7.25,7.1,8]){
    const sine=Math.sin(Math.PI/180);
    const distance=256*2**zoom*Math.log((1+sine)/(1-sine))/(4*Math.PI);
    assert.equal(mapClusterMarkers(pair,world,zoom).length,distance<106?1:2,'Vertical separation '+distance+'px');
  }
});

// Reviewed destinations are explicit here so the fixture and its test cannot
// agree on the same stale story-location assumption.
test('moved local and published About stories name their actual destination, never the former city',()=>{
  const destinations={
    'demo-muna-botanical-studio':'Asosa',
    'demo-liya-soap-kitchen':'Gode',
    'demo-sena-home-textiles':'Dessie',
    'demo-sora-workwear-studio':'Semera',
    'demo-biftu-leather-goods':'Jijiga',
    'demo-netsa-hygiene-products':"Mek'elē",
  };
  for(const [handle,city] of Object.entries(destinations))for(const roster of ['local','published'] as const){
    const about=demoShowroomAbout(handle,roster);
    assert.ok(about.includes(city),handle+' '+roster+' story names '+city);
    assert.doesNotMatch(about,/Addis Ababa|Finfinne/i);
    assert.equal(STANDALONE_DEMO_LOCATIONS[handle as keyof typeof STANDALONE_DEMO_LOCATIONS].city,city);
  }
});
