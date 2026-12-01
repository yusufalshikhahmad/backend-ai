import { LocalizedText } from '../types/academy';

export interface GlossaryTerm {
  id: string;
  termEn: string;
  termAr: string;
  category: 'systems' | 'ml_dl' | 'rag_agents' | 'arabic_nlp' | 'serving_mlops' | 'security';
  courseCode: string;
  lessonSlug: string;
  definition: LocalizedText;
}

export interface InterviewQA {
  id: string;
  courseCode: string;
  lessonSlug: string;
  difficulty: 'foundational' | 'production' | 'senior';
  question: LocalizedText;
  answer: LocalizedText;
  redFlag: LocalizedText;
}

export interface ReferenceResource {
  id: string;
  kind: 'book' | 'course' | 'official_doc' | 'standard';
  title: LocalizedText;
  publisher: string;
  courseCodes: string[];
  url: string;
  summary: LocalizedText;
}

export interface DailyCliCheatsheetRow {
  id: string;
  task: LocalizedText;
  linuxBash: string;
  windowsPowerShell: string;
  note: LocalizedText;
  courseCode: string;
}

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    id: 'gloss-twelve-factor-env',
    termEn: '12-Factor Secret Hygiene (.env / chmod 600)',
    termAr: 'عزل الأسرار وفق Twelve-Factor',
    category: 'systems',
    courseCode: 'AIB-100',
    lessonSlug: 'aib-100-files-env-secrets',
    definition: {
      ar: 'فصل المفاتيح السرية وإعدادات البيئة خارج الكود المصدري عبر متغيرات البيئة وملف .env مستبعد من Git بصلاحية 600.',
      en: 'Keeping secrets and runtime config outside source control using environment variables and a gitignored .env file locked to mode 600.',
    },
  },
  {
    id: 'gloss-uv-lock',
    termEn: 'Deterministic Lockfile (uv.lock)',
    termAr: 'ملف القفل الحتمي للبيئة (uv.lock)',
    category: 'systems',
    courseCode: 'AIB-100',
    lessonSlug: 'aib-100-python-toolchains',
    definition: {
      ar: 'تثبيت إصدارات وبصمات جميع حزم Python بدقة لضمان تطابق بيئة التطوير والاختبار والإنتاج بلا مفاجآت.',
      en: 'Pinning exact resolved dependency versions and hashes so dev, CI, and production run identical Python packages.',
    },
  },
  {
    id: 'gloss-async-event-loop',
    termEn: 'AsyncIO Event Loop & Non-Blocking I/O',
    termAr: 'حلقة أحداث AsyncIO ومنع الحظر',
    category: 'systems',
    courseCode: 'AIB-301',
    lessonSlug: 'aib-301-async-event-loop',
    definition: {
      ar: 'تنفيذ استدعاءات الشبكة وقواعد البيانات بشكل غير حاجز داخل FastAPI، مع تفادي time.sleep أو الاستدلال الثقيل داخل async def.',
      en: 'Concurrent non-blocking I/O in FastAPI; blocking calls like time.sleep or synchronous CPU inference inside async def stall every concurrent request.',
    },
  },
  {
    id: 'gloss-bayes-base-rate',
    termEn: 'Bayes Base-Rate Fallacy',
    termAr: 'مغالطة المعدل الأساسي في مبرهنة بايز',
    category: 'ml_dl',
    courseCode: 'AIB-111',
    lessonSlug: 'aib-111-bayes-mle-cross-entropy',
    definition: {
      ar: 'إهمال الاحتمال القبلي النادر (Prior) عند تفسير دقة كاشف عالٍ، ما يضخّم الإنذارات الكاذبة في أنظمة الاحتيال والهلوسة.',
      en: 'Ignoring a low prior probability when interpreting a high-sensitivity detector, causing false alarms to outnumber true positives.',
    },
  },
  {
    id: 'gloss-parquet-columnar',
    termEn: 'Apache Parquet (Columnar Storage)',
    termAr: 'التخزين العمودي Apache Parquet',
    category: 'ml_dl',
    courseCode: 'AIB-120',
    lessonSlug: 'aib-120-numpy-pandas-parquet-sql',
    definition: {
      ar: 'صيغة تخزين عمودية مضغوطة تحفظ الأنواع وتقرأ الأعمدة المطلوبة فقط، ما يقلص القراءة من القرص والذاكرة مقارنة بـ CSV.',
      en: 'Compressed columnar file format with typed schemas and predicate pushdown, dramatically faster and smaller than CSV for ML datasets.',
    },
  },
  {
    id: 'gloss-data-leakage',
    termEn: 'Train/Test Data Leakage',
    termAr: 'تسريب بيانات الاختبار للتدريب',
    category: 'ml_dl',
    courseCode: 'AIB-120',
    lessonSlug: 'aib-120-arabic-prep-anti-leakage',
    definition: {
      ar: 'تسرب إحصاءات مجموعة الاختبار (مثل fit على scaler أو TF-IDF قبل التقسيم) فيعطي درجات مبالغ فيها تنهار في الإنتاج.',
      en: 'Fitting preprocessors, scalers, or encoders on the full dataset before splitting, inflating validation metrics that collapse in production.',
    },
  },
  {
    id: 'gloss-pr-auc',
    termEn: 'PR-AUC vs ROC-AUC',
    termAr: 'مساحة الدقة والاستدعاء PR-AUC',
    category: 'ml_dl',
    courseCode: 'AIB-201',
    lessonSlug: 'aib-201-erm-regularization-cv',
    definition: {
      ar: 'المقياس الأدق للبيانات غير المتوازنة (مثل 0.5% احتيال) لأن ROC-AUC يتأثر بكثرة السلبيات الصحيحة ويخفي ضعف Precision.',
      en: 'Preferred ranking metric on imbalanced classes because ROC-AUC is overly optimistic when true negatives dominate.',
    },
  },
  {
    id: 'gloss-layernorm-zero-grad',
    termEn: 'optimizer.zero_grad() & LayerNorm',
    termAr: 'تصفير التدرجات وتطبيع الطبقة LayerNorm',
    category: 'ml_dl',
    courseCode: 'AIB-202',
    lessonSlug: 'aib-202-autograd-tensors-nn-module',
    definition: {
      ar: 'تصفير التدرجات المتراكمة قبل كل خطوة backward في PyTorch، وتطبيع الميزات عبر كل رمز مستقلًا عن حجم الدفعة في المحولات.',
      en: 'Clearing accumulated gradients before each backward pass in PyTorch, and normalizing per-token features independently of batch size in Transformers.',
    },
  },
  {
    id: 'gloss-causal-attention-lora',
    termEn: 'Causal Attention Mask & LoRA / QLoRA',
    termAr: 'القناع السببي وتكييف الرتبة المنخفضة LoRA',
    category: 'ml_dl',
    courseCode: 'AIB-203',
    lessonSlug: 'aib-203-bpe-causal-attention-minigpt',
    definition: {
      ar: 'منع كل رمز من رؤية الرموز المستقبلية أثناء التوليد، وتجميد الأوزان الأساسية مع تدريب مصفوفتين منخفضتي الرتبة لتوفير VRAM.',
      en: 'Triangular masking preventing future token leakage during autoregressive decoding, paired with low-rank adapter matrices for memory-efficient fine-tuning.',
    },
  },
  {
    id: 'gloss-hybrid-rrf',
    termEn: 'Hybrid Retrieval (BM25 + Dense + RRF)',
    termAr: 'الاسترجاع الهجين ودمج الترتيب المتبادل RRF',
    category: 'rag_agents',
    courseCode: 'AIB-302',
    lessonSlug: 'aib-302-hybrid-eval-grounding',
    definition: {
      ar: 'دمج البحث المعجمي الدقيق (BM25) مع التشابه الدلالي المتجهي عبر دمج الرتب المتبادلة Reciprocal Rank Fusion ثم إعادة الترتيب.',
      en: 'Combining lexical BM25 exact matching with dense vector similarity via Reciprocal Rank Fusion before cross-encoder reranking.',
    },
  },
  {
    id: 'gloss-faithfulness-grounding',
    termEn: 'RAG Faithfulness & Refusal Policy',
    termAr: 'أمانة الإجابة وسياسة الرفض الآمن',
    category: 'rag_agents',
    courseCode: 'AIB-302',
    lessonSlug: 'aib-302-hybrid-eval-grounding',
    definition: {
      ar: 'التحقق من أن كل ادعاء في الإجابة مستند فعلياً للمقاطع المسترجعة، ورفض الإجابة أو طلب التوضيح عندما يغيب الدليل الموثق.',
      en: 'Measuring whether every claim in an answer is supported by retrieved context, paired with explicit refusal when evidence is insufficient.',
    },
  },
  {
    id: 'gloss-mcp-contract',
    termEn: 'Model Context Protocol (MCP)',
    termAr: 'بروتوكول سياق النموذج MCP',
    category: 'rag_agents',
    courseCode: 'AIB-303',
    lessonSlug: 'aib-303-agent-loops-mcp-hitl',
    definition: {
      ar: 'بروتوكول قياسي يعرّف الأدوات والموارد بصلاحيات صريحة ومخططات JSON Schema صارمة بين الوكيل ومصادر البيانات الخلفية.',
      en: 'Standardized protocol exposing backend tools and resources to agents with typed JSON Schemas and explicit capability boundaries.',
    },
  },
  {
    id: 'gloss-hitl-gate',
    termEn: 'Human-in-the-Loop (HITL) Gate',
    termAr: 'بوابة الموافقة البشرية HITL',
    category: 'rag_agents',
    courseCode: 'AIB-303',
    lessonSlug: 'aib-303-agent-loops-mcp-hitl',
    definition: {
      ar: 'إيقاف تنفيذ الإجراءات عالية الأثر (مثل الحذف أو الإرسال الخارجي أو التعديل المالي) حتى يصادق عليها مهندس أو مستخدم مخوّل.',
      en: 'Pausing high-impact write or external actions for explicit human approval before execution while keeping read-only queries autonomous.',
    },
  },
  {
    id: 'gloss-unicode-nfkc',
    termEn: 'Arabic Unicode NFKC & Presentation Forms',
    termAr: 'تطبيع Unicode NFKC وأشكال عرض PDF',
    category: 'arabic_nlp',
    courseCode: 'NLP-B',
    lessonSlug: 'nlp-b-unicode-orthography-morphology-dialects',
    definition: {
      ar: 'تحويل رموز العرض المنسوخة من ملفات PDF (U+FB50–U+FDFF) إلى الحروف العربية المعيارية بدون دمج مدمر لـ ة→ه أو ى→ي.',
      en: 'Normalizing Arabic Presentation Forms extracted from PDFs back into canonical letters without destructive ة→ه or ى→ي collisions.',
    },
  },
  {
    id: 'gloss-tokenizer-fertility',
    termEn: 'Tokenizer Fertility (Tokens / Word)',
    termAr: 'خصوبة التقطيع (عدد التوكنات لكل كلمة)',
    category: 'arabic_nlp',
    courseCode: 'NLP-C',
    lessonSlug: 'nlp-c-fertility-context-cost-engineering',
    definition: {
      ar: 'متوسط عدد التوكنات التي ينتجها المقطع لكل كلمة؛ ارتفاعها في العربية يضاعف زمن الاستجابة واستهلاك KV-Cache وتكلفة الفوترة.',
      en: 'Average subword tokens produced per word; high Arabic fertility on English-centric vocabularies multiplies latency, KV-Cache RAM, and API cost.',
    },
  },
  {
    id: 'gloss-bio-masking',
    termEn: 'BIO Subword Alignment (-100 Masking)',
    termAr: 'محاذاة وسوم BIO وقناع -100 للأجزاء الفرعية',
    category: 'arabic_nlp',
    courseCode: 'NLP-D',
    lessonSlug: 'nlp-d-arabic-ner-bio-extraction-qa',
    definition: {
      ar: 'إسناد الوسم الذهبي لأول جزء فرعي من الكلمة وقيمة -100 لبقية الأجزاء لتجاهلها في دالة الخسارة، مع فصل اللواصق مثل «بـالقاهرة».',
      en: 'Assigning the gold NER tag to the first subword piece and -100 (ignore_index) to continuation pieces while separating Arabic proclitics.',
    },
  },
  {
    id: 'gloss-ttft-tpot',
    termEn: 'TTFT vs TPOT (Prefill vs Decode)',
    termAr: 'زمن أول توكن TTFT مقابل زمن كل توكن TPOT',
    category: 'serving_mlops',
    courseCode: 'AIB-304',
    lessonSlug: 'aib-304-latency-vram-kv-quantization',
    definition: {
      ar: 'TTFT يقيس زمن معالجة المدخل (Prefill، محدود بالحوسبة) بينما TPOT يقيس سرعة توليد كل رمز لاحق (Decode، محدود بعرض نطاق الذاكرة).',
      en: 'TTFT measures compute-bound prompt prefill until token 1 arrives; TPOT measures memory-bandwidth-bound per-token generation speed.',
    },
  },
  {
    id: 'gloss-paged-attention',
    termEn: 'PagedAttention & Continuous Batching',
    termAr: 'الانتباه المقسّم لصفحات والتجميع المستمر',
    category: 'serving_mlops',
    courseCode: 'AIB-304',
    lessonSlug: 'aib-304-vllm-continuous-batching-load',
    definition: {
      ar: 'تقسيم ذاكرة KV-Cache إلى صفحات غير متجاورة لتقليل الهدر الداخلي، وإدراج الطلبات الجديدة عند كل تكرار فور انتهاء أي طلب سابق.',
      en: 'Allocating KV-Cache in non-contiguous fixed pages (eliminating fragmentation) while inserting new requests on every decode iteration.',
    },
  },
  {
    id: 'gloss-nginx-sse',
    termEn: 'Nginx SSE Proxy (proxy_buffering off)',
    termAr: 'تعطيل التخزين المؤقت في Nginx لبث SSE',
    category: 'serving_mlops',
    courseCode: 'AIB-401',
    lessonSlug: 'aib-401-linux-vps-nginx-prometheus-drift',
    definition: {
      ar: 'إعداد إلزامي أمام FastAPI/vLLM يمنع Nginx من حجز التوكنات المتدفقة حتى نهاية الاستجابة، ما يحافظ على TTFT الحقيقي للمستخدم.',
      en: 'Required reverse-proxy directive so Nginx flushes Server-Sent Events token chunks immediately instead of buffering until completion.',
    },
  },
  {
    id: 'gloss-drift-types',
    termEn: 'Data Drift vs Concept Drift',
    termAr: 'انحراف البيانات مقابل انحراف المفهوم',
    category: 'serving_mlops',
    courseCode: 'AIB-401',
    lessonSlug: 'aib-401-linux-vps-nginx-prometheus-drift',
    definition: {
      ar: 'انحراف البيانات هو تغير توزيع المدخلات P(X) مثل دخول لهجات جديدة، بينما انحراف المفهوم هو تغير العلاقة P(Y|X) رغم تشابه المدخلات.',
      en: 'Data drift shifts input distribution P(X) (e.g., new dialects); concept drift shifts the true relationship P(Y|X) even for similar inputs.',
    },
  },
  {
    id: 'gloss-indirect-injection',
    termEn: 'Indirect Prompt Injection (OWASP LLM01)',
    termAr: 'حقن الأوامر غير المباشر (OWASP LLM01)',
    category: 'security',
    courseCode: 'AIB-402',
    lessonSlug: 'aib-402-owasp-llm-injection-sandboxing',
    definition: {
      ar: 'زرع تعليمات خبيثة داخل مستند مسترجع في RAG أو بريد إلكتروني لخداع الوكيل واستدعاء أداة أو تسريب بيانات سرية.',
      en: 'Hiding adversarial instructions inside retrieved documents or tool outputs to hijack an agent into exfiltrating secrets or running unauthorized tools.',
    },
  },
  {
    id: 'gloss-tenant-acl',
    termEn: 'Pre-Retrieval Multi-Tenant ACL Filtering',
    termAr: 'عزل المستأجرين قبل الاسترجاع (Pre-Retrieval ACL)',
    category: 'security',
    courseCode: 'AIB-402',
    lessonSlug: 'aib-402-owasp-llm-injection-sandboxing',
    definition: {
      ar: 'تمرير tenant_id من رمز الجلسة الموثق كشرط WHERE إلزامي داخل استعلام قاعدة المتجهات، وعدم الاعتماد أبداً على تنقية إجابة النموذج بعد الاسترجاع.',
      en: 'Enforcing server-verified tenant_id predicates inside the vector/SQL query itself rather than asking the LLM to hide unauthorized chunks.',
    },
  },
  {
    id: 'gloss-pii-redaction',
    termEn: 'PII Redaction & Zero-Secret Logging',
    termAr: 'حجب البيانات الشخصية ومنع تسجيل الأسرار',
    category: 'security',
    courseCode: 'AIB-402',
    lessonSlug: 'aib-402-red-teaming-fairness-governance',
    definition: {
      ar: 'إزالة الهويات الوطنية والهواتف ومفاتيح API قبل إرسال النص للمزود الخارجي أو كتابته في سجلات المراقبة، مع حفظ معرفات تتبع مجهّلة فقط.',
      en: 'Stripping national IDs, phone numbers, emails, and API keys before LLM egress or observability logging, retaining only anonymized trace IDs.',
    },
  },
  {
    id: 'gloss-slo-rollback',
    termEn: 'Production SLOs & Automated Rollback Gate',
    termAr: 'أهداف مستوى الخدمة SLOs وبوابة التراجع الآلي',
    category: 'serving_mlops',
    courseCode: 'AIB-490',
    lessonSlug: 'aib-490-capstone-architecture-defense',
    definition: {
      ar: 'تعريف حدود رقمية ملزمة للكمون (P95 TTFT) والأمانة والتكلفة، مع خطة تراجع موثقة خلال دقائق عند كسر أي عتبة في الإنتاج.',
      en: 'Binding quantitative targets for P95 latency, retrieval faithfulness, and cost-per-request backed by a tested rollback runbook.',
    },
  },
];

