import site from '../worker/index.js';
export default async function handler(req,res){
 const requested = new URL(req.url,'https://preview.local');
 const path = requested.searchParams.get('page') || '';
 requested.searchParams.delete('page');
 const target=new URL('/'+path,'https://preview.local');
 target.search=requested.searchParams.toString();
 const env={};
 if(typeof process.env.F3_API_CLIENT==='string' && process.env.F3_API_CLIENT.trim()) env.F3_API_CLIENT=process.env.F3_API_CLIENT.trim();
 const response = await site.fetch(new Request(target), env);
 response.headers.forEach((v,k)=>res.setHeader(k,v));
 res.status(response.status).send(await response.text());
}
