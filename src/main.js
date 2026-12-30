import {createApp} from 'vue'
import {createPinia} from 'pinia'
import {createRouter,createWebHashHistory} from 'vue-router'
import App from './App.vue'
import Focus from './Focus.vue'
import Tasks from './Tasks.vue'
import Habits from './Habits.vue'
import Calendar from './Calendar.vue'
import Stats from './Stats.vue'
import './style.css'
const routes=[Focus,Tasks,Habits,Calendar,Stats].map((component,i)=>({component,path:['/','/tasks','/habits','/calendar','/stats'][i]}))
routes.push({path:'/:pathMatch(.*)*',redirect:'/'})
createApp(App).use(createPinia()).use(createRouter({history:createWebHashHistory(),routes})).mount('#app')