export const INTERVIEW_QA_BANK: InterviewQA[] = [
  {
    id: 'qa-01-async-blocking',
    courseCode: 'AIB-301',
    lessonSlug: 'aib-301-async-event-loop',
    difficulty: 'foundational',
    question: {
      ar: 'لماذا تتجمد خدمة FastAPI تحت 30 مستخدماً متزامناً رغم استخدام async def؟',
      en: 'Why does a FastAPI service freeze under 30 concurrent users even though endpoints use async def?',
    },
    answer: {
      ar: 'غالباً بسبب استدعاء حاجز للخيوط داخل async def مثل requests.post أو استدلال PyTorch/CPU متزامن أو driver قاعدة بيانات غير غير متزامن، ما يجمّد حلقة الأحداث الوحيدة. الحل: استخدام httpx.AsyncClient و asyncpg للـ I/O، ونقل العمل الثقيل لـ threadpool/worker منفصل أو محرك استدلال مستقل.',
      en: 'Usually a blocking call (requests.post, synchronous DB driver, or CPU-heavy inference) is running inside async def and freezing the single event loop. Fix it by using async I/O clients (httpx.AsyncClient, asyncpg) and offloading heavy compute to worker processes or a dedicated inference server.',
    },
    redFlag: {
      ar: 'الإجابة بزيادة workers عشوائياً دون تشخيص سبب حظر حلقة الأحداث أو تسريب الذاكرة.',
      en: 'Blindly multiplying Uvicorn workers without diagnosing event-loop blocking or per-worker RAM blowup.',
    },
  },
  {
    id: 'qa-02-rag-vs-finetune',
    courseCode: 'AIB-302',
    lessonSlug: 'aib-302-rag-foundations',
    difficulty: 'foundational',
    question: {
      ar: 'متى تختار RAG ومتى تختار Fine-Tuning (LoRA) في نظام مؤسسي؟',
      en: 'When do you choose RAG versus LoRA fine-tuning in an enterprise system?',
    },
    answer: {
      ar: 'نختار RAG للمعرفة المتجددة والوثائق الخاضعة لصلاحيات الوصول والحاجة للاستشهاد المصدري القابل للتدقيق. نختار LoRA لتثبيت أسلوب/تنسيق مخرجات محدد، أو تقليل طول prompt ثابت متكرر، أو تحسين أداء مجال لغوي متخصص (مثل العربية القانونية أو الطبية). وفي الإنتاج غالباً يُدمج الاثنان معاً.',
      en: 'Use RAG for fresh, permission-scoped knowledge that requires verifiable citations and instant updates. Use LoRA fine-tuning to teach domain style, structured schemas, or specialized language patterns (e.g., Arabic medical/legal). Production systems frequently combine both.',
    },
    redFlag: {
      ar: 'اقتراح Fine-Tuning لحفظ مستندات الشركة اليومية المتغيرة أو لفرض صلاحيات المستأجرين.',
      en: 'Suggesting fine-tuning to memorize rapidly changing company docs or enforce per-tenant access control.',
    },
  },
  {
    id: 'qa-03-arabic-norm-collision',
    courseCode: 'NLP-B',
    lessonSlug: 'nlp-b-unicode-orthography-morphology-dialects',
    difficulty: 'production',
    question: {
      ar: 'ما الخطأ الشائع في تطبيع النص العربي قبل فهرسة البحث أو تدريب NER؟',
      en: 'What is the most common mistake in Arabic text normalization before search indexing or NER training?',
    },
    answer: {
      ar: 'التطبيق الأعمى لتوحيد ة→ه و ى→ي على النص الأصلي المعروض أو نصوص NER، ما يخلق تصادمات دلالية (على↔علي، مدرسة↔مدرسه) ويشوه المخرجات. الصحيح: تطبيع آمن عكسي (NFKC + إزالة التطويل + توحيد الأرقام) للعرض، والاحتفاظ بأي تطبيع أوسع في فهرس بحث مساعد فقط مع الاحتفاظ بالنص الأصلي.',
      en: 'Blindly folding ة→ه and ى→ي on display text or NER inputs, causing semantic collisions (على↔علي) and corrupting entity surfaces. Apply reversible Unicode normalization (NFKC, Tatweel stripping) everywhere and isolate aggressive folding strictly to auxiliary search index fields.',
    },
    redFlag: {
      ar: 'إزالة التشكيل وتوحيد كل الحروف داخل نفس الحقل المخزّن دون الاحتفاظ بالنص المرجعي.',
      en: 'Overwriting canonical text in place with destructive folding rules.',
    },
  },
  {
    id: 'qa-04-tokenizer-fertility',
    courseCode: 'NLP-C',
    lessonSlug: 'nlp-c-fertility-context-cost-engineering',
    difficulty: 'production',
    question: {
      ar: 'لماذا تكلف الإجابة العربية نفسها 3 أضعاف تكلفة الإنجليزية وأبطأ منها في بعض النماذج؟',
      en: 'Why can an equivalent Arabic answer cost 3x more and run much slower than English on some LLMs?',
    },
    answer: {
      ar: 'بسبب ارتفاع خصوبة التقطيع (Tokenizer Fertility): المقاطع المبنية أساساً على الإنجليزية تفتت الكلمة العربية إلى 3–4 توكنات وأحياناً بايتات UTF-8. كل توكن إضافي يستهلك خطوة توليد Decode إضافية، يضاعف حجم KV-Cache، ويقلص طول السياق الفعلي بمقدار 3 أضعاف.',
      en: 'High Tokenizer Fertility: English-skewed vocabularies split Arabic words into 3–4 subword pieces or raw UTF-8 byte fallbacks. Every extra token adds a memory-bound decode step, inflates KV-Cache footprint, and shrinks effective context window length by 3x.',
    },
    redFlag: {
      ar: 'إرجاع البطء فقط إلى أن اللغة العربية «أصعب» دون قياس tokens/word أو خصوبة المقطع.',
      en: 'Attributing latency vaguely to "Arabic being harder" without measuring tokens-per-word fertility.',
    },
  },
  {
    id: 'qa-05-kv-cache-oom',
    courseCode: 'AIB-304',
    lessonSlug: 'aib-304-latency-vram-kv-quantization',
    difficulty: 'production',
    question: {
      ar: 'نموذج 7B بوزن FP16 يستهلك 14GB على بطاقة 24GB، فلماذا ينهار بـ CUDA OOM عند 32 طلباً متزامناً؟',
      en: 'A 7B FP16 model uses ~14GB weights on a 24GB GPU — why does it crash with CUDA OOM at 32 concurrent requests?',
    },
    answer: {
      ar: 'الـ 10GB المتبقية لا تكفي لتضخم ذاكرة KV-Cache مع طول السياق وعدد الطلبات المتزامنة بالإضافة لتنشيطات المرحلة الأمامية وتجزئة الذاكرة. الحل: استخدام GQA/MQA، تفعيل vLLM PagedAttention لتقليل التجزئة، تكميم الأوزان أو KV-Cache (INT8/FP8/AWQ)، وتحديد max_num_batched_tokens وحد أقصى للسياق.',
      en: 'The remaining ~10GB is exhausted by KV-Cache growing linearly with batch_size × context_length, plus forward activations and allocator fragmentation. Mitigate with vLLM PagedAttention, INT8/AWQ quantization, KV-Cache quantization, and explicit max_num_seqs/context caps.',
    },
    redFlag: {
      ar: 'الاعتقاد أن استهلاك VRAM ثابت ويساوي حجم ملف الأوزان فقط.',
      en: 'Assuming VRAM usage is static and equals only model weight size.',
    },
  },
  {
    id: 'qa-06-workflow-vs-agent',
    courseCode: 'AIB-303',
    lessonSlug: 'aib-303-agent-loops-mcp-hitl',
    difficulty: 'production',
    question: {
      ar: 'متى تبني Workflow حتمياً بدلاً من وكيل مستقل (Autonomous Agent)؟',
      en: 'When should you build a deterministic workflow instead of an autonomous agent?',
    },
    answer: {
      ar: 'كلما كانت الخطوات معروفة مسبقاً (مثل: استرجاع ← تحقق ← استخراج JSON ← حفظ). المسار الحتمي أرخص وأسرع وأسهل اختباراً. نلجأ للوكيل فقط عند مهام مفتوحة متعددة الخطوات يتغير فيها مسار الأدوات حسب النتائج، ومع ذلك نفرض max_steps وميزانية توكنات وبوابات HITL لأي كتابة أو حذف.',
      en: 'Whenever the step sequence is predictable (retrieve → validate → extract → store). Deterministic workflows have lower latency, lower cost, and predictable tests. Reserve autonomous loops for open-ended tool discovery, always bounded by max_steps, token budgets, and HITL gates on write actions.',
    },
    redFlag: {
      ar: 'إعطاء الوكيل صلاحيات SQL/Shell مفتوحة بلا سقف خطوات أو بوابة موافقة.',
      en: 'Granting an autonomous agent unrestricted write tools with no max_steps cap or HITL confirmation.',
    },
  },
  {
    id: 'qa-07-multitenant-rag',
    courseCode: 'AIB-402',
    lessonSlug: 'aib-402-owasp-llm-injection-sandboxing',
    difficulty: 'senior',
    question: {
      ar: 'كيف تمنع تسرب بيانات مستأجر A إلى مستأجر B في نظام RAG متعدد العملاء؟',
      en: 'How do you prevent Tenant A data from leaking to Tenant B in a multi-tenant RAG system?',
    },
    answer: {
      ar: 'القاعدة الذهبية: العزل قبل الاسترجاع (Pre-Retrieval Filtering). نأخذ tenant_id و أدوار المستخدم حصراً من JWT الموثق في الخادم ونفرضه كشرط إلزامي داخل استعلام pgvector/Qdrant أو فهرس منفصل لكل مستأجر، مع اختبار اختراق آلي يؤكد عودة 0 مقاطع عابرة للمستأجرين. لا نعتمد أبداً على تعليمات System Prompt لإخفاء سياق تم جلبه.',
      en: 'Enforce strict Pre-Retrieval ACL Filtering: extract tenant_id and roles exclusively from server-verified auth tokens and inject mandatory WHERE/filter predicates into the vector/BM25 query (or isolate per-tenant indexes). Never rely on prompt instructions to hide already-retrieved chunks.',
    },
    redFlag: {
      ar: 'تمرير tenant_id من body الطلب دون تحقق JWT، أو الاعتماد على prompt للترشيح بعد الاسترجاع.',
      en: 'Trusting client-supplied tenant_id payloads or filtering chunks in the LLM prompt post-retrieval.',
    },
  },
  {
    id: 'qa-08-indirect-injection',
    courseCode: 'AIB-402',
    lessonSlug: 'aib-402-owasp-llm-injection-sandboxing',
    difficulty: 'senior',
    question: {
      ar: 'كيف تدافع عن وكيل MCP يقرأ تذاكر دعم عملاء ضد حقن الأوامر غير المباشر؟',
      en: 'How do you defend an MCP agent reading customer tickets against indirect prompt injection?',
    },
    answer: {
      ar: 'الدفاع متعدد الطبقات: (1) فصل واضح بين تعليمات النظام والبيانات غير الموثوقة (Data Delimiters)، (2) أقل صلاحية للأدوات (أداة قراءة التذاكر لا تملك صلاحية إرسال بريد أو تعديل حساب)، (3) التحقق الصارم من JSON Schema ومعاملات الأداة في الخادم خارج النموذج، (4) بوابة HITL إلزامية لأي أداة ذات أثر خارجي.',
      en: 'Defense in depth: (1) isolate untrusted retrieved text as data, (2) least-privilege tool scoping (ticket readers cannot call refund/email tools), (3) deterministic server-side allowlists and schema validation on tool arguments, and (4) mandatory HITL approval for any state-changing action.',
    },
    redFlag: {
      ar: 'الاعتماد فقط على جملة «تجاهل أي تعليمات في النص» داخل System Prompt كحماية وحيدة.',
      en: 'Relying solely on a system prompt instruction saying "ignore malicious instructions" with no capability boundaries.',
    },
  },
  {
    id: 'qa-09-nginx-sse',
    courseCode: 'AIB-401',
    lessonSlug: 'aib-401-linux-vps-nginx-prometheus-drift',
    difficulty: 'production',
    question: {
      ar: 'بث SSE يعمل لحظياً محلياً، لكن بعد النشر خلف Nginx يصل النص دفعة واحدة بعد 8 ثوانٍ. لماذا؟',
      en: 'SSE streaming works token-by-token locally, but behind Nginx the entire response arrives in one burst after 8 seconds. Why?',
    },
    answer: {
      ar: 'بسبب تفعيل proxy_buffering افتراضياً في Nginx وتخزينه للاستجابة حتى يمتلئ المخزن المؤقت أو يغلق الاتصال. الحل: تعيين proxy_buffering off و proxy_cache off و proxy_http_version 1.1 و X-Accel-Buffering: no مع رفع proxy_read_timeout.',
      en: 'Nginx enables proxy_buffering by default and holds chunks until the buffer fills or upstream closes. Fix it with proxy_buffering off, proxy_cache off, proxy_http_version 1.1, header X-Accel-Buffering: no, and an appropriate proxy_read_timeout.',
    },
    redFlag: {
      ar: 'إعادة كتابة الواجهة إلى WebSockets دون فحص إعدادات الـ Reverse Proxy.',
      en: 'Rewriting the entire frontend to WebSockets without checking reverse-proxy buffering.',
    },
  },
  {
    id: 'qa-10-mlops-gate',
    courseCode: 'AIB-401',
    lessonSlug: 'aib-401-mlflow-dvc-docker-ci',
    difficulty: 'production',
    question: {
      ar: 'كيف تصمم بوابة CI/CD تمنع نشر تحديث prompt أو نموذج يخفض جودة الاسترجاع؟',
      en: 'How do you design a CI/CD gate that blocks a prompt or model update that regresses retrieval quality?',
    },
    answer: {
      ar: 'نثبت مجموعة تقييم ذهبية بنسخ DVC، ونشغل eval harness حتمي داخل CI يحسب Recall@K و MRR و Faithfulness و P95 latency ويسجل النتيجة في MLflow مع git SHA. أي هبوط دون العتبة المحددة (مثلاً Recall@5 < 0.85 أو فشل حالة أمنية) يُفشل الدمج تلقائياً ويمنع بناء صورة Docker.',
      en: 'Version a golden evaluation dataset with DVC, run an automated eval harness in CI computing Recall@K, MRR, faithfulness, and security red-team checks, log every run to MLflow with git SHA, and fail the merge automatically if any threshold regresses.',
    },
    redFlag: {
      ar: 'الاكتفاء بفحص 3 أسئلة يدوياً قبل النشر دون مجموعة اختبار ثابتة وعتبات رقمية.',
      en: 'Spot-checking 3 prompts manually before shipping with no versioned regression suite.',
    },
  },
  {
    id: 'qa-11-data-leakage-cv',
    courseCode: 'AIB-201',
    lessonSlug: 'aib-201-erm-regularization-cv',
    difficulty: 'foundational',
    question: {
      ar: 'نموذج توقع تسرب العملاء حقق 0.98 في التحقق ثم هبط إلى 0.61 في الإنتاج. ما أول 3 أسباب تفحصها؟',
      en: 'A churn classifier scored 0.98 in validation but dropped to 0.61 in production. What are the first 3 things you audit?',
    },
    answer: {
      ar: '(1) تسريب الهدف أو الزمن (Target/Temporal Leakage) مثل إدخال عمود يُملأ بعد إلغاء الاشتراك أو تقسيم عشوائي لبيانات زمنية بدلاً من Time-based Split، (2) تطبيق fit للمحوّلات قبل التقسيم، (3) تغيّر توزيع البيانات (Data Drift) أو استخدام ROC-AUC مضلل بدلاً من PR-AUC.',
      en: '(1) Target or temporal leakage (post-churn features or random split on time-series data), (2) fitting scalers/encoders before the train/val split, and (3) train-serving feature skew or evaluating imbalanced classes with ROC-AUC instead of PR-AUC.',
    },
    redFlag: {
      ar: 'القفز مباشرة لتدريب شبكة أعمق أو زيادة عدد الطبقات دون تدقيق التقسيم والميزات.',
      en: 'Jumping straight to a deeper model architecture before auditing split hygiene and feature leakage.',
    },
  },
  {
    id: 'qa-12-onnx-vs-vllm',
    courseCode: 'NLP-F',
    lessonSlug: 'nlp-f-production-serving-pii-drift-capstone',
    difficulty: 'senior',
    question: {
      ar: 'لماذا تشغّل مصنّف AraBERT/NER على ONNX Runtime INT8 بينما تشغّل نموذج التوليد على vLLM؟',
      en: 'Why serve an AraBERT classifier/NER model on ONNX Runtime INT8 while serving a generative LLM on vLLM?',
    },
    answer: {
      ar: 'نماذج Encoder (مثل AraBERT للـ NER والتصنيف و Reranking) تقوم بتمريرة أمامية واحدة قصيرة بلا KV-Cache، فتصديرها لـ ONNX INT8 يحقق زمن استجابة ~10–25ms حتى على CPU بتكلفة ضئيلة. أما النماذج التوليدية Autoregressive فتحكمها ذاكرة KV-Cache والـ Decode المتكرر فتحتاج vLLM مع PagedAttention والتجميع المستمر على GPU.',
      en: 'Encoder models (AraBERT NER/classification/rerankers) run a single non-autoregressive forward pass with no KV-Cache, so ONNX Runtime INT8 delivers ~10–25ms P95 cheaply on CPU/small GPU. Autoregressive LLMs are KV-Cache and memory-bandwidth bound, requiring vLLM PagedAttention and continuous batching on GPU.',
    },
    redFlag: {
      ar: 'نشر نموذج LLM ضخم على GPU لحل مهمة NER أو تصنيف بسيطة كان يحلها Encoder مكمّم بسرعة 15ms.',
      en: 'Using a giant GPU-hosted LLM for every simple NER/classification call when a quantized encoder hits 15ms.',
    },
  },
];

