# Ray D Televideo

Televideo moderno in formato **9:16** per dispositivi mobile, con numerazione ufficiale (100–777 + 800 Preferiti), aggiornamento automatico in tempo reale, temi **Notte / Carta / Classico** ed esportazione in **PNG (1080×1920)** e **PDF (9:16 e A4)**.

## Pubblicazione online con GitHub Pages

Il workflow `.github/workflows/pages.yml` pubblica automaticamente la versione web HTML su GitHub Pages ad ogni push sul branch `main` (o manualmente dalla scheda **Actions**).

1. Vai su **Settings → Pages** nel repository GitHub.
2. In **Build and deployment → Source**, seleziona **GitHub Actions**.
3. Al termine dell'esecuzione del workflow **Deploy GitHub Pages**, l'app sarà disponibile all'indirizzo:
   `https://<utente>.github.io/<nome-repository>/`

## Generazione APK Android con GitHub Actions

Il workflow `.github/workflows/android-apk.yml` compila automaticamente l'app Android con **Capacitor**, applica l'icona personalizzata **Ray D Televideo**, blocca l'orientamento verticale e carica il file APK negli artefatti.

1. Apri la scheda **Actions → Build Android APK** sul repository.
2. Avvia il workflow (oppure fai push su `main`).
3. Scarica **`Ray-D-Televideo-APK`** dalla sezione **Artifacts** e installa `Ray-D-Televideo.apk` sul telefono Android.

### Firma Release opzionale

Per generare anche un APK **release** firmato (e allegarlo automaticamente alle GitHub Release sui tag `v*`), aggiungi questi segreti in **Settings → Secrets and variables → Actions**:

- `ANDROID_KEYSTORE_BASE64`
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`

### Protezione barra di stato e tasti di navigazione Android

Il workflow APK applica automaticamente le **safe area native Android** (compatibile con Android 7–16+, notch/foro fotocamera, barra gesti e barra a 3 pulsanti) così l'app non copre mai orario, percentuale batteria o pulsanti di navigazione:

- `MainActivity.java`: gestisce `WindowInsetsCompat.Type.systemBars() | displayCutout()` con `ViewCompat.setOnApplyWindowInsetsListener` sul contenitore principale e sfondo scuro `#0B0D10` con icone di sistema chiare.
- `values/styles.xml` e `values-v35/styles.xml`: `android:fitsSystemWindows="true"`, colori barre di sistema e `android:windowOptOutEdgeToEdgeEnforcement="true"` su API 35+.
- `capacitor.config.json`: `StatusBar.overlaysWebView: false`, `backgroundColor: "#0b0d10"`, `style: "DARK"`.
- Header superiore e dock inferiore CSS: altezze flessibili (`min-h-*`) con `pt-safe` / `pb-safe`.

## Dati in tempo reale su GitHub Pages e APK

Quando l'app gira senza backend Node/Express (come su GitHub Pages o dentro l'APK Android), attiva automaticamente il recupero diretto dal client per **Open-Meteo**, **BCE Frankfurter**, **Serie A / Serie B / Champions League** e i feed RSS pubblici italiani, mantenendo l'aggiornamento automatico ogni 60 secondi.
