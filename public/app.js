const $=s=>document.querySelector(s), all=s=>document.querySelectorAll(s);
// key: [English, Chinese]
const T={translate:['Translate','English'],motto:['Connecting your dreams to the world','连接您的梦想与世界'],login:['Log in','登录'],signup:['Sign up','注册'],
id:['User ID / Email','用户名 / 邮箱'],idP:['Enter user ID or email','请输入用户名或邮箱'],password:['Password','密码'],passP:['Enter password','请输入密码'],newPass:['At least 8 characters','至少8个字符'],
forgot:['Forgot password?','忘记密码？'],register:['Register now','立即注册'],first:['First name','名'],last:['Last name','姓'],email:['Your email','您的邮箱'],mobile:['Mobile number','手机号码'],
userId:['User ID','用户名'],userHint:['4-20 letters or numbers','4-20位字母或数字'],age:['Age','年龄'],address:['Address','地址'],answer:['Type the answer','请输入答案'],create:['Create now','立即创建'],have:['Already have an account?','已有账户？'],
reset:['Reset password','重置密码'],send:['Send code','发送验证码'],verify:['Email verification','邮箱验证'],code:['6-digit code','6位验证码'],confirm:['Verify','验证'],welcome:['Welcome','欢迎'],soon:['The home page is coming in the next step.','主页将在下一步完成。'],logout:['Log out','退出登录'],
sent:['We sent a code to your email.','验证码已发送至您的邮箱。'],ok:['Done. Please log in.','成功，请登录。'],wait:['Please wait…','请稍候…'],required:['Fill in every field.','请填写所有字段。'],captcha:['Captcha answer is wrong.','验证码答案错误。'],invalid:['Check your details (age 18+, password 8+).','请检查信息（年满18岁，密码至少8位）。'],
exists:['This email or user ID is already used.','邮箱或用户名已被使用。'],nouser:['No account uses this email.','该邮箱没有账户。'],otp:['Wrong code.','验证码错误。'],expired:['Code expired. Start again.','验证码已失效，请重新开始。'],server:['Server error. Try again.','服务器错误，请重试。'],slow:['Too many tries. Wait 10 minutes.','尝试次数过多，请10分钟后再试。']};
T.badlogin=['Wrong user ID or password.','用户名或密码错误。'];
Object.assign(T,{createPass:['Create password','创建密码'],confirmPass:['Confirm password','确认密码'],confirmP:['Type the password again','请再次输入密码'],
 req:['This field is required.','此项必填。'],badEmail:['Enter a valid email.','请输入有效邮箱。'],badMobile:['7-15 digits, e.g. +8801700000000','7-15位数字，如 +8801700000000'],
 badUser:['4-20 letters, numbers or _','4-20位字母、数字或下划线'],badAge:['Age must be 18-100.','年龄须为18-100岁。'],badPass:['At least 8 characters.','至少8个字符。'],
 badMatch:['Passwords do not match.','两次密码不一致。'],badCode:['Enter the 6-digit code.','请输入6位验证码。'],
 mail:['Could not send the email. Check SMTP settings in .env','邮件发送失败，请检查 .env 中的 SMTP 设置']});
Object.assign(T,{human:['Verify you are human','请证明您是真人'],newpuz:['New puzzle','换一个'],pickShape:['Click the correct shape in the picture.','请点击图片中正确的图形。'],
 red:['red','红色'],green:['green','绿色'],blue:['blue','蓝色'],orange:['orange','橙色'],circle:['circle','圆形'],square:['square','正方形'],triangle:['triangle','三角形'],star:['star','星形']});
let lang=+sessionStorage.getItem('lang')||0, last='';
const say=k=>{last=k;if($('#msg'))$('#msg').textContent=k?T[k==='login'?'badlogin':k][lang]:'';};
function translate(){document.documentElement.lang=lang?'zh-CN':'en';
 all('[data-i]').forEach(e=>e.textContent=T[e.dataset.i][lang]);all('[data-p]').forEach(e=>e.placeholder=T[e.dataset.p][lang]);say(last);capText();}
$('#lang').onclick=()=>{lang=1-lang;sessionStorage.setItem('lang',lang);translate();};translate();

const post=(url,body)=>fetch('/api/'+url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body||{})}).then(r=>r.json()).catch(()=>({msg:'server'}));
const captcha=()=>fetch('/api/captcha').then(r=>r.json()).then(d=>{$('#cimg').src=d.img;$('#cq').dataset.c=d.color;$('#cq').dataset.s=d.shape;capText();
 $('#cdot').hidden=true;$('#ccode').value='';$('.cap small')?.remove();});
