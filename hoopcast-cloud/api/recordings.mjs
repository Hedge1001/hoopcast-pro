import { createHash, timingSafeEqual } from 'node:crypto';
const hex=/^[a-f0-9]{32}$/i;
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
const reply=(value,status=200)=>Response.json(value,{status,headers});
const digest=s=>createHash('sha256').update(s).digest();
function authorized(request,secret) {
  const supplied=request.headers.get('authorization')||'';
  return supplied.length<=1024 && timingSafeEqual(digest(supplied),digest('Bearer '+secret));
}
function playerOrigin(v) {
  try {const u=new URL(v?.playback?.hls);return u.protocol==='https:'&&/^customer-[a-z0-9-]+\.cloudflarestream\.com$/i.test(u.hostname)?u.origin:null;}
  catch{return null;}
}
export default {async fetch(request) {
  const secret=process.env.HOOPCAST_ADMIN_SECRET;
  const token=process.env.CLOUDFLARE_API_TOKEN;
  const account=process.env.CLOUDFLARE_ACCOUNT_ID;
  if(!secret||secret.length<32||!token||!hex.test(account||'')) return reply({error:'Private cloud recording library is not configured.'},503);
  if(!authorized(request,secret)) return reply({error:'Authorization required.'},401);
  if(!['GET','POST'].includes(request.method)) return reply({error:'Method not allowed.'},405);
  const cf=async(path,method='GET')=>{
    const r=await fetch('https://api.cloudflare.com/client/v4/accounts/'+account+'/stream'+path,{method,headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(10000)});
    const d=await r.json();if(!r.ok||!d.success)throw Error('Cloudflare request failed');return d.result;
  };
  try{
    if(request.method==='GET'){
      const rows=await cf('');
      if(!Array.isArray(rows))throw Error('Unexpected response');
      return reply({recordings:rows.filter(v=>hex.test(v.uid||'')).map(v=>({uid:v.uid,name:String(v.meta?.name||'Untitled recording').slice(0,200),created:v.created,duration:v.duration,ready:!!v.readyToStream,private:!!v.requireSignedURLs}))});
    }
    let payload;try{payload=await request.json()}catch{return reply({error:'Invalid request.'},400)}
    if(!hex.test(payload?.uid||''))return reply({error:'Invalid recording ID.'},400);
    const media=await cf('/'+payload.uid);
    if(!media?.requireSignedURLs)return reply({error:'Enable signed URL protection for this recording in Cloudflare first.'},409);
    if(!media.readyToStream)return reply({error:'Recording is still processing.'},409);
    const origin=playerOrigin(media);if(!origin)return reply({error:'Invalid playback host.'},502);
    const signed=await cf('/'+payload.uid+'/token','POST');
    if(!/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(signed?.token||''))return reply({error:'Invalid playback token.'},502);
    return reply({url:origin+'/'+signed.token+'/iframe',expiresInSeconds:3600});
  }catch{return reply({error:'Cloudflare request failed. Check account ID, Stream activation, and token permissions.'},502);}
}};
