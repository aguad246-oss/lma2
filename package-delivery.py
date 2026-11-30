from pathlib import Path
from shutil import copyfile
from zipfile import ZIP_DEFLATED, ZipFile
from html import escape
import sys


ROOT = Path(__file__).resolve().parent.parent
DOWNLOADS = ROOT / "public" / "downloads"
DOWNLOADS.mkdir(parents=True, exist_ok=True)

FILES = [
    ("index.html", "HTML", "html", "المجلد الرئيسي للموقع. ملف HTML الذي يشغل واجهة React."),
    ("src/App.tsx", "TypeScript مع JSX (TSX)", "tsx", "داخل مجلد src. استبدل محتوى App.tsx كاملا بهذا الكود."),
    ("src/content.ts", "TypeScript", "typescript", "داخل مجلد src. البيانات الحقيقية للمشاريع والنصوص العربية والإنجليزية، دون تغيير روابط المشاريع."),
    ("src/components/ProjectPreview.tsx", "TypeScript مع JSX (TSX)", "tsx", "داخل مجلد components الموجود داخل src. نافذة تكبير الصور والتنقل بين المشاريع الثلاثة."),
    ("src/index.css", "CSS", "css", "داخل مجلد src. استبدل محتوى index.css كاملا بهذا التنسيق."),
    ("src/main.tsx", "TypeScript مع JSX (TSX)", "tsx", "داخل مجلد src. ملف تشغيل React واستيراد التنسيق."),
    ("package.json", "JSON", "json", "المجلد الرئيسي. تعريف المكتبات وأوامر التشغيل."),
    ("vite.config.ts", "TypeScript", "typescript", "المجلد الرئيسي. إعدادات أداة البناء Vite."),
    ("tsconfig.json", "JSON مع تعليقات", "jsonc", "المجلد الرئيسي. إعدادات TypeScript."),
    ("public/favicon.svg", "SVG (XML)", "xml", "داخل مجلد public. أيقونة الموقع."),
    (".gitignore", "نص إعدادات Git", "text", "المجلد الرئيسي. يستثني الملفات المولدة من Git."),
    ("playwright.config.ts", "TypeScript", "typescript", "المجلد الرئيسي. إعداد اختبارات المتصفح، وليس مطلوبا لعرض الصفحة."),
    ("tests/portfolio.spec.ts", "TypeScript", "typescript", "داخل مجلد tests. اختبارات المحتوى والتنقل والروابط والتجاوب وإمكانية الوصول."),
]


