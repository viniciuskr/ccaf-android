# CCA-F em 30 dias (Android)

App de estudos para a Claude Certified Architect – Foundations, empacotado com Capacitor.
O conteúdo fica em `www/` (`index.html` e `lessons.js`). Funciona offline; o progresso fica salvo no aparelho.

## Gerar o APK pelo GitHub (sem instalar nada)
1. Crie um repositório no GitHub e envie esta pasta para a branch `main`.
2. O workflow **Gerar APK** roda sozinho (ou rode em Actions → Gerar APK → Run workflow).
3. Ao terminar, baixe o artefato `ccaf-30-dias-apk` na página da execução, descompacte e instale o `app-debug.apk` no celular (permita "instalar apps desconhecidos").

## Gerar localmente
Requer Node 22+, JDK 21 e Android SDK (Android Studio).

    npm install
    npx cap sync android
    cd android && ./gradlew assembleDebug

O APK sai em `android/app/build/outputs/apk/debug/app-debug.apk`.

## Atualizar o conteúdo
Edite `www/lessons.js`, faça commit e o workflow gera um APK novo.
