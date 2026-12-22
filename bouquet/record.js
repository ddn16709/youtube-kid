// Renders the film frame by frame. Usage: node record.js out.mp4 | node record.js shot.jpg 9.5
const {chromium}=require('playwright'),{spawn}=require('child_process'),path=require('path'),fs=require('fs');
const FPS=30,FRAMES=600,JOBS=Math.max(1,Math.min(4,require('os').cpus().length));
async function open(){
  const b=await chromium.launch(),p=await b.newPage({viewport:{width:540,height:960}});
  p.on('pageerror',e=>{console.error('page:',e.message);process.exitCode=1});
  await p.goto('file://'+path.join(__dirname,'index.html')+'?rec');
  const ok=await p.evaluate(async()=>(await Promise.all(['210px Lalezar','500 56px Tajawal','29px "JetBrains Mono"'].map(f=>document.fonts.load(f,'أحبجabc')))).every(f=>f.length));
  if(!ok)throw Error('fonts did not load');
  return{close:()=>b.close(),frame:async t=>Buffer.from((await p.evaluate(t=>{renderAt(t);return document.getElementById('c').toDataURL('image/jpeg',.95)},t)).split(',')[1],'base64')};
}
(async()=>{
  const [out,...times]=process.argv.slice(2);
  if(times.length){const w=await open();for(const t of times)fs.writeFileSync(out.replace(/\.(\w+)$/,`-${t}.$1`),await w.frame(+t));return w.close()}
  const ws=await Promise.all(Array.from({length:JOBS},open));
  const f=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-c:v','mjpeg','-r',FPS,'-i','-','-i',path.join(__dirname,'music.mp3'),'-t',FRAMES/FPS,'-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-crf','20','-maxrate','12M','-bufsize','20M','-preset','fast','-c:a','aac','-b:a','160k','-movflags','+faststart',out],{stdio:['pipe',1,2]});
  for(let i=0;i<FRAMES;i+=JOBS)for(const b of await Promise.all(ws.map((w,j)=>i+j<FRAMES?w.frame((i+j)/FPS):null)))
    if(b&&!f.stdin.write(b))await new Promise(r=>f.stdin.once('drain',r));
  f.stdin.end();await new Promise(r=>f.on('close',r));await Promise.all(ws.map(w=>w.close()));
})();
