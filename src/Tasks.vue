<script setup>
import {ref,computed} from 'vue'
import {useRouter,useRoute} from 'vue-router'
import {Pencil,Trash2,Plus,Play} from './icons'
import {useStore,uid} from './store'
const s=useStore(),d=s.data,router=useRouter(),route=useRoute()
const query=ref(''),cat=ref(''),status=ref(''),form=ref(null)
function open(a){form.value=a?{...a}:{id:uid(),title:'',category:'学习',goal:1,due:'',done:''}}
if(route.query.add){open();router.replace('/tasks')}
const cats=computed(()=>[...new Set(d.tasks.map(a=>a.category))])
const overdue=a=>!a.done&&a.due&&new Date(a.due).getTime()<s.now
const list=computed(()=>d.tasks.filter(a=>a.title.toLowerCase().includes(query.value.trim().toLowerCase())&&(!cat.value||cat.value===a.category)&&(!status.value||(status.value==='已逾期'?overdue(a):status.value===(a.done?'已完成':'待完成')))))
const count=a=>d.records.filter(r=>r.task===a.id).length
function save(){
 const a=form.value
 if(!a.title.trim()||!a.category.trim())return s.toast('请填写任务名称和分类')
 const i=d.tasks.findIndex(x=>x.id===a.id)
 if(i<0)d.tasks.unshift(a);else d.tasks[i]=a
 form.value=null;query.value=cat.value=status.value=''
}
function remove(a){
 if(!confirm('删除任务？已产生的专注记录会保留。'))return
 if(s.t.task===a.id&&!s.change(0,''))return
 d.tasks=d.tasks.filter(x=>x!==a);cat.value=''
}
function done(a){
 if(s.t.task===a.id&&!s.change(s.t.mode,''))return
 a.done=a.done?'':s.today
}
function confirmClear(){
 if(confirm('清空所有任务？已产生的专注记录会保留。')&&(!s.t.task||s.change(s.t.mode,''))){d.tasks=[];cat.value=''}
}
</script>
<template>
<section>
<div class="filters"><input v-model="query" type="search" placeholder="搜索任务名称" aria-label="搜索任务"><select v-model="cat"><option value="">全部分类</option><option v-for="c in cats" :key="c">{{c}}</option></select><select v-model="status"><option value="">全部状态</option><option>待完成</option><option>已完成</option><option>已逾期</option></select><button class="primary" @click="open()"><Plus/>新建任务</button></div>
<div v-if="!list.length" class="empty">{{d.tasks.length?'没有匹配的任务，请调整筛选条件':'还没有任务，点击「新建任务」开始规划。'}}</div>
<div v-for="a in list" :key="a.id" class="item wrap">
<button class="check" :class="{checked:a.done}" aria-label="切换完成状态" @click="done(a)">{{a.done?'✓':''}}</button>
<div class="grow"><b :class="{strike:a.done}">{{a.title}}</b><p>{{a.category}} · {{count(a)}} / {{a.goal}} 个番茄 <span :class="{accent:overdue(a)}">{{a.due?.replace('T',' ')}} {{overdue(a)?'已逾期':''}}</span></p><progress :value="count(a)" :max="a.goal"></progress></div>
<div class="row"><button v-if="!a.done" class="chip" @click="s.change(0,a.id,true)&&router.push('/')"><Play/>专注</button><button class="icon" title="编辑" @click="open(a)"><Pencil/></button><button class="icon" title="删除" @click="remove(a)"><Trash2/></button></div>
</div>
<button v-if="d.tasks.length" @click="confirmClear">清空所有任务</button>
</section>
<div class="overlay" v-if="form" @click.self="form=null"><form class="dialog" @submit.prevent="save"><h2>任务详情</h2>
<label>任务名称<input required maxlength="80" v-model.trim="form.title" placeholder="例如，完成课程设计"></label>
<label>分类<input required list="categories" maxlength="20" v-model.trim="form.category"></label><datalist id="categories"><option v-for="c in new Set(['学习','工作','生活',...cats])" :key="c">{{c}}</option></datalist>
<label>预计番茄数<input required min="1" max="999" type="number" v-model.number="form.goal"></label>
<label>截止时间（选填）<input type="datetime-local" v-model="form.due"></label>
<div class="row"><button type="button" @click="form=null">取消</button><button class="primary">保存任务</button></div></form></div>
</template>

