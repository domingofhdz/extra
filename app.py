from flask import Flask, render_template, send_from_directory

app = Flask(__name__)

# pwa archivos
@app.route('/manifest.json')
def manifest():
    return send_from_directory(
        app.static_folder, 
        'manifest.json', 
        mimetype='application/manifest+json'
    )

@app.route('/pwa-sw.js')
def sw():
    return send_from_directory(
        app.static_folder, 
        'pwa-sw.js', 
        mimetype='application/javascript'
    )

# pwa rutas
@app.route('/offline')
def offline():
    return render_template('offline.html')

@app.route('/ping')
def ping():
    return "Hola"

# app rutas
@app.route('/')
def index():
    return render_template('index.html')
