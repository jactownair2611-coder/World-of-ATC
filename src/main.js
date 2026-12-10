import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { AirportOperations, FLIGHT_STATES } from "./operations.js";

// WORLD OF ATC — playable foundation, version 0.1
const viewport = document.querySelector("#viewport");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bb5c2);
scene.fog = new THREE.Fog(0x9bb5c2, 170, 520);
const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 1200);
camera.position.set(105, 105, 145);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
viewport.appendChild(renderer.domElement);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 0, 0);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI * .47;
controls.minDistance = 65;
controls.maxDistance = 270;

scene.add(new THREE.HemisphereLight(0xdceeff, 0x52634f, 2.0));
const sun = new THREE.DirectionalLight(0xffedcf, 2.4);
sun.position.set(-90, 150, 80); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -180; sun.shadow.camera.right = 180;
sun.shadow.camera.top = 180; sun.shadow.camera.bottom = -180;
scene.add(sun);

const mat = (color, roughness=.85) => new THREE.MeshStandardMaterial({ color, roughness });
const grass = mat(0x56734f), concrete = mat(0x777e80), asphalt = mat(0x343b40);
const line = mat(0xe8e5d5), terminalMat = mat(0xd1c9b6), glass = new THREE.MeshStandardMaterial({color:0x31596a,metalness:.35,roughness:.25});
const yellow = mat(0xe6b94e), white = mat(0xe8e9e4);
function box(w,h,d,material,x,y,z,group=scene,round=false){
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
  mesh.position.set(x,y,z); mesh.castShadow=true; mesh.receiveShadow=true; group.add(mesh); return mesh;
}
function ground(w,d,material,x=0,z=0){
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),material);m.rotation.x=-Math.PI/2;m.position.set(x,-.12,z);m.receiveShadow=true;scene.add(m);return m;
}
ground(440,390,grass);
ground(310,58,concrete,0,-30);
ground(280,22,asphalt,0,-31);
for(let x=-130;x<140;x+=18) box(10,.06,.35,line,x,.02,-31);
box(280,.08,.5,line,0,.03,-20);
box(280,.08,.5,line,0,.03,-42);
for(let z=-38;z<=-24;z+=3) box(1.2,.07,1.1,white,0,.04,z);

// Taxiway spine, apron, runway markings and stand lead-ins.
ground(250,62,concrete,0,30);
ground(245,12,asphalt,0,28);
for(let x=-115;x<=115;x+=12) box(5,.07,.35,yellow,x,.05,28);
ground(125,62,concrete,0,76);
for(let i=0;i<5;i++){
 const x=-46+i*23;
 box(18,.08,1.1,yellow,x,.08,54);
 box(1.2,.08,18,line,x,.08,64);
 box(1,.08,12,yellow,x,.08,73);
}

// Curved-roof terminal made from a long body, glazed concourse and rounded roof sections.
const terminal = new THREE.Group(); scene.add(terminal);
box(128,10,22,terminalMat,0,5,104,terminal);
box(130,5,2,glass,0,5,92.5,terminal);
box(130,5,2,glass,0,5,115.5,terminal);
const roof = new THREE.Mesh(new THREE.CylinderGeometry(10,10,128,32,1,true,0,Math.PI),mat(0x89949a));
roof.rotation.z=Math.PI/2; roof.rotation.y=Math.PI/2; roof.position.set(0,11,104); roof.scale.set(1,.7,1); terminal.add(roof);
for(let i=0;i<9;i++){const x=-58+i*14.5;box(1,8,.35,white,x,4.2,91.2,terminal);}
for(let x=-48;x<=48;x+=24){
 box(2.5,7,3,mat(0xb9c4c4),x,3.5,88,terminal);
}
box(18,3,13,mat(0x6b777c),-48,12,104,terminal);
box(18,3,13,mat(0x6b777c),48,12,104,terminal);

// Control tower with tapered shaft and panoramic cab.
const tower = new THREE.Group();scene.add(tower);
const shaft=new THREE.Mesh(new THREE.CylinderGeometry(3.2,5,34,8),mat(0xbec4c0));shaft.position.set(-82,17,83);shaft.castShadow=true;tower.add(shaft);
const cab=new THREE.Mesh(new THREE.CylinderGeometry(8,7,5,8),glass);cab.position.set(-82,36,83);cab.castShadow=true;tower.add(cab);
const cabRoof=new THREE.Mesh(new THREE.CylinderGeometry(7,8,1.5,8),mat(0x35434a));cabRoof.position.set(-82,39,83);tower.add(cabRoof);

