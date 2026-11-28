import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
await mkdir('motion-output',{recursive:true});
const list=[['258511047','1245421163',5],['258511047','1245421164',11],['257634173','1050847271',9]];
const browser=await chromium.launch({headless:true,args:['--autoplay-policy=no-user-gesture-required']});
const results=[];
for(const [project,id,expected] of list){
 const page=await browser.newPage({viewport:{width:960,height:600},deviceScaleFactor:1});
 const result={project,id,expected,frames:[]};
 try{
  const response=await page.goto('https://player.vimeo.com/video/'+id+'?autoplay=1&muted=1&controls=0',{waitUntil:'domcontentloaded',timeout:25000});
  result.http=response?.status();
  const v=page.locator('video').first();
  await v.waitFor({state:'attached',timeout:18000});
  await page.waitForFunction(()=>{const v=document.querySelector('video');return v&&v.readyState>=2&&Number.isFinite(v.duration)},null,{timeout:18000});
  result.duration=await v.evaluate(el=>{el.pause();return el.duration});
  result.width=await v.evaluate(el=>el.videoWidth);result.height=await v.evaluate(el=>el.videoHeight);
  for(let i=0;i<9;i++){
   const time=Math.min(result.duration-.08,result.duration*i/8);
   await v.evaluate(async(el,time)=>{el.pause();if(Math.abs(el.currentTime-time)<.02)return;await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(Error('seek timeout')),6000);el.addEventListener('seeked',()=>{clearTimeout(timeout);resolve()},{once:true});el.currentTime=time;});},time);
   await page.waitForTimeout(150);
   const file=project+'-'+id+'-'+String(i).padStart(2,'0')+'.jpg';await v.screenshot({path:'motion-output/'+file,type:'jpeg',quality:82,timeout:5000});
   result.frames.push({file,time:await v.evaluate(el=>el.currentTime)});
  }
 }catch(e){result.error=String(e);await page.screenshot({path:'motion-output/'+id+'-diagnostic.jpg',type:'jpeg',quality:70}).catch(()=>{});}
 results.push(result);await page.close();
}
await browser.close();await writeFile('motion-output/playback.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results));
