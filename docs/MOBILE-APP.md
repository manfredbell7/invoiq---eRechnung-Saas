# invoiq als mobile App

## 1. PWA (sofort, 0 €)
Nach dem Deploy ist invoiq installierbar:
- **Android/Chrome:** Menü → „App installieren“
- **iPhone/Safari:** Teilen → „Zum Home-Bildschirm“

Service Worker (`frontend/public/sw.js`): App-Code Network-First, Bilder Cache-First,
API-Antworten (Rechnungs- und Kundendaten) werden **nie** gecacht. Offline erscheint die
zuletzt geladene App bzw. `offline.html`. Bei größeren Änderungen `CACHE` in `sw.js` erhöhen.

## 2. Native App mit Capacitor
Konfiguration: `frontend/capacitor.config.json` (App-ID `de.invoiq.app`).

```bash
cd frontend
npm ci
npm run cap:android   # baut, synchronisiert und öffnet Android Studio
npm run cap:ios       # nur auf macOS mit Xcode
```

Die App lädt die gebaute Web-App aus `dist/` und spricht `https://api.invoiq.de/v1` an.
Die Herkunft der App (`capacitor://localhost`, `https://localhost`) ist im Backend-CORS freigegeben.
Kamera-Rechte für den Belegscan sind in AndroidManifest und Info.plist eingetragen.

### Veröffentlichen
| Store | Kosten | Werkzeug |
|---|---|---|
| Google Play | 25 $ einmalig | Android Studio → Build → Generate Signed Bundle (.aab) |
| Apple App Store | 99 $/Jahr | Xcode (Mac) oder Cloud-Build, z. B. Codemagic (Gratis-Kontingent) |

### Hinweise
- **Apple Richtlinie 4.2:** Reine Website-Hüllen werden oft abgelehnt. Native Mehrwerte
  (Kamera-Belegscan, Push bei neuer Eingangsrechnung, Face ID) erhöhen die Chance.
- **Apple Richtlinie 3.1.1:** In der iOS-App keine Abo-Kaufbuttons/Stripe-Links zeigen,
  Abos nur über die Website abschließen lassen.
- Nach jeder Frontend-Änderung: `npm run cap:sync` und neuen Store-Build hochladen.
