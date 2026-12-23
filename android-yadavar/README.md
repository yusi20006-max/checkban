# چک‌بان

MVP اندروید با Kotlin، Jetpack Compose (راست‌به‌چپ)، Room، WorkManager، AlarmManager و ویجت Glance.

## باز کردن

1. این پوشه را در Android Studio (Ladybug یا جدیدتر) باز کنید.
2. Gradle Wrapper داخل پروژه است (`gradlew`). JDK 17 لازم است. بعد Sync و Run روی دستگاه یا شبیه‌ساز API 26 به بالا.
3. نمونهٔ چک‌ها در اولین اجرا ساخته می‌شود. فونت وزیرمتن در `app/src/main/res/font` است و در `ui/theme/Theme.kt` عوض می‌شود. بکاپ JSON با نسخهٔ وب هم‌خوان است.

## ساخت APK با GitHub Actions

با هر `push` فایل `.github/workflows/build-apk.yml` یک APK دیباگِ امضاشده می‌سازد که مستقیم روی گوشی نصب می‌شود. اجرای دستی هم از تب Actions ممکن است.

1. همین پوشه را ریشهٔ ریپوی گیت‌هاب کنید. `gradlew`، `gradlew.bat` و `gradle/wrapper` باید کامیت شوند.
2. پوش کنید. از تب Actions اجرای **Build APK** را باز کنید.
3. پایین همان اجرا، آرتیفکت `checkban-debug` را دانلود کنید و `app-debug.apk` را نصب کنید.

اگر کل مخزن (وب + پوشهٔ `android-yadavar`) را پوش می‌کنید، ورک‌فلوی ریشهٔ ریپو فقط وقتی فایل‌های اندروید عوض شده‌اند اجرا می‌شود.
