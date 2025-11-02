# Reconnect – Real Social App (MVP)

**Reconnect** ist eine minimalistische, mobile Web-App, die reale Begegnungen zwischen Freunden und Freunden-von-Freunden ermöglicht – ohne Chats, Algorithmen oder öffentliche Feeds.  
Ziel: **spontane, echte Treffen im echten Leben**.

---

## 🚀 Features (MVP)

- Treffen erstellen mit intuitivem **Wheel-Picker** (Tag, Stunde, Minute)
- Auswahl von **Sichtbarkeit**:  
  - Nur Freunde  
  - Freunde + Freunde-von-Freunden (FoF)
- Vorschlags-Feed mit Aktivität, Zeit und Badge
- Profil mit Name, ID und Avatar
- Lokale Datenspeicherung (keine Cloud nötig)
- Installierbare **Progressive Web App (PWA)** für Mobilgeräte
- Datenschutzfreundlich – keine Registrierung, kein Tracking

---

## 🧱 Projektstruktur

reconnect/
├── index.html
├── static/
│ ├── styles.css
│ ├── scripts.js
│ ├── contacts.js
│ ├── manifest.json
│ └── sw.js
└── README.md




---

## ⚙️ Installation & Start

### 1. Lokal starten (VS Code)
- Erweiterung **“Live Server”** installieren  
- Rechtsklick auf `index.html` → **“Open with Live Server”**  
- App läuft auf: `http://localhost:5500`  

### 2. Handy-Test
- Handy und PC im selben WLAN  
- IP-Adresse des PCs aufrufen, z. B. `http://192.168.x.x:5500`

---

## 📱 PWA-Integration

- **manifest.json** beschreibt Name, Icons, Farben, Start-URL  
- **sw.js** cached statische Dateien (Offline-Start möglich)  
- Auf Android/iOS: Browsermenü → *„Zum Startbildschirm hinzufügen“*

---

## 🧩 Datenmodell

##
```
js
profile = { id, name, avatarUrl };
friends = [{ id, name, avatarUrl }];
proposals = [
  { id, authorId, datetime, activity, scope: "friends"|"fof" }
];```



## 🔒 Datenschutzprinzip

- Keine zentrale Speicherung von Benutzerdaten

- Kontakte und Vorschläge werden lokal gespeichert

- Erweiterbar zu Peer-to-Peer-Modell (FoF-Weiterleitung über Freunde)

🧭 Nächste Schritte
- Picker-Logik finalisieren

- Vorschläge in LocalStorage speichern

- PWA-Manifest & Service Worker einbinden

- Netlify/Vercel-Deployment

- Profil-Upload & Privacy-Overlay ergänzen
