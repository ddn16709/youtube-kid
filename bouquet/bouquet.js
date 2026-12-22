// Bouquet: a point cloud, z-buffered into a coarse grid and drawn as little bricks.
// window.renderAt(seconds) draws any moment of the film, which record.js uses.
{
const W=1080, CW=6, CH=6, GW=180, GH=206, SUB=2, TAU=Math.PI*2, FILM=20;
const REC=location.search.includes('rec');
let H=1920;
let seed=7; const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const R=(a,b)=>a+(b-a)*rnd();
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x, sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{const l=Math.hypot(...a)||1;return mul(a,1/l)};
const SP=.0155;

// ---- model: each point = closed xyz, open xyz, normal, colour, birth time, scatter
const P=[]; const STR=16;
function sheet(f,g,nu,nv,col,birth,shine=0){ // f(u,v) position; g optional opened position
  const e=.004;
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
    const u=(i+.5)/nu,v=(j+.5)/nv,o=(g||f)(u,v);
    const G=g||f,a=G(u+e,v),b=G(u,v+e);
    const n=norm(cross([a[0]-o[0],a[1]-o[1],a[2]-o[2]],[b[0]-o[0],b[1]-o[1],b[2]-o[2]]));
    const p=g?f(u,v):o,c=col(u,v);
    if(!c)continue;
    P.push(p[0],p[1],p[2],o[0],o[1],o[2],n[0],n[1],n[2],c[0],c[1],c[2],birth(u,v)+rnd()*.35,R(-1,1),R(-1,1),shine);
  }
}
const n=x=>Math.max(2,Math.ceil(x/SP));

// paper wrap
const KR=[232,180,122],KRD=[160,106,66];
const rad=y=>.15+.56*Math.pow(Math.max(0,y+1),.86);
for(const L of [0,1]){
  const top=a=>{const front=(1+Math.cos(a-(L?-.35:.3)))/2;return (L?1.12:1.2)-(L?1.28:1.5)*Math.pow(front,1.7)+.04*Math.sin(a*5+L)};
  const f=(u,v)=>{const a=u*TAU,y=-1+(top(a)+1)*v;
    const r=rad(y)+L*.045+.022*Math.sin(a*13+L*2)*(1-v*.8)+.03*Math.sin(a*4+v*3)*v+.05*v**6;
    return[Math.sin(a)*r,y,Math.cos(a)*r]};
  sheet(f,null,n(6.6),n(2.25),(u,v)=>{
    const w=.5+.5*Math.sin(u*TAU*13+L*2);
    let c=mix(KR,KRD,.45*w*(1-v)+.12*rnd());
    if(v>.975)c=[240,206,152]; else if(v>.955)c=mix(c,KRD,.7);
    return c},(u,v)=>.5+v*1.6+L*.2);
}
// skirt below the tie
sheet((u,v)=>{const a=u*TAU,y=-1-v*.78,r=.15+.27*Math.pow(v,.65)-.05*v**5+.026*Math.sin(a*14)*(.4+v);return[Math.sin(a)*r,y,Math.cos(a)*r]},
  null,n(2.9),n(.85),(u,v)=>mix(KR,KRD,(.5+.5*Math.sin(u*TAU*14))*.5+.1*rnd()),(u,v)=>.1+v*.5);

