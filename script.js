const items=[];
AISLES.forEach((a,i)=>a[2].slice(0,6).forEach((s,j)=>{const w=s.split(" ");items.push({a:i,j,icon:w[0],name:w.slice(1).join(" "),qty:0})}));
const N=AISLES.length,$=id=>document.getElementById(id),total=()=>items.reduce((t,p)=>t+p.qty,0);
const zOf=i=>-7-i*7,sideOf=i=>i%2?1:-1,basket=[],flying=[],info={name:"",addr:""};
let at=-1,door=0,hits=[],W=0,H=0,F=0;
const cam={x:0,z:10,yaw:0};
const canvas=document.createElement("canvas");$("view").appendChild(canvas);
const g=canvas.getContext("2d");

function toCam([x,y,z]){const dx=x-cam.x,dz=z-cam.z,s=Math.sin(cam.yaw),c=Math.cos(cam.yaw);return[dx*c+dz*s,y-3.2,dx*s-dz*c]}
const scr=p=>[W/2+F*p[0]/p[2],H*.42-F*p[1]/p[2]];
function path(pts,color){g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fillStyle=color;g.fill()}
function poly(world,color){const v=world.map(toCam),out=[];
v.forEach((a,i)=>{const b=v[(i+1)%v.length],ia=a[2]>.3,ib=b[2]>.3;if(ia)out.push(a);
if(ia!==ib){const t=(.3-a[2])/(b[2]-a[2]);out.push(a.map((n,k)=>n+(b[k]-n)*t))}});
if(out.length>2)path(out.map(scr),color)}
// flat panels: along the aisle (x fixed) or across it (z fixed)
const side=(x,y1,y2,z1,z2,c)=>poly([[x,y1,z1],[x,y1,z2],[x,y2,z2],[x,y2,z1]],c);
const face=(z,x1,x2,y1,y2,c)=>poly([[x1,y1,z],[x2,y1,z],[x2,y2,z],[x1,y2,z]],c);
function label(pos,text,size,color="#fff",max){const p=toCam(pos);if(p[2]<.6)return;g.font=`800 ${F*size/p[2]}px "Baloo 2",sans-serif`;g.fillStyle=color;g.textAlign="center";g.textBaseline="middle";g.fillText(text,...scr(p),max?F*max/p[2]:undefined)}

function bay(i,s){const z=zOf(i),a=AISLES[i],x=s*3.5;
side(s*4,0,4.8,z-2.8,z+2.8,"#e9ebef");side(s*3.75,4.1,4.7,z-2.7,z+2.7,a[1]);
for(const y of[.5,2])side(s*3.6,y-.14,y,z-2.7,z+2.7,"#d3b48c");
if(s===sideOf(i))items.filter(p=>p.a===i).forEach(p=>{const pz=z+(p.j%2?1.15:-1.15),y=[2.05,.55,3.55][Math.floor(p.j/2)];
side(x,y-.05,y+1.4,pz-1.06,pz+1.06,"#dfe2e8");side(x,y,y+1.35,pz-1,pz+1,"#ffffff");side(x,y,y+.34,pz-1,pz+1,a[1]);
label([x,y+.85,pz],p.icon,.75);label([x,y+.17,pz],p.name,.24,"#fff",1.8);
const b=toCam([x,y+1.08,pz+s*.68]);if(i===at&&b[2]>.6){const q=scr(b),r=F*.19/b[2];g.beginPath();g.arc(q[0],q[1],r,0,7);g.fillStyle=p.qty?"#111318":"#ff4d2e";g.fill();label([x,y+1.07,pz+s*.68],p.qty?String(p.qty):"+",.26)}const c=toCam([x,y+.7,pz]);if(i===at&&c[2]>.6){const q=scr(c);hits.push({p,x:q[0],y:q[1],r:F*.8/c[2]})}});
else for(const y of[.5,2])for(let k=0;k<8;k++){const pz=z-2.4+k*.68;side(x,y,y+.8+(k%3)*.2,pz-.26,pz+.26,["#ff4d2e","#f4c04e","#3f7fc4","#f7f3ea","#5a9e57"][(k+i+(y>1?2:0))%5])}}

