from flask import Flask, render_template, send_from_directory, url_for

app = Flask(__name__)

url_for('static', filename='favicon-512x512.png')
url_for('static', filename='favicon-maskable.png')
url_for('static', filename='favicon.png')
url_for('static', filename='favicon.ico')

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/offline')
def offline():
    return render_template('offline.html')

@app.route('/ping')
def ping():
    return "Hola"

@app.route('/manifest.json')
def manifest():
    return send_from_directory(
        app.static_folder, 
        'manifest.json', 
        mimetype='application/manifest+json'
    )

@app.route('/sw.js')
def sw():
    return send_from_directory(
        app.static_folder, 
        'sw.js', 
        mimetype='application/javascript'
    )
