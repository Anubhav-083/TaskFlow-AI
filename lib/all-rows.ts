export async function allRows<T>(read:(start:number,end:number)=>PromiseLike<{data:T[]|null;error:unknown}>) {
 const rows:T[]=[];
 for(;;){
  const {data,error}=await read(rows.length,rows.length+99);
  if(error || !data) return null;
  rows.push(...data);
  if(data.length<100) return rows;
 }
}
