"""Servidor local para probar la web: sin caché, con hilos y con cola larga (el de Python por defecto corta
conexiones cuando una página pide muchos archivos a la vez). Si la dirección no existe sirve 404.html, como GitHub Pages.
  python pruebas/servidor.py [carpeta] [puerto]      (por defecto: la carpeta de la web y el 8793)
"""
import functools, http.server, os, pathlib, sys

PREFIJO = '/attrezzos-web/'


class SinCache(http.server.SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def send_error(self, code, message=None, explain=None):
        pagina = pathlib.Path(self.directory) / '404.html'
        if code == 404 and pagina.exists():
            cuerpo = pagina.read_bytes()
            self.send_response(404); self.send_header('Content-Type', 'text/html; charset=utf-8'); self.send_header('Content-Length', str(len(cuerpo))); self.end_headers()
            if self.command != 'HEAD': self.wfile.write(cuerpo)
            return
        super().send_error(code, message, explain)

    def translate_path(self, path):
        # En GitHub Pages la web vive en /attrezzos-web/ y 404.html usa <base href="/attrezzos-web/">: aquí ese prefijo
        # lleva a la misma carpeta, para que la 404 cargue sus estilos también en local
        if path == PREFIJO.rstrip('/') or path.startswith(PREFIJO):
            path = '/' + path[len(PREFIJO):]
        return super().translate_path(path)

    def log_message(self, *a):
        pass


class Servidor(http.server.ThreadingHTTPServer):
    request_queue_size = 256
    daemon_threads = True


if __name__ == '__main__':
    carpeta = sys.argv[1] if len(sys.argv) > 1 else str(pathlib.Path(__file__).resolve().parent.parent)
    puerto = int(sys.argv[2]) if len(sys.argv) > 2 else 8793
    print(f'http://127.0.0.1:{puerto}/  ({os.path.abspath(carpeta)})', flush=True)
    Servidor(('127.0.0.1', puerto), functools.partial(SinCache, directory=carpeta)).serve_forever()
