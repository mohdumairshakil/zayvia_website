export async function paginatedSitemapProducts(read: (start:number,end:number)=>Promise<{data:{id:string}[]|null;error:unknown}>, size=1000) {
 const ids:string[]=[];
 for(let start=0;;){const {data,error}=await read(start,start+size-1);if(error || !data)throw new Error('Sitemap catalogue unavailable');ids.push(...data.map(row=>row.id));if(data.length<size)break;start+=data.length;}
 return ids;
}