function counter(){const z=zOf(N)-1;face(z-2,-5,5,0,6,"#e9ebef");label([0,5,z-2],"Cash counter",.6,"#111318");
face(z,-2.5,2.5,0,1.7,"#111318");face(z,-2.7,2.7,1.7,1.9,"#d3b48c");face(z,-1.2,1.2,2.2,3.8,"#111318");label([0,3,z],total()+" items",.45)}

function front(){
face(0,-9,-2.6,0,9,"#ffffff");face(0,2.6,9,0,9,"#ffffff");face(0,-2.6,2.6,4.4,9,"#ffffff");
face(0,-3.2,3.2,4.9,6.1,"#ff4d2e");label([0,5.5,0],"NOOR AL AWEER GROCERY",.45,"#fff",6);label([0,4.65,0],"بقالة نور العوير",.4,"#111318");
for(const s of[-1,1]){const o=door*2.6,a=s*o,b=s*(2.6+o);face(0,a,b,0,4.4,"rgba(150,205,235,.6)");face(0,a+s*.25,a+s*.4,1.5,2.9,"#ff4d2e")}}

function trolley(t,moving){if(at<0)return;
const w=Math.min(W*.86,360),cx=W/2,bot=H-125+(moving?Math.sin(t/80)*5:0),top=bot-Math.min(125,H*.17),tw=w*.82;
path([[cx-tw/2,top],[cx+tw/2,top],[cx+w/2,bot],[cx-w/2,bot]],"rgba(17,19,24,.06)");
basket.forEach((p,k)=>{if(flying.some(f=>f.k===k))return;item(p,...slot(k,cx,bot,w))});
g.strokeStyle="#9aa1ad";g.lineWidth=2;
for(let i=0;i<=10;i++){g.beginPath();g.moveTo(cx-tw/2+tw*i/10,top);g.lineTo(cx-w/2+w*i/10,bot);g.stroke()}
for(const k of[0,.5,1]){const y=top+(bot-top)*k,hw=(tw+(w-tw)*k)/2;g.beginPath();g.moveTo(cx-hw,y);g.lineTo(cx+hw,y);g.stroke()}
path([[cx-w/2-10,bot],[cx+w/2+10,bot],[cx+w/2+10,bot+16],[cx-w/2-10,bot+16]],"#ff4d2e");return[cx,bot,w]}
const slot=(k,cx,bot,w)=>[cx+((k%7)-3)*w*.11+(Math.floor(k/7)%2)*w*.05,bot-24-Math.floor(k/7)*24];
function item(p,x,y){g.font="40px sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillStyle="#000";g.fillText(p.icon,x,y)}

function frame(t){
const v=$("view");if(canvas.width!==v.clientWidth*2||canvas.height!==v.clientHeight*2){W=v.clientWidth;H=v.clientHeight;canvas.width=W*2;canvas.height=H*2;canvas.style.width=W+"px";canvas.style.height=H+"px"}
g.setTransform(2,0,0,2,0,0);F=Math.min(H*.65,W*1.35);
const goal=at<0?10:at<N?zOf(at):zOf(N)+5,dz=goal-cam.z,near=Math.abs(dz)<2,shop=near&&at>=0&&at<N;
cam.z+=Math.max(-.2,Math.min(.2,dz*.05));
const off=Math.max(0,Math.min(2.8,2.4*F/(W/2)-3.5));
cam.x+=((shop?-sideOf(at)*off:0)-cam.x)*.06;cam.yaw+=((shop?sideOf(at)*Math.PI/2:0)-cam.yaw)*.06;
door+=((at<0?0:1)-door)*.05;hits=[];
g.fillStyle="#f6f7f9";g.fillRect(0,0,W,H);
for(let z=12;z>zOf(N)-7;z-=2)for(let x=-6;x<6;x+=2)poly([[x,0,z],[x+2,0,z],[x+2,0,z-2],[x,0,z-2]],(x+z)%4?"#ffffff":"#eceef2");
const groups=[{z:zOf(N)-1,x:0,draw:counter}];
AISLES.forEach((a,i)=>{for(const s of[-1,1])groups.push({x:s*4,z:zOf(i),draw:()=>bay(i,s)});
groups.push({x:0,z:zOf(i)+3.4,draw:()=>{face(zOf(i)+3.4,-1.7,1.7,4.7,5.4,a[1]);label([0,5.05,zOf(i)+3.4],a[0],.42)}})});
const d=o=>Math.hypot(o.x-cam.x,o.z-cam.z);
groups.sort((a,b)=>d(b)-d(a)).forEach(o=>o.draw());
if(cam.z>.3)front();
const c=trolley(t,Math.abs(dz)>.3);
for(let i=flying.length;i--;){const f=flying[i];f.t=Math.min(1,f.t+.035);
if(c){const to=slot(f.k,...c);item(f.p,f.x+(to[0]-f.x)*f.t,f.y+(to[1]-f.y)*f.t-Math.sin(f.t*Math.PI)*90)}
if(f.t===1)flying.splice(i,1)}
requestAnimationFrame(frame)}

function change(p,d,x=W/2,y=H*.4){
if(d<0&&!p.qty)return;p.qty+=d;
if(d>0){flying.push({p,k:basket.length,x,y,t:0});basket.push(p)}
else{basket.splice(basket.lastIndexOf(p),1);flying.length=0}
draw()}
canvas.onclick=e=>{const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
const h=hits.find(h=>Math.abs(h.x-x)<h.r&&Math.abs(h.y-y)<h.r);if(h)change(h.p,1,h.x,h.y)};
function link(){const a=$("send");if(a)a.href=`https://wa.me/${SHOP_NUMBER}?text=`+encodeURIComponent("*New order: Noor Al Aweer Grocery*\n"+items.filter(p=>p.qty).map(p=>`${p.name} x ${p.qty}`).join("\n")+`\nTotal items: ${total()}\nName: ${info.name}\nAddress: ${info.addr}`)}
function draw(){
const bill=at===N,got=items.filter(p=>p.qty);
$("cartBtn").textContent="🛒 "+total();
$("chips").innerHTML=items.filter(p=>p.a===at).map(p=>`<button data-i="${items.indexOf(p)}" data-d="1">${p.icon} ${p.name} +</button>`).join("");
if(bill)$("sheet").hidden=false;
$("sheet").innerHTML=(got.length?got.map(p=>{const i=items.indexOf(p);return `<div class="row"><span>${p.icon} ${p.name}</span><button data-i="${i}" data-d="-1" aria-label="Remove">−</button><b>${p.qty}</b><button data-i="${i}" data-d="1" aria-label="Add">+</button></div>`}).join(""):"<p>Your trolley is empty.</p>")
+(bill&&got.length?`<input id="name" placeholder="Your name"><input id="addr" placeholder="Building and flat number"><a class="send hot" id="send" target="_blank" rel="noopener">Send order on WhatsApp</a>`:"");
if(bill&&got.length)["name","addr"].forEach(k=>{$(k).value=info[k];$(k).oninput=e=>{info[k]=e.target.value;link()}});
link();
$("back").hidden=at<0;$("pay").hidden=bill||!total();$("pay").textContent="Checkout ("+total()+")";$("next").hidden=bill;
$("next").textContent=at<0?"Enter shop":at>=N-1?"Go to cash counter":"Next: "+AISLES[at+1][0]}
document.addEventListener("click",e=>{const b=e.target.closest("button[data-i]");if(b)change(items[b.dataset.i],+b.dataset.d)});
function go(n){at=n;$("sheet").hidden=true;draw()}
$("next").onclick=()=>go(at+1);$("back").onclick=()=>go(at-1);
$("pay").onclick=()=>go(N);
$("cartBtn").onclick=()=>{$("sheet").hidden=!$("sheet").hidden};
draw();requestAnimationFrame(frame);
