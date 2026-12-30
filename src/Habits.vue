<script setup>
import {ref,computed} from 'vue'
import {Plus,Trash2} from './icons'
import {useStore,streak,uid,move} from './store'
const s=useStore(),d=s.data,name=ref('')
const week=computed(()=>Array.from({length:7},(_,i)=>move(s.today,i-6)))
function add(){
 if(!name.value.trim()||d.habits.some(h=>h.title===name.value))return s.toast('请输入未添加过的习惯名称')
 d.habits.unshift({id:uid(),title:name.value,days:[]});name.value=''
}
function toggle(h,k){if(h.days.includes(k))h.days=h.days.filter(x=>x!==k);else h.days.push(k)}
function remove(h){if(confirm('删除该习惯和对应打卡历史？'))d.habits=d.habits.filter(x=>x!==h)}
function clear(){if(confirm('清空全部习惯和打卡历史？'))d.habits=[]}
</script>
<template><section>
<form class="row" @submit.prevent="add"><input v-model.trim="name" required maxlength="40" placeholder="输入每天想坚持的习惯"><button class="primary"><Plus/>添加习惯</button></form>
<p>今日完成 {{d.habits.filter(h=>h.days.includes(s.today)).length}} / {{d.habits.length}} · 点击日期可以补签或取消近七天的打卡</p>
<div class="item wrap" v-for="h in d.habits" :key="h.id">
<div class="grow"><b>{{h.title}}</b><p>连续 {{streak(h,s.today)}} 天 · 累计 {{h.days.length}} 天</p></div>
<div class="week"><button v-for="k in week" :key="k" :title="k" :class="{checked:h.days.includes(k)}" @click="toggle(h,k)">{{k===s.today?'今':k.slice(-2)}}<br>{{h.days.includes(k)?'✓':'·'}}</button></div>
<button class="icon" title="删除" @click="remove(h)"><Trash2/></button></div>
<button v-if="d.habits.length" @click="clear">清空习惯</button>
<div v-else class="empty">添加第一个习惯，开始连续签到。</div></section></template>