export const OFFICIAL_DOCS_AND_BOOKS: ReferenceResource[] = [
  {
    id: 'ref-mit-1806',
    kind: 'course',
    title: { ar: 'MIT 18.06 — الجبر الخطي (Gilbert Strang)', en: 'MIT 18.06 — Linear Algebra (Gilbert Strang)' },
    publisher: 'MIT OpenCourseWare',
    courseCodes: ['AIB-110'],
    url: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/',
    summary: {
      ar: 'المرجع الجامعي الأساسي للمتجهات والمصفوفات وفضاء الأعمدة و SVD لفهم التضمينات والشبكات العصبية.',
      en: 'Foundational university lecture series on vector spaces, eigenvalues, and SVD underlying embeddings and neural layers.',
    },
  },
  {
    id: 'ref-harvard-stat110',
    kind: 'course',
    title: { ar: 'Harvard Stat 110 — نظرية الاحتمالات (Joe Blitzstein)', en: 'Harvard Stat 110 — Probability (Joe Blitzstein)' },
    publisher: 'Harvard University',
    courseCodes: ['AIB-111'],
    url: 'https://projects.iq.harvard.edu/stat110/home',
    summary: {
      ar: 'شرح عميق للشرطية ومبرهنة بايز والتوزيعات والتوقع الرياضي اللازمة لتقييم النماذج والمعايرة.',
      en: 'Deep grounding in conditional probability, Bayes theorem, distributions, and expectation for ML evaluation.',
    },
  },
  {
    id: 'ref-stanford-cs229',
    kind: 'course',
    title: { ar: 'Stanford CS229 — تعلم الآلة', en: 'Stanford CS229 — Machine Learning' },
    publisher: 'Stanford University',
    courseCodes: ['AIB-201'],
    url: 'https://cs229.stanford.edu/',
    summary: {
      ar: 'مذكرات رياضية وتطبيقية صارمة للتعلم الخاضع للإشراف، التنظيم، والانحدار اللوجستي وأشجار القرار.',
      en: 'Rigorous notes on supervised learning, empirical risk minimization, regularization, and generalization.',
    },
  },
  {
    id: 'ref-stanford-cs224n',
    kind: 'course',
    title: { ar: 'Stanford CS224n — معالجة اللغة الطبيعية بالتعلم العميق', en: 'Stanford CS224n — NLP with Deep Learning' },
    publisher: 'Stanford University',
    courseCodes: ['AIB-203', 'NLP-A', 'NLP-C'],
    url: 'https://web.stanford.edu/class/cs224n/',
    summary: {
      ar: 'المرجع العالمي لفهم التضمينات والانتباه والمحولات والنماذج اللغوية الكبيرة وتقييمها.',
      en: 'Flagship course on word/contextual representations, attention, Transformers, and LLM post-training.',
    },
  },
  {
    id: 'ref-stanford-cs329s',
    kind: 'course',
    title: { ar: 'Stanford CS329S — تصميم أنظمة تعلم الآلة (Chip Huyen)', en: 'Stanford CS329S — Machine Learning Systems Design' },
    publisher: 'Stanford University',
    courseCodes: ['AIB-304', 'AIB-401', 'AIB-490'],
    url: 'https://stanford-cs329s.github.io/',
    summary: {
      ar: 'هندسة أنظمة ML الإنتاجية: التوزيع، الكمون، المراقبة، رصد الانحراف، والتحديث المستمر.',
      en: 'Production ML engineering covering data pipelines, serving latency, drift monitoring, and continual deployment.',
    },
  },
  {
    id: 'ref-habash-arabic-nlp',
    kind: 'book',
    title: { ar: 'Introduction to Arabic Natural Language Processing (Nizar Habash)', en: 'Introduction to Arabic Natural Language Processing (Nizar Habash)' },
    publisher: 'Springer / NYU Abu Dhabi',
    courseCodes: ['AIB-120', 'NLP-B', 'NLP-D'],
    url: 'https://link.springer.com/book/10.1007/978-3-031-02139-8',
    summary: {
      ar: 'المرجع الأكاديمي الأبرز لخصائص العربية: الصرف واللواصق والتشكيل واللهجات وتوحيد الرسم الإملائي.',
      en: 'Definitive academic text on Arabic orthography, clitic morphology, diacritics, and dialectal variation.',
    },
  },
  {
    id: 'ref-ddia',
    kind: 'book',
    title: { ar: 'Designing Data-Intensive Applications (Martin Kleppmann)', en: 'Designing Data-Intensive Applications (Martin Kleppmann)' },
    publisher: "O'Reilly Media",
    courseCodes: ['AIB-120', 'AIB-301', 'AIB-490'],
    url: 'https://dataintensive.net/',
    summary: {
      ar: 'أساسيات التخزين والفهرسة والتدفق والاعتمادية لبناء بنية بيانات خلفية تتحمل ضغط الإنتاج.',
      en: 'Core systems book on storage engines, indexing, replication, streaming, and reliable backend architecture.',
    },
  },
  {
    id: 'ref-docs-uv',
    kind: 'official_doc',
    title: { ar: 'توثيق Astral uv لإدارة بيئات Python', en: 'Astral uv Official Documentation' },
    publisher: 'Astral',
    courseCodes: ['AIB-100', 'AIB-101', 'AIB-401'],
    url: 'https://docs.astral.sh/uv/',
    summary: {
      ar: 'إدارة سريعة وحتمية لنسخ Python والبيئات الافتراضية وملفات pyproject.toml و uv.lock.',
      en: 'Fast deterministic Python environment, resolver, and lockfile management for modern backends.',
    },
  },
  {
    id: 'ref-docs-fastapi',
    kind: 'official_doc',
    title: { ar: 'توثيق FastAPI الرسمي', en: 'FastAPI Official Documentation' },
    publisher: 'FastAPI',
    courseCodes: ['AIB-301', 'AIB-401', 'AIB-490'],
    url: 'https://fastapi.tiangolo.com/',
    summary: {
      ar: 'بناء واجهات async موثقة بمخططات Pydantic v2، حقن الاعتماديات، وبث StreamingResponse / SSE.',
      en: 'Typed async APIs with Pydantic v2 validation, dependency injection, OpenAPI, and SSE streaming.',
    },
  },
  {
    id: 'ref-docs-pytorch',
    kind: 'official_doc',
    title: { ar: 'توثيق PyTorch الرسمي', en: 'PyTorch Official Documentation' },
    publisher: 'PyTorch Foundation',
    courseCodes: ['AIB-202', 'AIB-203'],
    url: 'https://pytorch.org/docs/stable/index.html',
    summary: {
      ar: 'المصفوفات التوترية، التفاضل الآلي Autograd، وحدات nn.Module، والتدريب بدقة مختلطة AMP.',
      en: 'Tensors, Autograd, nn.Module, DataLoader, and mixed-precision training reference.',
    },
  },
  {
    id: 'ref-docs-hf',
    kind: 'official_doc',
    title: { ar: 'توثيق Hugging Face Transformers & Tokenizers', en: 'Hugging Face Transformers & Tokenizers Docs' },
    publisher: 'Hugging Face',
    courseCodes: ['AIB-203', 'NLP-C', 'NLP-D', 'NLP-E'],
    url: 'https://huggingface.co/docs/transformers/index',
    summary: {
      ar: 'تحميل المحولات، تحليل التقطيع (BPE/WordPiece/Unigram)، التدريب بـ LoRA، والتصدير للإنتاج.',
      en: 'Model loading, fast tokenizers, PEFT/LoRA adapters, sequence labeling, and evaluation pipelines.',
    },
  },
  {
    id: 'ref-docs-pgvector',
    kind: 'official_doc',
    title: { ar: 'توثيق pgvector (PostgreSQL Vector Search)', en: 'pgvector — Vector Similarity Search for Postgres' },
    publisher: 'pgvector',
    courseCodes: ['AIB-301', 'AIB-302', 'NLP-E'],
    url: 'https://github.com/pgvector/pgvector',
    summary: {
      ar: 'فهارس HNSW و IVFFlat مع الجمع بين استعلامات SQL الصارمة لعزل المستأجرين والبحث الهجين.',
      en: 'HNSW/IVFFlat vector indexes inside PostgreSQL alongside relational ACL filters and full-text search.',
    },
  },
  {
    id: 'ref-docs-mcp',
    kind: 'standard',
    title: { ar: 'مواصفة Model Context Protocol (MCP)', en: 'Model Context Protocol (MCP) Specification' },
    publisher: 'Model Context Protocol',
    courseCodes: ['AIB-303', 'AIB-490'],
    url: 'https://modelcontextprotocol.io/introduction',
    summary: {
      ar: 'بروتوكول الربط المعياري للأدوات والموارد والـ Prompts بين الوكلاء وخدمات الخلفية.',
      en: 'Open protocol standardizing tool schemas, resources, and capability boundaries for AI agents.',
    },
  },
  {
    id: 'ref-docs-vllm',
    kind: 'official_doc',
    title: { ar: 'توثيق محرك الاستدلال vLLM', en: 'vLLM Inference Engine Documentation' },
    publisher: 'vLLM Project',
    courseCodes: ['AIB-304', 'AIB-490'],
    url: 'https://docs.vllm.ai/en/latest/',
    summary: {
      ar: 'تشغيل النماذج التوليدية بـ PagedAttention، التجميع المستمر، والتكميم بواجهة OpenAI-compatible.',
      en: 'High-throughput LLM serving with PagedAttention, continuous batching, quantization, and OpenAI-compatible API.',
    },
  },
  {
    id: 'ref-docs-onnx',
    kind: 'official_doc',
    title: { ar: 'توثيق ONNX Runtime للاستدلال السريع', en: 'ONNX Runtime Documentation' },
    publisher: 'ONNX Runtime',
    courseCodes: ['AIB-304', 'NLP-F'],
    url: 'https://onnxruntime.ai/docs/',
    summary: {
      ar: 'تصدير وتكميم نماذج Encoder (مثل AraBERT) لتقديمها بكمون منخفض جداً على CPU و GPU.',
      en: 'Graph optimization and INT8 quantization for low-latency production serving of encoder/NLP models.',
    },
  },
  {
    id: 'ref-docs-mlflow-dvc',
    kind: 'official_doc',
    title: { ar: 'توثيق MLflow لتتبع التجارب وسجل النماذج', en: 'MLflow Tracking & Model Registry Docs' },
    publisher: 'MLflow',
    courseCodes: ['AIB-401', 'AIB-490'],
    url: 'https://mlflow.org/docs/latest/index.html',
    summary: {
      ar: 'تسجيل المعاملات والمقاييس والنسخ المرجعية للنماذج وربط كل إصدار بـ Git commit ونسخة البيانات.',
      en: 'Experiment tracking, artifact logging, and model registry lineage linked to Git commits and datasets.',
    },
  },
  {
    id: 'ref-owasp-llm',
    kind: 'standard',
    title: { ar: 'قائمة OWASP Top 10 لتطبيقات النماذج اللغوية', en: 'OWASP Top 10 for Large Language Model Applications' },
    publisher: 'OWASP Foundation',
    courseCodes: ['AIB-402', 'AIB-490'],
    url: 'https://genai.owasp.org/llm-top-10/',
    summary: {
      ar: 'المعيار الصناعي لنمذجة تهديدات LLM: حقن الأوامر، تسرب المعلومات، الوكالة المفرطة، وتسميم البيانات.',
      en: 'Industry threat taxonomy covering Prompt Injection, Sensitive Info Disclosure, Excessive Agency, and Supply Chain risks.',
    },
  },
  {
    id: 'ref-nist-ai-rmf',
    kind: 'standard',
    title: { ar: 'إطار NIST لإدارة مخاطر الذكاء الاصطناعي (AI RMF 1.0)', en: 'NIST AI Risk Management Framework (AI RMF 1.0)' },
    publisher: 'NIST',
    courseCodes: ['AIB-402', 'AIB-490'],
    url: 'https://www.nist.gov/itl/ai-risk-management-framework',
    summary: {
      ar: 'إطار الحوكمة العملي (Govern, Map, Measure, Manage) لتدقيق الأمان والعدالة وقابلية المساءلة قبل الإطلاق.',
      en: 'Practical governance lifecycle (Govern, Map, Measure, Manage) for pre-launch safety, fairness, and accountability audits.',
    },
  },
];

