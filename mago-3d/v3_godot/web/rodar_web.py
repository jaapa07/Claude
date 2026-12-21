"""Servidor local para a versão web exportada (Godot exige http://, não abre via file://).
Uso: python rodar_web.py   -> abre http://localhost:8060 no navegador."""
import http.server, os, socketserver, webbrowser

PORTA = 8060
os.chdir(os.path.dirname(os.path.abspath(__file__)))


class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".wasm": "application/wasm", ".pck": "application/octet-stream"}

    def end_headers(self):
        self.send_header("Cross-Origin-Opener-Policy", "same-origin")
        self.send_header("Cross-Origin-Embedder-Policy", "require-corp")
        super().end_headers()


with socketserver.TCPServer(("", PORTA), H) as s:
    print(f"RPG Arcano v3 em http://localhost:{PORTA}  (Ctrl+C para sair)")
    webbrowser.open(f"http://localhost:{PORTA}")
    s.serve_forever()
