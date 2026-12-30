<script setup>
defineProps(['rows'])
</script>
<template><p v-if="!rows.length">暂无专注记录</p><div class="item" v-for="r in rows" :key="r.id"><div>{{r.title}}<p>{{r.category}} · {{r.date}} {{new Date(r.at).toTimeString().slice(0,5)}} 完成</p></div><small>{{r.minutes}} 分钟</small></div></template>