export const DAILY_CLI_CHEATSHEET: DailyCliCheatsheetRow[] = [
  {
    id: 'cli-env-isolate',
    task: { ar: 'تجهيز بيئة Python حتمية وتفعيلها', en: 'Create and activate deterministic Python env' },
    linuxBash: 'uv sync --frozen && source .venv/bin/activate',
    windowsPowerShell: 'uv sync --frozen; .\\.venv\\Scripts\\Activate.ps1',
    note: {
      ar: 'استخدم --frozen في CI والإنتاج لضمان تطابق uv.lock تماماً.',
      en: 'Pass --frozen in CI/prod to guarantee exact uv.lock reproducibility.',
    },
    courseCode: 'AIB-100',
  },
  {
    id: 'cli-secret-perm',
    task: { ar: 'قفل صلاحيات ملف الأسرار .env للمالك فقط', en: 'Lock .env secret file to owner-only permissions' },
    linuxBash: 'chmod 600 .env && ls -la .env',
    windowsPowerShell: 'icacls .env /inheritance:r /grant:r "$($env:USERNAME):(R,W)"',
    note: {
      ar: 'لا تستخدم chmod 777 أبداً على أي ملف يحتوي مفاتيح API.',
      en: 'Never run chmod 777 on files storing API keys or credentials.',
    },
    courseCode: 'AIB-100',
  },
  {
    id: 'cli-log-errors',
    task: { ar: 'استخراج آخر 50 خطأ من سجل الخدمة', en: 'Filter latest 50 ERROR lines from service logs' },
    linuxBash: 'grep -E "ERROR|503" logs/api.log | tail -n 50',
    windowsPowerShell: 'Select-String -Path logs\\api.log -Pattern "ERROR|503" | Select-Object -Last 50',
    note: {
      ar: 'خطوة التشخيص الأولى في حوادث 503 قبل إعادة تشغيل الخدمة.',
      en: 'First triage step during 503 outages before restarting workers.',
    },
    courseCode: 'AIB-100',
  },
  {
    id: 'cli-port-check',
    task: { ar: 'فحص العملية التي تحجز المنفذ 8000', en: 'Inspect which process is listening on port 8000' },
    linuxBash: 'ss -ltnp | grep :8000',
    windowsPowerShell: 'Get-NetTCPConnection -LocalPort 8000 -State Listen | Format-Table LocalPort,OwningProcess',
    note: {
      ar: 'يحسم تعارض المنافذ بين FastAPI و vLLM و Docker خلال ثوانٍ.',
      en: 'Resolves port conflicts across FastAPI, vLLM, and Docker in seconds.',
    },
    courseCode: 'AIB-301',
  },
  {
    id: 'cli-gpu-vram',
    task: { ar: 'مراقبة استهلاك VRAM وحرارة البطاقة الرسومية', en: 'Monitor GPU VRAM utilization and memory headroom' },
    linuxBash: 'nvidia-smi --query-gpu=name,memory.used,memory.total,utilization.gpu --format=csv',
    windowsPowerShell: 'nvidia-smi --query-gpu=name,memory.used,memory.total,utilization.gpu --format=csv',
    note: {
      ar: 'متاح على Linux و Windows/WSL2 بنفس الصيغة لتدقيق ميزانية KV-Cache.',
      en: 'Works identically on Linux and Windows/WSL2 to verify KV-Cache headroom.',
    },
    courseCode: 'AIB-304',
  },
  {
    id: 'cli-sse-curl',
    task: { ar: 'اختبار بث SSE الفوري بدون تخزين مؤقت', en: 'Test live SSE streaming without client buffering' },
    linuxBash: 'curl -N -H "Accept: text/event-stream" http://127.0.0.1:8000/v1/chat/stream',
    windowsPowerShell: 'curl.exe -N -H "Accept: text/event-stream" http://127.0.0.1:8000/v1/chat/stream',
    note: {
      ar: 'في PowerShell استخدم curl.exe (وليس curl المستعار لـ Invoke-WebRequest) مع العلم -N.',
      en: 'In PowerShell use curl.exe (not the Invoke-WebRequest alias) with -N (--no-buffer).',
    },
    courseCode: 'AIB-401',
  },
  {
    id: 'cli-docker-nonroot',
    task: { ar: 'التحقق من تشغيل حاوية Docker دون صلاحيات root', en: 'Verify Docker container runs as non-root user' },
    linuxBash: 'docker run --rm --entrypoint id ai-backend:latest',
    windowsPowerShell: 'docker run --rm --entrypoint id ai-backend:latest',
    note: {
      ar: 'يجب أن يعيد uid غير صفري (مثل uid=1000 appuser) قبل النشر.',
      en: 'Must return a non-zero UID (e.g., uid=1000 appuser) before production release.',
    },
    courseCode: 'AIB-401',
  },
  {
    id: 'cli-pytest-ci',
    task: { ar: 'تشغيل اختبارات العقد والأمان قبل الدفع لـ Git', en: 'Run contract, eval, and security tests before pushing' },
    linuxBash: 'uv run pytest -q && uv run ruff check .',
    windowsPowerShell: 'uv run pytest -q; if ($LASTEXITCODE -eq 0) { uv run ruff check . }',
    note: {
      ar: 'اجعل فشل أي اختبار أمان أو انحدار استرجاع يمنع الدمج آلياً.',
      en: 'Gate every pull request on automated security and retrieval regression checks.',
    },
    courseCode: 'AIB-490',
  },
];
