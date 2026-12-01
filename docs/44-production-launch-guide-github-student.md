# دليل تحليل المشروع وإطلاقه للإنتاج باستخدام منحة GitHub الطلابية
> **المشروع:** AI Engineering Academy by 404 Found (`yusufalshikhahmad/backend-ai`)  
> **الوثيقة:** `docs/44-production-launch-guide-github-student.md`  
> **الحالة:** جاهز للإطلاق (`M0 – M7 GO Gate Passed`)

---

## القسم الأول: التحليل الهندسي الحقيقي للمشروع (قبل الإطلاق)

قبل شراء أو ربط أي خادم، هذه هي الحقيقة التقنية الدقيقة لما يحتويه مشروعك حاليًا في الكود الفعلي:

### 1. ماذا يعمل في المتصفح (Client-Side) vs ماذا يحتاج الخادم (Server-Side)؟

| المكوّن | أين يعمل؟ | هل يكلفك استضافة / AI؟ |
|---|---|---|
| **المناهج الكاملة (22 مقررًا، 41 درسًا، 88 سؤالًا، 17 مشروعًا)** | متصفح الطالب (ملفات ثابتة `dist/`) | **$0** (ملفات Static خفيفة ~245 kB للبداية) |
| **مختبر الطرفية (Linux Bash + PowerShell 7) ومختبر Python (Pyodide) والمحاكيات الـ4 و Arabic NLP Studio** | متصفح الطالب بالكامل | **$0** (لا تنفيذ كود طلاب على خادمك) |
| **مساعد 404 Found AI (نظام BYOK)** | اتصال مباشر من متصفح الطالب → Gemini / OpenAI / OpenRouter / Groq / Ollama | **$0 عليك** (كل طالب يستخدم مفتاحه الخاص، ومفاتيحه لا تمر بخادمك أبدًا) |
| **حفظ التقدم والمراجعة FSRS والنسخ الاحتياطي JSON** | محليًا (`localStorage` + `IndexedDB`) | **$0** (يعمل حتى كضيف بدون تسجيل دخول) |
| **المزامنة السحابية الاختيارية (`/api/v1/progress`, `/sync`, `/account`)** | خادم **Express 5** (`server.ts`) + **PostgreSQL** (`Drizzle ORM`) + **Firebase Auth** | استضافة خفيفة (خادم Node 22 صغير + PostgreSQL صغيرة) |
| **أداة التحقق من مستودعات GitHub (`/api/v1/projects/verify-repo`)** | خادم **Express 5** (`server.ts`) | مجانية (تتصل بـ GitHub REST API العام) |

### 2. نقاط تقنية حرجة اكتُشفت من قراءة الكود الفعلي (مهمة جدًا عند النشر!)

1. **نسخة Node.js المطلوبة (`package.json`):**
   - المشروع يعتمد `"engines": { "node": ">=22.0.0" }` ومدير الحزم الرسمي هو **`npm`** فقط (`package-lock.json`).
   - أمر التشغيل الإنتاجي هو `npm run build` ثم `NODE_ENV=production node server.ts` (على **Node 22.18+** أو **Node 24** لتنفيذ TypeScript مباشرة)، أما على إصدارات Node 22 الأقدم فشغّل: `NODE_ENV=production npx tsx server.ts`.
2. **اتصال قاعدة البيانات PostgreSQL (`src/db/index.ts`):**
   - المتغيرات المطلوبة في `.env`:
     ```env
     PORT=3000
     SQL_HOST=127.0.0.1
     SQL_DB_NAME=ai_academy
     SQL_USER=academy_user
     SQL_PASSWORD=strong_password_here
     GITHUB_TOKEN=ghp_optional_readonly_token
     ```
   - **ملاحظة مهمة:** ملف `src/db/index.ts` يتصل حاليًا بدون SSL صريح (`ssl: false` في `drizzle.config.ts`) لأنه مُعدّ لـ Cloud SQL / الشبكة المحلية.
     - إذا شغّلت PostgreSQL على **نفس الـ VPS (`127.0.0.1`)** فسيعمل مباشرة دون تعديل كود!
     - أما إذا استخدمت قاعدة بيانات سحابية خارجية (مثل Neon أو Azure Postgres) فتحتاج تفعيل SSL في `Pool` أو تمرير `PGSSLMODE=require`.
