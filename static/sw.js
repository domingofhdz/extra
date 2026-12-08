// Creamos una función para mandar a llamar la ruta completa del proyecto y poder pasar como parámetro el archivo para conformar la ruta, esto para evitar redundancia.
function asset(file) {
    return `/${(file ? file : "")}`
}

function syncNotifications(reg) {}
function periodicSyncNotifications(reg) {}

// Usamos un sufijo de acuerdo al nombre de nuestra aplicación web, yo he usado pwa, pero ustedes pueden considerar otro, estas constantes se volverán a utilizar.
const PRECACHENAME          = "pwa-precache-v1"
const SYNCEVENTNAME         = "pwa-sync-notifications"
const PERIODICSYNCEVENTNAME = "pwa-periodic-sync-notifications"

// Definición de la página offline de nuestra aplicación web.
const OFFLINEURL            = asset("offline")

// Definimos los archivos que queremos que funcionen offline.
const PRECACHEFILES         = [
    // Sí o sí tenemos que incluir los iconos, manifest, index.html, ruta manifest del index.html y la página offline.
    asset("static/favicon.ico"),
    asset("static/favicon.png"),
    asset("static/favicon-512x512.png"),
    asset("static/favicon-maskable.png"),
    asset("manifest.json"),
    asset(),
    asset("?source=pwa"),
    OFFLINEURL,

    // Aquí ya puedes añadir los archivos y CDNs del proyecto.
    "https://cdn.jsdelivr.net/npm/bootstrap@5.3.1/dist/css/bootstrap.min.css",
    "https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.4/font/bootstrap-icons.css",
    "https://cdn.jsdelivr.net/npm/bootstrap@6.0.0-alpha.2/dist/css/bootstrap.min.css",
    "https://cdn.jsdelivr.net/npm/bootstrap@6.0.0-alpha.2/dist/js/bootstrap.bundle.min.js"
]

self.addEventListener("message", function (event) {
    console.log("info")
    console.info("Mensaje recibido del cliente:", event.data)
})
self.addEventListener("install", function (event) {
    event.waitUntil(
        (async function () {
            const cache  = await caches.open(PRECACHENAME)
            const length = PRECACHEFILES.length

            for (let x in PRECACHEFILES) {
                const file = PRECACHEFILES[x]
                try {
                    await cache.add(file)
                }
                catch (error) {
                    console.log("error")
                    console.error(`Error al cachear: ${file}`, error)
                }

                self.clients.matchAll({
                    includeUncontrolled: true,
                    type: "window"
                }).then(function (clients) {
                    clients.forEach(function (client) {
                        client.postMessage({
                            subject: "installationProgress",
                            message: {
                                length: length,
                                x: x
                            }
                        })
                    })
                })
            }
        })()

    )
})
self.addEventListener("activate", function (event) {
    // event.waitUntil()
})
self.addEventListener("fetch", function (event) {
    event.respondWith(
        caches.match(event.request)
        .then(function (cachedResponse) {
            return cachedResponse || fetch(event.request).catch(async function (err) {
                if (event.request.mode === "navigate") {
                    const cache = await caches.open(PRECACHENAME)
                    const cachedResponse = await cache.match(OFFLINEURL)

                    return cachedResponse
                }
            })
        })
        .catch(function (err) {
            console.log("error")
            console.error("Boo!", err)
        })
    )
})
self.addEventListener("sync", function (event) {
    console.log("info")
	console.info("sync event", event)

    if (event.tag === SYNCEVENTNAME) {
        event.waitUntil(syncNotifications(registration))
    }
})
self.addEventListener("periodicsync", function (event) {
    console.log("info")
	console.info("periodic sync event", event)

    if (event.tag === PERIODICSYNCEVENTNAME) {
        event.waitUntil(periodicSyncNotifications(registration))
    }
})
self.addEventListener("push", function (event) {
    console.info("info", event.data)

    if (!event.data) return

    const data = event.data.json()
    console.info("info", data)

    if (!data.notification) {
        return
    }

    const notification = data.notification

    self.registration.showNotification(notification.title, {
        body: notification.body,
        icon: notification.icon,
        image: notification.image
    })
})