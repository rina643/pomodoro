import {defineStore} from 'pinia'
import {computed,ref,watch} from 'vue'
export const pad=n=>String(n).padStart(2,'0')
export function day(date=new Date()){
 const d=new Date(date)
 return [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')
}
export function move(key,n){
 const d=new Date(key+'T12:00:00')
 d.setDate(d.getDate()+n)
 return day(d)
}
export const uid=()=>Date.now()+'-'+Math.random().toString(36).slice(2)
export const modes=['专注','短休息','长休息']
export const minutes=rows=>rows.reduce((v,r)=>v+r.minutes,0)
export function streak(h,key){
 let d=h.days.includes(key)?key:move(key,-1),n=0
 while(h.days.includes(d)){n++;d=move(d,-1)}
 return n
}
function read(key,fallback){
 try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}
}
export const useStore=defineStore('pomodoro',()=>{
 const today=ref(day()),now=ref(Date.now()),notice=ref(''),error=ref(false)
 const old=read('pomodoro-cycle-v2',{}).settings||{}
 const data=ref(read('tomato-v3',{
  tasks:read('my-tasks',[]).map(t=>({id:uid(),title:t.text||String(t),due:t.deadline||'',goal:1,category:'学习',done:''})),
  habits:read('my-checkins',[]).map(h=>({id:uid(),title:h.text||String(h),days:h.completed?[localStorage.getItem('my-checkins-date')||day()]:[]})),
  records:[],theme:0,durations:[old.focusMinutes||25,old.shortBreakMinutes||5,old.longBreakMinutes||15],
  auto:old.autoNext??true,sound:old.soundEnabled??true,notify:false,
  timer:{mode:0,count:0,end:0,left:(old.focusMinutes||25)*60000,total:(old.focusMinutes||25)*60000,task:''}
 }))
 const t=computed(()=>data.value.timer)
 const rows=computed(()=>data.value.records.filter(r=>r.date===today.value))
 const current=computed(()=>data.value.tasks.find(x=>x.id===t.value.task))
 const clock=computed(()=>{
  const v=t.value,s=Math.ceil(Math.max(0,v.end?v.end-now.value:v.left)/1000)
  return pad(Math.floor(s/60))+':'+pad(s%60)
 })
 const progress=computed(()=>1-Math.max(0,t.value.end?t.value.end-now.value:t.value.left)/t.value.total)
 let timeout,audio
 function toast(msg){notice.value=msg;clearTimeout(timeout);timeout=setTimeout(()=>notice.value='',3000)}
 function save(){try{localStorage.setItem('tomato-v3',JSON.stringify(data.value));error.value=false}catch{error.value=true}}
 watch(data,save,{deep:true,immediate:true})
 function reset(mode=t.value.mode){
  const total=data.value.durations[mode]*60000
  Object.assign(t.value,{mode,total,left:total,end:0})
 }
 function toggle(){
  const v=t.value
  now.value=Date.now()
  if(v.end){if(v.end<=now.value)return tick()
   v.left=v.end-now.value;v.end=0
  }else{
   try{audio??=new AudioContext();audio.resume()}catch{}
   v.end=now.value+v.left
  }
 }
 function advance(skip=false){
  const v=t.value,d=data.value,run=!!v.end
  if(v.mode===0){
   if(!skip){
    d.records.unshift({id:uid(),date:day(v.end),at:v.end,minutes:v.total/60000,task:v.task,title:current.value?.title||'自由专注',category:current.value?.category||'自由专注'})
    v.count++
   }
   reset(v.count===4?2:1)
  }else{
   if(v.mode===2)v.count=0
   if(current.value?.done)v.task=''
   reset(0)
  }
  const msg=(skip?'已跳过，':'本轮结束，')+'进入'+modes[v.mode]
  toast(msg)
  if(!skip){
   try{
    if(d.sound&&audio){const o=audio.createOscillator(),g=audio.createGain();o.connect(g);g.connect(audio.destination);o.frequency.value=740;g.gain.value=.16;g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.8);o.start();o.stop(audio.currentTime+.8)}
    if(d.notify&&Notification.permission==='granted')new Notification('番茄钟',{body:msg})
   }catch{}
  }
  if(run&&(skip||d.auto))toggle()
  save()
 }
 function tick(){
  now.value=Date.now()
  if(today.value!==day())today.value=day()
  if(t.value.end&&now.value>=t.value.end)advance()
 }
 function change(mode,task=t.value.task,start=false){
  if((mode!==t.value.mode||task!==t.value.task)&&(t.value.end||t.value.left<t.value.total)&&!confirm('切换将放弃当前阶段的进度，继续吗？'))return false
  if(mode!==t.value.mode||task!==t.value.task)reset(mode)
  t.value.task=task
  if(start&&!t.value.end)toggle()
  return true
 }
 tick()
 setInterval(tick,250)
 window.addEventListener('pagehide',save)
 document.addEventListener('visibilitychange',tick)
 return {today,now,data,t,clock,progress,current,rows,error,notice,toast,reset,toggle,advance,change}
})
