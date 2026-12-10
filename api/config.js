const REPO=process.env.GITHUB_REPO,BRANCH=process.env.GITHUB_BRANCH||"main",PATH="data/pricing.json";
async function gh(method,url,body){const r=await fetch(url,{method,headers:{Authorization:`Bearer ${process.env.GITHUB_TOKEN}`,Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28",...(body?{"Content-Type":"application/json"}:{})},body:body?JSON.stringify(body):undefined});const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.message||`GitHub API error ${r.status}`);return d}
function send(res,status,obj){return res.status(status).json(obj)}
module.exports=async(req,res)=>{
 res.setHeader("Cache-Control","no-store, max-age=0");
 try{
  if(!REPO||!process.env.GITHUB_TOKEN)return send(res,503,{error:"Missing Vercel environment variable: GITHUB_REPO or GITHUB_TOKEN"});
  const url=`https://api.github.com/repos/${REPO}/contents/${PATH}?ref=${BRANCH}`;
  if(req.method==="GET"){
   let d=await gh("GET",url);
   let parsed=JSON.parse(Buffer.from(d.content,"base64").toString("utf8"));
   if(!Number.isFinite(Number(parsed.discountPercent)))parsed.discountPercent=0;
   return send(res,200,parsed);
  }
  if(req.method!=="POST")return send(res,405,{error:"Method not allowed"});
  if(String(req.headers["x-admin-password"]||"")!==String(process.env.ADMIN_PASSWORD||""))return send(res,401,{error:"Incorrect admin password. Check ADMIN_PASSWORD in Vercel Environment Variables."});
  const body=req.body||{};
  let current=await gh("GET",url),config;
  if(body.action==="login"){
   config=JSON.parse(Buffer.from(current.content,"base64").toString("utf8"));
   if(!Number.isFinite(Number(config.discountPercent)))config.discountPercent=0;
   return send(res,200,{ok:true,config});
  }
  if(body.action!=="publish")return send(res,400,{error:"Unknown admin action"});
  config=body.config;
  if(!config?.regions||!config?.basePrices||!config.activeCurrency)return send(res,400,{error:"Invalid pricing configuration"});
  const allowed=new Set(config.regions.flatMap(r=>r.currencies));
  if(!allowed.has(config.activeCurrency))return send(res,400,{error:"Invalid active currency"});
  for(const [k,v] of Object.entries(config.basePrices)){if(!allowed.has(k)||!Number.isFinite(Number(v))||Number(v)<=0)return send(res,400,{error:"Invalid price for "+k});}
  const disc=config.discountPercent===undefined||config.discountPercent===null||config.discountPercent===""?0:Number(config.discountPercent);
  if(!Number.isFinite(disc)||disc<0||disc>99.99)return send(res,400,{error:"Invalid discount percentage (must be 0 to 99.99)"});
  config.discountPercent=Math.round(disc*100)/100;
  config.updatedAt=new Date().toISOString();
  await gh("PUT",`https://api.github.com/repos/${REPO}/contents/${PATH}`,{message:"Update PRIME UC pricing",content:Buffer.from(JSON.stringify(config,null,2)).toString("base64"),sha:current.sha,branch:BRANCH});
  return send(res,200,{ok:true,updatedAt:config.updatedAt});
 }catch(e){return send(res,500,{error:e.message||"Server error"});}
};
