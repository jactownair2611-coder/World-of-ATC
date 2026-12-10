import test from "node:test";
import assert from "node:assert/strict";
import { AirportOperations, FLIGHT_STATES } from "../src/operations.js";
function advance(sim,seconds){for(let i=0;i<Math.ceil(seconds/.1);i++)sim.tick(.1);}
test("runway reservation prevents simultaneous landing clearances",()=>{
 const sim=new AirportOperations(),a=sim.createArrival(),b=sim.createArrival();
 assert.equal(a.ok,true);assert.equal(b.ok,true);assert.equal(sim.clearToLand(a.flight.id).ok,true);
 const denied=sim.clearToLand(b.flight.id);assert.equal(denied.ok,false);assert.match(denied.reason,/Runway occupied/);
});
test("aircraft complete the full lifecycle with phased turnaround",()=>{
 const sim=new AirportOperations(),f=sim.createArrival().flight;
 assert.equal(f.state,FLIGHT_STATES.APPROACHING);assert.equal(sim.startTurnaround(f.id).ok,false);
 assert.equal(sim.clearToLand(f.id).ok,true);advance(sim,5.2);assert.equal(f.state,FLIGHT_STATES.TAXI_TO_STAND);
 advance(sim,20);assert.equal(f.state,FLIGHT_STATES.PARKED_IDLE);assert.equal(sim.startTurnaround(f.id).ok,true);
 advance(sim,40);assert.equal(f.state,FLIGHT_STATES.READY_FOR_PUSHBACK);assert.equal(sim.clearForPushback(f.id).ok,true);
 advance(sim,15);assert.equal(f.state,FLIGHT_STATES.COMPLETE);assert.equal(sim.completedFlights,1);assert.equal(sim.runwayOwner,null);
});
test("invalid state transitions are rejected",()=>{
 const sim=new AirportOperations(),f=sim.createArrival().flight;
 assert.throws(()=>sim.transition(f,FLIGHT_STATES.TAKEOFF),/Invalid flight transition/);
});
test("Class E aircraft are assigned only to a compatible wide-body stand",()=>{
 const sim=new AirportOperations();
 let fifth;
 for(let i=0;i<5;i++) fifth=sim.createArrival().flight;
 assert.equal(fifth.aircraftClass,"E");
 assert.equal(sim.clearToLand(fifth.id).ok,true);
 assert.equal(fifth.stand.maxClass,"E");
 assert.equal(fifth.stand.id,"P05");
});
