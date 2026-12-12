require('dotenv').config();
const express=require('express'),session=require('express-session'),bcrypt=require('bcryptjs'),
 mail=require('nodemailer'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const app=express(), E=process.env, prod=E.NODE_ENV==='production';
if(prod&&(!E.SESSION_SECRET||!E.SMTP_HOST)) throw new Error('Set SESSION_SECRET and SMTP_* in production');
const dir=path.resolve(__dirname,E.DATA_DIR||'data'), file=path.join(dir,'users.json');
fs.mkdirSync(dir,{recursive:true});
const load=()=>fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):[];
const save=u=>fs.writeFileSync(file,JSON.stringify(u,null,2));

app.set('trust proxy',1);
app.use(express.json({limit:'10kb'}));
app.use(session({secret:E.SESSION_SECRET||'dev-secret',resave:false,saveUninitialized:false,
 cookie:{httpOnly:true,sameSite:'lax',secure:prod,maxAge:7200000}}));
app.use(express.static(path.join(__dirname,'public')));

// simple per-IP limit: 40 POSTs per 10 minutes
const hits=new Map();
setInterval(()=>hits.clear(),600000).unref();
app.use((q,r,next)=>{if(q.method!=='POST')return next();const n=(hits.get(q.ip)||0)+1;hits.set(q.ip,n);
 n>40?r.status(429).json({msg:'slow'}):next();});

const fail=(r,msg)=>r.status(400).json({msg});
async function sendOtp(q,type,email,data){
 const code=String(crypto.randomInt(100000,1000000));
 q.session.otp={type,email,data,code,tries:0,exp:Date.now()+600000};
 if(!E.SMTP_HOST) return console.log(`OTP for ${email}: ${code}`);
 await mail.createTransport({host:E.SMTP_HOST,port:+E.SMTP_PORT,secure:+E.SMTP_PORT===465,
  auth:{user:E.SMTP_USER,pass:E.SMTP_PASS}}).sendMail({from:`"Nahid world wide Overseas" <${E.SMTP_USER}>`,
  to:email,subject:'Your one-time password',text:`Your one-time password is ${code}. It expires in 10 minutes.`});
}
const wrap=f=>(q,r)=>f(q,r).catch(e=>{console.error(e);r.status(500).json({msg:e.command||['EAUTH','ECONNECTION','ESOCKET','EDNS','ETIMEDOUT'].includes(e.code)?'mail':'server'});});

const COL={red:'#e63946',green:'#2a9d3f',blue:'#2563eb',orange:'#f59e0b'},SHP=['circle','square','triangle','star'];
const pick=n=>crypto.randomInt(n);
function makeCaptcha(){
 const all=[];for(const c in COL)for(const s of SHP)all.push([c,s]);
 const items=all.sort(()=>pick(3)-1).slice(0,4),cells=[0,1,2,3,4,5].sort(()=>pick(3)-1).slice(0,4);
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 150"><rect width="300" height="150" fill="#eaf4ff"/>';
 for(let i=0;i<5;i++)svg+=`<line x1="${pick(300)}" y1="${pick(150)}" x2="${pick(300)}" y2="${pick(150)}" stroke="#9bb" stroke-width="2"/>`;
 const pos=items.map(([c,s],i)=>{const x=(cells[i]%3)*100+50+pick(21)-10,y=Math.floor(cells[i]/3)*75+38+pick(11)-5,f=COL[c];
  const star=Array.from({length:10},(_,k)=>{const a=(k*36-90)*Math.PI/180,r=k%2?12:28;return (x+r*Math.cos(a)).toFixed(1)+','+(y+r*Math.sin(a)).toFixed(1);}).join(' ');
  svg+=s==='circle'?`<circle cx="${x}" cy="${y}" r="22" fill="${f}"/>`:s==='square'?`<rect x="${x-20}" y="${y-20}" width="40" height="40" fill="${f}"/>`:
   `<polygon fill="${f}" points="${s==='triangle'?`${x},${y-24} ${x+25},${y+20} ${x-25},${y+20}`:star}"/>`;
  return {x,y};});
 const t=pick(4);return{svg:svg+'</svg>',color:items[t][0],shape:items[t][1],ans:pos[t]};}
app.get('/api/captcha',(q,r)=>{const c=makeCaptcha();q.session.captcha=c.ans;
 r.json({img:'data:image/svg+xml;base64,'+Buffer.from(c.svg).toString('base64'),color:c.color,shape:c.shape});});

app.post('/api/signup',wrap(async(q,r)=>{
 const d={};for(const k of ['firstName','lastName','email','mobile','userId','age','address','password','confirmPassword','captcha'])d[k]=String(q.body[k]||'').trim();
 const answer=q.session.captcha;delete q.session.captcha;
 if(Object.values(d).some(v=>!v))return fail(r,'required');
 const [cx,cy]=d.captcha.split(',').map(Number);if(!answer||!(Math.hypot(cx-answer.x,cy-answer.y)<30))return fail(r,'captcha');
 d.email=d.email.toLowerCase();
 if(!/^\S+@\S+\.\S+$/.test(d.email)||!/^\+?\d{7,15}$/.test(d.mobile)||!/^\w{4,20}$/.test(d.userId)||!(+d.age>=18&&+d.age<=100)||d.password.length<8||d.password!==d.confirmPassword)return fail(r,'invalid');
 if(load().some(u=>u.email===d.email||u.userId.toLowerCase()===d.userId.toLowerCase()))return fail(r,'exists');
 d.password=await bcrypt.hash(d.password,10);delete d.captcha;delete d.confirmPassword;
 await sendOtp(q,'signup',d.email,d);r.json({ok:true});
}));

app.post('/api/forgot',wrap(async(q,r)=>{
 const email=String(q.body.email||'').trim().toLowerCase();
 if(!load().some(u=>u.email===email))return fail(r,'nouser');
 await sendOtp(q,'reset',email);r.json({ok:true});
}));

app.post('/api/verify',wrap(async(q,r)=>{
 const o=q.session.otp;
 if(!o||Date.now()>o.exp||++o.tries>5)return fail(r,'expired');
 if(String(q.body.code)!==o.code)return fail(r,'otp');
 const users=load();
 if(o.type==='signup'){
  if(users.some(u=>u.email===o.email||u.userId.toLowerCase()===o.data.userId.toLowerCase()))return fail(r,'exists');
  users.push({...o.data,createdAt:new Date().toISOString(),logins:[]});
 }else{
  const p=String(q.body.password||'');if(p.length<8)return fail(r,'invalid');
  users.find(u=>u.email===o.email).password=await bcrypt.hash(p,10);
 }
 save(users);delete q.session.otp;r.json({ok:true});
}));

app.post('/api/login',wrap(async(q,r)=>{
 const id=String(q.body.loginId||'').trim().toLowerCase(),users=load();
 const u=users.find(u=>u.email===id||u.userId.toLowerCase()===id);
 if(!u||!await bcrypt.compare(String(q.body.password||''),u.password))return fail(r,'login');
 u.logins.push(new Date().toISOString());save(users);
 q.session.regenerate(()=>{q.session.user=u.userId;r.json({ok:true});});
}));
app.post('/api/logout',(q,r)=>q.session.destroy(()=>r.json({ok:true})));
app.get('/home',(q,r)=>q.session.user?r.sendFile(path.join(__dirname,'views/home.html')):r.redirect('/'));
app.listen(E.PORT||3000,()=>console.log(`Open http://localhost:${E.PORT||3000}`));
