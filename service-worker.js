/**
 * EcoRewards Service Worker
 * Provides offline functionality and PWA capabilities
 */

const CACHE_NAME = 'ecorewards-v1.0.0';
const urlsToCache = [
    '/',
    '/index.html',
    '/css/styles.css',
    '/js/app.js',
    '/js/qr-handler.js',
    '/js/storage.js',
    '/js/chart-handler.js',
    '/assets/logo.js',
    '/manifest.json',
    // External dependencies
    'https://unpkg.com/html5-qrcode',
    'https://cdn.jsdelivr.net/npm/chart.js'
];

// Install event - cache resources
self.addEventListener('install', function(event) {
    console.log('EcoRewards Service Worker: Installing...');
    
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(function(cache) {
                console.log('EcoRewards Service Worker: Caching resources');
                return cache.addAll(urlsToCache);
            })
            .catch(function(error) {
                console.error('EcoRewards Service Worker: Cache failed', error);
            })
    );
    
    // Force the waiting service worker to become the active service worker
    self.skipWaiting();
});

// Activate event - clean up old caches
self.addEventListener('activate', function(event) {
    console.log('EcoRewards Service Worker: Activating...');
    
    event.waitUntil(
        caches.keys().then(function(cacheNames) {
            return Promise.all(
                cacheNames.map(function(cacheName) {
                    if (cacheName !== CACHE_NAME) {
                        console.log('EcoRewards Service Worker: Deleting old cache', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
    
    // Claim control of all clients
    self.clients.claim();
});

// Fetch event - serve cached content when offline
self.addEventListener('fetch', function(event) {
    // Skip non-GET requests and chrome-extension requests
    if (event.request.method !== 'GET' || event.request.url.startsWith('chrome-extension://')) {
        return;
    }
    
    event.respondWith(
        caches.match(event.request)
            .then(function(response) {
                // Return cached version if available
                if (response) {
                    return response;
                }
                
                // Clone the request because it's a stream that can only be consumed once
                const fetchRequest = event.request.clone();
                
                return fetch(fetchRequest).then(function(response) {
                    // Check if we received a valid response
                    if (!response || response.status !== 200 || response.type !== 'basic') {
                        return response;
                    }
                    
                    // Clone the response because it's a stream that can only be consumed once
                    const responseToCache = response.clone();
                    
                    // Add successful responses to cache
                    caches.open(CACHE_NAME)
                        .then(function(cache) {
                            cache.put(event.request, responseToCache);
                        });
                    
                    return response;
                }).catch(function(error) {
                    console.log('EcoRewards Service Worker: Fetch failed for', event.request.url, error);
                    
                    // Return offline page for navigation requests when offline
                    if (event.request.destination === 'document') {
                        return caches.match('/index.html');
                    }
                    
                    throw error;
                });
            })
    );
});

// Message event - handle messages from the main thread
self.addEventListener('message', function(event) {
    console.log('EcoRewards Service Worker: Received message', event.data);
    
    if (event.data && event.data.type) {
        switch (event.data.type) {
            case 'SKIP_WAITING':
                self.skipWaiting();
                break;
                
            case 'GET_VERSION':
                event.ports[0].postMessage({
                    version: CACHE_NAME
                });
                break;
                
            case 'CACHE_URLS':
                if (event.data.urls && Array.isArray(event.data.urls)) {
                    caches.open(CACHE_NAME).then(function(cache) {
                        return cache.addAll(event.data.urls);
                    }).then(function() {
                        event.ports[0].postMessage({
                            success: true,
                            message: 'URLs cached successfully'
                        });
                    }).catch(function(error) {
                        event.ports[0].postMessage({
                            success: false,
                            message: 'Failed to cache URLs: ' + error.message
                        });
                    });
                }
                break;
                
            default:
                console.log('EcoRewards Service Worker: Unknown message type', event.data.type);
        }
    }
});

// Background sync event (for future offline functionality)
self.addEventListener('sync', function(event) {
    console.log('EcoRewards Service Worker: Background sync', event.tag);
    
    if (event.tag === 'background-sync-qr-data') {
        event.waitUntil(
            // Future: Sync offline QR scan data when connection is restored
            syncQRData()
        );
    }
});

// Push event (for future push notifications)
self.addEventListener('push', function(event) {
    console.log('EcoRewards Service Worker: Push received', event);
    
    const options = {
        body: event.data ? event.data.text() : 'New EcoRewards notification',
        icon: '/assets/icons/icon-192x192.png',
        badge: '/assets/icons/badge-72x72.png',
        vibrate: [100, 50, 100],
        data: {
            dateOfArrival: Date.now(),
            primaryKey: 'ecorewards-notification'
        },
        actions: [
            {
                action: 'explore',
                title: 'Open App',
                icon: '/assets/icons/icon-192x192.png'
            },
            {
                action: 'close',
                title: 'Close',
                icon: '/assets/icons/close-icon.png'
            }
        ]
    };
    
    event.waitUntil(
        self.registration.showNotification('EcoRewards', options)
    );
});

// Notification click event
self.addEventListener('notificationclick', function(event) {
    console.log('EcoRewards Service Worker: Notification clicked', event);
    
    event.notification.close();
    
    if (event.action === 'explore') {
        // Open the app
        event.waitUntil(
            clients.openWindow('/')
        );
    } else if (event.action === 'close') {
        // Just close the notification
        return;
    } else {
        // Default action - open the app
        event.waitUntil(
            clients.openWindow('/')
        );
    }
});

// Helper function for future offline QR data sync
async function syncQRData() {
    try {
        // Future implementation: Sync offline QR scan data
        console.log('EcoRewards Service Worker: Syncing offline QR data...');
        
        // This would retrieve offline data from IndexedDB and sync with server
        // For now, just log that sync was attempted
        
        return Promise.resolve();
    } catch (error) {
        console.error('EcoRewards Service Worker: QR data sync failed', error);
        throw error;
    }
}

// Error handling
self.addEventListener('error', function(event) {
    console.error('EcoRewards Service Worker: Error occurred', event.error);
});

self.addEventListener('unhandledrejection', function(event) {
    console.error('EcoRewards Service Worker: Unhandled promise rejection', event.reason);
});

console.log('EcoRewards Service Worker: Script loaded');