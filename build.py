from pathlib import Path
import base64
root=Path(__file__).parent
read=lambda name:(root/name).read_text()
html=read('page.html').replace('<!--tour-->',read('tour.html')).replace('<!--features-->',read('features.html')).replace('/*style*/',read('style.css')+'\n'+read('motion.css')).replace('/*script*/',read('site.js')+'\n'+read('heart.js')+'\n'+read('story.js')+'\n'+read('features.js')+'\n'+read('motion.js'))
for f in (root/'assets').iterdir():
 if f.suffix=='.txt':
  html+='\n<!-- '+f.stem+'\n'+f.read_text()+' -->'
 else:
  mime='font/woff2' if f.suffix=='.woff2' else 'image/webp'
  html=html.replace('assets/'+f.name,'data:'+mime+';base64,'+base64.b64encode(f.read_bytes()).decode())
(root/'index.html').write_text(html)
