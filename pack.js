import fs from 'node:fs'
const html=fs.readFileSync('dist/dev.html','utf8')
const read=path=>fs.readFileSync('dist/'+path,'utf8')
fs.writeFileSync('Tres Deseos.html',html.replace(/<script [^>]*src="([^"]+)"><\/script>/,(_,path)=>'').replace(/<link [^>]*href="([^"]+\.css)">/,(_,path)=>'<style>'+read(path)+'</style>').replace('</body>',()=>'<script type="module">'+read(html.match(/src="([^"]+\.js)"/)[1]).replaceAll('</script>','<\\/script>')+'</script></body>'))
fs.copyFileSync('Tres Deseos.html', 'dist/index.html')
