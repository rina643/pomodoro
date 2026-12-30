<script setup>
import {computed} from 'vue'
import {Play,Pause,RotateCcw,SkipForward,Maximize,Minimize,ArrowUpRight,Flame,CheckCheck,ClipboardList} from './icons'
import {useStore,modes,minutes} from './store'
defineProps(['immersive'])
defineEmits(['enter','exit'])
const s=useStore(),d=s.data,t=s.t
const tasks=computed(()=>d.tasks.filter(a=>!a.done))
</script>
<template>
<div class="columns">
<section class="dial">
<button class="icon expand" :aria-label="immersive?'退出沉浸':'沉浸模式'" :title="immersive?'退出沉浸':'沉浸模式'" @click="$emit(immersive?'exit':'enter')"><Minimize v-if="immersive"/><Maximize v-else/></button>
<div class="segments" v-if="!immersive"><button v-for="(m,i) in modes" :key="m" :class="{on:t.mode===i}" @click="s.change(i)">{{m}}</button></div>
<div class="ring">
<svg viewBox="0 0 320 320"><circle cx="160" cy="160" r="151" fill="none" stroke="var(--tint)" stroke-width="9"/><circle cx="160" cy="160" r="151" fill="none" stroke="var(--accent)" stroke-width="9" stroke-linecap="round" pathLength="100" :stroke-dasharray="(100-s.progress*100)+' 100'" transform="rotate(-90 160 160)"/>
<path v-for="i in 60" :key="i" :transform="'rotate('+i*6+' 160 160)'" :d="i%5?'M160 22v4':'M160 22v9'" stroke="#c9c7be" stroke-width="1.6"/></svg>
<div><small>{{t.end?modes[t.mode]+'中':t.left!==t.total?'已暂停':modes[t.mode]+'准备'}}</small><strong>{{s.clock}}</strong>
<div class="cycles"><i v-for="n in 4" :key="n" :class="{filled:n<=t.count}"></i></div><small>本轮已完成 {{t.count}} / 4</small></div>
</div>
<div class="row controls"><button class="circle" title="重置" @click="s.reset()"><RotateCcw/></button><button class="primary" @click="s.toggle"><Pause v-if="t.end" fill="currentColor"/><Play v-else fill="currentColor"/>{{t.end?'暂停':t.left!==t.total?'继续':'开始'+modes[t.mode]}}</button><button class="circle" title="跳过" @click="s.advance(true)"><SkipForward/></button></div>
<p v-if="immersive">{{s.current?.title||'自由专注'}} · 空格暂停 / 继续 · Esc 退出</p>
<select v-else aria-label="关联任务" :value="t.task" @change="s.change(t.mode,$event.target.value);$event.target.value=t.task"><option value="">自由专注 · 不关联任务</option><option v-for="a in tasks" :key="a.id" :value="a.id">{{a.title}}</option></select>
</section>
<aside v-if="!immersive">
<section class="summary"><div class="between"><h2>今日概览</h2><RouterLink to="/stats">查看统计 <ArrowUpRight/></RouterLink></div>
<div class="metrics"><div><Flame/> 完成番茄<b>{{s.rows.length}} <small>个</small></b></div><div><CheckCheck/> 专注时长<b>{{minutes(s.rows)}} <small>分钟</small></b></div></div>
</section>
<section><div class="between"><h2>待办任务</h2><RouterLink to="/tasks">管理任务 <ArrowUpRight/></RouterLink></div>
<div v-if="!tasks.length" class="empty"><ClipboardList/><h3>今天想完成什么？</h3><p>添加任务，为每次专注设定目标</p><RouterLink class="chip" to="/tasks?add=1">＋ 添加任务</RouterLink></div>
<div class="item" v-for="a in tasks.slice(0,4)" :key="a.id"><div>{{a.title}}<p>{{a.category}} · {{d.records.filter(r=>r.task===a.id).length}} / {{a.goal}} 个番茄</p></div><button class="icon" @click="s.change(0,a.id,true)" title="开始专注"><Play/></button></div>
</section>
</aside></div>
</template>

