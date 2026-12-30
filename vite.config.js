import {defineConfig} from 'vite'
import vue from '@vitejs/plugin-vue'
import fs from 'node:fs'
import path from 'node:path'

// Keep the release portable for classroom demos without a server.
const portable = {
  name: 'portable-html',
  apply: 'build',
  enforce: 'post',
  writeBundle(options) {
    const dir = options.dir
    const file = path.join(dir, 'index.html')
    const read = src => fs.readFileSync(path.join(dir, src), 'utf8')
    const html = fs.readFileSync(file,'utf8')
      .replace(/<script[^>]*src="([^"]+)"[^>]*><\/script>/g, (_,src) =>
        '<script type="module">'+read(src).replace(/<\/script/gi,'<\\/script')+'</script>')
      .replace(/<link[^>]*href="([^"]+\.css)"[^>]*>/g, (_,src) => '<style>'+read(src)+'</style>')
    fs.writeFileSync(file, html)
  }
}
export default defineConfig({base:'./',plugins:[vue(),portable],build:{modulePreload:false,rollupOptions:{output:{inlineDynamicImports:true}}}})