// tubes
function tube(path,r,len,col,birth){
  sheet((u,v)=>{const p=path(v),q=path(v+.01),t=norm([q[0]-p[0],q[1]-p[1],q[2]-p[2]]);
    const s=norm(cross(t,[.3,.1,1])),w=cross(s,t),a=u*TAU;
    return add(p,add(mul(s,Math.cos(a)*r),mul(w,Math.sin(a)*r)))},null,n(r*TAU)+1,n(len),col,birth);
}
// tulips
const HEADS=[[0,88]];
for(let i=0;i<6;i++)HEADS.push([i*60+28,56]);
for(let i=0;i<10;i++)HEADS.push([i*36+2,22]);
HEADS.forEach(([az,el],k)=>{
  az=(az+R(-5,5))*Math.PI/180;el=(el+R(-9,9))*Math.PI/180;
  const d=[Math.cos(el)*Math.sin(az),Math.sin(el),Math.cos(el)*Math.cos(az)];
  const base=[d[0]*.74,.38+d[1]*.72,d[2]*.74];
  const up=norm([d[0]*.52,1,d[2]*.52]),sx=norm(cross(up,[Math.sin(k*2),.1,Math.cos(k*2)])),sz=cross(sx,up);
  const size=R(.95,1.08),HH=.66*size,WW=.285*size,t0=3.1+k*.17,tw=R(0,TAU),tone=R(-.12,.12);
  tube(v=>[base[0]*v**1.4,-1+(base[1]+1)*v,base[2]*v**1.4],.026,1.9,()=>mix([92,140,58],[60,104,42],rnd()),(u,v)=>2+v*1.2);
  for(let p=0;p<6;p++){
    const outer=p%2===0,ta=TAU*p/6+tw+R(-.08,.08),tall=R(.95,1.06)*(outer?1:1.05),wv=R(0,9);
    const make=open=>(u,v)=>{
      const s=v,x=u*2-1;
      const ol=Math.pow(Math.max(0,1-Math.pow(s,4.5)),.62)*Math.min(1,.35+s*2.2);
      const a=ta+x*ol*1.02;
      let r=WW*Math.pow(Math.sin(Math.PI*(.05+.79*s)),.62)*(outer?1.05:.92);
      r+=.016*Math.exp(-((x/.16)**2))*Math.sin(Math.PI*s);
      r-=WW*.12*x*x; r+=open*(outer?.10:.045)*s**3+.012*Math.sin(5*x+wv)*s**3;
      const y=HH*tall*(s-.05*open*s*s);
      return add(base,add(mul(sx,Math.cos(a)*r),add(mul(sz,Math.sin(a)*r),mul(up,y))))};
    sheet(make(0),make(1),n(.62*size),n(.86*size),(u,v)=>{
      const x=Math.abs(u*2-1),st=.5+.5*Math.sin(x*22+wv+v*5);
      let c=mix([240,88,108],[255,200,190],cl(sm(.35,1,x)*.85+sm(.6,1,v)*.5+tone));
      c=mix(c,[190,36,66],cl(.42*st*(1-x)*sm(.05,.5,v)+(outer?0:.22)));
      c=mix([246,214,164],c,sm(.02,.17,v));
      if(rnd()<.006)c=[255,250,245];
      return c},(u,v)=>t0+v*.6,.35);
  }
});
// leaves
for(let k=0;k<22;k++){
  const a0=k/22*TAU+R(-.12,.12),rr=R(.42,.8),top=R(.35,1),w=R(.07,.11),tw=R(-.5,.5);
  sheet((u,v)=>{const x=u*2-1,r=rr*v**1.35,b=Math.pow(Math.sin(Math.PI*(.06+.94*v)),.8)*w,a=a0+tw*v*.4;
    return[Math.sin(a)*r+Math.cos(a)*x*b,-1+(top+1)*v,Math.cos(a)*r-Math.sin(a)*x*b+.03*Math.abs(x)]},
    null,n(w*2.3),n(1.9),(u,v)=>mix([58,112,46],[128,172,82],Math.abs(u*2-1)<.14?.75:.25*rnd()+.2*v),(u,v)=>1.9+v*1.3);
}
// gypsophila
for(let k=0;k<44;k++){
  const a=R(0,TAU),e=R(.25,1.45),q=R(1.38,1.56),c=[Math.cos(e)*Math.sin(a)*q*.86,.42+Math.sin(e)*q*.98,Math.cos(e)*Math.cos(a)*q*.86];
  tube(v=>mul(c,1).map((x,i)=>i===1?.3+(x-.3)*v:x*(.4+.6*v)),.008,.7,()=>[108,140,76],()=>5.4);
  for(let b=0;b<4;b++){const o=add(c,[R(-.09,.09),R(-.07,.07),R(-.09,.09)]),r=R(.024,.036);
    sheet((u,v)=>add(o,[Math.sin(v*Math.PI)*Math.cos(u*TAU)*r,Math.cos(v*Math.PI)*r,Math.sin(v*Math.PI)*Math.sin(u*TAU)*r]),null,14,8,()=>[255,244,224],()=>5.7+k*.03)}
}
// bow
const BOW=(u,v)=>mix([222,96,108],[250,160,156],Math.abs(u*2-1)>.8?.8:.15+.15*Math.sin(v*30));
for(const s of[-1,1]){
  sheet((u,v)=>{const t=v*Math.PI,x=(u*2-1)*.085;return[s*.56*Math.pow(Math.sin(t),.8),-1+.17*Math.sin(2*t)+.10*Math.sin(t)+x,.27+.06*Math.sin(t)+x*.35+(v>.5?.03:0)]},null,n(.2),n(1.9),BOW,(u,v)=>7+v*.8,.3);
  sheet((u,v)=>{const x=(u*2-1)*.075,cut=v>.93&&Math.abs(u*2-1)<(v-.93)*13;return[s*(.05+.34*v+.05*Math.sin(v*5))+x,-1-.92*v+x*s*.35-(cut?.0:0),.29+.24*Math.sqrt(v)+.03*Math.sin(v*8)]},null,n(.19),n(1.1),(u,v)=>v>.93&&Math.abs(u*2-1)<1-(1-v)*14?null:BOW(u,v),(u,v)=>7.5+v*.8,.3);
}
sheet((u,v)=>{const a=u*Math.PI,b=(v-.5)*Math.PI;return[-Math.cos(a)*.1*Math.cos(b*.6),-1+Math.sin(b)*.1,.27+Math.sin(a)*.1*Math.cos(b)]},null,20,20,()=>[232,112,120],()=>7,.3);
// little card with a heart
const HEART=['.XX.XX.','XXXXXXX','XXXXXXX','.XXXXX.','..XXX..','...X...'];
sheet((u,v)=>{const a=.62,x=(u-.5)*.46,y=(v-.5)*.36,r=rad(-.33)+.1+y*.42;const X=x*Math.cos(.16)-y*Math.sin(.16),Y=x*Math.sin(.16)+y*Math.cos(.16);
  return[Math.sin(a)*r+Math.cos(a)*X,-.33+Y,Math.cos(a)*r-Math.sin(a)*X]},null,n(.6),n(.5),(u,v)=>{
  if(u<.04||u>.96||v<.05||v>.95)return[226,120,126];
  const i=Math.floor((u-.22)/.08),j=Math.floor((.86-v)/.12);
  return HEART[j]&&HEART[j][i]==='X'?[226,46,78]:[255,242,222]},(u,v)=>8.3+u*.3,2);