// Airport access road and landscaped island.
ground(220,8,asphalt,0,132);
for(let x=-105;x<110;x+=12) box(5,.04,.2,yellow,x,.02,132);
for(let i=0;i<42;i++){
 const x=-185+(i%14)*28, z= -130+Math.floor(i/14)*118;
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.5,.8,5,7),mat(0x66503a));trunk.position.set(x,2.5,z);scene.add(trunk);
 const crown=new THREE.Mesh(new THREE.SphereGeometry(3.8,9,7),mat(i%3===0?0x365c42:0x416b49));crown.position.set(x,6,z);crown.castShadow=true;scene.add(crown);
}

// Tiny apron service equipment, parking stand markers and lamps.
for(let i=0;i<5;i++){
 const x=-46+i*23;
 const lamp=new THREE.Group();scene.add(lamp);
 box(.25,7,.25,mat(0x414a4e),x,3.5,46,lamp);
 const bulb=new THREE.Mesh(new THREE.SphereGeometry(.65,8,8),new THREE.MeshBasicMaterial({color:0xffe6a1}));bulb.position.set(x,7,46);scene.add(bulb);
}
function makePlane(color=0xe9ecec){
 const g=new THREE.Group();const body=mat(color,.42), dark=mat(0x28333c,.35);
 const fus=new THREE.Mesh(new THREE.CylinderGeometry(1.25,1.45,22,12),body);fus.rotation.x=Math.PI/2;fus.position.y=3;fus.castShadow=true;g.add(fus);
 const nose=new THREE.Mesh(new THREE.SphereGeometry(1.25,12,8),body);nose.scale.set(1,1,1.6);nose.position.set(0,3,-11);g.add(nose);
 const wing=new THREE.Mesh(new THREE.BoxGeometry(34,.45,5.2),body);wing.position.set(0,3.2,-1);wing.castShadow=true;g.add(wing);
 const tail=new THREE.Mesh(new THREE.BoxGeometry(12,.35,3),body);tail.position.set(0,4.3,8);g.add(tail);
 const fin=new THREE.Mesh(new THREE.BoxGeometry(.5,5,3.6),body);fin.position.set(0,5.3,8.5);g.add(fin);
 for(const x of [-7,7]){const engine=new THREE.Mesh(new THREE.CylinderGeometry(1.25,1.25,3.5,12),dark);engine.rotation.x=Math.PI/2;engine.position.set(x,2.4,-1);g.add(engine);}
 for(const x of [-4,4]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.3,10),dark);wheel.rotation.z=Math.PI/2;wheel.position.set(x,1.2,7);g.add(wheel);}
 g.userData.bodyMaterial=body;return g;
}
const $=id=>document.getElementById(id);
function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2300);}
const operations=new AirportOperations({onEvent:event=>{if(event.type==="state-change"||event.type==="arrival-created")toast(event.message);}});
const planeVisuals=new Map();
let selectedFlightId=null;
const stateLabels={
 [FLIGHT_STATES.APPROACHING]:"APPROACH QUEUE",[FLIGHT_STATES.LANDING]:"LANDING",
 [FLIGHT_STATES.TAXI_TO_STAND]:"TAXI TO STAND",[FLIGHT_STATES.PARKED_IDLE]:"PARKED · IDLE",
 [FLIGHT_STATES.SERVICING]:"TURNAROUND",[FLIGHT_STATES.READY_FOR_PUSHBACK]:"READY FOR PUSHBACK",
 [FLIGHT_STATES.PUSHBACK_AND_TAXI]:"PUSHBACK / TAXI",[FLIGHT_STATES.TAKEOFF]:"TAKEOFF",
 [FLIGHT_STATES.COMPLETE]:"COMPLETE"
};
function renderFlights(){
 const list=$("flight-list");list.innerHTML="";
 const active=operations.flights.filter(f=>f.state!==FLIGHT_STATES.COMPLETE);
 if(!active.length){list.innerHTML='<p class="empty-state">No active flights. Request an arrival to begin operations.</p>';return;}
 for(const f of active){
  const row=document.createElement("div");row.className="flight-row"+(f.id===selectedFlightId?" selected":"");
  const stand=f.state===FLIGHT_STATES.APPROACHING?"STAND PENDING":"STAND "+f.stand.id;
  row.innerHTML='<div><b>'+f.callsign+'</b><small>'+f.aircraft+' · CLASS '+f.aircraftClass+' · '+stand+'</small></div><span class="flight-state">'+stateLabels[f.state]+'</span>';
  row.addEventListener("click",()=>{selectedFlightId=f.id;renderFlights();updateActions();});list.appendChild(row);
 }
}
function selectedFlight(){return operations.getFlight(selectedFlightId);}
function updateActions(){
 const f=selectedFlight();
 $("clear-landing-button").disabled=!f||f.state!==FLIGHT_STATES.APPROACHING||operations.runwayOwner!==null;
 $("service-button").disabled=!f||f.state!==FLIGHT_STATES.PARKED_IDLE;
 $("depart-button").disabled=!f||f.state!==FLIGHT_STATES.READY_FOR_PUSHBACK;
 const detail=$("flight-detail");
 if(!f){detail.textContent="Select a flight to inspect its operation.";return;}
 if(f.state===FLIGHT_STATES.SERVICING){
  const tasks=[...f.activeTasks.map(t=>t.label),...f.phaseTasks.filter(t=>!t.started&&!t.done).map(t=>"Waiting: "+t.label)];
  detail.textContent="TURNAROUND "+Math.floor(f.serviceElapsed)+"s / "+f.turnaroundLimit+"s · "+(tasks.join(" · ")||"Finishing phase");
 }else detail.textContent=f.callsign+" · "+f.aircraft+" · "+stateLabels[f.state]+" · "+f.stand.id;
}
function createPlaneVisual(f){
 const plane=makePlane([0xe9ecec,0xd9e8ee,0xe4d7c1,0xdde5dc,0xe7e2d8][f.id%5]);
 plane.position.set(-105,14,-31);plane.rotation.y=Math.PI/2;scene.add(plane);planeVisuals.set(f.id,plane);return plane;
}
function spawnArrival(){
 const result=operations.createArrival();
 if(!result.ok){toast(result.reason);return;}
 const f=result.flight;createPlaneVisual(f);selectedFlightId=f.id;renderFlights();updateActions();
}
function clearLanding(){
 const f=selectedFlight();if(!f)return;
 const result=operations.clearToLand(f.id);if(!result.ok)toast(result.reason);
 renderFlights();updateActions();
}
function startService(){
 const f=selectedFlight();if(!f)return;
 const result=operations.startTurnaround(f.id);if(!result.ok)toast(result.reason);
 renderFlights();updateActions();
}
function clearDeparture(){
 const f=selectedFlight();if(!f)return;
 const result=operations.clearForPushback(f.id);if(!result.ok)toast(result.reason);
 renderFlights();updateActions();
}
$("arrival-button").addEventListener("click",spawnArrival);
$("clear-landing-button").addEventListener("click",clearLanding);
$("service-button").addEventListener("click",startService);
$("depart-button").addEventListener("click",clearDeparture);
$("start-button").addEventListener("click",()=>{$("main-menu").classList.add("hidden");$("game-ui").classList.remove("hidden");controls.target.set(0,0,25);camera.position.set(145,125,165);toast("Welcome to Kingston. Tower is yours.");});
$("menu-button").addEventListener("click",()=>{$("game-ui").classList.add("hidden");$("main-menu").classList.remove("hidden");});

