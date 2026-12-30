<script setup>
import {ref,computed} from 'vue'
import {useStore,minutes,move} from './store'
import History from './History.vue'
const s=useStore(),period=ref(7)
const days=computed(()=>Array.from({length:period.value},(_,i)=>{
 const date=move(s.today,i-period.value+1)
 return {date,value:minutes(s.data.records.filter(r=>r.date===date))}
}))
const rows=computed(()=>s.data.records.filter(r=>r.date>=days.value[0].date&&r.date<=s.today))
const categories=computed(()=>{
 const map=new Map()
 for(const r of rows.value)map.set(r.category,(map.get(r.category)||0)+r.minutes)
 return [...map].sort((a,b)=>b[1]-a[1])
})
const peak=computed(()=>Math.max(1,...days.value.map(a=>a.value)))
</script>
<template><section class="summary"><div class="between"><h2>专注概览</h2><select v-model="period" aria-label="统计范围"><option :value="1">今天</option><option :value="7">近 7 天</option><option :value="30">近 30 天</option></select></div>
<div class="metrics"><div>专注分钟<b>{{minutes(rows)}}</b></div><div>完成番茄<b>{{rows.length}}</b></div><div>活跃天数<b>{{days.filter(a=>a.value).length}}</b></div></div></section>
<div class="columns space"><section><h2>每日专注 · 分钟</h2>
<div class="chart"><RouterLink v-for="(a,i) in days" :key="a.date" :to="'/calendar?date='+a.date" :title="a.date+' · '+a.value+' 分钟'"><small v-if="period<30">{{a.value}}</small><i :style="{height:(a.value/peak*75)+'%'}"></i><small>{{period<30||i%6===2?a.date.slice(-2):'　'}}</small></RouterLink></div><p>点击柱形查看当天记录</p></section>
<section><h2>分类用时</h2><p v-if="!rows.length">完成一次专注后显示分类占比</p><div v-for="[cat,n] in categories" :key="cat"><p class="between">{{cat}} <span>{{n}} 分钟 · {{Math.round(100*n/minutes(rows))}}%</span></p><progress :value="n" :max="minutes(rows)"></progress></div></section></div>
<section class="space"><h2>专注明细</h2><History :rows="rows"/></section></template>