const D=new Float32Array(P),N=D.length/STR; P.length=0;

// ---- raster
const zb=new Float32Array(GW*GH),cb=new Float32Array(GW*GH*3);
const low=document.createElement('canvas');low.width=GW*SUB+1;low.height=GH;
const lx=low.getContext('2d'),img=lx.createImageData(low.width,GH);
const CAM=9,SCL=47*CAM,OY=.03;
const cv=document.getElementById('c'),g=cv.getContext('2d');
const wall=document.createElement('canvas');wall.width=W;wall.height=GH*CH;const wx=wall.getContext('2d');wx.imageSmoothingEnabled=false;
let brick;
{ // mortar lines and a lit top edge for each brick; odd rows are shifted by half
  const b=document.createElement('canvas');b.width=CW;b.height=CH*2;const x=b.getContext('2d');
  for(const r of[0,1]){const o=r*CW/2;x.fillStyle='rgba(255,255,255,.16)';x.fillRect(0,r*CH,CW,1);
    x.fillStyle='rgba(0,0,0,.42)';x.fillRect(0,r*CH+CH-1,CW,1);x.fillRect((o+CW-1)%CW,r*CH,1,CH)}
  brick=g.createPattern(b,'repeat');
}
let zoom=1,cy=1,sy=0,LX=-.46,LY=.55,LZ=.70;
function put(x,y,z,r,gg,b){ // view-space point
  const k=SCL*zoom/(CAM-z),py=GH/2-(y-OY)*k|0;if(py<0||py>=GH)return;
  const px=Math.floor(GW/2+x*k-(py&1)*.5);if(px<0||px>=GW)return;
  const i=py*GW+px;if(z>zb[i]){zb[i]=z;cb[i*3]=r;cb[i*3+1]=gg;cb[i*3+2]=b}
}
function cloud(t,sway){
  for(let q=0,i=0;q<N;q++,i+=STR){
    const a=t-D[i+12];if(a<0)continue;
    const bl=sm(.8,4.2,a);
    let x=D[i]+(D[i+3]-D[i])*bl,y=D[i+1]+(D[i+4]-D[i+1])*bl,z=D[i+2]+(D[i+5]-D[i+2])*bl;
    if(a<.8){const e=(1-a/.8)**3;x+=D[i+13]*e*1.1;y+=(D[i+14]+.5)*e*.9;z+=D[i+14]*e*.6}
    x+=sway*(y+1)*.012;
    const X=x*cy+z*sy,Z=-x*sy+z*cy;
    let nx=D[i+6]*cy+D[i+8]*sy,ny=D[i+7],nz=-D[i+6]*sy+D[i+8]*cy;
    if(nz<0){nx=-nx;ny=-ny;nz=-nz}
    let l=nx*LX+ny*LY+nz*LZ;l=l<0?0:l;
    const lit=D[i+15]>1,f=lit?.95:.34+.88*l,s=lit?0:D[i+15]*Math.pow(l,14)*90;
    put(X,y,Z,D[i+9]*f+s,D[i+10]*f+s,D[i+11]*f*.97+s*.9);
  }
}
function butterfly(t,k){
  const t0=9+k*.8,a=t-t0;if(a<0)return;
  const inn=sm(0,3,a),ph=k*2.4+t*.55,far=(1-inn)*2.6*(k%2?-1:1);
  const cx=(k%2?-1:1)*(1.12+.16*Math.sin(ph*1.3))+far,cyy=[1.55,.35,1.0][k]+.16*Math.sin(ph*2),cz=1+.2*Math.cos(ph);
  const fl=.25+1.0*Math.abs(Math.sin(t*7+k)),tilt=(k%2?-.35:.35);
  const C=[[255,196,120],[255,170,190],[196,206,255]][k];
  for(const s of[-1,1])for(let u=0;u<1;u+=.05)for(let v=-1;v<1;v+=.05){
    const w=v>0?.24:.17,an=v>0?.75:-.7,r=u*w,th=an+(v>0?v-.5:v+.5)*1.25*(1-u*.35);
    const x=Math.cos(th)*r*Math.cos(fl),y=Math.sin(th)*r,z=Math.sin(fl)*Math.cos(th)*r;
    const c=u>.84?[70,36,40]:u>.5&&u<.62?[255,246,226]:C,f=.75+.25*Math.cos(fl);
    const X=s*x;put(cx+X*Math.cos(tilt)-y*Math.sin(tilt),cyy+X*Math.sin(tilt)+y*Math.cos(tilt),cz+z,c[0]*f,c[1]*f,c[2]*f);
  }
  for(let v=-.09;v<.1;v+=.015)put(cx-v*Math.sin(tilt),cyy+v*Math.cos(tilt),cz+.2,64,34,36);
}
// falling petals; near the end 92 of them settle into a heart
const PET=[];for(let i=0;i<130;i++)PET.push({x:R(-2,2),y:R(0,4.4),z:R(.6,1.8),v:R(.22,.5),p:R(0,TAU),c:mix([226,92,104],[255,176,166],rnd()),h:i%6===0,k:i});
const SH=[['XX.','XXX'],['.XX','XXX','XX.'],['XX','XX'],['XXXX','.XX.']],SHH=['XX.XX','XXXXX','.XXX.','..X..'];
let bursts=[];
function stamp(x,y,z,c,s,f){const w=.0215;s.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]==='X'){const q=f*(1.1-.12*j);put(x+(i-r.length/2)*w,y-j*w,z,c[0]*q,c[1]*q,c[2]*q)}})}
const HN=64;
// evenly spaced points along a heart curve
const HP=[];{const f=a=>{const S=Math.sin(a),C=Math.cos(a);return[1.74*S**3,.30+(13*C-5.4*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16*1.66]};
  const pts=[],ln=[0];for(let i=0;i<=2000;i++){pts.push(f(i/2000*TAU));if(i)ln.push(ln[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]))}
  for(let k=0,j=0;k<HN;k++){while(ln[j]<ln[2000]*k/HN)j++;HP.push(pts[j])}}