function capText(){const q=$('#cq');if(!q||!q.dataset.c)return;const c=T[q.dataset.c][lang],s=T[q.dataset.s][lang];q.textContent=lang?`点击${c}${s}`:`Click the ${c} ${s}`;}
if($('#cimg')){$('#cnew').onclick=captcha;
 $('#cimg').onclick=e=>{const b=e.target.getBoundingClientRect(),x=(e.clientX-b.left)*300/b.width,y=(e.clientY-b.top)*150/b.height,d=$('#cdot');
  $('#ccode').value=Math.round(x)+','+Math.round(y);d.hidden=false;d.style.left=e.clientX-b.left+'px';d.style.top=e.clientY-b.top+'px';$('.cap small')?.remove();};}
let mode='signup';
function show(id){all('form').forEach(f=>f.hidden=f.id!==id);say('');if(id==='signup')captcha();
 if(id==='verify'){const r=mode==='forgot';$('#np').hidden=!r;$('#np input').disabled=!r;}}
if($('#login')){
 const route=()=>show(['signup','forgot'].includes(location.hash.slice(1))?location.hash.slice(1):'login');
 onhashchange=route;route();
 const R={firstName:[v=>v,'req'],lastName:[v=>v,'req'],email:[v=>/^\S+@\S+\.\S+$/.test(v),'badEmail'],mobile:[v=>/^\+?\d{7,15}$/.test(v),'badMobile'],
  userId:[v=>/^\w{4,20}$/.test(v),'badUser'],age:[v=>v>=18&&v<=100,'badAge'],address:[v=>v,'req'],password:[v=>v.length>=8,'badPass'],
  confirmPassword:[(v,f)=>v&&v===f.elements.password.value,'badMatch'],captcha:[v=>v,'pickShape'],loginId:[v=>v,'req'],code:[v=>/^\d{6}$/.test(v),'badCode']};
 const bad=(i,k)=>{i.classList.add('bad');const l=i.closest('label,.cap');let s=l.querySelector('small');
  if(!s)l.append(s=document.createElement('small'));s.dataset.i=k;s.textContent=T[k][lang];};
 const check=f=>{let ok=true;[...f.elements].forEach(i=>{const r=R[i.name];
  if(i.name&&!i.disabled&&r&&!r[0](i.value.trim(),f)){bad(i,r[1]);ok=false;}});return ok;};
 all('form').forEach(f=>{f.noValidate=true;
  f.oninput=e=>{e.target.classList.remove('bad');e.target.closest('label').querySelector('small')?.remove();};
  f.onsubmit=async e=>{e.preventDefault();say('');if(!check(f))return;
   const b=f.querySelector('button');b.disabled=true;say('wait');
   const d=await post(f.id,Object.fromEntries(new FormData(f)));b.disabled=false;say('');
   if(!d.ok){
    const M={exists:[['email','userId'],'exists'],captcha:[['captcha'],'captcha'],login:[['loginId','password'],'badlogin'],otp:[['code'],'otp'],nouser:[['email'],'nouser']}[d.msg];
    if(M)M[0].forEach(n=>bad(f.elements[n],M[1]));else say(d.msg);
    if(f.id==='signup')captcha();return;}
   if(f.id==='login'){document.body.classList.add('done');location.href='/home';}
   else if(f.id==='verify'){f.reset();history.replaceState(null,'','#login');show('login');say('ok');}
   else{mode=f.id;show('verify');say('sent');}
  };});
}
if($('#out'))$('#out').onclick=()=>post('logout').then(()=>location.href='/');

// network background
const c=$('#bg'),x=c.getContext('2d');let dots=[];
function size(){c.width=innerWidth;c.height=innerHeight;dots=Array.from({length:Math.min(90,innerWidth/14|0)},()=>({x:Math.random()*c.width,y:Math.random()*c.height,a:Math.random()-.5,b:Math.random()-.5}));}
function draw(){x.clearRect(0,0,c.width,c.height);x.fillStyle='#38d9ff';
 dots.forEach((p,i)=>{p.x+=p.a/2;p.y+=p.b/2;if(p.x<0||p.x>c.width)p.a*=-1;if(p.y<0||p.y>c.height)p.b*=-1;x.fillRect(p.x,p.y,2,2);
  dots.slice(i+1).forEach(q=>{const d=Math.hypot(p.x-q.x,p.y-q.y);if(d<120){x.strokeStyle=`rgba(56,217,255,${(1-d/120)/3})`;x.beginPath();x.moveTo(p.x,p.y);x.lineTo(q.x,q.y);x.stroke();}});});
 requestAnimationFrame(draw);}
onresize=size;size();draw();
