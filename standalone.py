import glob,base64,re,json,pathlib
def data(p,m):return 'data:'+m+';base64,'+base64.b64encode(open(p,'rb').read()).decode()
js=open(glob.glob('dist/assets/*.js')[0]).read()
css=re.sub(r'url\(/assets/(.*?\.woff2)\)',lambda m:'url('+data('dist/assets/'+m[1],'font/woff2')+')',open(glob.glob('dist/assets/*.css')[0]).read())
photos={pathlib.Path(p).stem:data(p,'image/jpeg') for p in glob.glob('public/*.jpg')}
assert 'window.photos' in js
js=js.replace('/bags.svg',data('public/bags.svg','image/svg+xml')).replace('</script','<\\/script')
open('../Fresh-Mart.html','w').write('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Fresh Mart</title><style>'+css+'</style><div id="root"></div><script>window.photos='+json.dumps(photos)+'</script><script type="module">'+js+'</script>')