let halo=[];
function petals(t){
  const vis=sm(.2,1.5,t);
  halo=[];
  for(const p of PET){
    if(p.k/130>vis)continue;
    let y=2.3-((p.y+t*p.v)%4.4),x=p.x+.18*Math.sin(t*.9+p.p),z=p.z,f=.72+.28*Math.sin(t*2.4+p.p);
    if(p.k<HN){const e=sm(13+p.k/HN*1.3,14.8+p.k/HN*1.3,t);
      if(e>0){const be=1+.018*Math.max(0,Math.sin(t*4.2))**3,hx=HP[p.k][0]*be*.81,hy=OY+(HP[p.k][1]-OY)*be*.81;
        x+=(hx-x)*e;y+=(hy-y)*e;z+=(1.7-z)*e;f+=(1-f)*e;halo.push([x,y,z,e]);stamp(x,y,z,mix(p.c,[255,214,204],e),e>.5?SHH:SH[p.k%4],f);continue}}
    stamp(x,y,z,p.c,p.h?SHH:SH[p.k%4],f);
  }
  for(const b of bursts){const a=t-b.t;if(a<0)continue;
    b.p.forEach((q,i)=>stamp(b.x+q[0]*a*(1.6-a*.3),b.y+q[1]*a-.75*a*a,2,q[2],i%2?SHH:SH[i%4],1))}
  bursts=bursts.filter(b=>t-b.t<2.6);
}
const DX=[1,-1,0,0,3,-3,0,0,2,-2],DY=[0,0,1,-1,0,0,3,-3,-2,-2];
function resolve(){
  const d=img.data;d.fill(0);const w=low.width;
  for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){
    const i=y*GW+x,z=zb[i];if(z<-50)continue;
    let o=0;for(let k=0;k<10;k++){const X=x+DX[k],Y=y+DY[k];if(X<0||Y<0||X>=GW||Y>=GH)continue;const q=zb[Y*GW+X]-z;if(q>.035)o+=(q>.3?1:q/.3)*(k<4?.13:.085)}
    const h=((x*73856093^y*19349663)>>>0)%97/97,f=(1-Math.min(.72,o))*(.93+.14*h);
    const r=cb[i*3]*f,G=cb[i*3+1]*f,b=cb[i*3+2]*f;
    for(let s=0;s<2;s++){const j=(y*w+x*2+(y&1)+s)*4;d[j]=r;d[j+1]=G;d[j+2]=b;d[j+3]=255}
  }
  lx.putImageData(img,0,0);
}
// ---- panel
const CODE=`from heart import love, forever
# هدية صغيرة مكتوبة بالكود
bouquet = Bouquet(flowers="tulips", color="pink")

for day in forever:
    for petal in range(6):
        petal.color = your_smile
        petal.bloom(slowly=True)
    bouquet.add(tulip)

bouquet.wrap(paper="kraft")
bouquet.tie(ribbon=my_heart)
bouquet.card.write("أحبج")

butterflies.follow(you)
petals.gather(shape="heart")

while True:
    love += 1   # ما يوكف أبداً`;
