# EU-Produkthaftung Prüfliste — PROJEKT EX AR-Shooter V1 Taktik-Feld

**Hinweis:** Keine Rechtsberatung. Interne Prüfliste und Nachweis-Akte gemäß Richtlinie (EU) 2024/2853 (ab 09.12.2026).

Stand: 24.12.2026 · Version: V1.0 Vorschau (GitHub Pages Demo, noch kein Livegang auf projektex.de / kein App-Store-Upload).

| # | Prüfpunkt | Status | Nachweis / Maßnahme |
|---|---|---|---|
| 1 | **Einordnung** | GELB | Browser-PWA / AR-Spiel (Verbraucher als Endnutzer). Körper-/Umgebungsrisiko bei Bewegung mit Live-Kamera → deutlicher Sicherheitshinweis direkt in der Lobby („Nur in sicherer Umgebung spielen, auf echte Personen & Hindernisse achten“). |
| 2 | **Tests dokumentiert** | GRÜN | Automatisierte Playwright-Tests im Querformat (844×390) + `vorschau-pruefen` (0 Konsolenfehler, 0 Seitenfehler, 0 404-Assets) + visuelle Screenshot-Prüfung aller Kernansichten. |
| 3 | **Daten-Schutz vor Verlust** | GRÜN | Rein clientseitige Web-App ohne Speicherung personenbezogener Daten auf eigenen Servern; kein Konto, kein Login, keine Zahlungsdaten. |
| 4 | **Sicherheit** | GRÜN | Alle Skripte & 3D-Assets lokal gebündelt (Three.js, PeerJS 1.5.4). Kamera-Zugriff nur über HTTPS und explizite Browser-Freigabe. Kein `eval`, keine fremden Tracking-Skripte. |
| 5 | **KI-Komponenten** | GRÜN | Keine KI-/LLM-Entscheidungen im Spielablauf (Übungsgegner sind rein deterministische Regel-Bots). |
| 6 | **Update-Pflicht** | GELB | Vor öffentlichem Livegang / Store-Upload: Wartungs- und Update-Plan sowie eigener TURN-/Signaling-Server (statt öffentlichem PeerJS-Server) festlegen. |
| 7 | **Vertrag** | OFFEN | Vor kommerziellem Verkauf/Lizenzierung an B2B-Kunden mit Anwalt abstimmen. |
| 8 | **Versicherung** | OFFEN | Vor kommerziellem Livegang Deckung Software-Produkthaftung mit Versicherungsmakler klären. |
| 9 | **Akte** | GRÜN | Dokumentiert unter `/workspace/app-studio/ar-shooter/v1-taktik-feld/PRODUKTHAFTUNG-ar-shooter-v1.md`. |
