<script setup>
import {computed,ref} from 'vue'
import {useRoute} from 'vue-router'
import {ChevronLeft,ChevronRight} from './icons'
import {day,move,minutes,useStore} from './store'
import History from './History.vue'
const s=useStore(),d=s.data,q=useRoute().query.date
const selected=ref(/^\d{4}-\d\d-\d\d$/.test(q)&&day(q+'T12:00')===q?q:s.today)
const first=computed(()=>selected.value.slice(0,7)+'-01')
function shift(n){const dt=new Date(first.value+'T12:00');dt.setMonth(dt.getMonth()+n);selected.value=day(dt)}
const grid=computed(()=>{
 const offset=(new Date(first.value+'T12:00').getDay()+6)%7
 return Array.from({length:42},(_,i)=>move(first.value,i-offset))
})
const rows=computed(()=>d.records.filter(r=>r.date===selected.value))
const tasks=computed(()=>d.tasks.filter(a=>a.done===selected.value||a.due?.slice(0,10)===selected.value))
const habits=computed(()=>d.habits.filter(h=>h.days.includes(selected.value)))
</script>
<template><div class="columns"><section><div class="between"><button class="icon" aria-label="上个月" @click="shift(-1)"><ChevronLeft/></button><h2>{{selected.slice(0,7)}}</h2><button class="icon" aria-label="下个月" @click="shift(1)"><ChevronRight/></button><button class="chip" @click="selected=s.today">今天</button></div>
<div class="grid"><small v-for="k in '一二三四五六日'" :key="k">{{k}}</small>
<button v-for="k in grid" :key="k" @click="selected=k" :class="{muted:k.slice(0,7)!==first.slice(0,7),chosen:k===selected,accent:k===s.today}">{{+k.slice(-2)}}<div class="marks"><i v-if="d.records.some(r=>r.date===k)"></i><i class="green" v-if="d.habits.some(h=>h.days.includes(k))"></i><i class="gold" v-if="d.tasks.some(a=>a.due?.startsWith(k)||a.done===k)"></i></div></button></div>
<p class="marks"><i></i>专注　<i class="green"></i>打卡　<i class="gold"></i>任务</p></section>
<section><h2>{{selected}}</h2><h3>专注 {{minutes(rows)}} 分钟</h3><History :rows="rows"/><h3>任务 · {{tasks.length}}</h3><p v-for="a in tasks" :key="a.id">{{a.done===selected?'已完成':'到期'}} · {{a.title}}</p><h3>已打卡 · {{habits.length}}</h3><p v-for="h in habits" :key="h.id">✓ {{h.title}}</p></section></div></template>