const TOK=[];{const re=/(#.*)|("[^"]*")|\b(from|import|for|in|while|True|def|range)\b|(\d+)|([\s\S])/g;let m;
  while(m=re.exec(CODE)){const c=m[1]?'#8d7a6c':m[2]?'#ffb7a6':m[3]?'#f0647c':m[4]?'#f3cf7a':'#f1e6da';
    if(m[1]||m[2])TOK.push([m[0],c]);else for(const h of m[0])TOK.push([h,c])}}
const LEN=TOK.reduce((s,k)=>s+k[0].length,0);
function panel(t,top){
  const out=1-sm(14.6,15.4,t),TOP=top;
  if(out>0){
    g.globalAlpha=out;g.textAlign='left';g.direction='ltr';
    g.font='34px "JetBrains Mono",monospace';g.fillStyle='#fff3e6';g.fillText('for_you.love',56,TOP+36);
    g.font='29px "JetBrains Mono",monospace';
    let left=Math.floor(LEN*cl((t-.4)/13.4)),lines=[[]];
    for(const[s,c]of TOK){if(left<=0)break;
      if(s==='\n'){lines.push([]);left--;continue}
      const q=s.slice(0,left);left-=s.length;const L=lines[lines.length-1],e=L[L.length-1];
      if(e&&e[1]===c)e[0]+=q;else L.push([q,c])}
    const lh=48,max=Math.max(5,Math.floor((H-TOP-150)/lh)),st=Math.max(0,lines.length-max);
    lines.slice(st).forEach((L,j)=>{const y=TOP+104+j*lh,nn=st+j+1;
      g.globalAlpha=out*(st&&j===0?.3:st&&j===1?.65:1);
      g.fillStyle='#75675d';g.textAlign='right';g.fillText(nn,92,y);g.textAlign='left';let x=124;
      for(const[s,c]of L){g.fillStyle=c;g.fillText(s,x,y);x+=g.measureText(s).width}
      if(st+j===lines.length-1&&(t*2.4%1<.6||t<13.8)){g.fillStyle='#fff';g.fillRect(x+3,y-25,14,31)}
    });g.globalAlpha=1;
  }
  const say=(s,y,f,c,t0)=>{const a=sm(t0,t0+.9,t);if(!a)return;g.globalAlpha=a;g.font=f;g.fillStyle=c;g.textAlign='center';g.direction='rtl';g.fillText(s,W/2,y+(1-a)*26);g.globalAlpha=1};
  const m=TOP+Math.min(245,(H-TOP)*.32);
  say('أحبج',m-10,'210px Lalezar,Tajawal,sans-serif','#ff8f98',15.3);
  say('هاي الباقة ما تذبل أبداً',m+115,'500 56px Tajawal,sans-serif','#fff0e2',16.3);
  say('مثل حبي إلج',m+195,'500 56px Tajawal,sans-serif','#fff0e2',17.1);
}
const FLY=[];for(let i=0;i<46;i++)FLY.push([R(0,W),R(0,1250),R(2,5),R(0,TAU),R(.4,1.2)]);
const glow=document.createElement('canvas');glow.width=glow.height=64;{const x=glow.getContext('2d'),q=x.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,240,200,1)');q.addColorStop(.12,'rgba(255,214,150,.8)');q.addColorStop(.4,'rgba(255,170,110,.15)');q.addColorStop(1,'rgba(255,150,100,0)');x.fillStyle=q;x.fillRect(0,0,64,64)}
const blush=document.createElement('canvas');blush.width=blush.height=64;{const x=blush.getContext('2d'),q=x.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,80,110,.75)');q.addColorStop(.35,'rgba(255,60,95,.28)');q.addColorStop(1,'rgba(255,50,90,0)');x.fillStyle=q;x.fillRect(0,0,64,64)}
let spin=0;
function draw(t){
  const yaw=-.5*(1-sm(0,6,t))+.26*Math.sin(t*.42)+spin;cy=Math.cos(yaw);sy=Math.sin(yaw);
  zb.fill(-99);zoom=1-.17*sm(12.6,15,t);cloud(t,Math.sin(t*1.1));for(let k=0;k<3;k++)butterfly(t,k);zoom=1;petals(t);resolve();
  const top=Math.max(0,Math.min(110,(H-1920)*.3)),sh=GH*CH;
  g.fillStyle='#050302';g.fillRect(0,0,W,H);
  const amb=sm(3,8,t),q=g.createRadialGradient(W/2,top+560,40,W/2,top+560,800);
  q.addColorStop(0,`rgba(112,54,30,${.62*amb})`);q.addColorStop(.55,`rgba(52,24,14,${.55*amb})`);q.addColorStop(1,'rgba(5,3,2,0)');g.fillStyle=q;g.fillRect(0,0,W,H);
  g.save();g.globalCompositeOperation='lighter'; // light shafts from the upper left
  for(let i=0;i<4;i++){const x=-120+i*250,w=70+i*34,l=g.createLinearGradient(0,0,0,1150);l.addColorStop(0,`rgba(255,180,110,${.10*amb*(.7+.3*Math.sin(t*.5+i*2))})`);l.addColorStop(1,'rgba(255,160,90,0)');g.fillStyle=l;g.beginPath();g.moveTo(x,0);g.lineTo(x+w,0);g.lineTo(x+w*2.4+430,1150);g.lineTo(x+330,1150);g.fill()}
  g.restore();
  g.save();g.translate(0,top);
  wx.globalCompositeOperation='copy';wx.drawImage(low,0,0,low.width*CW/SUB,sh);
  wx.globalCompositeOperation='source-atop';wx.fillStyle=brick;wx.fillRect(0,0,W,sh);
  g.drawImage(wall,0,0);
  g.globalCompositeOperation='lighter';
  for(const[x,y,z,e]of halo){const k=SCL/(CAM-z)*CW;g.globalAlpha=.55*e;g.drawImage(blush,W/2+x*k-75,sh/2-(y-OY)*k-75,150,150)}
  for(const[x,y,s,p,v]of FLY){const a=amb*Math.max(0,Math.sin(t*v*1.6+p));if(a<.03)continue;g.globalAlpha=a;const z=s*9;g.drawImage(glow,x+30*Math.sin(t*v*.5+p)-z/2,y-20*Math.sin(t*.3+p)-z/2,z,z)}
  g.restore();
  panel(t,top+sh+14);
}
// ---- page
let t0=0,run=false,shown=0;
const $=i=>document.getElementById(i),au=$('au');
function fit(){const w=innerWidth,h=innerHeight,r=cl(h/w,1.62,2.3);H=REC?1920:Math.round(W*r);cv.width=W;cv.height=H;const s=Math.min(w/W,h/H);cv.style.width=W*s+'px';cv.style.height=H*s+'px';if(!REC)draw(shown)}
addEventListener('resize',fit);
window.renderAt=t=>draw(t);
if(REC){$('gate').remove();$('nav').remove();fit()}
else{
  const loop=()=>{if(!run)return;shown=(performance.now()-t0)/1000;draw(shown);$('nav').classList.toggle('on',shown>18.5);requestAnimationFrame(loop)};
  const play=()=>{t0=performance.now();bursts=[];spin=0;au.currentTime=0;au.play().catch(()=>{});if(!run){run=true;loop()}};
  $('gate').onclick=()=>{$('gate').classList.add('off');$('gate').inert=true;play()};
  $('again').onclick=play;
  $('mute').onclick=()=>{au.muted=!au.muted;$('mute').textContent='الموسيقى: '+(au.muted?'مطفية':'شغالة')};
  let px=null,mv=0;
  cv.onpointerdown=e=>{px=e.clientX;mv=0;cv.setPointerCapture(e.pointerId)};
  cv.onpointermove=e=>{if(px===null)return;const d=e.clientX-px;px=e.clientX;mv+=Math.abs(d);spin+=d*.009};
  cv.onpointercancel=()=>px=null;
  cv.onpointerup=e=>{px=null;if(mv>8)return;const b=cv.getBoundingClientRect(),s=W/b.width,top=Math.max(0,Math.min(110,(H-1920)*.3));
    const x=((e.clientX-b.left)*s/CW-GW/2)/60,y=OY-(((e.clientY-b.top)*s-top)/CH-GH/2)/60;
    bursts.push({t:shown,x,y,p:Array.from({length:18},()=>{const a=Math.random()*TAU,v=.3+Math.random()*.9;return[Math.cos(a)*v,Math.sin(a)*v+.6,mix([240,84,110],[255,190,180],Math.random())]})})};
  fit();document.fonts?.ready.then(()=>{for(const f of['210px Lalezar','500 56px Tajawal'])document.fonts.load(f,'أحبج');document.fonts.load('29px "JetBrains Mono"')});
}
}
