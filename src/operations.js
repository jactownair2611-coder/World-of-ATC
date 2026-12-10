import aircraftDatabase from "../data/aircraft.json" with { type: "json" };
import airportLayout from "../data/airport-kin.json" with { type: "json" };

export const FLIGHT_STATES = Object.freeze({
  APPROACHING:"APPROACHING", LANDING:"LANDING", TAXI_TO_STAND:"TAXI_TO_STAND",
  PARKED_IDLE:"PARKED_IDLE", SERVICING:"SERVICING", READY_FOR_PUSHBACK:"READY_FOR_PUSHBACK",
  PUSHBACK_AND_TAXI:"PUSHBACK_AND_TAXI", TAKEOFF:"TAKEOFF", COMPLETE:"COMPLETE"
});
const CLASS_RANK={A:1,B:2,C:3,D:4,E:5,F:6,G:7};
const TASK_PHASES=[
 [{id:"deboardPassengers",label:"Passenger deboarding",duration:5,vehicle:"bus"},{id:"unloadBaggage",label:"Baggage unloading",duration:6,vehicle:"beltLoader"}],
 [{id:"refuel",label:"Refueling",duration:7,vehicle:"fuelTruck"},{id:"catering",label:"Catering",duration:6,vehicle:"cateringTruck"},{id:"cleaning",label:"Cabin cleaning",duration:8,vehicle:"cleaningTruck"},{id:"technical",label:"Technical inspection",duration:5,vehicle:"technicalVan"}],
 [{id:"loadBaggage",label:"Baggage loading",duration:5,vehicle:"beltLoader"},{id:"boardPassengers",label:"Passenger boarding",duration:7,vehicle:"bus"}]
];
export class AirportOperations {
 constructor({onEvent=()=>{}}={}) {
  this.onEvent=onEvent;this.flights=[];this.nextFlightId=1;this.runwayOwner=null;
  this.nodeReservations=new Map();this.stands=airportLayout.stands.map(s=>({...s,occupiedBy:null}));
  this.vehicleCapacity={bus:3,beltLoader:2,fuelTruck:2,cateringTruck:2,cleaningTruck:2,technicalVan:1};
  this.vehicleBusy=Object.fromEntries(Object.keys(this.vehicleCapacity).map(k=>[k,new Set()]));
  this.money=2500;this.completedFlights=0;
 }
 emit(type,flight,message){this.onEvent({type,flight,message});}
 findStand(cls){return this.stands.find(s=>!s.occupiedBy&&CLASS_RANK[s.maxClass]>=CLASS_RANK[cls])||null;}
 createArrival(){
  if(this.flights.filter(f=>f.state!==FLIGHT_STATES.COMPLETE).length>=this.stands.length)return{ok:false,reason:"Airport stand capacity reached."};
  const aircraft=Object.entries(aircraftDatabase),entry=aircraft[(this.nextFlightId-1)%aircraft.length],aircraftId=entry[0],specs=entry[1];
  const stand=this.findStand(specs.class);if(!stand)return{ok:false,reason:"No compatible stand is currently available."};
  const f={id:this.nextFlightId++,callsign:specs.callsignPrefix+" "+(410+Math.floor(Math.random()*580)),aircraftId,aircraft:specs.name,aircraftClass:specs.class,specs,stand,state:FLIGHT_STATES.APPROACHING,stateElapsed:0,progress:0,route:[],routeIndex:0,servicePhase:-1,phaseTasks:[],activeTasks:[],completedTasks:[],serviceElapsed:0,turnaroundLimit:specs.turnaroundSeconds,late:false};
  this.flights.push(f);this.emit("arrival-created",f,f.callsign+" entered the approach queue.");return{ok:true,flight:f};
 }
 getFlight(id){return this.flights.find(f=>f.id===id)||null;}
 transition(f,next,message){
  const allowed={APPROACHING:["LANDING"],LANDING:["TAXI_TO_STAND"],TAXI_TO_STAND:["PARKED_IDLE"],PARKED_IDLE:["SERVICING"],SERVICING:["READY_FOR_PUSHBACK"],READY_FOR_PUSHBACK:["PUSHBACK_AND_TAXI"],PUSHBACK_AND_TAXI:["TAKEOFF"],TAKEOFF:["COMPLETE"],COMPLETE:[]};
  if(!allowed[f.state]?.includes(next))throw new Error("Invalid flight transition: "+f.state+" -> "+next);
  const old=f.state;f.state=next;f.stateElapsed=0;this.emit("state-change",f,message||old+" -> "+next);
 }
 clearToLand(id){
  const f=this.getFlight(id);if(!f||f.state!==FLIGHT_STATES.APPROACHING)return{ok:false,reason:"This flight is not awaiting landing clearance."};
  if(this.runwayOwner!==null)return{ok:false,reason:"Runway occupied. Landing clearance unavailable."};
  const stand=this.findStand(f.aircraftClass);if(!stand)return{ok:false,reason:"No compatible stand is currently available."};
  stand.occupiedBy=f.id;f.stand=stand;this.runwayOwner=f.id;this.transition(f,FLIGHT_STATES.LANDING,"Landing clearance issued; runway reserved.");return{ok:true};
 }
 startTurnaround(id){
  const f=this.getFlight(id);if(!f||f.state!==FLIGHT_STATES.PARKED_IDLE)return{ok:false,reason:"Aircraft must be parked before assigning ramp agents."};
  f.servicePhase=0;f.serviceElapsed=0;f.completedTasks=[];f.activeTasks=[];
  this.transition(f,FLIGHT_STATES.SERVICING,"Ramp crew assigned. Turnaround timer started.");this.startPhaseTasks(f);return{ok:true};
 }
 startPhaseTasks(f){f.phaseTasks=TASK_PHASES[f.servicePhase].map(t=>({...t,remaining:t.duration,started:false,done:false}));this.dispatchTasks(f);}
 dispatchTasks(f){
  for(const task of f.phaseTasks){if(task.started||task.done)continue;const pool=this.vehicleBusy[task.vehicle];if(pool.size>=this.vehicleCapacity[task.vehicle])continue;pool.add(f.id+":"+task.id);task.started=true;f.activeTasks.push(task);}
 }
 releaseTask(f,t){this.vehicleBusy[t.vehicle].delete(f.id+":"+t.id);t.done=true;f.completedTasks.push(t.id);f.activeTasks=f.activeTasks.filter(a=>a!==t);}
 clearForPushback(id){
  const f=this.getFlight(id);if(!f||f.state!==FLIGHT_STATES.READY_FOR_PUSHBACK)return{ok:false,reason:"Turnaround must be complete before pushback."};
  this.transition(f,FLIGHT_STATES.PUSHBACK_AND_TAXI,"Pushback tug attached; aircraft moving to the runway queue.");f.routeIndex=0;f.progress=0;return{ok:true};
 }
 tick(delta){
  const dt=Math.min(Math.max(delta,0),.1);
  for(const f of this.flights){f.stateElapsed+=dt;
   switch(f.state){
    case FLIGHT_STATES.LANDING:
     f.progress=Math.min(1,f.progress+dt/5);
     if(f.progress>=1){if(this.runwayOwner===f.id)this.runwayOwner=null;f.progress=0;f.route=[{id:"EXIT_A",x:0,z:4},{id:"TAXI_MAIN",x:0,z:28},{id:"APRON_ENTRY",x:0,z:45},{id:"STAND_"+f.stand.id,x:f.stand.x,z:f.stand.z}];f.routeIndex=0;f.position={x:0,z:-31};this.transition(f,FLIGHT_STATES.TAXI_TO_STAND,"Runway vacated. Taxi route assigned.");}
     break;
    case FLIGHT_STATES.TAXI_TO_STAND:this.advanceTaxi(f,dt,false);break;
    case FLIGHT_STATES.SERVICING:this.tickService(f,dt);break;
    case FLIGHT_STATES.PUSHBACK_AND_TAXI:this.advanceTaxi(f,dt,true);break;
    case FLIGHT_STATES.TAKEOFF:
     if(this.runwayOwner===null||this.runwayOwner===f.id){this.runwayOwner=f.id;f.progress=Math.min(1,f.progress+dt/7);if(f.progress>=1){this.runwayOwner=null;if(f.stand.occupiedBy===f.id)f.stand.occupiedBy=null;this.money+=250;this.completedFlights++;this.transition(f,FLIGHT_STATES.COMPLETE,"Takeoff complete. Contract handling credited.");}}
     break;
   }
  }
 }
 advanceTaxi(f,dt,reverse){
  const route=reverse?[...f.route].reverse():f.route,target=route[f.routeIndex];
  if(!target){this.transition(f,reverse?FLIGHT_STATES.TAKEOFF:FLIGHT_STATES.PARKED_IDLE,reverse?"Holding point reached.":"Aircraft parked. Turnaround timer has not started.");return;}
  const owner=this.nodeReservations.get(target.id);if(owner!==undefined&&owner!==f.id)return;
  this.nodeReservations.set(target.id,f.id);f.position||={x:0,z:-31};
  const dx=target.x-f.position.x,dz=target.z-f.position.z,distance=Math.hypot(dx,dz),step=12*dt;
  if(distance<=step+.001){f.position={x:target.x,z:target.z};if(f.routeIndex>0)this.nodeReservations.delete(route[f.routeIndex-1].id);f.routeIndex++;
   if(f.routeIndex>=route.length){this.nodeReservations.delete(target.id);this.transition(f,reverse?FLIGHT_STATES.TAKEOFF:FLIGHT_STATES.PARKED_IDLE,reverse?"Holding point reached.":"Aircraft parked. Turnaround timer has not started.");}
  }else{f.position.x+=dx/distance*step;f.position.z+=dz/distance*step;}
 }
 tickService(f,dt){
  f.serviceElapsed+=dt;if(f.serviceElapsed>f.turnaroundLimit)f.late=true;this.dispatchTasks(f);
  for(const task of [...f.activeTasks]){task.remaining-=dt;if(task.remaining<=0)this.releaseTask(f,task);}
  if(f.phaseTasks.every(t=>t.done)){f.servicePhase++;if(f.servicePhase>=TASK_PHASES.length){this.money+=f.late?100:175;this.transition(f,FLIGHT_STATES.READY_FOR_PUSHBACK,f.late?"Turnaround complete (late). Bonus XP forfeited.":"Turnaround complete on time. Ready for pushback.");}else this.startPhaseTasks(f);}
  else this.dispatchTasks(f);
 }
}