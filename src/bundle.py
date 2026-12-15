from pathlib import Path
import base64,re,html
for directory in ["out","tmp","built","built/icons","built/linux"]:
 Path(directory).mkdir(parents=True,exist_ok=True)
d=Path('dist')
text=(d/'index.html').read_text()
def url(file,mime):
 return 'data:'+mime+';base64,'+base64.b64encode((d/file).read_bytes()).decode()
css=re.sub(r'url\((fonts/[^)]+)\)',lambda m:'url("'+url(m[1],'font/woff')+'")',(d/'style.css').read_text())
css+='@supports not (height:100dvh){main{height:calc(100vh - var(--head))}body.focus #workspace{height:100vh}}'
text=text.replace('logo.svg',url('logo.svg','image/svg+xml')).replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
text=text.replace('<meta charset="utf-8">','''<meta charset="utf-8">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data: blob:; media-src blob:; form-action 'none'; base-uri 'none'">''')
text=re.sub(r'\s*<script defer src=".*?"></script>', '',text)
js='\n'.join((d/file).read_text() for file in ['terrain.js','video.js','app.js'])
js=Path('src/bridge.js').read_text()+'\n'+js.replace('function download(blob,name){','function download(blob,name){\n  if(fileHost){nativeExport(blob,name);return}')
js=js.replace("if(!navigator.canShare", "if(fileHost)return false;\n  if(!navigator.canShare")
js=js.replace("content.innerHTML=selectField('format'", "if(!document.createElement('canvas').toDataURL('image/webp').startsWith('data:image/webp'))labels.splice(2,1);\n    content.innerHTML=selectField('format'")
assert '</script' not in js
licenses='\n'.join(p.read_text() for p in sorted((d/'fonts').glob('*.txt'),reverse=True))
text=text.replace('</body>','<template id="licenses">'+html.escape(licenses)+'</template>\n<script>\n'+js+'\n</script>\n</body>')
Path('built/index.html').write_text(text)
Path('out/Isolines-Offline.html').write_text(text)
Path('tmp/bundle.js').write_text(js)
