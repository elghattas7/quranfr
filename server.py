#!/usr/bin/env python3
"""
Serveur HTTP simple avec support CORS pour le lecteur de Coran
"""

import http.server
import socketserver
import os
import mimetypes
from urllib.parse import urlparse

class CORSHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # Ajouter les en-têtes CORS
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', '*')
        self.send_header('Cross-Origin-Embedder-Policy', 'require-corp')
        self.send_header('Cross-Origin-Opener-Policy', 'same-origin')
        super().end_headers()
    
    def do_OPTIONS(self):
        # Gérer les requêtes OPTIONS pour CORS
        self.send_response(200)
        self.end_headers()
    
    def guess_type(self, path):
        # Assurer le bon type MIME pour les PDF
        mimetype, encoding = mimetypes.guess_type(path)
        if path.endswith('.pdf'):
            mimetype = 'application/pdf'
        elif path.endswith('.js'):
            mimetype = 'application/javascript'
        elif path.endswith('.css'):
            mimetype = 'text/css'
        elif path.endswith('.html'):
            mimetype = 'text/html'
        return mimetype, encoding
    
    def log_message(self, format, *args):
        # Log personnalisé
        print(f"[{self.date_time_string()}] {format % args}")

def run_server(port=8000):
    # Changer vers le répertoire du script
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    
    print(f"🚀 Démarrage du serveur Coran sur le port {port}")
    print(f"📁 Répertoire: {os.getcwd()}")
    print(f"🌐 URL: http://localhost:{port}")
    print(f"📖 PDF: {os.path.exists('quranFR.pdf')}")
    
    with socketserver.TCPServer(("", port), CORSHTTPRequestHandler) as httpd:
        print(f"✅ Serveur démarré avec succès")
        print("Appuyez sur Ctrl+C pour arrêter")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n🛑 Arrêt du serveur")

if __name__ == "__main__":
    run_server()