3. **مصادقة Firebase Google Sign-In (`firebase-applet-config.json` و `src/lib/firebase-admin.ts`):**
   - `firebase-admin` يتحقق من توكنات JWT باستخدام `projectId` فقط (لا يحتاج ملف مفتاح خاص Service Account للتحقق من `verifyIdToken`).
   - **خطوة إلزامية بعد ربط الدومين:** يجب إضافة دومينك الجديد (مثل `404found.tech` و `www.404found.tech`) داخل:  
     **Firebase Console → Authentication → Settings → Authorized domains**  
     وإلا سيفشل زر «تسجيل الدخول بحساب Google» بخطأ `auth/unauthorized-domain`.
4. **رؤوس الأمان (CSP) جاهزة للإنتاج (`server.ts`):**
   - الخادم يرسل تلقائيًا `Content-Security-Policy` و `X-Content-Type-Options: nosniff` و `Cross-Origin-Opener-Policy` و `Cache-Control: no-store` على `/api/*`، ويسمح باتصالات BYOK المباشرة و Google Fonts و Pyodide CDN.

---

## القسم الثاني: ماذا تعطيك منحة GitHub Student Developer Pack لهذا المشروع؟

من خلال حسابك المقبول في **[education.github.com/pack](https://education.github.com/pack)** يمكنك إطلاق المشروع بتكلفة **$0 في السنة الأولى**:

| الاحتياج | الميزة من منحة GitHub الطلابية | توصيتنا لمشروعك |
|---|---|---|
| **1. الدومين (Domain Name)** | - **Name.com**: دومين مجاني سنة كاملة (`.dev`، `.app`، `.studio`، `.software`، `.live`) + SSL + خصوصية WHOIS.<br>- **.TECH**: دومين `.tech` مجاني سنة كاملة.<br>- **Namecheap (`nc.me`)**: دومين `.me` مجاني سنة كاملة + SSL. | الأفضل لهوية **404 Found**:<br>اختر من **Name.com** مثل `404found.dev` أو `404found.studio` أو من **.TECH** مثل `404found.tech` (أو `.me` من Namecheap إن لم تتوفر بطاقة للتحقق). |
| **2. الاستضافة والسيرفر** | - **Microsoft Azure for Students**: رصيد **$100 مجاني** لمدة 12 شهرًا **بدون بطاقة ائتمان** (يكفي لتشغيل Linux VM أو Azure App Service + PostgreSQL طوال السنة!).<br>- *(ملاحظة: عرض DigitalOcean $200 لم يعد متاحًا في الباقة الحالية، لذا تحقق من لوحة المنحة لديك؛ Azure for Students هو البديل الأقوى المجاني حاليًا).* | **الأفضل (مساران بالأسفل):**<br>- إما **Azure VM (Ubuntu 24.04)** لتشغيل كامل المشروع + PostgreSQL.<br>- أو **Cloud Run (عبر AI Studio Deploy)** + ربط الدومين عليه مباشرة. |
| **3. إدارة DNS و HTTPS وحماية DDoS** | **Cloudflare Free Plan** (مجاني مدى الحياة، خارج المنحة لكنه أساسي). | اربط دومينك بـ Cloudflare للحصول على DNS فائق السرعة + SSL مجاني + حماية من الهجمات. |
| **4. CI/CD المستمر** | **GitHub Pro + GitHub Actions** (مشمول في المنحة، وملف `.github/workflows/ci.yml` يعمل وأخضر حاليًا!). | مفعّل وجاهز بالفعل على مستودعك. |

> **تحذير مالي مهم جدًا (لا تنسَه!):**  
> فور تسجيل الدومين المجاني في Namecheap أو Name.com أو `.tech`، ادخل إلى إعدادات الدومين و**أوقف التجديد التلقائي (Turn OFF Auto-Renew)** وضع تذكيرًا في تقويمك بعد 11 شهرًا حتى لا يتم خصم سعر التجديد الكامل تلقائيًا بعد انتهاء السنة المجانية.

---

## القسم الثالث: خطوات الحصول على الدومين المجاني بالتفصيل

### الخيار أ — عبر Name.com (الأفضل لامتدادات `.dev` أو `.studio` أو `.app`)
1. افتح **[education.github.com/pack](https://education.github.com/pack)** وسجّل دخولك بحساب GitHub الموثّق طالبيًا.
2. ابحث عن عرض **Name.com** واضغط **Get access by connecting your GitHub account**.
3. ابحث عن اسم مشروعك، مثل:
   - `404found.dev` أو `404found.studio` أو `aiacademy404.app`
4. تأكد أن السعر في سلة الشراء أصبح **$0.00** (لمدة سنة واحدة)، وأضف خصوصية WHOIS المجانية إن كانت مشمولة.
5. أكمل التفعيل، ثم ادخل فورًا إلى **My Domains → Auto-Renew → OFF**.
6. *(ملاحظة)*: امتدادا `.dev` و `.app` يفرضان HTTPS إجباريًا على المتصفحات (وهذا ممتاز أمنيًا مع Cloudflare / Caddy).

### الخيار ب — عبر Namecheap (`.me` مجاني سنة كاملة — الأسهل بدون تعقيد)
1. افتح **[nc.me](https://nc.me)** (أو ادخل له من صفحة GitHub Student Pack → **Namecheap**).
2. ابحث عن اسم دومينك بامتداد `.me` (مثل `404found.me` أو `ai404found.me`).
3. اربط حساب GitHub للتحقق من حالتك الطلابية.
4. أكمل الطلب بسعر **$0.00**، ثم افتح لوحة Namecheap وأوقف **Auto-Renew**.

### الخيار ج — عبر `.TECH`
1. من GitHub Student Pack افتح عرض **.TECH Domains**.
2. احصل على كود القسيمة (Coupon Code) وسجّل دومينك مثل `404found.tech` بسعر **$0.00** لسنة واحدة، ثم أوقف التجديد التلقائي.

---

## القسم الرابع: مراحل إطلاق المشروع خطوة بخطوة (Roadmap)

### المرحلة 1 — تنظيف المستودع والتحقق النهائي (10 دقائق)
- [ ] تأكد أن آخر commit على `main` في `yusufalshikhahmad/backend-ai` يعرض شارة **CI Green** (حاليًا commit `231c038` أخضر).
- [ ] أضف ملف `.gitignore` في جذر المستودع لحماية `.env` و`node_modules/` و`dist/` و`test-results/` و`bun.lock`.
- [ ] أنشئ **GitHub Personal Access Token (Fine-grained / Read-only للمستودعات العامة فقط)** واحفظه لاستخدامه في `GITHUB_TOKEN` (يرفع حد فحص مشاريع الطلاب من 60 طلب/ساعة إلى 5,000 طلب/ساعة).

---

### المرحلة 2 — اختيار مسار الاستضافة وتجهيز الخادم (30–45 دقيقة)

لديك **خياران حقيقيان** (اختر أحدهما حسب خبرتك):

#### المسار الموصى به (1): خادم Linux VPS عبر **Azure for Students ($100 مجاني)**
*(يعطيك تحكمًا كاملًا 100% بـ Express + PostgreSQL + HTTPS، ويطابق ما يدرسه طلابك في مقرر `AIB-401`!)*

1. فعّل **Microsoft Azure for Students** من لوحة GitHub Student Pack (بدون بطاقة ائتمان — $100 رصيد).
2. أنشئ **Virtual Machine**:
   - **Image:** Ubuntu 24.04 LTS
   - **Size:** `Standard_B1s` أو `Standard_B2s` (~$8–$15/شهر من الرصيد المجاني؛ يكفيك 7–12 شهرًا)
   - **Region:** `West Europe` أو `Germany West Central` (أقرب للمنطقة العربية وأوروبا)
   - **Inbound Ports:** افتح فقط `22 (SSH)`، `80 (HTTP)`، `443 (HTTPS)`.
3. اتصل بالخادم عبر SSH وثبّت **Node.js 22** و **PostgreSQL** و **Caddy** (لـ HTTPS تلقائي بدون تعقيد Nginx/Certbot):
   ```bash
   # تحديث النظام وتثبيت الأدوات الأساسية
   sudo apt update && sudo apt upgrade -y
   sudo apt install -y git curl postgresql postgresql-contrib debian-keyring debian-archive-keyring apt-transport-https

   # تثبيت Node.js 22 LTS
   curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
   sudo apt install -y nodejs
   node -v   # يجب أن يظهر v22.x

   # تثبيت Caddy (Reverse Proxy + شهادة SSL تلقائية من Let's Encrypt)
   curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
   curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | sudo tee /etc/apt/sources.list.d/caddy-stable.list
   sudo apt update && sudo apt install -y caddy
   ```
4. جهّز قاعدة بيانات **PostgreSQL** المحلية:
   ```bash
   sudo -u postgres psql -c "CREATE USER academy_user WITH PASSWORD 'CHANGE_THIS_STRONG_PASSWORD';"
   sudo -u postgres psql -c "CREATE DATABASE ai_academy OWNER academy_user;"
   ```
5. اسحب المستودع، ابنِ التطبيق، وادفع مخطط قاعدة البيانات (`Drizzle`):
   ```bash
   sudo mkdir -p /var/www/404found-academy && sudo chown $USER:$USER /var/www/404found-academy
   git clone https://github.com/yusufalshikhahmad/backend-ai.git /var/www/404found-academy
   cd /var/www/404found-academy

   npm ci
   npm run build
   ```
6. أنشئ ملف `.env` (بأذونات `chmod 600 .env` — لا ترفعه أبدًا إلى Git):
   ```env
   NODE_ENV=production
   PORT=3000
   SQL_HOST=127.0.0.1
   SQL_DB_NAME=ai_academy
   SQL_USER=academy_user
   SQL_PASSWORD=CHANGE_THIS_STRONG_PASSWORD
   GITHUB_TOKEN=ghp_your_readonly_token_optional
   ```
7. أنشئ جداول قاعدة البيانات الـ 6 عبر Drizzle:
   ```bash
   npx drizzle-kit push --config=src/db/drizzle.config.ts
   ```
8. شغّل الخادم كخدمة دائمة (`systemd`) حتى يعود للعمل تلقائيًا عند إعادة التشغيل:
   ```bash
   sudo tee /etc/systemd/system/404found-academy.service > /dev/null <<'EOF'
   [Unit]
   Description=AI Engineering Academy by 404 Found
   After=network.target postgresql.service

   [Service]
   Type=simple
   User=azureuser
   WorkingDirectory=/var/www/404found-academy
   Environment=NODE_ENV=production
   ExecStart=/usr/bin/npx tsx server.ts
   Restart=always
   RestartSec=5

   [Install]
   WantedBy=multi-user.target
   EOF

   sudo systemctl daemon-reload
   sudo systemctl enable --now 404found-academy
   curl -s http://127.0.0.1:3000/api/v1/health
   # يجب أن يرجع: {"ok":true,"service":"ai-engineering-academy"}
   ```
   *(ملاحظة: استبدل `azureuser` باسم مستخدم Linux الفعلي لديك في الـ VM مثل `ubuntu` إن اختلف).*

---

#### المسار البديل (2): الإطلاق الأسرع عبر **Google Cloud Run (AI Studio Deploy)**
إذا أردت عدم إدارة Linux VPS وPostgreSQL يدويًا:
1. اضغط زر **Deploy / Share** من Google AI Studio لنشر التطبيق مباشرة على **Google Cloud Run** (قاعدة بيانات Cloud SQL ومصادقة Firebase مربوطة ومهيأة مسبقًا!).
2. من **Google Cloud Console → Cloud Run → Manage Custom Domains** اربط دومينك المجاني (`404found.tech` أو `404found.dev`) واتبع سجلات DNS الظاهرة.

---

### المرحلة 3 — ربط الدومين وتفعيل HTTPS (15 دقيقة)

#### 1. إعداد سجلات DNS (يفضّل عبر Cloudflare Free أو لوحة المسجّل مباشرة)
أضف السجلين التاليين (في حالة مسار Azure VPS):
| Type | Name | Value / Target | Proxy (في Cloudflare) |
|---|---|---|---|
| `A` | `@` | `عنوان IP العام للـ VM` | DNS Only أولًا (حتى يصدر Caddy الشهادة)، ثم يمكن تفعيل Proxied |
| `CNAME` | `www` | `yourdomain.dev` | نفس الإعداد |

#### 2. تفعيل HTTPS التلقائي عبر Caddy (في مسار VPS)
```bash
sudo tee /etc/caddy/Caddyfile > /dev/null <<'EOF'
yourdomain.dev, www.yourdomain.dev {
    encode zstd gzip
    reverse_proxy 127.0.0.1:3000
}
EOF

sudo systemctl reload caddy
```
خلال 30 ثانية يصدر Caddy شهادة **Let's Encrypt HTTPS** تلقائيًا ويجددها كل 90 يومًا!

---

### المرحلة 4 — تفعيل تسجيل الدخول عبر Google (Firebase Authorized Domains) (5 دقائق)

1. افتح **[console.firebase.google.com](https://console.firebase.google.com)** واختر المشروع المرتبط في `firebase-applet-config.json` (`esoteric-surfer-g4cnq` — أو أنشئ مشروع Firebase خاصًا بك وحدّث `firebase-applet-config.json` إذا أردت فصل الإنتاج تمامًا عن بيئة التجربة).
2. اذهب إلى: **Authentication → Settings → Authorized domains**.
3. اضغط **Add domain** وأضف:
   - `yourdomain.dev`
   - `www.yourdomain.dev`
4. جرّب الضغط على **دخول / Sign in** في الموقع وتأكد من إتمام المزامنة السحابية وظهور التقدم بعد إعادة تحميل الصفحة.

---

### المرحلة 5 — قائمة فحص الإطلاق النهائي (Launch Smoke Checklist)

قبل مشاركة الرابط مع أول دفعة طلاب (راجع أيضًا `docs/33-student-pilot-protocol.md`):

- [ ] `https://yourdomain.dev/api/v1/health` يرجع `200 OK` ورأس `Cache-Control: no-store`.
- [ ] الصفحة الرئيسية `/` تفتح بسرعة مع شهادة SSL صالحة وبدون أخطاء في Console المتصفح.
- [ ] اختيار نظام التشغيل (`Linux Bash` vs `Windows PowerShell 7`) والمختبر العملي يعملان بسلاسة.
- [ ] فتح **404 Found AI** (`/assistant`) مع مفتاح Gemini أو OpenAI تجريبي يؤكد أن الطلبات تذهب مباشرة من المتصفح للمزوّد (0 طلبات مفاتيح إلى `/api/v1/*`).
- [ ] تسجيل الدخول عبر Google والمزامنة السحابية وحذف الحساب (`DELETE /api/v1/account`) تعمل بدون خطأ `unauthorized-domain`.
- [ ] تفعيل **نسخ احتياطي يومي لـ PostgreSQL** على الخادم (`pg_dump` عبر cron) ومراقبة التوفر المجانية عبر **UptimeRobot** أو **Better Stack** على `/api/v1/health`.
- [ ] إيقاف **Auto-Renew** في حساب الدومين (Name.com / Namecheap / `.tech`) ووضع تذكير قبل انتهاء الـ 12 شهرًا بشهر.

---

## ملخص سريع: تكلفة السنة الأولى باستخدام منحة GitHub الطلابية

| البند | المزوّد | التكلفة (السنة 1) |
|---|---|---|
| الدومين + WHOIS Privacy | Name.com / Namecheap / `.tech` (منحة GitHub) | **$0** |
| الخادم + PostgreSQL | Azure for Students ($100 رصيد مجاني) | **$0** |
| DNS + SSL + حماية أساسية | Cloudflare Free + Caddy Let's Encrypt | **$0** |
| الذكاء الاصطناعي (404 Found AI) | معمارية BYOK (كل طالب يستخدم مفتاحه) | **$0** |
| CI/CD | GitHub Actions (منحة GitHub Pro) | **$0** |
| **الإجمالي** | | **$0 / السنة الأولى** |
