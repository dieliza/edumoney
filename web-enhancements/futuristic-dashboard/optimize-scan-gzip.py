"""Build-only gzip optimization. Input/output paths contain only public static assets."""
import sys, json, base64, zlib, hashlib, concurrent.futures
import zopfli.gzip
items=json.load(open(sys.argv[1]))
def optimize(item):
 old=base64.b64decode(item['base64']);raw=zlib.decompress(old,31);new=zopfli.gzip.compress(raw,numiterations=3)
 assert zlib.decompress(new,31)==raw
 return {'oldHash':item['hash'],'hash':hashlib.sha256(new).hexdigest(),'base64':base64.b64encode(new).decode(),'saved':len(old)-len(new),'url':item['url']}
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
 result=[r for r in pool.map(optimize,items) if r['saved']>0]
json.dump(result,open(sys.argv[2],'w'))
