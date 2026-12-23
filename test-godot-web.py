"""Smoke-test the packaged Godot web build using local Chrome."""
import os, subprocess, tempfile, threading, time, json
import urllib.request
import websocket
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
root=Path(__file__).resolve().parent
os.chdir(root)
server=ThreadingHTTPServer(("127.0.0.1",0),SimpleHTTPRequestHandler)
threading.Thread(target=server.serve_forever,daemon=True).start()
try:
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as profile:
        result=subprocess.Popen([r"C:\Program Files\Google\Chrome\Application\chrome.exe",
            "--headless","--use-angle=swiftshader","--enable-unsafe-swiftshader","--no-first-run",
            f"--user-data-dir={profile}","--remote-debugging-port=9228","--remote-allow-origins=*",
            f"http://127.0.0.1:{server.server_port}/arcade.html"],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        try:
            for _ in range(180):
                try:
                    tabs=json.load(urllib.request.urlopen("http://127.0.0.1:9228/json"))
                    tab=next(t for t in tabs if t["type"]=="page")
                    ws=websocket.create_connection(tab["webSocketDebuggerUrl"],timeout=5)
                    ws.send(json.dumps({"id":1,"method":"Runtime.evaluate","params":{
                        "expression":"Boolean(document.querySelector('#godot-village')?.contentWindow?.villageCommand)",
                        "returnByValue":True}}))
                    reply=json.loads(ws.recv()); ws.close()
                    if reply.get("result",{}).get("result",{}).get("value"):
                        print("Godot Web listo y puente JavaScript activo.")
                        break
                except (OSError,ValueError,StopIteration,KeyError,websocket.WebSocketException): pass
                time.sleep(1)
            else: raise RuntimeError("Godot no inició en 180 segundos.")
        finally:
            result.terminate()
            result.wait(timeout=15)
finally:
    server.shutdown()