const clockStart=Date.now();
let uiRefresh=0;
function updatePlaneVisuals(){
 for(const f of operations.flights){
  const plane=planeVisuals.get(f.id);if(!plane)continue;
  if(f.state===FLIGHT_STATES.APPROACHING){plane.position.set(-105,14,-31);plane.rotation.y=Math.PI/2;}
  else if(f.state===FLIGHT_STATES.LANDING){plane.position.set(-105*(1-f.progress),8*(1-f.progress),-31);plane.rotation.y=Math.PI/2;}
  else if(f.state===FLIGHT_STATES.TAXI_TO_STAND||f.state===FLIGHT_STATES.PARKED_IDLE||f.state===FLIGHT_STATES.SERVICING||f.state===FLIGHT_STATES.READY_FOR_PUSHBACK||f.state===FLIGHT_STATES.PUSHBACK_AND_TAXI){
   if(f.position)plane.position.set(f.position.x,0,f.position.z);
   const route=f.state===FLIGHT_STATES.PUSHBACK_AND_TAXI?[...f.route].reverse():f.route;
   const next=route[Math.min(f.routeIndex,route.length-1)];
   if(next&&f.position){const dx=next.x-f.position.x,dz=next.z-f.position.z;if(Math.hypot(dx,dz)>.1)plane.rotation.y=Math.atan2(-dx,-dz);}
  }
  else if(f.state===FLIGHT_STATES.TAKEOFF){plane.position.set(0,2+f.progress*22,4-f.progress*115);plane.rotation.y=Math.PI;}
  else if(f.state===FLIGHT_STATES.COMPLETE){scene.remove(plane);planeVisuals.delete(f.id);}
 }
}
let last=performance.now();
function animate(now){
 requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.05);last=now;
 operations.tick(dt);updatePlaneVisuals();controls.update();
 const minutes=Math.floor((Date.now()-clockStart)/12000),hh=String(12+Math.floor(minutes/60)%12).padStart(2,"0"),mm=String(minutes%60).padStart(2,"0");
 $("clock").textContent=hh+":"+mm;
 uiRefresh+=dt;if(uiRefresh>.35){uiRefresh=0;renderFlights();updateActions();$("money").textContent=operations.money.toLocaleString();}
 renderer.render(scene,camera);
}
requestAnimationFrame(animate);
addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