def package_source():
    sections = [
        "# الأكواد الكاملة لملف أعمال أغيد Aghiad\n",
        "كل مربع أدناه يحتوي ملفا واحدا كاملا. انسخ محتوى المربع فقط إلى المسار المحدد فوقه، مع الحفاظ على امتداد الملف. عند التعديل، استبدل النسخة القديمة كاملة.\n",
        "هذه نسخة React وTypeScript، وليست Java أو ملفات HTML تعمل وحدها دون بناء. لا تخلط TSX بملفات JavaScript. اتبع README-AR.md للتشغيل والنشر.\n",
        "يجب نسخ public/images وsrc/assets/fonts وpublic/licenses من الحزمة أيضا. الصور والخطوط ملفات ثنائية لا تنسخ من مربعات نصية. ملف package-lock.json مرفق كاملا في الحزمة، أو يولد تلقائيا عند تنفيذ npm install.\n",
    ]
    html_blocks = []
    for index, (name, language, fence, location) in enumerate(FILES, 1):
        code = (ROOT / name).read_text(encoding="utf-8").rstrip()
        extension = Path(name).suffix or "دون امتداد مستقل (.gitignore)"
        sections.extend([
            f"## الملف {index}: `{name}`\n",
            f"اللغة: **{language}**\n\nامتداد الملف: **{Path(name).suffix or 'دون امتداد مستقل (.gitignore)'}**\n\nالمكان: {location}\n",
            f"```{fence}\n{code}\n```\n",
        ])
        html_blocks.append(
            f'<section class="file" aria-labelledby="file-{index}">'
            f'<h2 id="file-{index}">اسم الملف {index}: <bdi>{escape(name)}</bdi></h2>'
            f'<p>لغة الملف: <strong>{escape(language)}</strong></p>'
            f'<p>امتداد الملف: <bdi>{escape(extension)}</bdi></p>'
            f'<p>مكان اللصق: {escape(location)}</p>'
            f'<button type="button" data-code="code-{index}">نسخ الكود الكامل</button>'
            f'<pre dir="ltr" tabindex="0"><code id="code-{index}">{escape(code)}</code></pre>'
            '</section>'
        )
    (ROOT / "SOURCE-CODE.md").write_text("\n".join(sections), encoding="utf-8")
    copyfile(ROOT / "SOURCE-CODE.md", DOWNLOADS / "SOURCE-CODE.md")
    copyfile(ROOT / "README-AR.md", DOWNLOADS / "README-AR.md")

    viewer = '''<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Aghiad | نسخ الأكواد الكاملة</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f9f6f0;color:#302c27;font-family:Tahoma,Arial,sans-serif;line-height:1.9}
main{max-width:1100px;margin:auto;padding:45px 24px}h1{font-size:30px;margin:0 0 15px}h2{font-size:20px;overflow-wrap:anywhere}
header{border-bottom:2px solid #9a4e32;padding-bottom:30px;margin-bottom:30px}p{margin:8px 0}a{color:#87452d}
.file{padding-block:20px 36px;border-bottom:1px solid #d4c5b3}.file h2{margin-bottom:12px}.file bdi{font-family:monospace}
button{font:inherit;border:0;background:#9a4e32;color:#fff8ef;padding:9px 20px;cursor:pointer;margin-block:12px;border-radius:3px}
button:hover{background:#793b25}button:focus-visible,a:focus-visible,pre:focus-visible{outline:3px solid #87452d;outline-offset:4px}
pre{direction:ltr;text-align:left;max-height:650px;overflow:auto;background:#eee8de;border:1px solid #d6c9b7;padding:20px;border-radius:3px;line-height:1.65;font-size:13px;tab-size:2;white-space:pre}
code{font-family:Consolas,Menlo,monospace}.notice{color:#665747}#copy-status{position:fixed;bottom:20px;inset-inline:20px;margin:auto;max-width:500px;background:#302c27;color:#fff8ef;padding:10px 20px;text-align:center;border-radius:3px}#copy-status:empty{display:none}
@media(max-width:600px){main{padding:28px 18px}h1{font-size:25px}h2{font-size:17px}pre{font-size:11px;padding:13px}}
</style>
</head>
<body>
<main>
<header>
<h1>Aghiad | الأكواد الكاملة للنسخ واللصق</h1>
<p>كل ملف في مربع مستقل، مع اسمه ولغته وامتداده ومكان لصقه. اضغط زر النسخ الخاص بالملف، ثم استبدل محتوى الملف القديم كاملا.</p>
<p class="notice">المشروع يستخدم React وTypeScript. انسخ مجلدات الصور والخطوط من حزمة المصدر أيضا، ثم اتبع README-AR.md للتشغيل. لا تلصق TSX في ملف HTML أو JavaScript.</p>
<p><a href="README-AR.md">دليل النسخ والتشغيل والنشر</a> | <a href="SOURCE-CODE.md" download>تنزيل الأكواد بصيغة Markdown</a></p>
</header>
<!-- FILE_BLOCKS -->
</main>
<p id="copy-status" role="status" aria-live="polite"></p>
<script>
let messageTimer;
document.querySelectorAll('[data-code]').forEach(function(button) {
  button.addEventListener('click', async function() {
    const text = document.getElementById(button.dataset.code).textContent + '\\n';
    const status = document.getElementById('copy-status');
    let copied = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch (_) {}
    if (!copied) {
      const field = document.createElement('textarea');
      field.value = text;
      field.style.position = 'fixed'; field.style.top = '-9999px';
      document.body.appendChild(field); field.select();
      try { copied = document.execCommand('copy'); } catch (_) {}
      field.remove(); button.focus();
    }
    status.textContent = copied ? 'تم نسخ الملف كاملا. الصقه في المسار المحدد فوق الكود.' : 'تعذر النسخ التلقائي. يمكنك تحديد الكود داخل المربع ونسخه يدويا.';
    clearTimeout(messageTimer);
    messageTimer = setTimeout(function() { status.textContent = ''; }, 4000);
  });
});
</script>
</body>
</html>
'''
    viewer = viewer.replace("<!-- FILE_BLOCKS -->", "\n".join(html_blocks))
    (ROOT / "COPY-CODE.html").write_text(viewer, encoding="utf-8")
    copyfile(ROOT / "COPY-CODE.html", DOWNLOADS / "copy-code.html")

    root_files = [
        "index.html", "package.json", "package-lock.json", "vite.config.ts",
        "tsconfig.json", "playwright.config.ts", ".gitignore",
        "README-AR.md", "SOURCE-CODE.md", "COPY-CODE.html",
    ]
    paths = [ROOT / name for name in root_files]
    for folder in ["src", "public", "tests", "scripts"]:
        for path in (ROOT / folder).rglob("*"):
            if path.is_file() and DOWNLOADS not in path.parents:
                paths.append(path)

    target = DOWNLOADS / "aghiad-portfolio-source.zip"
    with ZipFile(target, "w", ZIP_DEFLATED) as archive:
        for path in sorted(set(paths)):
            archive.write(path, Path("aghiad-portfolio") / path.relative_to(ROOT))
    print(f"Source package: {target.relative_to(ROOT)} ({len(paths)} files)")
    print("Complete file-by-file code: SOURCE-CODE.md")


def package_site():
    target = DOWNLOADS / "aghiad-ready-to-publish.zip"
    with ZipFile(target, "w", ZIP_DEFLATED) as archive:
        for path in sorted((ROOT / "dist").rglob("*")):
            relative = path.relative_to(ROOT / "dist")
            if path.is_file() and "downloads" not in relative.parts:
                archive.write(path, relative)
    print(f"Ready-to-publish package: {target.relative_to(ROOT)}")


if "--site" in sys.argv:
    package_site()
else:
    package_source()