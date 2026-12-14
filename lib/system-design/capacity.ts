export type CapacityInputs = {
 dailyRequests:number; peakFactor:number; responseMs:number;
 recordsPerDay:number; bytesPerRecord:number; retentionDays:number; copies:number;
};
export function calculateCapacity(input:CapacityInputs){
 for(const [name,value] of Object.entries(input)){
  if(!Number.isFinite(value)||value<0||value>1e15)throw new Error('Use a finite non-negative value for '+name+'.');
 }
 if(input.peakFactor<1||input.copies<1||input.retentionDays<1)throw new Error('Peak factor, copies and retention must be at least 1.');
 const averageRps=input.dailyRequests/86400;
 const rawBytes=input.recordsPerDay*input.bytesPerRecord*input.retentionDays;
 const storedBytes=rawBytes*input.copies;
 if(!Number.isFinite(storedBytes)||storedBytes>Number.MAX_SAFE_INTEGER)throw new Error('Reduce the storage assumptions; the result exceeds this calculator’s precise range.');
 return {averageRps,peakRps:averageRps*input.peakFactor,averageInFlight:averageRps*input.responseMs/1000,rawBytes,storedBytes};
}
