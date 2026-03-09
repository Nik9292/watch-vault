import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import vLazyImg from './directives/vLazyImg'

const app = createApp(App)

app.use(createPinia())
app.use(router)

app.directive('lazy-img', vLazyImg)

app.mount('#app')
