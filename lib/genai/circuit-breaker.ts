export type CircuitMode='closed'|'open'|'half-open';
export type CircuitState={mode:CircuitMode;failures:number;now:number;retryAt:number;providerCalls:number;blocked:number;message:string};
export type CircuitEvent='success'|'failure'|'advance';
export const circuitThreshold=3,circuitCooldown=30;
export const initialCircuit=():CircuitState=>({mode:'closed',failures:0,now:0,retryAt:0,providerCalls:0,blocked:0,message:'Closed: the next request can reach the provider.'});
// A deterministic sequential example. It does not implement concurrent probes or a production breaker.
export function advanceCircuit(state:CircuitState,event:CircuitEvent):CircuitState{
 if(event==='advance'){
  const now=state.now+circuitCooldown;
  if(state.mode==='open'&&now>=state.retryAt)return {...state,now,mode:'half-open',message:'Cooldown elapsed. One recovery probe is allowed.'};
  return {...state,now,message:'The example clock advanced by 30 seconds.'};
 }
 if(state.mode==='open')return {...state,blocked:state.blocked+1,message:'Blocked locally: no provider call was made. Wait for the cooldown.'};
 const providerCalls=state.providerCalls+1;
 if(event==='success')return {...state,providerCalls,mode:'closed',failures:0,message:state.mode==='half-open'?'Probe succeeded: closed and ready for normal requests.':'Provider succeeded. Consecutive failure count reset.'};
 const failures=state.failures+1;
 if(state.mode==='half-open'||failures>=circuitThreshold)return {...state,providerCalls,failures,mode:'open',retryAt:state.now+circuitCooldown,message:'Provider failed: breaker open. A fresh 30-second cooldown starts now.'};
 return {...state,providerCalls,failures,message:'Provider failed. '+failures+' of 3 consecutive failures.'};
}
