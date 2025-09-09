import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import './styles/tailwind.css'
import GlobalLoading from './components/global-loading/GlobalLoading.vue'

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.component('GlobalLoading', GlobalLoading)

app.mount('#app')
