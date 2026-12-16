from pathlib import Path
import base64,re
root=Path(__file__).parent
p=root/'echo'
html=(p/'index.html').read_text()
def embed(m):
 js=(p/m[1]).read_text()
 js=re.sub(r"'([a-z]+\.webp)'",lambda q:"'data:image/webp;base64,"+base64.b64encode((p/q[1]).read_bytes()).decode()+"'",js)
 return '<script>'+js+'</script>'
(root/'Elemental-Echo.html').write_text(re.sub('<script src="([^"]+)"></script>',embed,html))
