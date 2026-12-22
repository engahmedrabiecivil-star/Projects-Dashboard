# Alex U-Section Live Dashboard

لوحة متابعة حيّة لطلبات الاستلام (IR) في مشروع Alex U-Section: من Block 1 لـ Block 26، ومن St 8+500 لـ St 9+500.

## التحديث

**أسرع طريقة:** افتح الداشبورد ودوس زرار **UPLOAD FOLLOW-UP** فوق على الشمال، واختار ملف المتابعة (PDF أو Excel). الداشبورد هتتحدّث على جهازك إنت بس (ومتسجّلة على نفس المتصفح لحد ما تدوس back to live).

**علشان اللينك يتحدّث لكل الناس:**


1. ارفع ملف المتابعة الجديد داخل فولدر `input/`، Excel باسم `U_Section_Follow_up.xlsx` أو PDF باسم `U_Section_Follow_up.pdf`. الـ Action بياخد أحدث ملف اترفع.
   من موقع GitHub: افتح فولدر `input` ثم **Add file → Upload files**، ثم **Commit changes**.
2. الـ GitHub Action بيفرّغ الملف أوتوماتيك ويحدّث `data.json` خلال دقيقة أو اتنين.
3. الصفحة بتعيد قراية البيانات كل ٥ دقايق، وكل ما تفتحها.

## الملفات

- `index.html`: صفحة الداشبورد.
- `data.json`: البيانات (نشاط × بلوك × حالة).
- `tools/parse_followup.py`: سكريبت تفريغ الـ PDF.
- `.github/workflows/update-data.yml`: الـ Action اللي بيشغّل السكريبت.

قراءة الألوان: الأخضر = اتسلّم (CLOSED)، الأصفر أو كلمة WAITING = منتظر، الأبيض = لم يبدأ، البرتقاني أو الأسود أو N/A = لا ينطبق.
