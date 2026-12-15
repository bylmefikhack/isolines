# Сборка

Все команды выполняются из корня проекта. Для веб-редактора достаточно файлов из `dist/`. Для запуска через локальный сервер выполните `python3 -m http.server 8080 --bind 127.0.0.1 --directory dist` и откройте http://127.0.0.1:8080/.

## Автономный редактор и ресурсы

Нужны Node.js 22.12+ и Python 3.10+. Используйте Node.js 24 для повторения тестовой среды.

```sh
npm ci
npm run build
npm test
```

Получится файл `out/Isolines-Offline.html`. В нём встроены скрипты, шрифты и стили. В каталоге `built/` появятся HTML и иконки для приложений. Тест в jsdom с Canvas проверяет 12 миниатюр, генерацию, отмену, цвета, сохранение, передачу PNG и JSON. Перед следующими шагами выполните сборку ресурсов.

## Linux

На Debian с установленными GCC, GTK 3, WebKitGTK 4.1, JavaScriptCoreGTK 4.1, GLib, GdkPixbuf, tar и dpkg выполните `bash src/linux/build.sh`. В каталоге `out/` появятся DEB и tar.gz. Скрипт рассчитан на машину x86-64.

## Android

Установите Java 21 с keytool, SDK Platform 35 и Android Build Tools 35.0.0. Укажите корень SDK в ANDROID_HOME. Положите Eclipse Compiler for Java 3.40.0 в `tools/ecj.jar`. Понадобятся Bash, OpenSSL и zip. Выполните `bash src/android/build.sh`.

При первом запуске создаётся локальный ключ тестовой сборки. Скрипт хранит его в `$HOME/.local/share/isolines-build` либо в каталоге ISOLINES_KEYS вне репозитория. Сохраните собственный ключ для будущих обновлений. Не публикуйте его. Новый ключ не позволит обновить поверх существующего APK с другой подписью.

## Windows x64

На Linux установите Zig 0.14.1, Python с Pillow, zip, file и binutils. Распакуйте NuGet-пакет Microsoft.Web.WebView2 версии 1.0.2903.40 в `tools/wv/`, чтобы там находились `build/native/`, LICENSE.txt и NOTICE.txt. Выполните `bash src/windows/build.sh`. Переменная ZIG позволяет задать абсолютный путь к Zig.

## Apple

Для сборки на Mac используйте проект из архива Isolines-Xcode.zip. Чтобы создать его из актуальных исходников, установите Pillow и pbxproj 4.3.3 в окружение Python и выполните команды ниже.

```sh
python3 src/apple/package.py
python3 src/apple/project.py
open built/Isolines-Xcode/Isolines.xcodeproj
```

Выберите схему Isolines-iOS или Isolines-Mac. Для iPhone выберите команду в Signing & Capabilities, подключите устройство и нажмите ⌘R. Если Bundle Identifier занят, задайте свой.

Для экспериментальной кросс-сборки из Linux используется `bash src/apple/package.sh`. Нужны Clang, LLD и LLVM 19 с суффиксом -19, rcodesign 0.29, zip и Pillow. Этот путь использует минимальные объявления интерфейсов и создаёт неподписанный IPA и Mac-приложение с локальной подписью. При сборке в Xcode используются системные заголовки Apple SDK. Проверяйте запуск и подпись на целевых устройствах перед распространением.
