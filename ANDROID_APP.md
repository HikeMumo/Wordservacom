# WorldServa Android app

This repository builds an installable Android APK shell for the existing WorldServa service.

- App label: WorldServa
- Android application ID: com.worldserva.app
- App launch target: https://worldserva-secure.onrender.com
- Packaging: Capacitor Android WebView container (hybrid app)

## Build the APK

Open GitHub Actions and run **Build WorldServa Android APK**. Download the
`WorldServa-Android-APK` artifact from the completed workflow run.

The first workflow produces a debug-signed APK for installation/testing. A
Play Store release needs a separately managed signing key and a release build.

This is an Android application package, but the current screens and business
logic remain web-based and are served by WorldServa. A fully native rewrite is
a separate project and is not implied by this wrapper.
