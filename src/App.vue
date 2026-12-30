<script setup>
import {ref,watch,onMounted} from 'vue'
import {useRoute} from 'vue-router'
import {Timer,ListChecks,CalendarDays,ChartNoAxesColumn,Flower2,Settings2,X} from './icons'
import {useStore,modes} from './store'
const s=useStore(),d=s.data,route=useRoute(),immersive=ref(false),settings=ref(false)
const pages=[['/','专注计时',Timer],['/tasks','任务管理',ListChecks],['/habits','习惯打卡',Flower2],['/calendar','学习日历',CalendarDays],['/stats','数据统计',ChartNoAxesColumn]]
const colors=['#df5141','#446fc1','#29816e','#8561b9','#cd5380']
const exit=()=>{immersive.value=false;if(document.fullscreenElement)document.exitFullscreen()}
async function enter(){immersive.value=true;try{await document.documentElement.requestFullscreen()}catch{}}
watch(()=>route.path,()=>{if(immersive.value)exit();settings.value=false})
onMounted(()=>{
 document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)immersive.value=false})
 window.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(settings.value)settings.value=false;else if(immersive.value)exit()}
 if(e.code==='Space'&&immersive.value&&!e.repeat&&!['INPUT','SELECT'].includes(e.target.tagName)){e.preventDefault();s.toggle()}
 })
})
async function notifications(){
 if(d.notify){d.notify=false;return}
 try{d.notify=await Notification.requestPermission()==='granted'}catch{}
 if(!d.notify)s.toast('请检查浏览器通知权限，或在 localhost 下使用')
}
function duration(i,e){
 const val=Math.min([180,60,120][i],Math.max(1,Math.floor(+e.target.value)||1))
 d.durations[i]=val;e.target.value=val
 if(i===s.t.mode&&!s.t.end&&s.t.left===s.t.total)s.reset()
}
</script>
<template>
<div class="shell" :class="{immersive}" :style="{'--accent':colors[d.theme]}">
<header v-if="!immersive"><div class="bar">
<div class="brand"><svg width="37" height="37" viewBox="0 0 40 40"><path fill="var(--accent)" d="M20 11C-4 1-2 37 20 37S44 1 20 11"/><path fill="#316751" d="M19 10Q15 4 6 6L15 11L10 16L20 13L29 17L25 11L34 6Q27 5 22 9L24 2L20 1Z"/><path d="M9 18L8 22" stroke="white" stroke-width="3" stroke-linecap="round"/></svg>番茄钟</div>
<nav><RouterLink v-for="[path,name,icon] in pages" :key="path" :to="path"><component :is="icon"/>{{name}}</RouterLink></nav>
<button class="icon" aria-label="设置" @click="settings=true"><Settings2/></button>
</div></header>
<main>
<div v-if="!immersive" class="between heading"><h1>{{pages.find(p=>p[0]===route.path)?.[1]}}</h1><RouterLink v-if="route.path!=='/'&&s.t.end" to="/" class="chip">{{modes[s.t.mode]}} {{s.clock}}</RouterLink><span v-else>{{new Date(s.today+'T12:00').toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'long'})}}</span></div>
<RouterView :immersive="immersive" @enter="enter" @exit="exit"/>
</main>
<div v-if="settings" class="overlay" @click.self="settings=false"><section class="dialog">
<div class="between"><h2>偏好设置</h2><button class="icon" @click="settings=false"><X/></button></div>
<h3>主题颜色</h3><div class="row"><button v-for="(c,i) in colors" :key="c" class="dot" :style="{background:c}" :aria-label="['番茄红','蓝色','绿色','紫色','粉色'][i]" @click="d.theme=i">{{d.theme===i?'✓':''}}</button></div>
<h3>计时时长（分钟）</h3><div class="row"><label v-for="(m,i) in modes" :key="m">{{m}}<input type="number" min="1" :max="[180,60,120][i]" :value="d.durations[i]" @change="duration(i,$event)"></label></div>
<p>进行中的计时将在重置或下一阶段使用新时长。</p>
<label class="between">自动开始下一阶段<input type="checkbox" v-model="d.auto"></label>
<label class="between">结束提示音<input type="checkbox" v-model="d.sound"></label>
<button @click="notifications">{{d.notify?'关闭':'开启'}}桌面通知</button>
<button class="primary" @click="settings=false">完成</button>
</section></div>
<div class="toast" v-if="s.notice||s.error">{{s.error?'无法保存，请检查浏览器存储空间':s.notice}}</div>
</div>
</template>

