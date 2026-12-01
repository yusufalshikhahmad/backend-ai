import { QuizQuestion } from '../types/academy';

export const M5_ADVANCED_NLP_QUESTIONS: Record<string, QuizQuestion> = {
  // =========================================================================
  // NLP-A: Modern NLP Foundations & Text Representation Diagnostics
  // =========================================================================
  'q-nlpa-bm25-vs-dense-ids': {
    id: 'q-nlpa-bm25-vs-dense-ids',
    lessonId: 'nlp-a-sparse-dense-representation-diagnostics',
    courseCode: 'NLP-A',
    qualityStatus: 'published',
    type: 'single_choice',
    difficulty: 'applied',
    skillTags: ['nlp-representation', 'bm25', 'dense-embeddings', 'diagnostics'],
    sourceRef: 'NLP-A • Lesson 1 — Sparse vs Dense Representation Diagnostics',
    references: [
      {
        title: { ar: 'ورقة BEIR: معيار غير متجانس لتقييم الاسترجاع الصفري', en: 'BEIR: A Heterogeneous Benchmark for Zero-shot Evaluation of IR Models' },
        url: 'https://arxiv.org/abs/2104.08663',
        publisher: 'NeurIPS Datasets & Benchmarks',
      },
    ],
    prompt: {
      ar: 'استبدل فريق هندسي محرك BM25 بالكامل بتضمينات كثيفة (Dense Embeddings) فقط في نظام دعم فني عربي–إنجليزي، فارتفعت جودة الأسئلة المعنوية لكن فشلت استعلامات رموز الأخطاء الدقيقة مثل "ERR-503-AR" وأرقام الفواتير. ما التفسير الهندسي الأدق والحل الأفضل؟',
      en: 'An engineering team replaced BM25 entirely with Dense Embeddings in an Arabic-English support system. Semantic queries improved, but exact error codes like "ERR-503-AR" and invoice IDs began failing. What is the accurate root cause and architectural fix?',
    },
    options: [
      {
        ar: 'التضمينات الكثيفة تضغط النص في متجه منخفض البعد وتضعف أمام المعرّفات النادرة (Out-of-Distribution IDs)؛ الحل هو الدمج الهجين (BM25 + Dense عبر RRF)',
        en: 'Dense vectors compress text into fixed subspaces and blur rare exact IDs; combine BM25 + Dense via Hybrid RRF fusion',
      },
      {
        ar: 'رفع درجة حرارة Softmax في نموذج التضمين لحل مشكلة الرموز النادرة',
        en: 'Increase Softmax temperature in the embedding encoder to memorize rare codes',
      },
      {
        ar: 'تجاهل BM25 نهائياً وتكبير طول المقاطع (Chunk Size) إلى 4000 توكن',
        en: 'Drop BM25 permanently and expand chunk size to 4000 tokens',
      },
      {
        ar: 'حذف الأرقام والرموز الإنجليزية من الاستعلامات قبل البحث لتقليل الضوضاء',
        en: 'Strip digits and Latin codes from queries before search to reduce noise',
      },
    ],
    correctIndices: [0],
    hints: [
      {
        ar: 'قارن بين التمثيل المتناثر الدقيق على مستوى الكلمة (BM25) والتمثيل الكثيف المضغوط على مستوى المعنى (Dense).',
        en: 'Contrast exact lexical inverted-index matching (BM25) against fixed-dimension semantic compression (Dense).',
      },
      {
        ar: 'رموز مثل ERR-503-AR نادرة في بيانات التدريب المسبق، لذا لا يمتلك Bi-Encoder تمثيلاً مميزاً دقيقاً لها.',
        en: 'Rare IDs like ERR-503-AR rarely appear in pretraining corpora, so bi-encoders map them to generic "error code" regions.',
      },
      {
        ar: 'الجمع بين BM25 للاستدعاء المعجمي الدقيق و Dense للترادف واللهجات عبر Reciprocal Rank Fusion يعالج نقطتي الضعف معاً.',
        en: 'Combining BM25 for lexical precision with Dense vectors for paraphrases via RRF solves both failure modes.',
      },
    ],
    explanation: {
      ar: 'كما أثبتت تجارب معيار BEIR، يتفوق BM25 بشكل مستمر على النماذج الكثيفة في المطابقة المعجمية الدقيقة والمعرّفات النادرة خارج التوزيع، بينما تتفوق التضمينات الكثيفة في الترادف واللهجات. لذا فإن الاسترجاع الهجين (Hybrid Retrieval) هو المعيار الإنتاجي.',
      en: 'As demonstrated in BEIR, lexical BM25 consistently outperforms zero-shot dense models on exact identifiers and rare out-of-domain codes, whereas dense models win on paraphrases and dialects. Hybrid fusion delivers both.',
    },
    misconceptionNote: {
      ar: 'الاعتقاد بأن التضمينات العصبية الكثيفة "أحدث فتُلغي الحاجة إلى BM25" هو من أكثر الأخطاء الهندسية تكراراً في أنظمة البحث الإنتاجية.',
      en: 'Assuming dense neural embeddings completely obsolete BM25 is one of the most common production search mistakes.',
    },
  },

  'q-nlpa-anisotropy-error-slices': {
    id: 'q-nlpa-anisotropy-error-slices',
    lessonId: 'nlp-a-sparse-dense-representation-diagnostics',
    courseCode: 'NLP-A',
    qualityStatus: 'published',
    type: 'multiple_select',
    difficulty: 'architectural',
    skillTags: ['anisotropy', 'cosine-similarity', 'error-slicing', 'embeddings'],
    sourceRef: 'NLP-A • Lesson 1 — Representation Anisotropy & Diagnostic Slicing',
    references: [
      {
        title: { ar: 'ورقة Ethayarajh (EMNLP 2019): كيف تكون تمثيلات المحولات سياقية ولا متناحية؟', en: 'How Contextual are Contextualized Word Representations? (Ethayarajh, EMNLP 2019)' },
        url: 'https://aclanthology.org/D19-1006/',
        publisher: 'ACL Anthology',
      },
    ],
    prompt: {
      ar: 'اكتشفت أن تشابه جيب التمام (Cosine Similarity) بين جمل عربية عشوائية غير مرتبطة يتجاوز 0.82 عند أخذ متوسط آخر طبقة لنموذج محول غير مدرّب بالتعلّم التبايني (Contrastive). أي خيارين يصفان هذه الظاهرة وتشخيصها بدقة؟',
      en: 'You notice cosine similarity between unrelated Arabic sentences averages above 0.82 when mean-pooling the last hidden layer of a non-contrastive transformer. Which TWO statements accurately explain the phenomenon and engineering remediation?',
    },
    options: [
      {
        ar: 'تُعرف الظاهرة باللاتناحي (Anisotropy) حيث تتكدس المتجهات في مخروط ضيق داخل الفضاء الشعاعي، مما يقلل التباين التمييزي بين الجمل',
        en: 'This is representation anisotropy: vectors collapse into a narrow cone, compressing discriminative similarity margins',
      },
      {
        ar: 'استخدام نموذج تضمين مدرّب بالتعلّم التبايني (Sentence-Transformers / E5 / BGE-M3) أو تطبيق التبييض/توسيط المتوسط يعالج تكدس المخروط',
        en: 'Using a contrastively trained embedding model (e.g., E5/BGE-M3) or mean-centering/whitening resolves cone collapse',
      },
      {
        ar: 'ارتفاع التشابه العشوائي إلى 0.82 يعني أن النموذج عبقري ويفهم كل الجمل العربية بدقة ممتازة',
        en: 'High similarity (0.82) between unrelated sentences proves the encoder has superior Arabic comprehension',
      },
      {
        ar: 'إزالة التطبيع L2 من متجهات الاستعلام فقط تحل المشكلة بدون تغيير النموذج',
        en: 'Removing L2 normalization from query vectors alone fixes anisotropy permanently',
      },
    ],
    correctIndices: [0, 1],
    hints: [
      {
        ar: 'فكّر في توزيع المتجهات في فضاء 768 بُعداً: إذا كانت جميع الزوايا صغيرة، ماذا يحدث لقيم Cosine Similarity؟',
        en: 'Picture vectors in 768-D space: if all vectors point inside one narrow cone, what happens to pairwise cosine scores?',
      },
      {
        ar: 'نماذج MLM القياسية (مثل BERT الخام) لم تُدرَّب لتمييز أزواج الجمل مباشرة بمسافة جيب التمام.',
        en: 'Raw MLM encoders (vanilla BERT/AraBERT) were not trained with contrastive sentence-pair objectives.',
      },
      {
        ar: 'الخياران الصحيحان هما تسمية الظاهرة (Anisotropy) والانتقال إلى نماذج تضمين تباينية أو معايرة الفضاء.',
        en: 'Select both the diagnosis (anisotropy/narrow cone) and the fix (contrastive embedding models or centering/whitening).',
      },
    ],
    explanation: {
      ar: 'أثبتت أبحاث Ethayarajh (2019) أن طبقات المحولات العليا غير التباينية تعاني من اللاتناحي (Anisotropy) فتتكدس المتجهات في مخروط ضيق. لذلك نستخدم في الاسترجاع نماذج مدرّبة تباينياً (مثل multilingual-e5 أو BGE-M3) ونقيس توزيع التشابه على أزواج سلبية قبل النشر.',
      en: 'Ethayarajh (2019) showed raw transformer upper layers suffer from anisotropy (narrow-cone collapse). Production retrieval requires contrastively trained sentence encoders (e.g., multilingual-e5, BGE-M3) and auditing negative-pair score distributions.',
    },
    misconceptionNote: {
      ar: 'أخذ [CLS] أو متوسط الطبقة الأخيرة من BERT/AraBERT الخام دون تدريب تبايني ينتج غالباً أداء استرجاع أسوأ من BM25 البسيط.',
      en: 'Using raw BERT/AraBERT [CLS] or mean pooling without contrastive fine-tuning frequently underperforms plain BM25.',
    },
  },

  // =========================================================================
  // NLP-B: Arabic Language Engineering — Unicode, Orthography, Morphology & Dialects
  // =========================================================================
  'q-nlpb-unicode-clitics-oov': {
    id: 'q-nlpb-unicode-clitics-oov',
    lessonId: 'nlp-b-unicode-orthography-morphology-dialects',
    courseCode: 'NLP-B',
    qualityStatus: 'published',
    type: 'single_choice',
    difficulty: 'applied',
    skillTags: ['arabic-unicode', 'nfkc', 'presentation-forms', 'ocr'],
    sourceRef: 'NLP-B • Lesson 1 — Unicode Hygiene & Presentation Forms',
    references: [
      {
        title: { ar: 'ملحق معيار Unicode #15: أشكال التطبيع NFKC', en: 'Unicode Standard Annex #15: Normalization Forms' },
        url: 'https://unicode.org/reports/tr15/',
        publisher: 'Unicode Consortium',
      },
    ],
    prompt: {
      ar: 'استخرج فريقك نصاً عربياً من ملفات PDF حكومية قديمة، فظهرت الكلمة "محمد" على الشاشة بشكل صحيح لكن البحث عنها بالكلمة العادية "محمد" يعيد صفر نتائج، وتبيّن أن رمزها في النص المستخرج هو U+FCCC (Arabic Presentation Form). ما الخطوة الإلزامية الأولى في خط المعالجة؟',
      en: 'Text extracted from legacy Arabic PDFs renders "محمد" visually fine, yet exact search for "محمد" returns zero hits because the PDF stored Arabic Presentation Forms (e.g., U+FCCC). What is the mandatory first preprocessing step?',
    },
    options: [
      {
        ar: 'تطبيق تطبيع Unicode بنمط NFKC لإعادة تفكيك أشكال العرض (Presentation Forms) إلى الحروف العربية القياسية في النطاق U+0600 ثم إزالة التطويل U+0640',
        en: 'Apply Unicode NFKC normalization to decompose Presentation Forms back into canonical U+0600 Arabic code points, then strip Tatweel (U+0640)',
      },
      {
        ar: 'استبدال كل حروف التاء المربوطة بهاء (ة → ه) فقط بدون تطبيع Unicode',
        en: 'Replace Taa Marbuta with Haa (ة → ه) without Unicode normalization',
      },
      {
        ar: 'تغيير اتجاه النص من RTL إلى LTR داخل قاعدة البيانات',
        en: 'Switch text direction from RTL to LTR in the database',
      },
      {
        ar: 'تدريب نموذج LLM جديد من الصفر على أشكال العرض PDF',
        en: 'Pretrain a brand-new LLM from scratch on PDF Presentation Forms',
      },
    ],
    correctIndices: [0],
    hints: [
      {
        ar: 'المشكلة ليست في الإملاء البشري بل في نقاط ترميز Unicode نفسها (U+FB50–U+FEFF مقابل U+0600–U+06FF).',
        en: 'The defect is at the Unicode code-point layer (U+FB50–U+FEFF Presentation Forms vs canonical U+0600–U+06FF).',
      },
      {
        ar: 'هناك شكل تطبيع قياسي في Unicode يحوّل أشكال العرض المتوافقة (Compatibility Ligatures) إلى الحروف الأساسية.',
        en: 'One standard Unicode normalization form specifically maps compatibility ligatures and presentation forms to canonical letters.',
      },
      {
        ar: 'NFKC (Compatibility Decomposition followed by Canonical Composition) يحل مشكلة أشكال عرض PDF فوراً وبشكل حتمي.',
        en: 'NFKC (Compatibility Decomposition + Canonical Composition) deterministically normalizes PDF Presentation Forms.',
      },
    ],
    explanation: {
      ar: 'ملفات PDF العربية القديمة تخزّن غالباً الحروف كـ Arabic Presentation Forms (النطاقات U+FB50–FDFF و U+FE70–FEFF). تطبيق unicodedata.normalize("NFKC", text) يفكّكها إلى الحروف القياسية (U+0600) قبل أي فهرسة أو توكنايزر.',
      en: 'Legacy Arabic PDF extractors frequently emit Arabic Presentation Forms (U+FB50–FDFF, U+FE70–FEFF). Applying unicodedata.normalize("NFKC", text) converts them back to canonical U+0600 Arabic letters before tokenization or indexing.',
    },
    misconceptionNote: {
      ar: 'العين البشرية لا تميز بين حرف عربي قياسي وشكل عرض PDF؛ الفحص البرمجي لنقاط Unicode هو الطريقة الوحيدة لكشف هذا العطل الصامت.',
      en: 'Human eyes cannot distinguish canonical Arabic from Presentation Forms; inspecting Unicode code points is essential to catch this silent bug.',
    },
  },

  'q-nlpb-normalization-tradeoffs': {
    id: 'q-nlpb-normalization-tradeoffs',
    lessonId: 'nlp-b-unicode-orthography-morphology-dialects',
    courseCode: 'NLP-B',
    qualityStatus: 'published',
    type: 'matching',
    difficulty: 'applied',
    skillTags: ['arabic-normalization', 'collisions', 'dual-representation', 'morphology'],
    sourceRef: 'NLP-B • Lesson 1 — Reversible vs Destructive Arabic Normalization',
    references: [
      {
        title: { ar: 'كتاب معالجة اللغة العربية الطبيعية — نزار حبش', en: 'Introduction to Arabic Natural Language Processing — Nizar Habash' },
        url: 'https://link.springer.com/book/10.1007/978-3-031-02139-8',
        publisher: 'Springer / Morgan & Claypool',
      },
    ],
    prompt: {
      ar: 'طابق كل تحويل عربي مع أثره الهندسي الصحيح في خطوط الإنتاج:',
      en: 'Match each Arabic text transformation with its accurate production engineering impact:',
    },
    matchingPairs: [
      {
        id: 'p-tatweel',
        left: { ar: 'حذف التطويل (Kashida U+0640)', en: 'Stripping Tatweel (Kashida U+0640)' },
        right: { ar: 'تنظيف آمن دائماً؛ يزيل الزخرفة الطباعية التي تفتّت التوكنات', en: 'Always safe hygiene; removes typographic stretch that fragments tokens' },
      },
      {
        id: 'p-taa-haa',
        left: { ar: 'دمج التاء المربوطة بالهاء (ة → ه)', en: 'Folding Taa Marbuta to Haa (ة → ه)' },
        right: { ar: 'هدّام لـ NER والتوليد (مدرسة ≠ مدرسه)؛ يُحصر في مفتاح فهرس البحث فقط', en: 'Destructive for NER/generation (مدرسة ≠ مدرسه); restrict to search index keys only' },
      },
      {
        id: 'p-maksura-yaa',
        left: { ar: 'دمج الألف المقصورة بالياء (ى → ي)', en: 'Folding Alef Maksura to Yaa (ى → ي)' },
        right: { ar: 'يخلق تصادم الكيانات (على حرف جر ↔ علي اسم شخص B-PER)', en: 'Causes entity collisions (على preposition ↔ علي person name B-PER)' },
      },
      {
        id: 'p-diacritics',
        left: { ar: 'الاحتفاظ بالتشكيل (Diacritics) دون إزالة', en: 'Preserving full Diacritics' },
        right: { ar: 'ضروري للصرف والنطق الصوتي (TTS) لكنه يخفض مطابقة البحث النصي العام', en: 'Essential for morphology/TTS, but degrades general unvocalized search matching' },
      },
    ],
    hints: [
      {
        ar: 'ميّز بين التنظيف الشكلي الذي لا يغيّر المعنى (التطويل) وبين الدمج الإملائي الذي يخلق تصادم كلمات.',
        en: 'Separate lossless typographic hygiene (Tatweel) from lossy orthographic folding that collides distinct words.',
      },
      {
        ar: 'انظر للأمثلة الدلالية: (مدرسة / مدرسه) ترتبط بـ ة→ه، و(على / علي) ترتبط بـ ى→ي.',
        en: 'Use concrete lexical collisions: (مدرسة / مدرسه) maps to ة→ه, and (على / علي) maps to ى→ي.',
      },
      {
        ar: 'في معمارية Dual Representation نحفظ النص الأصلي للعرض و NER، ومفتاحاً مطبّعاً منفصلاً للبحث.',
        en: 'Dual Representation preserves original text for display/NER while using a normalized secondary key for search.',
      },
    ],
    explanation: {
      ar: 'لا يوجد تطبيع عربي واحد يناسب كل المهام: حذف التطويل وتطبيق NFKC آمنان دائماً، بينما دمج (ة→ه) و(ى→ي) يسبّب تصادمات دلالية مؤذية في NER والتلخيص ويجب حصره في طبقة الفهرسة فقط.',
      en: 'No single Arabic normalization fits every NLP task: NFKC and Tatweel stripping are universally safe, whereas ة→ه and ى→ي create lexical collisions that corrupt NER/generation and belong strictly on secondary search keys.',
    },
    misconceptionNote: {
      ar: 'نسخ دالة "تطبيع عربي شاملة" من الإنترنت وتطبيقها قبل كل نموذج يدمّر دقة NER ويشوّه مخرجات الاقتباس للمستخدم.',
      en: 'Copy-pasting an aggressive Arabic normalizer in front of every model degrades NER F1 and mangles user-facing quotes.',
    },
  },

  // =========================================================================
  // NLP-C: Tokenization Economics, Fertility & Multilingual Context Engineering
  // =========================================================================
  'q-nlpc-fertility-cost-kv': {
    id: 'q-nlpc-fertility-cost-kv',
    lessonId: 'nlp-c-fertility-context-cost-engineering',
    courseCode: 'NLP-C',
    qualityStatus: 'published',
    type: 'single_choice',
    difficulty: 'applied',
    skillTags: ['tokenizer-fertility', 'kv-cache', 'arabic-cost', 'context-window'],
    sourceRef: 'NLP-C • Lesson 1 — Tokenizer Fertility, Billing & KV-Cache Pressure',
    references: [
      {
        title: { ar: 'ورقة Petrov et al. (NeurIPS 2023): النماذج اللغوية ليست متساوية — ظلم التقطيع عبر اللغات', en: 'Language Model Tokenizers Introduce Unfairness Between Languages (Petrov et al., NeurIPS 2023)' },
        url: 'https://arxiv.org/abs/2305.15425',
        publisher: 'NeurIPS 2023',
      },
    ],
    prompt: {
      ar: 'مستند قانوني عربي طوله 2,000 كلمة يُمرَّر إلى نموذج بنافذة سياق 8,192 توكن. إذا كانت خصوبة التقطيع (Fertility) في نموذج BPE إنجليزي-المركز هي 3.9 توكن/كلمة، بينما في نموذج عربي متخصص هي 1.3 توكن/كلمة، فما الأثر الإنتاجي الحقيقي؟',
      en: 'A 2,000-word Arabic legal document is fed to an 8,192-token context model. An English-centric BPE tokenizer has fertility 3.9 tokens/word vs 1.3 tokens/word on an Arabic-specialized tokenizer. What is the real production consequence?',
    },
    options: [
      {
        ar: 'المقطّع الإنجليزي يستهلك ~7,800 توكن (يملأ 95% من النافذة ويضاعف التكلفة وحجم KV-Cache 3×)، بينما العربي المتخصص يستهلك ~2,600 توكن فقط ويترك سعة مريحة للإجابة والـ RAG',
        en: 'The English-centric tokenizer consumes ~7,800 tokens (95% of window, 3x cost & KV-cache footprint), whereas the Arabic-specialized one uses ~2,600 tokens with ample room for RAG and generation',
      },
      {
        ar: 'كلا النموذجين يستهلكان نفس الذاكرة لأن عدد الكلمات 2,000 ثابت في الحالتين',
        en: 'Both models consume identical memory because the 2,000-word count is identical',
      },
      {
        ar: 'ارتفاع الخصوبة إلى 3.9 يحسّن جودة الفهم العربي لأن النموذج يرى توكنات أكثر',
        en: 'Higher fertility (3.9) improves Arabic comprehension by giving the model more tokens',
      },
      {
        ar: 'خصوبة التقطيع تؤثر على مرحلة التدريب فقط ولا تؤثر على زمن الاستدلال أو الفوترة',
        en: 'Tokenizer fertility only matters during pretraining and has zero impact on inference latency or billing',
      },
    ],
    correctIndices: [0],
    hints: [
      {
        ar: 'اضرب عدد الكلمات (2,000) في خصوبة كل مقطّع (3.9 مقابل 1.3) لتعرف إجمالي التوكنات.',
        en: 'Multiply word count (2,000) by each tokenizer fertility (3.9 vs 1.3) to compare sequence length.',
      },
      {
        ar: 'ذاكرة KV-Cache وزمن Prefill والفوترة في API تُحسب جميعها بعدد التوكنات وليس بعدد الكلمات.',
        en: 'KV-cache VRAM, prefill latency, and API billing all scale with token count, not word count.',
      },
      {
        ar: '7,800 مقابل 2,600 يعني تضاعف 3× في التكلفة وضغط الذاكرة مع اقتراب فوري من اقتطاع السياق (Truncation).',
        en: '7,800 vs 2,600 tokens is a 3x inflation in cost and KV-cache while nearly exhausting the 8,192 window.',
      },
    ],
    explanation: {
      ar: 'خصوبة التقطيع (Tokens/Word) تتحكم مباشرة في التكلفة، النافذة السياقية الفعلية، وحجم KV-Cache (الذي ينمو خطياً مع طول التسلسل T، بينما ينمو الانتباه تربيعياً O(T²) في Prefill). لذلك يشكّل اختبار خصوبة التقطيع معياراً أساسياً عند اختيار نموذج عربي.',
      en: 'Tokenizer fertility directly governs API billing, effective context capacity, KV-cache footprint (linear in T), and prefill attention compute (O(T²)). Auditing fertility on real Arabic/dialectal samples is mandatory before selecting a production model.',
    },
    misconceptionNote: {
      ar: 'تقدير ميزانية السياق العربي بقاعدة "1.3 توكن لكل كلمة" المستوردة من الإنجليزية يؤدي إلى فشل اقتطاع السياق وتجاوز ميزانية الفوترة بثلاثة أضعاف.',
      en: 'Using the English rule-of-thumb (~1.3 tokens/word) to budget Arabic prompts causes silent context truncation and 3x billing overruns.',
    },
  },

  'q-nlpc-mitigation-strategies': {
    id: 'q-nlpc-mitigation-strategies',
    lessonId: 'nlp-c-fertility-context-cost-engineering',
    courseCode: 'NLP-C',
    qualityStatus: 'published',
    type: 'multiple_select',
    difficulty: 'architectural',
    skillTags: ['tokenization', 'chunking', 'prompt-budgeting', 'arabic-nlp'],
    sourceRef: 'NLP-C • Lesson 1 — Mitigating High Arabic Fertility in Production',
    references: [
      {
        title: { ar: 'توثيق Hugging Face Tokenizers: قياس ومقارنة المقاطع', en: 'Hugging Face Tokenizers Documentation' },
        url: 'https://huggingface.co/docs/tokenizers/index',
        publisher: 'Hugging Face',
      },
    ],
    prompt: {
      ar: 'إذا كان مشروعك مُلزماً تقنياً باستخدام نموذج متعدد اللغات بخصوبة عربية متوسطة (~2.4 توكن/كلمة)، فأي إجرائين هندسيين يخفضان الهدر ويمنعان اقتطاع السياق دون إفساد المعنى؟',
      en: 'If your architecture must use a multilingual model with moderate Arabic fertility (~2.4 tokens/word), which TWO engineering mitigations cut token waste and prevent truncation without corrupting meaning?',
    },
    options: [
      {
        ar: 'ضبط حجم المقاطع (Chunking) بالاعتماد على عدّاد التوكنات الفعلي للنموذج وليس عدد الحروف أو الكلمات، مع حذف التطويل والتشكيل الزائد قبل الحشو',
        en: 'Budget RAG chunks using the target model actual tokenizer (not char/word counts) and strip Tatweel/unneeded diacritics before prompt assembly',
      },
      {
        ar: 'توجيه المهام التصنيفية والاستخراجية المتكررة (NER/Routing) إلى Encoder عربي مدمج (مثل AraBERT/MARBERT) بدلاً من إرسال كل المستندات إلى LLM ضخم',
        en: 'Route high-volume classification and NER to a compact Arabic encoder (AraBERT/MARBERT) instead of sending full documents to a large LLM',
      },
      {
        ar: 'تحويل كل النص العربي إلى حروف لاتينية (Arabizi) لخفض عدد التوكنات',
        en: 'Transliterate all Arabic prompts into Latin Arabizi to save tokens',
      },
      {
        ar: 'حذف المسافات بين الكلمات العربية لدمجها في توكن واحد',
        en: 'Remove whitespace between Arabic words to merge them into one token',
      },
    ],
    correctIndices: [0, 1],
    hints: [
      {
        ar: 'كيف نضمن أن مقطع RAG لن يتجاوز السقف الفعلي للتوكنات في اللغة العربية؟',
        en: 'How do you guarantee a RAG chunk respects the real token budget in Arabic?',
      },
      {
        ar: 'هل كل مهمة لغوية في الخلفية تحتاج فعلاً إلى نموذج توليدي ضخم (LLM)؟',
        en: 'Does every backend NLP task truly need an expensive generative LLM?',
      },
      {
        ar: 'الجمع بين تقسيم المقاطع الموزون بالتوكنات وتوجيه المهام المهيكلة إلى Encoders عربية مدمجة يضبط التكلفة وزمن الاستجابة معاً.',
        en: 'Combine tokenizer-aware chunking/hygiene with routing structured tasks to compact Arabic encoders.',
      },
    ],
    explanation: {
      ar: 'قياس المقاطع بالتوكنات الفعلية يمنع الاقتطاع الصامت، وإزالة التطويل والتشكيل غير المطلوب تخفض انفجار البايتات، بينما يوفّر توجيه التصنيف و NER إلى Encoders عربية متخصصة أكثر من 80% من تكلفة التوكنات.',
      en: 'Tokenizer-aware chunking prevents silent truncation, stripping Tatweel/excess diacritics trims byte-token bloat, and routing classification/NER to specialized Arabic encoders cuts token spend by >80%.',
    },
    misconceptionNote: {
      ar: 'التحويل إلى Arabizi أو حذف المسافات يرفع الخصوبة أكثر لأن المقطّع يفتّت الكلمات غير المألوفة إلى حروف فردية ويفقد الدلالة.',
      en: 'Converting to Arabizi or removing spaces worsens fertility because subword tokenizers split unfamiliar strings into single characters.',
    },
  },

  // =========================================================================
  // NLP-D: Information Extraction, Arabic NER & Structured Understanding
  // =========================================================================
  'q-nlpd-bio-subword-masking': {
    id: 'q-nlpd-bio-subword-masking',
    lessonId: 'nlp-d-arabic-ner-bio-extraction-qa',
    courseCode: 'NLP-D',
    qualityStatus: 'published',
    type: 'single_choice',
    difficulty: 'applied',
    skillTags: ['arabic-ner', 'bio-tagging', 'subword-alignment', 'clitics'],
    sourceRef: 'NLP-D • Lesson 1 — BIO Subword Masking (-100) & Clitic Boundaries',
    references: [
      {
        title: { ar: 'دليل Hugging Face: تصنيف التوكنات ومحاذاة وسوم NER', en: 'Hugging Face Token Classification & Subword Label Alignment' },
        url: 'https://huggingface.co/docs/transformers/tasks/token_classification',
        publisher: 'Hugging Face',
      },
    ],
    prompt: {
      ar: 'عند تدريب نموذج AraBERT لاستخراج الكيانات العربية (BIO NER)، انقسمت كلمة "بالقاهرة" إلى مقطعين ("بالقاه"، "##رة"). لماذا نُعيّن الوسم -100 للمقاطع الفرعية اللاحقة مثل "##رة" أثناء حساب Cross-Entropy Loss، وما الخطر الإضافي لالتصاق حرف الجر "بـ" بالكيان؟',
      en: 'When fine-tuning AraBERT for Arabic BIO NER, "بالقاهرة" splits into ("بالقاه", "##رة"). Why are continuation subwords like "##رة" assigned label -100 in Cross-Entropy Loss, and what extra bug does the attached preposition "بـ" introduce?',
    },
    options: [
      {
        ar: '-100 يُعفي المقاطع الفرعية من حساب الخسارة فلا يتكرر وسم B-LOC ولا تنحاز الخسارة للكلمات عالية التجزئة؛ كما أن عدم فصل "بـ" يُلوّث حدود الكيان الجغرافي ("بالقاهرة" بدل "القاهرة") عند الربط بقاعدة المعرفة',
        en: '-100 ignores continuation pieces in PyTorch CrossEntropyLoss so B-LOC is not duplicated or over-weighted, while keeping "بـ" attached corrupts the LOC entity boundary ("بالقاهرة" instead of "القاهرة") for downstream linking',
      },
      {
        ar: '-100 يعني أن المقطع الفرعي يُحذف من طبقة الانتباه (Self-Attention) فلا يراه النموذج نهائياً',
        en: '-100 deletes the subword from Self-Attention so the encoder never sees it',
      },
      {
        ar: 'يجب تكرار B-LOC على كل مقطع فرعي حتى يتعلم النموذج حدود الكلمة بسرعة أكبر',
        en: 'Repeating B-LOC on every continuation subword accelerates convergence cleanly',
      },
      {
        ar: 'حروف الجر العربية لا تؤثر على حدود الكيانات لأن NER يعمل على مستوى الفقرة الكاملة',
        en: 'Arabic prepositions never affect entity spans because NER operates at paragraph granularity',
      },
    ],
    correctIndices: [0],
    hints: [
      {
        ar: 'في PyTorch، القيمة الافتراضية للمعامل ignore_index في CrossEntropyLoss هي -100.',
        en: 'In PyTorch CrossEntropyLoss, the default ignore_index is -100.',
      },
      {
        ar: 'فكّر: هل -100 يمنع الانتباه (attention_mask=0) أم يستثني التوكن من حساب الخسارة فقط؟',
        en: 'Does -100 mask attention_mask, or does it only exclude that position from the loss computation?',
      },
      {
        ar: 'المقطع الفرعي يشارك في السياق (Self-Attention) لكن يُستثنى من الخسارة بـ -100، بينما يحتاج حرف الجر "بـ" إلى معالجة حدود صرفية دقيقة.',
        en: 'The continuation subword stays visible to self-attention while excluded from loss (-100), and proclitic "بـ" needs boundary awareness.',
      },
    ],
    explanation: {
      ar: 'تعيين label = -100 للمقاطع الفرعية (##رة) يبقيها مشاركة بالكامل في تمثيل الانتباه السياقي لكنه يستثنيها من Cross-Entropy Loss حتى لا تتكرر بداية B-LOC ولا تتضخم خسارة الكلمات متعددة المقاطع. وفي العربية بالذات، يجب معالجة السوابق اللصيقة (بـ / لـ / و) لئلا تُلوّث حدود الكيانات المستخرجة.',
      en: 'Setting label = -100 on continuation subwords keeps them active in self-attention while excluding them from CrossEntropyLoss (preventing split B-LOC spans and fertility-weighted loss bias). In Arabic, proclitic separation (بـ/لـ/و) is also essential for exact entity spans.',
    },
    misconceptionNote: {
      ar: 'الخلط بين attention_mask = 0 (إخفاء عن الانتباه) وبين label = -100 (إخفاء عن دالة الخسارة فقط) خطأ شائع يدمّر تمثيل الكلمة العربية.',
      en: 'Confusing attention_mask = 0 (hiding from attention) with label = -100 (ignoring only in loss) breaks contextual word representations.',
    },
  },

  'q-nlpd-encoder-vs-llm-matrix': {
    id: 'q-nlpd-encoder-vs-llm-matrix',
    lessonId: 'nlp-d-arabic-ner-bio-extraction-qa',
    courseCode: 'NLP-D',
    qualityStatus: 'published',
    type: 'matching',
    difficulty: 'architectural',
    skillTags: ['encoder-vs-llm', 'arabic-ner', 'extraction', 'architecture'],
    sourceRef: 'NLP-D • Lesson 1 — Encoder (AraBERT/MARBERT) vs Generative LLM Decision Matrix',
    references: [
      {
        title: { ar: 'ورقة MARBERT: نماذج محولات عميقة للفصحى واللهجات العربية', en: 'ARBERT & MARBERT: Deep Bidirectional Transformers for Arabic (ACL 2021)' },
        url: 'https://aclanthology.org/2021.acl-long.551/',
        publisher: 'ACL 2021',
      },
    ],
    prompt: {
      ar: 'طابق كل حالة استخدام عربية في الإنتاج مع المعمارية الأنسب (Encoder مدمج مقابل LLM توليدي):',
      en: 'Match each Arabic production NLP workload with the optimal model architecture (compact Encoder vs Generative LLM):',
    },
    matchingPairs: [
      {
        id: 'p-high-vol-ner',
        left: { ar: 'استخراج كيانات (PER/ORG/LOC) وتصنيف نية لـ 500 طلب/ثانية بميزانية P95 < 25ms', en: 'High-volume NER & intent routing (500 RPS, P95 < 25ms)' },
        right: { ar: 'Encoder عربي مضبوط (AraBERT/MARBERT) مُكمّم ONNX INT8', en: 'Fine-tuned Arabic Encoder (AraBERT/MARBERT) on ONNX INT8' },
      },
      {
        id: 'p-zero-shot-schema',
        left: { ar: 'استخراج مخطط JSON متغيّر أسبوعياً مع استنتاج معقّد وتبرير نصي بدون بيانات موسومة', en: 'Rapidly changing JSON schema extraction with zero labeled training data' },
        right: { ar: 'LLM توليدي مع Structured Outputs + فحص Pydantic والتحقق اللاحق', en: 'Generative LLM with Structured Outputs + Pydantic verification' },
      },
      {
        id: 'p-dialect-sentiment',
        left: { ar: 'تحليل مشاعر وكشف لهجات (مصري/شامي/خليجي) لملايين التغريدات بتكلفة منخفضة', en: 'Low-cost sentiment & dialect classification over millions of social posts' },
        right: { ar: 'MARBERT المضبوط على اللهجات (مدرّب على نصوص اجتماعية عربية)', en: 'Dialect-pretrained MARBERT encoder fine-tuned for classification' },
      },
      {
        id: 'p-extractive-audit',
        left: { ar: 'إجابة قانونية تتطلب استخراج نص حرفي موثّق بإزاحة (Start/End Span) من بند محدد', en: 'Auditable legal span extraction requiring exact Start/End offsets' },
        right: { ar: 'نموذج Extractive QA ثنائي الاتجاه مع التحقق من حدود المقطع', en: 'Bidirectional Extractive QA encoder predicting exact character/token spans' },
      },
    ],
    hints: [
      {
        ar: 'قارن زمن الاستجابة (25ms مقابل ثوانٍ) وتوفر البيانات الموسومة وتغيّر المخطط.',
        en: 'Compare latency budgets (<25ms vs seconds), label availability, and schema volatility.',
      },
      {
        ar: 'MARBERT دُرّب خصيصاً على اللهجات ووسائل التواصل العربية، بينما تتألق LLMs في الاستخراج الصفري المرن.',
        en: 'MARBERT is specialized for Arabic dialects/social text, while LLMs shine on zero-shot flexible schemas.',
      },
      {
        ar: 'اختيار أصغر نموذج يحقق الـ SLA المطلوب هو أساس هندسة AI الإنتاجية الرشيدة.',
        en: 'Choosing the smallest architecture meeting your latency and quality SLA is core production AI engineering.',
      },
    ],
    explanation: {
      ar: 'ليس كل تحدٍّ لغوي يتطلب LLM ضخماً: Encoders مثل AraBERT و MARBERT تحقق زمن استجابة دون 25ms بتكلفة ضئيلة ودقة عالية عند توفر بيانات موسومة، بينما تُخصّص LLMs للاستخراج الصفري المتغير والتلخيص والاستنتاج المعقّد.',
      en: 'Not every NLP problem warrants a massive LLM: fine-tuned AraBERT/MARBERT encoders deliver <25ms latency and strong F1 at a fraction of the cost, reserving LLMs for zero-shot changing schemas and complex reasoning.',
    },
    misconceptionNote: {
      ar: 'استخدام LLM تجاري لتصنيف 500 رسالة/ثانية يحرق الميزانية ويرفع زمن الاستجابة 40× مقارنة بـ MARBERT على ONNX.',
      en: 'Calling a frontier LLM for 500 RPS intent classification inflates cost and latency ~40x over an ONNX MARBERT encoder.',
    },
  },

  // =========================================================================
  // NLP-E: Arabic Retrieval, Reranking, Hybrid Search & NLP Evaluation
  // =========================================================================
  'q-nlpe-light-stemming-vs-root': {
    id: 'q-nlpe-light-stemming-vs-root',
    lessonId: 'nlp-e-arabic-hybrid-rerank-error-slicing',
    courseCode: 'NLP-E',
    qualityStatus: 'published',
    type: 'single_choice',
    difficulty: 'applied',
    skillTags: ['arabic-ir', 'light-stemming', 'over-stemming', 'bm25'],
    sourceRef: 'NLP-E • Lesson 1 — Arabic Light Stemming vs Root Over-Stemming',
    references: [
      {
        title: { ar: 'ورقة Larkey et al. (SIGIR 2002): تحسين استرجاع المعلومات العربي بالتجذيع الخفيف', en: 'Improving Stemming for Arabic Information Retrieval: Light Stemming and Co-occurrence Analysis (SIGIR 2002)' },
        url: 'https://dl.acm.org/doi/10.1145/564376.564425',
        publisher: 'ACM SIGIR',
      },
    ],
    prompt: {
      ar: 'في محرك بحث عربي، استعمل مطوّر مجذّراً جذرياً عدوانياً (Root Stemmer مثل ISRI) فانهارت دقة البحث (Precision) لأن استعلام "مكتبة بايثون" أعاد مقالات عن "الكتّاب" و"مكتب العمل" و"كتابة العقود". ما السبب العلمي والبديل الأفضل؟',
      en: 'In an Arabic search engine, a developer enabled aggressive root stemming (e.g., ISRI), causing Precision to collapse because querying "مكتبة بايثون" returned articles about "الكتّاب", "مكتب العمل", and "كتابة العقود". What happened and what is the better approach?',
    },
    options: [
      {
        ar: 'حدث تجذير مفرط (Over-Stemming) لأن كل الكلمات اشتُقت من الجذر الثلاثي (ك-ت-ب) رغم اختلاف معانيها؛ البديل هو التجذيع الخفيف (Light Stemming) أو Lemmatization مع استرجاع هجين',
        en: 'Aggressive root stemming caused over-stemming by collapsing distinct concepts under the triliteral root (ك-ت-ب); use Arabic Light Stemming or Lemmatization paired with Hybrid retrieval',
      },
      {
        ar: 'المشكلة أن BM25 لا يدعم اللغة العربية إلا بعد حذف جميع حروف العلة',
        en: 'BM25 cannot index Arabic unless all vowels and long vowels are removed',
      },
      {
        ar: 'يجب تعطيل أي معالجة صرفية نهائياً والاعتماد على مطابقة نصية حرفية 100%',
        en: 'Disable all morphological processing and rely strictly on exact surface strings',
      },
      {
        ar: 'زيادة معامل k1 في BM25 إلى 100 تلغي تصادم الجذر الثلاثي تلقائياً',
        en: 'Increasing BM25 k1 to 100 automatically separates triliteral root collisions',
      },
    ],
    correctIndices: [0],
    hints: [
      {
        ar: 'ما المشترك صرفياً بين "مكتبة"، "كتّاب"، "مكتب"، و"كتابة" في العربية؟',
        en: 'What morphological root do "مكتبة", "كتّاب", "مكتب", and "كتابة" share in Arabic?',
      },
      {
        ar: 'التجذيع الخفيف (Light Stemming) يزيل السوابق واللواحق اللصيقة فقط (و/ال/ب/ها/ات) دون هدم الوزن الصرفي (مَفعَلة مقابل فاعِل).',
        en: 'Light stemming strips surface prefixes/suffixes (و/ال/ب/ها/ات) without destroying the derivational pattern.',
      },
      {
        ar: 'في استرجاع المعلومات العربي (Larkey et al.) يتفوق التجذيع الخفيف على التجذير الجذري بوضوح في الحفاظ على Precision.',
        en: 'Classic Arabic IR research (Larkey et al.) proved light stemming preserves Precision far better than triliteral root extraction.',
      },
    ],
    explanation: {
      ar: 'في العربية الجذرية، يجمع الجذر الثلاثي الواحد (مثل ك-ت-ب أو ع-ل-م) عشرات المفاهيم المتباعدة دلالياً. إرجاع كل كلمة لجذرها الثلاثي يسبّب Over-Stemming ويدمر Precision، بينما يزيل التجذيع الخفيف (Light Stemming) السوابق واللواحق السطحية مع الحفاظ على البنية الدلالية، ويكمّله التضمين الكثيف للهجات والترادف.',
      en: 'In root-and-pattern Arabic morphology, one triliteral root (e.g., ك-ت-ب) spans unrelated domain meanings. Root stemming causes severe over-stemming; Arabic light stemming (or lemmatization) strips surface affixes cleanly while preserving semantic precision.',
    },
    misconceptionNote: {
      ar: 'الخلط بين "الجذر الثلاثي (Root)" المفيد للمعاجم اللغوية وبين "الجذع/المصدر (Light Stem / Lemma)" المطلوب لمحركات البحث يسبّب نتائج بحث مضحكة في الإنتاج.',
      en: 'Conflating linguistic triliteral roots with search-ready light stems or lemmas causes massive false-positive retrieval noise.',
    },
  },

  'q-nlpe-macro-f1-error-slicing': {
    id: 'q-nlpe-macro-f1-error-slicing',
    lessonId: 'nlp-e-arabic-hybrid-rerank-error-slicing',
    courseCode: 'NLP-E',
    qualityStatus: 'published',
    type: 'ordering',
    difficulty: 'architectural',
    skillTags: ['nlp-evaluation', 'error-slicing', 'reranking', 'ndcg'],
    sourceRef: 'NLP-E • Lesson 1 — Arabic Retrieval & Evaluation Engineering Workflow',
    references: [
      {
        title: { ar: 'ورقة Reciprocal Rank Fusion (Cormack et al., SIGIR 2009)', en: 'Reciprocal Rank Fusion Outperforms Condorcet and Individual Rank Learning Methods (SIGIR 2009)' },
        url: 'https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf',
        publisher: 'ACM SIGIR',
      },
    ],
    prompt: {
      ar: 'رتّب خطوات خط الاسترجاع والتقييم العربي الموثوق من الإدخال حتى قرار النشر (GO/NO-GO):',
      en: 'Order the steps of a rigorous Arabic hybrid retrieval & evaluation pipeline from query ingestion to release gate:',
    },
    options: [
      {
        ar: 'تطبيق إعادة الترتيب بـ Cross-Encoder Reranker على أفضل Top-20 مرشح لالتقاط النفي والقيود الدقيقة',
        en: 'Apply a Cross-Encoder Reranker over Top-20 candidates to capture negation and fine constraints',
      },
      {
        ar: 'تنظيف Unicode (NFKC + حذف التطويل) وتوليد مسارين: مفتاح تجذيع خفيف لـ BM25 ونص نظيف للتضمين الكثيف',
        en: 'Run Unicode hygiene (NFKC + Tatweel strip) and emit dual paths: light-stemmed BM25 key + clean text for dense encoder',
      },
      {
        ar: 'حساب Recall@K و MRR و nDCG مقسّمة على شرائح الأخطاء (أكواد دقيقة، صرف فصيح، لهجات، نفي) قبل اعتماد الترقية',
        en: 'Evaluate Recall@K, MRR, and nDCG broken down by error slices (exact IDs, MSA, dialects, negation) before shipping',
      },
      {
        ar: 'دمج قوائم BM25 و Dense Vectors عبر Reciprocal Rank Fusion (RRF) دون حساسية لاختلاف مقياس النقاط',
        en: 'Fuse BM25 and Dense ranked lists via scale-invariant Reciprocal Rank Fusion (RRF)',
      },
    ],
    correctIndices: [1, 3, 0, 2],
    hints: [
      {
        ar: 'تبدأ العملية دائماً بتنظيف Unicode وتجهيز مساري البحث قبل أي دمج أو إعادة ترتيب.',
        en: 'Every reliable pipeline starts with Unicode hygiene and dual-path indexing/querying.',
      },
      {
        ar: 'دمج RRF يأتي مباشرة بعد استدعاء BM25 و Dense وقبل استدعاء Cross-Encoder الأعلى تكلفة على Top-20.',
        en: 'RRF fusion runs right after retrieving BM25 + Dense candidates and before expensive Top-20 cross-encoder reranking.',
      },
      {
        ar: 'الترتيب الصحيح: تنظيف المسارين ← دمج RRF ← Cross-Encoder Reranker ← التقييم بشرائح الأخطاء (Error Slicing).',
        en: 'Correct sequence: Dual hygiene -> RRF fusion -> Cross-Encoder rerank -> Error-sliced evaluation.',
      },
    ],
    explanation: {
      ar: 'هذا الترتيب المعماري يجمع سرعة الاستدعاء في المرحلة الأولى (BM25 + Dense + RRF) مع دقة الفهم التفاعلي في المرحلة الثانية (Cross-Encoder Reranker)، ثم يمنع التراجعات الصامتة عبر بوابة تقييم مقطّعة بالشرائح.',
      en: 'This staged topology combines fast Stage-1 recall (BM25 + Dense + RRF) with high-precision Stage-2 cross-attention reranking, verified against slice-level release gates.',
    },
    misconceptionNote: {
      ar: 'تشغيل Cross-Encoder على كامل قاعدة المستندات بدل Top-20 مرشح يرفع زمن الاستجابة بشكل كارثي O(N)، والاعتماد على رقم متوسط واحد يخفي انهيار شريحة اللهجات أو النفي.',
      en: 'Running a cross-encoder over the full corpus explodes latency O(N), and relying on one global metric masks regressions on dialect or negation slices.',
    },
  },

  // =========================================================================
  // NLP-F: Production NLP Engineering, Serving, Privacy, Drift & Capstone
  // =========================================================================
  'q-nlpf-onnx-int8-vs-vllm': {
    id: 'q-nlpf-onnx-int8-vs-vllm',
    lessonId: 'nlp-f-production-serving-pii-drift-capstone',
    courseCode: 'NLP-F',
    qualityStatus: 'published',
    type: 'single_choice',
    difficulty: 'architectural',
    skillTags: ['onnx-int8', 'vllm', 'serving', 'latency-sla'],
    sourceRef: 'NLP-F • Lesson 1 — CPU ONNX INT8 Encoders vs GPU vLLM Serving',
    references: [
      {
        title: { ar: 'توثيق ONNX Runtime: تحسين التكميم للخوادم', en: 'ONNX Runtime Performance & Quantization Docs' },
        url: 'https://onnxruntime.ai/docs/performance/model-optimizations/quantization.html',
        publisher: 'ONNX Runtime',
      },
    ],
    prompt: {
      ar: 'خدمة خلفية تستقبل 180 طلباً/ثانية لتصنيف تذاكر عربية واستخراج كيانات NER (بميزانية P95 < 35ms)، و5 طلبات/ثانية لتلخيص تذاكر طويلة معقدة. ما طوبولوجيا التقديم الإنتاجية الأذكى من حيث التكلفة والاستقرار؟',
      en: 'A backend service handles 180 RPS of Arabic ticket routing/NER (P95 < 35ms SLA) plus 5 RPS of complex long-ticket summarization. What is the most cost-effective and resilient serving topology?',
    },
    options: [
      {
        ar: 'فصل المسارين: تشغيل Encoder عربي مُصدّر إلى ONNX Runtime INT8 مع Dynamic Batching على CPU لـ 180 RPS، وتوجيه 5 RPS للتلخيص فقط إلى GPU / vLLM (أو API توليدي)',
        en: 'Split tiers: serve the fine-tuned Arabic encoder via ONNX Runtime INT8 with dynamic batching on CPU for 180 RPS, and route only the 5 RPS summarization traffic to GPU/vLLM (or generative API)',
      },
      {
        ar: 'توجيه كل الـ 185 طلباً/ثانية إلى نموذج 70B LLM على عنقود GPUs لتوحيد الشيفرة',
        en: 'Route all 185 RPS to a 70B LLM GPU cluster to keep a single model path',
      },
      {
        ar: 'تشغيل نموذج PyTorch FP32 خام داخل دالة FastAPI متزامنة (Sync) بدون تكميم',
        en: 'Run unquantized PyTorch FP32 inside a synchronous FastAPI handler',
      },
      {
        ar: 'تطبيق تكميم INT8 على طبقة الإدخال النصية (UTF-8) لإلغاء الحاجة للنماذج العصبية',
        en: 'Quantize UTF-8 input bytes to INT8 to eliminate neural inference',
      },
    ],
    correctIndices: [0],
    hints: [
      {
        ar: 'انظر إلى نسبة الحمل: 97% من الطلبات هي تصنيف/NER سريع، و 3% فقط تحتاج توليد نص طويل.',
        en: 'Look at the traffic split: 97% is fast routing/NER and only 3% needs long-form generation.',
      },
      {
        ar: 'تصدير AraBERT/MARBERT إلى ONNX INT8 يخفض زمن الاستجابة على CPU إلى بضعة أجزاء من الثانية ويوفّر تكلفة GPU دائمة.',
        en: 'Exporting AraBERT/MARBERT to ONNX INT8 delivers millisecond CPU latency without paying for always-on GPUs.',
      },
      {
        ar: 'فصل مسار Encoder السريع عن مسار التوليد الثقيل يحقق SLA الصارم ويحمي الميزانية.',
        en: 'Separating fast encoder inference from heavy generative inference meets strict SLAs at minimal cost.',
      },
    ],
    explanation: {
      ar: 'معمارية المستويات المتدرجة (Tiered Serving) هي العمود الفقري لأنظمة NLP الحديثة: تُعالج 95%+ من مهام التصنيف و NER و PII على Encoders مُكمّمة بـ ONNX INT8 بزمن استجابة P95 أقل من 35ms، بينما تُحجز موارد GPU/vLLM للمهام التوليدية الحقيقية فقط.',
      en: 'Tiered serving is the backbone of production NLP: 95%+ of classification, NER, and PII tasks run on ONNX INT8 encoders under 35ms P95 on commodity CPUs, reserving GPU/vLLM capacity strictly for genuine generative workloads.',
    },
    misconceptionNote: {
      ar: 'الظن بأن كل نموذج Transformer يحتاج GPU مكلفاً يتجاهل أن Encoders بحجم 110M–160M مع ONNX INT8 تحقق أداءً إنتاجياً ممتازاً على CPU الحديث.',
      en: 'Assuming every Transformer needs an expensive GPU ignores that 110M-160M encoders in ONNX INT8 run blazingly fast on modern CPUs.',
    },
  },

  'q-nlpf-arabic-pii-drift-design': {
    id: 'q-nlpf-arabic-pii-drift-design',
    lessonId: 'nlp-f-production-serving-pii-drift-capstone',
    courseCode: 'NLP-F',
    qualityStatus: 'published',
    type: 'short_answer',
    assessmentMode: 'self_rubric',
    difficulty: 'architectural',
    skillTags: ['arabic-pii', 'drift-monitoring', 'production-nlp', 'security'],
    sourceRef: 'NLP-F • Lesson 1 — Arabic PII Redaction & Dialect Drift Architecture',
    references: [
      {
        title: { ar: 'دليل OWASP لأمن تطبيقات LLM والخصوصية', en: 'OWASP Top 10 for LLM Applications' },
        url: 'https://owasp.org/www-project-top-10-for-large-language-model-applications/',
        publisher: 'OWASP Foundation',
      },
    ],
    prompt: {
      ar: 'صمّم خطة مختصرة لحماية الخصوصية ومراقبة الانحراف (Drift) في خدمة NLP عربية تستقبل تذاكر عملاء تحتوي أرقام هواتف بأرقام هندية (٠٥٥...) وأسماء ثلاثية عربية، وبدأت مؤخراً تستقبل توسعاً في اللهجة الخليجية والمغاربية بعد الإطلاق.',
      en: 'Design a concise privacy and drift-monitoring plan for an Arabic NLP support service ingesting tickets with Arabic-Indic phone numbers (٠٥٥...), full Arabic names, and a sudden post-launch surge in Gulf and Maghrebi dialects.',
    },
    rubricChecklist: [
      {
        ar: 'توحيد الأرقام الهندية (٠-٩ → 0-9) قبل تشغيل قواعد Regex + نموذج NER لحجب PII (هواتف، هويات، أسماء) قبل السجلات أو استدعاء LLM.',
        en: 'Normalizes Arabic-Indic digits (٠-٩ → 0-9) before running Regex + NER Arabic PII redaction prior to logging or LLM calls.',
      },
      {
        ar: 'مراقبة مؤشرات انحراف المدخلات (توزيع اللهجات، خصوبة التوكنات، نسبة OOV/Presentation Forms، وتذبذب ثقة المصنّف Entropy).',
        en: 'Monitors input/prediction drift telemetry (dialect mix, tokenizer fertility shift, OCR artifact rate, and classifier confidence entropy).',
      },
      {
        ar: 'تحديد حلقة تغذية راجعة منضبطة: سحب عينة من الحالات منخفضة الثقة بوسم بشري على الشرائح الجديدة (خليجي/مغاربي) وإعادة التحقق على مصفوفة شرائح الأخطاء قبل الترقية.',
        en: 'Defines a governed feedback loop: sample low-confidence cases from new dialect slices for human labeling and pass slice-level gates before model promotion.',
      },
    ],
    hints: [
      {
        ar: 'تذكّر لماذا يفشل Regex الإنجليزي مثل \\d{10} مع أرقام الهواتف المكتوبة بالأرقام الهندية ٠٥٥١٢٣٤٥٦٧.',
        en: 'Remember why standard ASCII regex fails on Arabic-Indic digits unless normalized first.',
      },
      {
        ar: 'فكّر كيف تكتشف انحراف اللهجات في الإنتاج قبل أن يشتكي العملاء (مراقبة خصوبة التوكنات وتوزيع الثقة).',
        en: 'Consider how to detect dialect drift proactively via fertility spikes, dialect classifier ratios, and prediction entropy.',
      },
      {
        ar: 'اربط الحماية قبل السجلات/الاستدلال بحلقة إعادة تقييم مقطّعة بالشرائح قبل نشر أي نسخة جديدة.',
        en: 'Connect pre-log/pre-LLM PII redaction with slice-gated retraining on newly sampled dialect data.',
      },
    ],
    explanation: {
      ar: 'حجب PII العربي الموثوق يجمع توحيد الأرقام + Regex + NER محلي قبل وصول النص لأي سجل أو LLM خارجي. أما مراقبة الانحراف فتتابع خصوبة التوكنات وتوزيع اللهجات وإنتروبيا الثقة مع دورة تقييم مقطّعة بالشرائح.',
      en: 'Reliable Arabic PII redaction combines digit normalization + regex + local NER before logging or external LLM calls. Drift monitoring tracks fertility, dialect ratios, and prediction entropy feeding a slice-gated retraining loop.',
    },
    misconceptionNote: {
      ar: 'الاعتماد على Regex لأرقام ASCII فقط يترك أرقام الهواتف والهويات المكتوبة بالأرقام الهندية (٠-٩) مكشوفة في السجلات.',
      en: 'Relying only on ASCII digit regex leaves Arabic-Indic (٠-٩) phone numbers and IDs exposed in production logs.',
    },
  },
};
