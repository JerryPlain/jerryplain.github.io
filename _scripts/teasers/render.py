# render.py HTML keyframes OUTDIR t1,t2,...  |  render2.py HTML frames OUTDIR fps
# opens its own tab so several renders can run at once
import json, sys, time, base64, urllib.request, websocket, os
html, mode, out = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(out, exist_ok=True)
req = urllib.request.Request('http://127.0.0.1:9222/json/new?about:blank', method='PUT')
tab = json.load(urllib.request.urlopen(req))
ws = websocket.create_connection(tab['webSocketDebuggerUrl'], timeout=120)
i = [0]
def cmd(m, **p):
    i[0] += 1; ws.send(json.dumps({'id': i[0], 'method': m, 'params': p}))
    while True:
        r = json.loads(ws.recv())
        if r.get('id') == i[0]:
            if 'error' in r: print(r)
            return r
def ev(e):
    r = cmd('Runtime.evaluate', expression=e, awaitPromise=True, returnByValue=True).get('result', {})
    if 'exceptionDetails' in r:  # a page error must stop the render, not leave a half-drawn frame
        raise SystemExit('page error: ' + json.dumps(r['exceptionDetails'])[:400])
    return r.get('result', {}).get('value')
W, H = 736, 460
cmd('Emulation.setDeviceMetricsOverride', width=W, height=H, deviceScaleFactor=2, mobile=False)
cmd('Page.enable')
cmd('Page.navigate', url='file://' + os.path.abspath(html) + '?v=%d' % time.time() + ('&' + os.environ['Q'] if os.environ.get('Q') else ''))
time.sleep(2.5)
T = ev('window.ready.then(r => r.T)'); print('T', T)
if not T: raise SystemExit('page did not start (window.ready missing)')
def shot(path):
    r = cmd('Page.captureScreenshot', format='png', clip={'x': 0, 'y': 0, 'width': W, 'height': H, 'scale': 1})
    open(path, 'wb').write(base64.b64decode(r['result']['data']))
try:
    if mode == 'keyframes':
        for s in sys.argv[4].split(','):
            ev('seek(%s); 1' % s); shot(os.path.join(out, 'k_%05.2f.png' % float(s)))
    else:
        fps = float(sys.argv[4]); n = int(round(T * fps)); t0 = time.time()
        for k in range(n):
            ev('seek(%f); 1' % (k / fps)); shot(os.path.join(out, 'f_%05d.png' % k))
            if k % 200 == 0: print(k, n, round(time.time() - t0, 1), flush=True)
finally:
    urllib.request.urlopen('http://127.0.0.1:9222/json/close/' + tab['id'])
print('done')
