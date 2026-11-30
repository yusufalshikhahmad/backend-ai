import { QuizQuestion } from '../types/academy';

export const M4_SEM23_QUESTIONS: Record<string, QuizQuestion> = {
  // =========================================================================
  // AIB-111: Probability & Statistics for AI (4 questions)
  // =========================================================================
  'q-aib111-bayes-base-rate': {
    id: 'q-aib111-bayes-base-rate',
    lessonId: 'aib-111-bayes-mle-cross-entropy',
    courseCode: 'AIB-111',
    qualityStatus: 'published',
    type: 'single_choice',
    difficulty: 'applied',
    skillTags: ['probability', 'bayes', 'base-rate', 'evaluation'],
    sourceRef: 'AIB-111 • Lesson 1 — Bayes Theorem & Base-Rate Fallacy',
    references: [
      {
        title: { ar: 'مراجعة ستانفورد للاحتمالات في تعلم الآلة', en: 'Stanford CS229 Probability Review' },
        url: 'https://cs229.stanford.edu/section/cs229-prob.pdf',
        publisher: 'Stanford University',
      },
    ],
    prompt: {
      ar: 'مراقب هلوسة آلي يكتشف 95% من الهلوسات الحقيقية (Recall=0.95) لكنه يعطي إنذاراً كاذباً في 5% من الردود السليمة. إذا كانت الهلوسة تقع فعلياً في 1% فقط من الطلبات (Base Rate = 0.01)، فما الاحتمال التقريبي أن يكون التنبيه الصادر هلوسة حقيقية فعلاً؟',
      en: 'An automated hallucination detector catches 95% of real hallucinations (TPR=0.95) with a 5% false-positive rate (FPR=0.05). If true hallucinations occur in only 1% of traffic (base rate = 0.01), roughly what is the probability that a flagged response is genuinely hallucinated?',
    },
    options: [
      {
        ar: 'حوالي 16% فقط — لأن الإنذارات الكاذبة من الـ 99% السليمة تطغى على الحالات النادرة',
        en: 'Only ~16% — false positives from the 99% clean traffic outnumber the rare true positives',
      },
      {
        ar: 'حوالي 95% — لأن حساسية الكاشف هي 95%',
        en: 'About 95% — because detector sensitivity is 95%',
      },
      {
        ar: 'حوالي 90% — لأن 95% ناقص 5% يساوي 90%',
        en: 'About 90% — because 95% minus 5% equals 90%',
      },
      {
        ar: '50% تماماً لأن التنبيه إما صادق أو كاذب',
        en: 'Exactly 50% since any alert is either true or false',
      },
    ],
    correctIndices: [0],
    hints: [
      {
        ar: 'تخيّل 10,000 طلب: كم طلباً منها فيه هلوسة حقيقية (1%) وكم طلباً سليماً (99%)؟',
        en: 'Imagine 10,000 requests: how many are true hallucinations (1%) vs clean responses (99%)?',
      },
      {
        ar: 'من أصل 100 هلوسة يُمسك الكاشف 95، لكن من أصل 9,900 رد سليم يطلق 495 إنذاراً كاذباً (5%).',
        en: 'Out of 100 true hallucinations it flags 95, while out of 9,900 clean responses it raises 495 false alarms (5%).',
      },
      {
        ar: 'اقسم 95 على مجموع كل التنبيهات (95 + 495 = 590) لتحصل على ≈ 16.1%.',
        en: 'Divide 95 by total alerts (95 + 495 = 590) to get ~16.1%.',
      },
    ],
    explanation: {
      ar: 'وفق مبرهنة بايز: P(H|Alert) = (0.95 × 0.01) / (0.95 × 0.01 + 0.05 × 0.99) ≈ 0.0095 / 0.059 ≈ 16.1%. إهمال معدل الأساس (Prior Base Rate) يؤدي إلى ثقة مفرطة في تنبيهات مراقبة الإنتاج.',
      en: 'By Bayes theorem: P(H|Alert) = (0.95 × 0.01) / (0.95 × 0.01 + 0.05 × 0.99) ≈ 16.1%. Ignoring the prior base rate causes severe overestimation of precision on rare production events.',
    },
    misconceptionNote: {
      ar: 'الخلط بين P(Alert | Hallucination) = 95% وبين P(Hallucination | Alert) = 16% هو مغالطة معدل الأساس الأكثر شيوعاً في تقييم كواشف الأمان والاحتيال.',
      en: 'Confusing P(Alert | Hallucination) = 95% with P(Hallucination | Alert) = 16% is the classic base-rate fallacy in AI safety and fraud detectors.',
    },
  },

  'q-aib111-mle-loss-mapping': {
    id: 'q-aib111-mle-loss-mapping',
    lessonId: 'aib-111-bayes-mle-cross-entropy',
    courseCode: 'AIB-111',
    qualityStatus: 'published',
    type: 'matching',
    difficulty: 'applied',
    skillTags: ['probability', 'mle', 'map', 'cross-entropy', 'mse'],
    sourceRef: 'AIB-111 • Lesson 1 — MLE/MAP to ML Loss Functions',
    references: [
      {
        title: { ar: 'توثيق PyTorch: دوال الخسارة nn.CrossEntropyLoss', en: 'PyTorch Docs: CrossEntropyLoss' },
        url: 'https://pytorch.org/docs/stable/generated/torch.nn.CrossEntropyLoss.html',
        publisher: 'PyTorch Foundation',
      },
    ],
    prompt: {
      ar: 'طابق كل افتراض احتمالي (MLE / MAP) مع دالة الخسارة أو التنظيم المكافئة له في تدريب نماذج الذكاء الاصطناعي:',
      en: 'Match each probabilistic assumption (MLE / MAP) with its mathematically equivalent AI training loss or regularizer:',
    },
    matchingPairs: [
      {
        id: 'p-gauss-mse',
        left: { ar: 'MLE مع ضوضاء غاوسية (Gaussian Noise)', en: 'MLE under Gaussian noise' },
        right: { ar: 'خسارة متوسط مربع الخطأ (MSE Loss)', en: 'Mean Squared Error (MSE Loss)' },
      },
      {
        id: 'p-cat-ce',
        left: { ar: 'MLE لتوزيع فئوي (Categorical / Next-Token)', en: 'MLE under Categorical / Next-Token model' },
        right: { ar: 'خسارة الإنتروبيا المتقاطعة (Cross-Entropy)', en: 'Cross-Entropy Loss (NLL)' },
      },
      {
        id: 'p-map-l2',
        left: { ar: 'MAP مع توزيع مسبق غاوسي للأوزان (Gaussian Prior)', en: 'MAP with Gaussian prior on weights' },
        right: { ar: 'تنظيم L2 / تضاؤل الأوزان (Weight Decay)', en: 'L2 Regularization / Weight Decay' },
      },
      {
        id: 'p-map-l1',
        left: { ar: 'MAP مع توزيع مسبق لابلاسي (Laplace Prior)', en: 'MAP with Laplace prior on weights' },
        right: { ar: 'تنظيم L1 الذي يشجع الأوزان الصفرية (Sparsity)', en: 'L1 Regularization encouraging sparsity' },
      },
    ],
    hints: [
      {
        ar: 'تذكّر أن أخذ سالب اللوغاريتم (-log) لدالة كثافة غاوس يحوّل الأس التربيعي إلى مربع خطأ.',
        en: 'Taking -log of a Gaussian density turns its squared exponent into a squared error term.',
      },
      {
        ar: 'في نماذج اللغة والتصنيف، تعظيم لوغاريتم احتمال الفئة الصحيحة يطابق تصغير Cross-Entropy.',
        en: 'In classification and LLMs, maximizing log-likelihood of the gold class/token equals minimizing Cross-Entropy.',
      },
      {
        ar: 'التوزيع المسبق الغاوسي يضيف λ||w||² (تنظيم L2)، بينما اللابلاسي يضيف λ||w||₁ (تنظيم L1).',
        en: 'A Gaussian prior adds λ||w||² (L2), while a Laplace prior adds λ||w||₁ (L1).',
      },
    ],
    explanation: {
      ar: 'دوال الخسارة والتنظيم ليست اختيارات عشوائية: MSE هو سالب لوغاريتم الأرجحية الغاوسي، و Cross-Entropy هو سالب لوغاريتم الأرجحية الفئوي، وتنظيم L2/L1 ينتجان مباشرة من MAP بتوزيع مسبق غاوسي أو لابلاسي.',
      en: 'ML losses and regularizers are direct probabilistic consequences: MSE is Gaussian NLL, Cross-Entropy is Categorical NLL, and L2/L1 regularization arise directly from Gaussian/Laplace MAP priors.',
    },
    misconceptionNote: {
      ar: 'التعامل مع Cross-Entropy أو Weight Decay كقواعد سحرية منفصلة عن الاحتمالات يمنع المهندس من تشخيص أخطاء المعايرة وتوليد النصوص.',
      en: 'Treating Cross-Entropy or Weight Decay as arbitrary heuristics obscures why probability calibration and loss scaling behave the way they do.',
    },
  },

  'q-aib111-softmax-temperature': {
    id: 'q-aib111-softmax-temperature',
    lessonId: 'aib-111-softmax-kl-perplexity-ci',
    courseCode: 'AIB-111',
    qualityStatus: 'published',
    type: 'single_choice',
    difficulty: 'foundational',
    skillTags: ['softmax', 'temperature', 'entropy', 'decoding'],
    sourceRef: 'AIB-111 • Lesson 2 — Softmax Temperature & Entropy',
    references: [
      {
        title: { ar: 'توثيق Hugging Face: استراتيجيات التوليد و Temperature', en: 'Hugging Face Docs: Text Generation Strategies' },
        url: 'https://huggingface.co/docs/transformers/generation_strategies',
        publisher: 'Hugging Face',
      },
    ],
    prompt: {
      ar: 'عند قسمة الـ logits على معامل حرارة منخفض جداً (مثلاً T = 0.1 بدلاً من T = 1.0) قبل تطبيق Softmax، ماذا يحدث لتوزيع احتمالات التوكن التالي وإنتروبيا التوزيع؟',
      en: 'When dividing logits by a very low temperature (e.g., T = 0.1 instead of T = 1.0) before Softmax, what happens to the next-token probability distribution and its entropy?',
    },
    options: [
      {
        ar: 'يصبح التوزيع أكثر حدة وتركيزاً حول التوكن الأعلى وتنخفض الإنتروبيا (يقترب من Greedy Decoding)',
        en: 'The distribution sharpens around the top logit and entropy drops (approaching greedy argmax decoding)',
      },
      {
        ar: 'يتسطّح التوزيع ليصبح شبه منتظم وترتفع الإنتروبيا بشكل كبير',
        en: 'The distribution flattens toward uniform probabilities and entropy increases sharply',
      },
      {
        ar: 'تبقى الاحتمالات كما هي تماماً لأن القسمة على ثابت لا تغيّر ترتيب القيم',
        en: 'Probabilities stay identical because dividing by a constant preserves rank order',
      },
      {
        ar: 'تتحول جميع الاحتمالات إلى قيم سالبة وتتعطل دالة Softmax',
        en: 'All probabilities become negative and Softmax becomes invalid',
      },
    ],
    correctIndices: [0],
    hints: [
      {
        ar: 'جرّب أرقاماً بسيطة: إذا كان الفارق بين logitين هو 1.0، فكم يصبح الفارق بعد القسمة على 0.1؟',
        en: 'Test small numbers: if two logits differ by 1.0, what is their difference after dividing by 0.1?',
      },
      {
        ar: 'القسمة على 0.1 تضاعف الفارق 10 مرات قبل تطبيق exp()، مما يجعل التوكن الأعلى يستحوذ على معظم الكتلة الاحتمالية.',
        en: 'Dividing by 0.1 amplifies the logit gap by 10x before exp(), concentrating probability mass on the winner.',
      },
      {
        ar: 'التوزيع المركّز على خيار واحد يمتلك أقل عدم يقين (إنتروبيا منخفضة) ويقترب من التوليد الجشع Greedy.',
        en: 'A distribution peaking sharply on one token has low entropy and behaves like greedy decoding.',
      },
    ],
    explanation: {
      ar: 'مع T → 0⁺ تتضخم الفوارق النسبية في z_i / T قبل الدالة الأسية exp، فيتركّز الاحتمال على التوكن الأعلى وتنخفض إنتروبيا شانون؛ أما T > 1 فيُسطّح التوزيع ويزيد العشوائية والتنوع.',
      en: 'As T → 0⁺, logit gaps z_i / T are magnified before exp(), collapsing mass onto the argmax token and lowering Shannon entropy; conversely T > 1 flattens the distribution and increases randomness.',
    },
    misconceptionNote: {
      ar: 'رغم أن T لا يغيّر ترتيب (argmax) الـ logits، فإنه يغيّر نسب الاحتمالات بعد exp() بشكل درامي أثناء السحب العشوائي (Sampling).',
      en: 'Even though positive T preserves logit rank order, it dramatically reshapes post-exp() sampling probabilities.',
    },
  },

  'q-aib111-perplexity-bootstrap': {
    id: 'q-aib111-perplexity-bootstrap',
    lessonId: 'aib-111-softmax-kl-perplexity-ci',
    courseCode: 'AIB-111',
    qualityStatus: 'published',
    type: 'multiple_select',
    difficulty: 'architectural',
    skillTags: ['perplexity', 'kl-divergence', 'bootstrap', 'evaluation'],
    sourceRef: 'AIB-111 • Lesson 2 — Perplexity, KL & Bootstrap CIs',
    references: [
      {
        title: { ar: 'توثيق SciPy: Bootstrap', en: 'SciPy Docs: Bootstrap' },
        url: 'https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.bootstrap.html',
        publisher: 'SciPy',
      },
    ],
    prompt: {
      ar: 'اختر جميع العبارات الهندسية الصحيحة حول Perplexity و KL Divergence وفترات الثقة Bootstrap عند تقييم النماذج اللغوية:',
      en: 'Select ALL engineering-accurate statements about Perplexity, KL Divergence, and Bootstrap Confidence Intervals in LLM evaluation:',
    },
    options: [
      {
        ar: 'Perplexity تساوي exp(Cross-Entropy) وتُفسَّر تقريباً كعدد التوكنات المكافئة التي يتردد بينها النموذج',
        en: 'Perplexity equals exp(Cross-Entropy), roughly the effective branching factor of tokens the model hesitates between',
      },
      {
        ar: 'لا يجوز مقارنة Perplexity مباشرة بين نموذجين يستخدمان مُقطِّعين (Tokenizers) مختلفين على النص نفسه',
        en: 'You cannot directly compare raw token-level Perplexity across two models that use different tokenizers',
      },
      {
        ar: 'Paired Bootstrap CI يحسب فترة ثقة للفارق بين نموذجين على نفس أمثلة الاختبار لتمييز التحسّن الحقيقي عن ضوضاء العينة',
        en: 'Paired Bootstrap CI estimates a confidence interval on the per-sample score difference to separate real gains from sampling noise',
      },
      {
        ar: 'تباعد KL متماثل دائماً، أي أن KL(P || Q) يساوي KL(Q || P) في كل الحالات',
        en: 'KL Divergence is always symmetric, meaning KL(P || Q) always equals KL(Q || P)',
      },
    ],
    correctIndices: [0, 1, 2],
    hints: [
      {
        ar: 'راجع تعريف Perplexity وعلاقتها بحجم المفردات والمُقطّع، وتذكّر خاصية التماثل في KL Divergence.',
        en: 'Recall the definition of Perplexity, its sensitivity to tokenization granularity, and whether KL is symmetric.',
      },
      {
        ar: 'KL Divergence غير متماثل (Asymmetric)؛ لذلك يختلف سلوك Forward KL عن Reverse KL في التقطير و RLHF.',
        en: 'KL Divergence is asymmetric — Forward KL and Reverse KL behave differently in distillation and RLHF.',
      },
      {
        ar: 'الخيارات الثلاثة الأولى صحيحة بالكامل، والرابع خاطئ لأن KL غير متماثل.',
        en: 'The first three options are all true; the fourth is false because KL is asymmetric.',
      },
    ],
    explanation: {
      ar: 'Perplexity = exp(H) تعتمد على وحدة التوكن لذا لا تُقارن عبر Tokenizers مختلفة إلا عبر Bits-Per-Byte/Character؛ و Paired Bootstrap يعطي دلالة إحصائية للفارق؛ بينما KL(P||Q) ≠ KL(Q||P).',
      en: 'Perplexity = exp(H) depends on tokenizer granularity (requiring bits-per-byte for cross-tokenizer comparison); Paired Bootstrap quantifies significance of model deltas; and KL(P||Q) ≠ KL(Q||P).',
    },
    misconceptionNote: {
      ar: 'مقارنة Perplexity لنموذج عربي بخصوبة عالية مع نموذج إنجليزي بمُقطّع مختلف بدون توحيد على مستوى البايت (BPB) خطأ منهجي شائع.',
      en: 'Comparing token-level perplexity across different tokenizers without normalizing to bits-per-byte (BPB) yields invalid rankings.',
    },
  },

  // =========================================================================
  // AIB-120: Data Engineering & Arabic Text Prep (4 questions)
  // =========================================================================
  'q-aib120-parquet-vs-csv': {
    id: 'q-aib120-parquet-vs-csv',
    lessonId: 'aib-120-numpy-pandas-parquet-sql',
    courseCode: 'AIB-120',
    qualityStatus: 'published',
    type: 'single_choice',
    difficulty: 'foundational',
    skillTags: ['data-engineering', 'parquet', 'columnar', 'storage'],
    sourceRef: 'AIB-120 • Lesson 1 — Columnar Parquet vs Row-Based CSV',
    references: [
      {
        title: { ar: 'توثيق Apache Parquet', en: 'Apache Parquet File Format' },
        url: 'https://parquet.apache.org/docs/file-format/',
        publisher: 'Apache Software Foundation',
      },
    ],
    prompt: {
      ar: 'لديك جدول بيانات تدريب يضم 50 عموداً و 20 مليون صف وتحتاج لقراءة عمودين فقط (text, label) لحساب إحصاءات سريعة. لماذا يتفوق Apache Parquet بفارق ضخم على CSV هنا؟',
      en: 'You have a 50-column, 20M-row training dataset and need to read only 2 columns (text, label) for analytics. Why does Apache Parquet dramatically outperform CSV here?',
    },
    options: [
      {
        ar: 'لأن Parquet تخزين عمودي (Columnar) يحتفظ بالمخطط والأنواع ويقرأ العمودين المطلوبين فقط (Projection Pushdown) بضغط عالٍ',
        en: 'Parquet is columnar with embedded schema/types, enabling projection pushdown (reading only those 2 columns) plus high columnar compression',
      },
      {
        ar: 'لأن Parquet يخزّن كل صف كنص JSON غير مضغوط يسهل تعديله بمحرّر نصوص عادي',
        en: 'Parquet stores every row as uncompressed JSON text editable in any notepad',
      },
      {
        ar: 'لأن CSV لا يدعم ترميز UTF-8 للأحرف العربية إطلاقاً',
        en: 'CSV cannot represent UTF-8 Arabic characters at all',
      },
      {
        ar: 'لأن Parquet يلغي الحاجة إلى أي ذاكرة RAM أثناء تدريب PyTorch',
        en: 'Parquet eliminates all RAM usage during PyTorch training',
      },
    ],
    correctIndices: [0],
    hints: [
      {
        ar: 'كيف يقرأ قارئ CSV ملفاً نصياً عندما تطلب عمودين فقط من أصل 50؟ يجب أن يمسح كل البايتات والصفوف!',
        en: 'How must a CSV parser read 2 columns out of 50? It has to scan every single byte of every row!',
      },
      {
        ar: 'التخزين العمودي يجمّع قيم كل عمود معاً فيحقق ضغطاً أفضل وتخطياً كاملاً للأعمدة الـ 48 غير المطلوبة.',
        en: 'Columnar layout groups each column contiguously, improving compression and skipping the 48 unused columns entirely.',
      },
      {
        ar: 'الخيار الأول يجمع المزايا الثلاث لـ Parquet: العمودية، حفظ الأنواع، و Projection Pushdown.',
        en: 'Option 1 captures Parquet’s three advantages: columnar layout, embedded schema, and projection pushdown.',
      },
    ],
    explanation: {
      ar: 'Parquet يحفظ مخطط الأنواع (Schema) ويخزّن البيانات عمودياً في Row Groups مضغوطة، مما يسمح بقراءة الأعمدة المطلوبة فقط دون تحليل نصي بطيء أو تخمين للأنواع كما في CSV.',
      en: 'Parquet embeds exact data types and stores compressed columnar row groups, enabling projection pushdown and predicate filtering without slow CSV text parsing or type inference.',
    },
    misconceptionNote: {
      ar: 'إبقاء خطوط AI على CSV يسبب أخطاء صامتة في أنواع البيانات (مثل تحويل المعرّفات ذات الأصفار البادئة لأرقام) وتباطؤ I/O يصل إلى 10x.',
      en: 'Keeping AI pipelines on CSV causes silent schema drift (e.g., stripping leading zeros from IDs) and up to 10x I/O overhead.',
    },
  },

  'q-aib120-vectorization-dvc': {
    id: 'q-aib120-vectorization-dvc',
    lessonId: 'aib-120-numpy-pandas-parquet-sql',
    courseCode: 'AIB-120',
    qualityStatus: 'published',
    type: 'multiple_select',
    difficulty: 'applied',
    skillTags: ['numpy', 'pandas', 'dvc', 'reproducibility'],
    sourceRef: 'AIB-120 • Lesson 1 — Vectorized Ops & Reproducible Dataset Versioning',
    references: [
      {
        title: { ar: 'توثيق DVC', en: 'DVC Documentation' },
        url: 'https://dvc.org/doc',
        publisher: 'Iterative',
      },
    ],
    prompt: {
      ar: 'اختر جميع الممارسات الصحيحة لبناء خط بيانات عالي الأداء وقابل للتكرار في مشاريع AI Backend:',
      en: 'Select ALL sound practices for high-throughput, reproducible AI Backend data pipelines:',
    },
    options: [
      {
        ar: 'استخدام عمليات NumPy/Pandas المتجهة بدلاً من الحلقات الصريحة df.iterrows() عبر ملايين الصفوف',
        en: 'Using vectorized NumPy/Pandas operations instead of Python-level df.iterrows() loops over millions of rows',
      },
      {
        ar: 'إصدار مجموعات البيانات الضخمة عبر DVC أو Object Storage مع Hash وتخزين الملفات الوصفية الصغيرة فقط في Git',
        en: 'Versioning large datasets via DVC/object-storage hashes while keeping only lightweight metadata pointers in Git',
      },
      {
        ar: 'التحقق من مخطط البيانات ونسب القيم المفقودة وتوزيع الفئات تلقائياً قبل إطلاق التدريب',
        en: 'Running automated schema, null-rate, and class-distribution checks before triggering model training',
      },
      {
        ar: 'رفع ملفات parquet بحجم 4GB مباشرة داخل مستودع Git لتسهيل الاستنساخ',
        en: 'Committing 4GB parquet blobs directly into Git history for easy cloning',
      },
    ],
    correctIndices: [0, 1, 2],
    hints: [
      {
        ar: 'هل صُمّم Git لتخزين ملفات ثنائية ضخمة بحجم غيغابايت داخل سجل الـ commits؟',
        en: 'Was Git designed to track multi-gigabyte binary blobs directly inside commit history?',
      },
      {
        ar: 'العمليات المتجهة تنفّذ داخل C/SIMD وتتفوق على iterrows() بعشرات الأضعاف، بينما يحافظ DVC على خفة مستودع Git.',
        en: 'Vectorized ops run in C/SIMD loops orders of magnitude faster than iterrows(), and DVC keeps Git lightweight.',
      },
      {
        ar: 'الخيارات الثلاثة الأولى صحيحة؛ الرابع يفسد مستودع Git ويجب تجنبه دائماً.',
        en: 'The first three are best practices; the fourth bloats Git history and must be avoided.',
      },
    ],
    explanation: {
      ar: 'العمليات المتجهة (Vectorization) تزيل عنق زجاجة مفسّر بايثون، وفحوصات EDA/Schema تمنع قاعدة Garbage-In Garbage-Out، بينما يفصل DVC البيانات الثنائية الضخمة عن Git مع الحفاظ على التتبع الكامل بالـ Hash.',
      en: 'Vectorization eliminates Python interpreter loop overhead, automated schema checks stop bad data early, and DVC tracks large dataset hashes without bloating Git.',
    },
    misconceptionNote: {
      ar: 'إدخال ملفات بيانات خام ضخمة إلى Git لا يوفّر إصداراً نظيفاً للبيانات بل يُبطئ كل عمليات clone و CI بشكل دائم.',
      en: 'Committing large datasets directly into Git permanently slows cloning and CI pipelines instead of giving clean data versioning.',
    },
  },

  'q-aib120-arabic-normalization-trap': {
    id: 'q-aib120-arabic-normalization-trap',
    lessonId: 'aib-120-arabic-prep-anti-leakage',
    courseCode: 'AIB-120',
    qualityStatus: 'published',
    type: 'single_choice',
    difficulty: 'applied',
    skillTags: ['arabic-nlp', 'normalization', 'data-cleaning'],
    sourceRef: 'AIB-120 • Lesson 2 — Non-Destructive Arabic Text Normalization',
    references: [
      {
        title: { ar: 'مكتبة CAMeL Tools لمعالجة العربية', en: 'CAMeL Tools Arabic NLP Toolkit' },
        url: 'https://camel-tools.readthedocs.io/en/latest/',
        publisher: 'CAMeL Lab (NYU Abu Dhabi)',
      },
    ],
    prompt: {
      ar: 'لماذا يُنصح في كثير من مهام NLP العربية الحديثة بتجنّب الاستبدال الأعمى لكل تاء مربوطة (ة) بهاء (ه) وحفظ التطبيع كخيار مضبوط حسب المهمة؟',
      en: 'Why do modern Arabic NLP engineering guidelines warn against blindly replacing every Taa Marbuta (ة) with Haa (ه), recommending task-aware normalization instead?',
    },
    options: [
      {
        ar: 'لأن الدمج الأعمى يُحدث التباساً دلالياً وصرفياً (مثل "مدرسة" مقابل "مدرسه" أي مُدرّسُه) وقد يُضعف التوليد والترجمة واستخراج الكيانات',
        en: 'Blind collapsing creates semantic/morphological ambiguity (e.g., "مدرسة" school vs "مدرسه" his teacher) and degrades generation, MT, and NER',
      },
      {
        ar: 'لأن حرف التاء المربوطة غير موجود في معيار Unicode UTF-8',
        en: 'Because Taa Marbuta is missing from the Unicode UTF-8 standard',
      },
      {
        ar: 'لأن إزالة التطويل (ـ) مستحيلة إذا بقيت التاء المربوطة في النص',
        en: 'Because stripping Tatweel (ـ) is impossible unless Taa Marbuta is removed',
      },
      {
        ar: 'لأن نماذج المحولات مثل AraBERT لا تقبل إلا الأحرف اللاتينية بعد النقحرة',
        en: 'Because transformer models like AraBERT only accept transliterated Latin text',
      },
    ],
    correctIndices: [0],
    hints: [
      {
        ar: 'قارن معنى كلمتي "مدرسة" و "مدرسه" أو "مكتبة" و "مكتبه" في العربية.',
        en: 'Compare the meanings of "مدرسة" (school) vs "مدرسه" (his teacher) or "مكتبة" vs "مكتبه".',
      },
      {
        ar: 'التطبيع العدواني قد يساعد في بحث مفتاحي بدائي لكنه يدمّر الفروق النحوية والضمائر المتصلة في النماذج التوليدية والمصنّفات الدقيقة.',
        en: 'Aggressive normalization may aid basic keyword search but destroys pronoun/gender distinctions in modern neural models.',
      },
      {
        ar: 'الخيار الأول يشرح بالضبط سبب التمييز بين التنظيف الآمن (إزالة التطويل و NFC) والتطبيع الصرفي المشروط بالمهمة.',
        en: 'Option 1 accurately explains why safe cleanup (Tatweel/NFC) must be separated from task-dependent orthographic folding.',
      },
    ],
    explanation: {
      ar: 'التنظيف الآمن دائماً يشمل Unicode NFC وإزالة التطويل (U+0640) وتوحيد المسافات؛ أما تحويل (ة→ه) أو حذف التشكيل فيعتمد على المهمة لأن الدمج الأعمى يخلط بين التأنيث وضمير الغائب (مدرسة ≠ مدرسه) ويضر النماذج التوليدية.',
      en: 'Always-safe Arabic cleanup covers Unicode NFC, Tatweel (U+0640) removal, and whitespace hygiene. Folding ة→ه or stripping diacritics must be task-driven because blind folding conflates feminine nouns with possessive pronouns (مدرسة ≠ مدرسه).',
    },
    misconceptionNote: {
      ar: 'تطبيق دالة تنظيف قديمة من عصر Bag-of-Words (تحذف التشكيل وتقلب كل ة إلى ه و ى إلى ي) على بيانات تدريب LLM عربي يورّث النموذج أخطاء إملائية مزمنة.',
      en: 'Applying legacy Bag-of-Words normalizers (collapsing ة→ه and ى→ي) to Arabic LLM training data permanently teaches the model broken orthography.',
    },
  },

  'q-aib120-data-leakage-order': {
    id: 'q-aib120-data-leakage-order',
    lessonId: 'aib-120-arabic-prep-anti-leakage',
    courseCode: 'AIB-120',
    qualityStatus: 'published',
    type: 'ordering',
    difficulty: 'applied',
    skillTags: ['data-leakage', 'splits', 'etl', 'deduplication'],
    sourceRef: 'AIB-120 • Lesson 2 — Leakage-Free Dataset Splitting Order',
    references: [
      {
        title: { ar: 'توثيق scikit-learn: منع تسرب البيانات', en: 'scikit-learn Docs: Data Leakage Prevention' },
        url: 'https://scikit-learn.org/stable/common_pitfalls.html#data-leakage',
        publisher: 'scikit-learn',
      },
    ],
    prompt: {
      ar: 'رتّب خطوات إعداد مجموعة بيانات عربية للتدريب بالترتيب الصحيح الذي يمنع تسرب البيانات (Data Leakage) من البداية للنهاية:',
      en: 'Order the steps of preparing an Arabic dataset from first to last so that ZERO train/test data leakage occurs:',
    },
    options: [
      {
        ar: 'توحيد الترميز (UTF-8/NFC) وإزالة التكرار التام وشبه التام على كامل البيانات الخام',
        en: 'Normalize encoding (UTF-8/NFC) and deduplicate exact/near-duplicate records',
      },
      {
        ar: 'تقسيم البيانات إلى Train / Val / Test (بالتقسيم الطبقي أو المجموعي/الزمني حسب المهمة)',
        en: 'Split into Train / Val / Test (stratified, group-aware, or time-ordered as appropriate)',
      },
      {
        ar: 'ملاءمة المحوّلات الإحصائية (fit لـ Scaler أو TF-IDF أو Imputer) على شريحة Train فقط',
        en: 'Fit stateful preprocessors (Scaler, TF-IDF, Imputer) on the Train split ONLY',
      },
      {
        ar: 'تطبيق transform() فقط على شريحتي Val و Test ثم تقييم النموذج',
        en: 'Apply transform() ONLY to Val and Test splits, then evaluate the model',
      },
    ],
    correctIndices: [0, 1, 2, 3],
    hints: [
      {
        ar: 'ما الذي يجب فعله قبل التقسيم حتى لا يظهر المستند المكرر نفسه في Train و Test معاً؟',
        en: 'What must happen BEFORE splitting so duplicate documents never land in both Train and Test?',
      },
      {
        ar: 'أي خطوة تستخدم إحصاءات مثل المتوسط أو IDF ويجب حصرها في Train فقط بعد التقسيم؟',
        en: 'Which step computes dataset statistics (mean, IDF) and must wait until AFTER splitting?',
      },
      {
        ar: 'الترتيب السليم: إزالة التكرار → التقسيم → fit على Train فقط → transform على Val/Test.',
        en: 'Correct sequence: Deduplicate -> Split -> fit() on Train only -> transform() on Val/Test.',
      },
    ],
    explanation: {
      ar: 'إزالة التكرار قبل التقسيم تمنع تسلل نسخ مكررة لاختبار الأداء، ثم يأتي التقسيم (Stratified/Group/Time)، وبعده فقط يُنفَّذ fit() على Train وحده ويُطبَّق transform() على Val/Test.',
      en: 'Deduplicating prior to splitting stops duplicate leakage across folds; only after splitting should stateful preprocessors call fit() on Train and transform() on Val/Test.',
    },
    misconceptionNote: {
      ar: 'استدعاء fit_transform() على كامل الجدول قبل train_test_split يسرّب توزيع اختبار المستقبل إلى نموذج التدريب ويضخّم المقاييس زيفاً.',
      en: 'Calling fit_transform() on the full DataFrame before train_test_split leaks test distribution statistics into training.',
    },
  },

  // =========================================================================
  // AIB-201: Machine Learning (4 questions)
  // =========================================================================
  'q-aib201-bias-variance-reg': {
    id: 'q-aib201-bias-variance-reg',
    lessonId: 'aib-201-erm-regularization-cv',
    courseCode: 'AIB-201',
    qualityStatus: 'published',
    type: 'single_choice',
    difficulty: 'foundational',
    skillTags: ['bias-variance', 'regularization', 'overfitting'],
    sourceRef: 'AIB-201 • Lesson 1 — Bias-Variance Tradeoff & Regularization',
    references: [
      {
        title: { ar: 'توثيق scikit-learn: النماذج الخطية والتنظيم', en: 'scikit-learn Docs: Linear Models & Regularization' },
        url: 'https://scikit-learn.org/stable/modules/linear_model.html',
        publisher: 'scikit-learn',
      },
    ],
    prompt: {
      ar: 'نموذجك يحقق دقة 99.2% على بيانات التدريب لكنه يهبط إلى 64.0% فقط على بيانات التحقق (Validation). ما التشخيص الأدق وما الإجراء الأول الأنسب؟',
      en: 'Your model scores 99.2% on training data but drops to 64.0% on validation data. What is the exact diagnosis and the most appropriate first lever?',
    },
    options: [
      {
        ar: 'تباين مرتفع / فرط تخصيص (High Variance / Overfitting) — زيادة التنظيم (L2/L1)، تبسيط النموذج، أو جلب بيانات تدريب أكثر تنوعاً',
        en: 'High Variance / Overfitting — strengthen regularization (L2/L1), reduce model complexity, or add more diverse training data',
      },
      {
        ar: 'تحيّز مرتفع / نقص ملاءمة (High Bias / Underfitting) — زيادة تعقيد النموذج وحذف التنظيم',
        en: 'High Bias / Underfitting — increase model complexity and remove regularization',
      },
      {
        ar: 'النموذج متوازن تماماً ويجب نقله للإنتاج فوراً لأن دقة التدريب ممتازة',
        en: 'The model is well-balanced and ready for production because training accuracy is high',
      },
      {
        ar: 'المشكلة حتمياً في سرعة القرص الصلب ويجب تغيير صيغة الملف فقط',
        en: 'The issue is strictly disk I/O speed and only changing file format will fix it',
      },
    ],
    correctIndices: [0],
    hints: [
      {
        ar: 'انظر إلى الفجوة الضخمة بين 99.2% (التدريب) و 64.0% (التحقق): هل عجز النموذج عن التعلم أم حفظ بيانات التدريب؟',
        en: 'Look at the huge 35-point gap between 99.2% train and 64.0% validation: did it fail to learn or memorize?',
      },
      {
        ar: 'حفظ الضوضاء يعني High Variance (Overfitting)، وعلاجه يكون بالتنظيم (Regularization) وتقليل التعقيد وزيادة البيانات.',
        en: 'Memorizing noise is High Variance (Overfitting), fixed by regularization, simpler capacity, or more data.',
      },
      {
        ar: 'الخيار الأول يطابق تشخيص High Variance وإجراءاته الهندسية الصحيحة.',
        en: 'Option 1 accurately diagnoses High Variance and lists the right corrective actions.',
      },
    ],
    explanation: {
      ar: 'الفجوة الواسعة بين خطأ التدريب المنخفض جداً وخطأ التحقق المرتفع هي البصمة الكلاسيكية للتباين العالي (Overfitting). نعالجه بزيادة التنظيم (λ في L1/L2)، تقليص الميزات الزائدة، أو زيادة تنوع البيانات.',
      en: 'A tiny training error paired with a large validation error is the classic signature of High Variance (Overfitting), addressed via stronger L1/L2 regularization, pruning complexity, or expanding training data.',
    },
    misconceptionNote: {
      ar: 'إضافة ميزات أكثر أو تعميق الشجرة عند وجود Overfitting يزيد الفجوة سوءاً ولا يصلح التعميم.',
      en: 'Adding more features or deeper trees when already overfitting worsens variance instead of improving generalization.',
    },
  },

  'q-aib201-cv-leakage-guards': {
    id: 'q-aib201-cv-leakage-guards',
    lessonId: 'aib-201-erm-regularization-cv',
    courseCode: 'AIB-201',
    qualityStatus: 'published',
    type: 'multiple_select',
    difficulty: 'applied',
    skillTags: ['cross-validation', 'pipeline', 'stratified-cv', 'time-series'],
    sourceRef: 'AIB-201 • Lesson 1 — Cross-Validation & Pipeline Isolation',
    references: [
      {
        title: { ar: 'توثيق scikit-learn: التحقق المتقاطع', en: 'scikit-learn Docs: Cross-Validation' },
        url: 'https://scikit-learn.org/stable/modules/cross_validation.html',
        publisher: 'scikit-learn',
      },
    ],
    prompt: {
      ar: 'اختر جميع القرارات السليمة عند تصميم استراتيجية التحقق المتقاطع (Cross-Validation) في تعلم الآلة الإنتاجي:',
      en: 'Select ALL sound engineering decisions when designing Cross-Validation for production ML:',
    },
    options: [
      {
        ar: 'استخدام StratifiedKFold في مسائل التصنيف غير المتوازن للحفاظ على نسبة الفئات في كل طيّة',
        en: 'Using StratifiedKFold for imbalanced classification to preserve class proportions across folds',
      },
      {
        ar: 'استخدام TimeSeriesSplit للبيانات الزمنية حتى لا يتدرّب النموذج على المستقبل ليتنبأ بالماضي',
        en: 'Using TimeSeriesSplit for temporal data so the model never trains on future observations to predict the past',
      },
      {
        ar: 'وضع Imputer و Scaler و Feature Selector داخل scikit-learn Pipeline ليتنفذ fit داخل كل طية تدريب فقط',
        en: 'Placing Imputer, Scaler, and Feature Selector inside a scikit-learn Pipeline so fit() runs inside each training fold only',
      },
      {
        ar: 'اختيار أفضل المعاملات الفائقة (Hyperparameters) مباشرة على مجموعة Test النهائية قبل إعلان النتيجة',
        en: 'Tuning hyperparameters directly on the final held-out Test set before reporting final metrics',
      },
    ],
    correctIndices: [0, 1, 2],
    hints: [
      {
        ar: 'هل يجوز استخدام مجموعة Test النهائية في اختيار المعاملات الفائقة (Hyperparameter Tuning)؟',
        en: 'Is it ever valid to tune hyperparameters on the final held-out Test set?',
      },
      {
        ar: 'مجموعة Test تُفتح مرة واحدة في النهاية للقياس غير المتحيّز، بينما يُجرى الضبط داخل Validation/CV فقط.',
        en: 'The Test set must remain untouched for unbiased final evaluation; tuning belongs strictly in Validation/CV.',
      },
      {
        ar: 'الخيارات الثلاثة الأولى صحيحة بالكامل؛ الرابع يخرق استقلالية مجموعة الاختبار.',
        en: 'The first three options are all correct; the fourth violates test-set independence.',
      },
    ],
    explanation: {
      ar: 'StratifiedKFold يحفظ توازن الفئات النادرة، و TimeSeriesSplit يحترم سهم الزمن، و Pipeline يمنع تسرب الإحصاءات بين الطيات؛ أما ضبط المعاملات على Test فيُبطل مصداقية التقييم النهائي.',
      en: 'StratifiedKFold preserves rare-class ratios, TimeSeriesSplit respects temporal causality, and Pipelines prevent fold leakage; tuning on the Test set invalidates final generalization estimates.',
    },
    misconceptionNote: {
      ar: 'تنفيذ خلط عشوائي (Random KFold) على بيانات سلاسل زمنية أو سجلات متكررة للمريض/العميل نفسه يؤدي إلى تفاؤل وهمي ينهار يوم الإطلاق.',
      en: 'Random KFold on time-series or grouped user/patient records creates optimistic leakage that collapses on launch day.',
    },
  },

  'q-aib201-pr-auc-imbalanced': {
    id: 'q-aib201-pr-auc-imbalanced',
    lessonId: 'aib-201-metrics-trees-pipelines',
    courseCode: 'AIB-201',
    qualityStatus: 'published',
    type: 'single_choice',
    difficulty: 'applied',
    skillTags: ['metrics', 'pr-auc', 'roc-auc', 'imbalanced-data'],
    sourceRef: 'AIB-201 • Lesson 2 — PR-AUC vs ROC-AUC on Imbalanced Classes',
    references: [
      {
        title: { ar: 'توثيق scikit-learn: منحنى Precision-Recall', en: 'scikit-learn Docs: Precision-Recall' },
        url: 'https://scikit-learn.org/stable/auto_examples/model_selection/plot_precision_recall.html',
        publisher: 'scikit-learn',
      },
    ],
    prompt: {
      ar: 'في نظام كشف معاملات احتيالية تمثّل 0.5% فقط من العمليات، لماذا يُعد مقياس PR-AUC (Average Precision) أكثر كشفاً للعيوب من ROC-AUC و Accuracy؟',
      en: 'In a fraud detector where fraudulent transactions are only 0.5% of traffic, why is PR-AUC (Average Precision) far more diagnostic than ROC-AUC or Accuracy?',
    },
    options: [
      {
        ar: 'لأن PR-AUC يركز على Precision و Recall للفئة الإيجابية النادرة ولا يتضخّم بعدد True Negatives الهائل',
        en: 'PR-AUC focuses directly on Precision and Recall of the rare positive class without being diluted by massive True Negatives',
      },
      {
        ar: 'لأن ROC-AUC لا يعمل إلا على مسائل الانحدار (Regression) فقط',
        en: 'Because ROC-AUC only works on regression tasks',
      },
      {
        ar: 'لأن PR-AUC يتجاهل تماماً عدد الإنذارات الكاذبة (False Positives)',
        en: 'Because PR-AUC completely ignores False Positives',
      },
      {
        ar: 'لأن Accuracy دائماً أقل من PR-AUC في البيانات غير المتوازنة',
        en: 'Because Accuracy is always lower than PR-AUC on imbalanced datasets',
      },
    ],
    correctIndices: [0],
    hints: [
      {
        ar: 'تذكّر معادلة False Positive Rate في ROC: تُقسم FP على (FP + TN). ماذا يحدث عندما يكون TN = 995,000؟',
        en: 'Recall ROC’s FPR = FP / (FP + TN). What happens to FPR when TN = 995,000?',
      },
      {
        ar: 'وجود ملايين الـ True Negatives يجعل FPR صغيراً جداً حتى لو كان لديك آلاف الإنذارات الكاذبة؛ بينما Precision = TP / (TP + FP) يكشفها فوراً!',
        en: 'Huge True Negatives keep FPR tiny even with thousands of false alarms, whereas Precision = TP / (TP + FP) exposes them immediately.',
      },
      {
        ar: 'الخيار الأول يشرح بدقة تفوق PR-AUC على البيانات شديدة عدم التوازن.',
        en: 'Option 1 accurately explains why PR-AUC excels on highly imbalanced problems.',
      },
    ],
    explanation: {
      ar: 'عندما تشكل الفئة السالبة 99.5%، فإن FPR = FP/(FP+TN) يخفي آلاف الإنذارات الكاذبة فيبدو ROC-AUC مرتفعاً بشكل خادع، بينما يُعاقب PR-AUC كل False Positive مباشرة عبر انخفاض Precision.',
      en: 'When negatives are 99.5% of data, FPR = FP/(FP+TN) hides thousands of false alarms and inflates ROC-AUC, whereas PR-AUC penalizes false positives directly through Precision.',
    },
    misconceptionNote: {
      ar: 'الاحتفاء بنموذج يحقق Accuracy = 99.5% على بيانات احتيال نسبتها 0.5% يعني غالباً أن النموذج يتنبأ بـ "سليم" دائماً ولا يكتشف أي احتيال!',
      en: 'Celebrating 99.5% accuracy on 0.5% fraud data often describes a trivial model that predicts "legitimate" every single time.',
    },
  },

  'q-aib201-pickle-vs-safetensors': {
    id: 'q-aib201-pickle-vs-safetensors',
    lessonId: 'aib-201-metrics-trees-pipelines',
    courseCode: 'AIB-201',
    qualityStatus: 'published',
    type: 'short_answer',
    assessmentMode: 'self_rubric',
    difficulty: 'architectural',
    skillTags: ['model-security', 'pickle', 'safetensors', 'onnx', 'calibration'],
    sourceRef: 'AIB-201 • Lesson 2 — Safe Model Serialization & Calibration',
    references: [
      {
        title: { ar: 'توثيق Python: تحذير أمان pickle', en: 'Python Docs: pickle Security Warning' },
        url: 'https://docs.python.org/3/library/pickle.html',
        publisher: 'Python Software Foundation',
      },
    ],
    prompt: {
      ar: 'تسلّم فريقك ملف نموذج model.pkl من جهة خارجية لوضعه في خدمة FastAPI، مع طلب استخدام العتبة 0.5 مباشرة. اكتب مذكرة هندسية قصيرة توضح: (1) الخطر الأمني الحرج في pickle والبديل الآمن، و(2) لماذا نحتاج معايرة الاحتمالات وضبط العتبة بدل 0.5.',
      en: 'Your team receives an external model.pkl file to deploy inside FastAPI using a hardcoded 0.5 threshold. Write a concise engineering note covering: (1) the critical pickle security risk + safer formats, and (2) why probability calibration and cost-aware threshold tuning beat 0.5.',
    },
    rubricChecklist: [
      {
        ar: 'شرح أن pickle/joblib ينفّذ شيفرة Python عشوائية (Arbitrary Code Execution) لحظة الاستدعاء load().',
        en: 'Explains that pickle/joblib can execute arbitrary Python code upon deserialization (load()).',
      },
      {
        ar: 'اقتراح صيغ آمنة قائمة على البيانات فقط مثل ONNX أو skops (للنماذج الكلاسيكية) أو safetensors (للشبكات العصبية).',
        en: 'Recommends data-only safe formats such as ONNX, skops (for sklearn), or safetensors (for neural weights).',
      },
      {
        ar: 'توضيح أن العتبة 0.5 تفترض تكلفة متساوية للخطأين (FP و FN) وأن المعايرة (Calibration) ضرورية قبل تحويل النتيجة إلى قرار تشغيلي.',
        en: 'Notes that 0.5 assumes symmetric FP/FN costs and that probability calibration is needed before thresholding.',
      },
    ],
    hints: [
      {
        ar: 'ابحث في سلوك دالة __reduce__ في Python pickle عند استدعاء pickle.load().',
        en: 'Think about what Python’s __reduce__ hook can execute during pickle.load().',
      },
      {
        ar: 'فكّر في الفرق بين صيغة تخزّن أوزاناً/مخططاً فقط (ONNX / safetensors) وصيغة تخزّن تعليمات آلة افتراضية لبايثون.',
        en: 'Contrast pure data/graph formats (ONNX / safetensors) with Python pickle VM opcodes.',
      },
      {
        ar: 'اربط عتبة القرار (Threshold) بتكلفة الإنذار الكاذب مقارنة بتكلفة تفويت الحالة الإيجابية.',
        en: 'Tie the decision threshold to the asymmetric business cost of False Positives vs False Negatives.',
      },
    ],
    explanation: {
      ar: 'ملفات pickle قادرة على تنفيذ أوامر نظام (RCE) فور تحميلها، لذا نعتمد ONNX/skops/safetensors للأوزان الموثقة؛ كما نعاير الاحتمالات ونضبط العتبة حسب مصفوفة التكلفة وليس عند 0.5 تلقائياً.',
      en: 'Untrusted pickle files enable remote code execution on load, so production services prefer ONNX, skops, or safetensors; meanwhile thresholds must reflect calibrated probabilities and asymmetric FP/FN costs rather than 0.5.',
    },
    misconceptionNote: {
      ar: 'فحص امتداد الملف أو تشغيل مضاد فيروسات عادي لا يمنع ثغرات pickle؛ الحل الهندسي هو رفض deserialization التنفيذي تماماً.',
      en: 'Checking file extensions does not stop malicious pickle payloads; the proper fix is using non-executable serialization formats.',
    },
  },

  // =========================================================================
  // AIB-202: Deep Learning with PyTorch (4 questions)
  // =========================================================================
  'q-aib202-zero-grad-bug': {
    id: 'q-aib202-zero-grad-bug',
    lessonId: 'aib-202-autograd-tensors-nn-module',
    courseCode: 'AIB-202',
    qualityStatus: 'published',
    type: 'single_choice',
    difficulty: 'foundational',
    skillTags: ['pytorch', 'autograd', 'training-loop', 'gradients'],
    sourceRef: 'AIB-202 • Lesson 1 — Autograd Gradient Accumulation & zero_grad()',
    references: [
      {
        title: { ar: 'توثيق PyTorch: حلقة التدريب و zero_grad', en: 'PyTorch Docs: Optimization Loop' },
        url: 'https://pytorch.org/tutorials/beginner/basics/optimization_tutorial.html',
        publisher: 'PyTorch Foundation',
      },
    ],
    prompt: {
      ar: 'في حلقة تدريب PyTorch قياسية، ماذا يحدث إذا نسي المهندس استدعاء optimizer.zero_grad(set_to_none=True) بين الدفعات (Batches)؟',
      en: 'In a standard PyTorch training loop, what happens if an engineer forgets to call optimizer.zero_grad(set_to_none=True) between mini-batches?',
    },
    options: [
      {
        ar: 'تتراكم التدرجات الجديدة بالجمع فوق التدرجات القديمة داخل param.grad في كل خطوة مما يفسد اتجاه وحجم التحديث',
        en: 'New gradients accumulate (sum) onto previous gradients in param.grad every step, corrupting update direction and scale',
      },
      {
        ar: 'يقوم PyTorch تلقائياً بتصفير التدرجات داخل loss.backward() فلا يتأثر التدريب',
        en: 'PyTorch automatically resets gradients inside loss.backward(), so training is unaffected',
      },
      {
        ar: 'تتصفّر أوزان الشبكة نفسها وتعود إلى التهيئة العشوائية',
        en: 'Model weights themselves reset back to random initialization',
      },
      {
        ar: 'يتوقف التنفيذ فوراً بخطأ RuntimeError في الخطوة الثانية',
        en: 'Execution immediately crashes with a RuntimeError on step 2',
      },
    ],
    correctIndices: [0],
    hints: [
      {
        ar: 'تذكّر لماذا صُمّمت loss.backward() لتجمع التدرجات (+=) بدلاً من استبدالها: لدعم Gradient Accumulation و RNNs.',
        en: 'Remember why PyTorch designed loss.backward() to accumulate (+=) rather than overwrite: to support gradient accumulation and RNNs.',
      },
      {
        ar: 'الخطأ هنا صامت تماماً (لا يرمي Exception)، لكن المتجه param.grad يكبر وينحرف خطوة بعد خطوة.',
        en: 'This bug fails silently (no exception thrown), steadily corrupting param.grad across batches.',
      },
      {
        ar: 'الخيار الأول يصف بدقة السلوك الصامت لتراكم التدرجات عند نسيان zero_grad().',
        en: 'Option 1 accurately describes silent gradient accumulation when zero_grad() is omitted.',
      },
    ],
    explanation: {
      ar: 'PyTorch يجمع التدرجات في param.grad عمداً لدعم التراكم عبر الدفعات المصغرة (Gradient Accumulation). لذلك فإن نسيان zero_grad() يسبّب خطأً صامتاً يجمع كل التدرجات السابقة ويشوّه التحديث.',
      en: 'PyTorch intentionally accumulates gradients into param.grad to enable micro-batch gradient accumulation. Omitting zero_grad() silently sums past gradients and destabilizes optimization.',
    },
    misconceptionNote: {
      ar: 'لأن نسيان zero_grad() لا يوقف البرنامج بخطأ برمجي، يكتشفه المهندس المحترف عبر اختبار Overfit على دفعة واحدة وفحص معيار التدرج (grad norm).',
      en: 'Because forgetting zero_grad() never raises an exception, experienced engineers catch it with a single-batch overfit check and grad-norm logging.',
    },
  },

  'q-aib202-train-eval-loop-order': {
    id: 'q-aib202-train-eval-loop-order',
    lessonId: 'aib-202-autograd-tensors-nn-module',
    courseCode: 'AIB-202',
    qualityStatus: 'published',
    type: 'ordering',
    difficulty: 'foundational',
    skillTags: ['pytorch', 'training-loop', 'autograd'],
    sourceRef: 'AIB-202 • Lesson 1 — Canonical PyTorch Step Sequence',
    references: [
      {
        title: { ar: 'توثيق PyTorch: أساسيات التحسين', en: 'PyTorch Tutorials: Optimization Loop' },
        url: 'https://pytorch.org/tutorials/beginner/basics/optimization_tutorial.html',
        publisher: 'PyTorch Foundation',
      },
    ],
    prompt: {
      ar: 'رتّب خطوات خطوة التدريب القياسية الواحدة (Single Optimization Step) في PyTorch من الأولى إلى الأخيرة:',
      en: 'Order the steps of a single canonical PyTorch training step from first to last:',
    },
    options: [
      { ar: 'تصفير التدرجات: optimizer.zero_grad(set_to_none=True)', en: 'Clear old gradients: optimizer.zero_grad(set_to_none=True)' },
      { ar: 'التمرير الأمامي وحساب الخسارة: logits = model(x); loss = criterion(logits, y)', en: 'Forward pass & loss: logits = model(x); loss = criterion(logits, y)' },
      { ar: 'الانتشار العكسي وقص التدرج: loss.backward(); clip_grad_norm_(...)', en: 'Backpropagation & grad clipping: loss.backward(); clip_grad_norm_(...)' },
      { ar: 'تحديث الأوزان وجدولة معدل التعلم: optimizer.step(); scheduler.step()', en: 'Update weights & LR schedule: optimizer.step(); scheduler.step()' },
    ],
    correctIndices: [0, 1, 2, 3],
    hints: [
      {
        ar: 'قبل حساب تدرجات الدفعة الحالية، ننظّف بقايا الدفعة السابقة، ثم نمرّر المدخلات أمامياً.',
        en: 'Clean up previous-batch gradients before computing the new forward/backward pass.',
      },
      {
        ar: 'قص التدرج (Gradient Clipping) يحدث بعد loss.backward() وقبل optimizer.step().',
        en: 'Gradient clipping must occur AFTER loss.backward() and BEFORE optimizer.step().',
      },
      {
        ar: 'الترتيب القياسي: zero_grad → forward/loss → backward/clip → optimizer.step/scheduler.step.',
        en: 'Canonical order: zero_grad -> forward/loss -> backward/clip -> optimizer.step/scheduler.step.',
      },
    ],
    explanation: {
      ar: 'هذا التسلسل يضمن نظافة التدرجات، وحساب الخسارة من الأوزان الحالية، وحماية الأوزان من انفجار التدرج عبر clip_grad_norm_ قبل تنفيذ optimizer.step().',
      en: 'This order guarantees clean gradients, loss computed from current weights, and gradient-explosion protection via clip_grad_norm_ right before optimizer.step().',
    },
    misconceptionNote: {
      ar: 'تنفيذ clip_grad_norm_ بعد optimizer.step() لا يحمي التحديث من التدرج المنفجر لأن الأوزان تكون قد تضررت بالفعل.',
      en: 'Calling clip_grad_norm_ after optimizer.step() is useless because the exploding step has already corrupted the weights.',
    },
  },

  'q-aib202-layernorm-vs-batchnorm': {
    id: 'q-aib202-layernorm-vs-batchnorm',
    lessonId: 'aib-202-adamw-norm-cnn-attention-transfer',
    courseCode: 'AIB-202',
    qualityStatus: 'published',
    type: 'single_choice',
    difficulty: 'applied',
    skillTags: ['layernorm', 'batchnorm', 'transformers', 'deep-learning'],
    sourceRef: 'AIB-202 • Lesson 2 — Why Transformers Prefer LayerNorm / RMSNorm',
    references: [
      {
        title: { ar: 'توثيق PyTorch: nn.LayerNorm', en: 'PyTorch Docs: nn.LayerNorm' },
        url: 'https://pytorch.org/docs/stable/generated/torch.nn.LayerNorm.html',
        publisher: 'PyTorch Foundation',
      },
    ],
    prompt: {
      ar: 'لماذا تعتمد معماريات النصوص والمحولات (Transformers / LLMs) على LayerNorm أو RMSNorm بدلاً من BatchNorm؟',
      en: 'Why do sequence models and Transformers (LLMs) rely on LayerNorm or RMSNorm instead of BatchNorm?',
    },
    options: [
      {
        ar: 'لأن LayerNorm/RMSNorm يطبّع عبر بُعد الميزات لكل توكن على حدة بشكل مستقل عن حجم الدفعة (Batch Size) وأطوال الجمل المتغيرة وسلوك train/eval',
        en: 'LayerNorm/RMSNorm normalizes across the feature dimension per token, independent of batch size, variable sequence lengths, and running stats',
      },
      {
        ar: 'لأن BatchNorm لا يعمل على بطاقات GPU نهائياً',
        en: 'Because BatchNorm cannot run on GPUs',
      },
      {
        ar: 'لأن LayerNorm يحذف الحاجة إلى دالة التفعيل غير الخطية في الشبكة',
        en: 'Because LayerNorm removes the need for any non-linear activations',
      },
      {
        ar: 'لأن LayerNorm يعمل فقط مع حجم دفعة batch_size >= 256',
        en: 'Because LayerNorm only works when batch_size >= 256',
      },
    ],
    correctIndices: [0],
    hints: [
      {
        ar: 'ما الذي يحدث لـ BatchNorm عند الاستدلال بجملة واحدة فقط (batch_size = 1) أو جمل بأطوال متفاوتة مع padding؟',
        en: 'What happens to BatchNorm with batch_size = 1 inference or variable-length padded sequences?',
      },
      {
        ar: 'LayerNorm يحسب المتوسط والتباين داخل كل توكن على بُعد D، فلا يتأثر بعدد الجمل في الدفعة ولا يحتاج إحصاءات جارية (running stats).',
        en: 'LayerNorm normalizes each token across its D features, needing zero cross-batch running statistics.',
      },
      {
        ar: 'الخيار الأول يحدد بدقة لماذا سادت LayerNorm و RMSNorm في المحولات الحديثة.',
        en: 'Option 1 explains why LayerNorm and RMSNorm dominate modern Transformers.',
      },
    ],
    explanation: {
      ar: 'في النصوص تختلف أطوال التسلسلات وغالباً يكون حجم الدفعة صغيراً أثناء التدريب الطويل أو الاستدلال (B=1). LayerNorm (و RMSNorm الأسرع في Llama/Qwen) يطبّع لكل توكن على بُعد الميزات D بثبات تام.',
      en: 'NLP workloads have variable sequence lengths and small/single-item batches during inference. LayerNorm (and faster RMSNorm in modern LLMs) normalizes per token across feature dimension D with identical train/eval math.',
    },
    misconceptionNote: {
      ar: 'إحصاءات BatchNorm تتذبذب بشدة مع batch_size الصغير وتختلط بتوكنات الـ Padding، بينما يبقى LayerNorm/RMSNorm مستقراً حتى عند B=1.',
      en: 'BatchNorm statistics degrade with tiny batches and padded tokens, whereas LayerNorm/RMSNorm remain exact even at B=1.',
    },
  },

  'q-aib202-amp-safetensors': {
    id: 'q-aib202-amp-safetensors',
    lessonId: 'aib-202-adamw-norm-cnn-attention-transfer',
    courseCode: 'AIB-202',
    qualityStatus: 'published',
    type: 'multiple_select',
    difficulty: 'architectural',
    skillTags: ['adamw', 'mixed-precision', 'bf16', 'safetensors', 'transfer-learning'],
    sourceRef: 'AIB-202 • Lesson 2 — Modern PyTorch Training Best Practices',
    references: [
      {
        title: { ar: 'توثيق PyTorch: الدقة المختلطة AMP', en: 'PyTorch Docs: AMP' },
        url: 'https://pytorch.org/docs/stable/amp.html',
        publisher: 'PyTorch Foundation',
      },
    ],
    prompt: {
      ar: 'اختر جميع الممارسات الهندسية الصحيحة في تدريب الشبكات العصبية الحديثة بـ PyTorch:',
      en: 'Select ALL sound modern PyTorch deep-learning engineering practices:',
    },
    options: [
      {
        ar: 'استخدام bfloat16 (على بطاقات Ampere فأحدث) يمنح مدىً أسّياً مماثلاً لـ fp32 مما يقلل خطر overflow/underflow مقارنة بـ fp16',
        en: 'Using bfloat16 (Ampere+ GPUs) preserves fp32 exponent range, drastically reducing overflow/underflow vs fp16',
      },
      {
        ar: 'تفعيل torch.inference_mode() و model.eval() أثناء التقييم يوقف بناء الرسم البياني للانتشار العكسي ويثبّت Dropout/BatchNorm',
        en: 'Combining model.eval() + torch.inference_mode() disables autograd graph retention and fixes Dropout/BatchNorm eval behavior',
      },
      {
        ar: 'تخزين نقاط التفتيش بـ safetensors يحمي من هجمات تنفيذ الشيفرة العشوائية في pickle ويدعم التحميل الكسول السريع (zero-copy mmap)',
        en: 'Saving checkpoints in safetensors prevents pickle RCE attacks and enables fast zero-copy mmap loading',
      },
      {
        ar: 'تطبيق AdamW weight decay بقوة عالية على أوزان LayerNorm و bias لتحسين التعميم',
        en: 'Applying heavy AdamW weight decay specifically to LayerNorm weights and bias vectors',
      },
    ],
    correctIndices: [0, 1, 2],
    hints: [
      {
        ar: 'هل نطبق Weight Decay على معاملات Bias و LayerNorm في AdamW أم نستثنيها؟',
        en: 'Should AdamW weight decay be applied to bias and LayerNorm scale parameters, or excluded?',
      },
      {
        ar: 'الممارسة المعيارية تستثني bias و LayerNorm/BatchNorm من weight decay، بينما الخيارات الثلاثة الأولى صحيحة تماماً.',
        en: 'Standard practice excludes bias and normalization parameters from weight decay; the first three choices are all accurate.',
      },
      {
        ar: 'اختر الخيارات 1 و 2 و 3.',
        en: 'Select options 1, 2, and 3.',
      },
    ],
    explanation: {
      ar: 'bfloat16 يتفوق في الاستقرار العددي بفضل 8 بت للأس مثل fp32، و inference_mode()+eval() يحفظ VRAM ويمنع عشوائية Dropout، و safetensors آمن وسريع؛ بينما نُعفي bias و LayerNorm من weight decay.',
      en: 'bf16 offers fp32 dynamic range, eval()+inference_mode() saves VRAM and stabilizes eval layers, and safetensors secures checkpoint loading; bias and norm weights are excluded from weight decay.',
    },
    misconceptionNote: {
      ar: 'نسيان أن fp16 يحتاج GradScaler بينما bf16 لا يحتاجه غالباً سبب متكرر لظهور NaN loss في أول خطوات التدريب.',
      en: 'Forgetting that fp16 requires GradScaler (while bf16 generally does not) frequently causes immediate NaN losses.',
    },
  },

  // =========================================================================
  // AIB-203: NLP, Transformers & LLMs (4 questions)
  // =========================================================================
  'q-aib203-arabic-bpe-fertility': {
    id: 'q-aib203-arabic-bpe-fertility',
    lessonId: 'aib-203-bpe-causal-attention-minigpt',
    courseCode: 'AIB-203',
    qualityStatus: 'published',
    type: 'single_choice',
    difficulty: 'applied',
    skillTags: ['tokenization', 'bpe', 'arabic-nlp', 'fertility'],
    sourceRef: 'AIB-203 • Lesson 1 — BPE Tokenization & Arabic Fertility',
    references: [
      {
        title: { ar: 'توثيق Hugging Face Tokenizers (BPE)', en: 'Hugging Face Tokenizers Docs' },
        url: 'https://huggingface.co/docs/tokenizers/index',
        publisher: 'Hugging Face',
      },
    ],
    prompt: {
      ar: 'إذا كان مُقطّع (Tokenizer) يستهلك في المتوسط 1.3 توكن لكل كلمة إنجليزية، لكنه يستهلك 3.9 توكن لكل كلمة عربية على نفس المعنى، فما الأثر الهندسي المباشر لهذا التفاوت (High Arabic Fertility) في الإنتاج؟',
      en: 'If a tokenizer averages 1.3 tokens/word in English but 3.9 tokens/word in Arabic for equivalent meaning, what is the direct production impact of this high Arabic fertility?',
    },
    options: [
      {
        ar: 'تتضاعف تكلفة الـ API بنحو 3x، وتستهلك الجملة العربية 3x من نافذة السياق وذاكرة KV Cache، ويزداد زمن توليد الرد ~3x',
        en: 'API token cost triples (~3x), Arabic consumes 3x more context window & KV Cache VRAM, and autoregressive generation latency rises ~3x',
      },
      {
        ar: 'يصبح النموذج العربي أسرع 3 مرات لأن التوكنات أقصر وأسهل في المعالجة',
        en: 'Arabic runs 3x faster because shorter subword pieces are easier to compute',
      },
      {
        ar: 'لا يوجد أي أثر عملي لأن المحولات تحسب الانتباه على مستوى الكلمات وليس التوكنات',
        en: 'No practical impact because Transformers compute attention over words rather than tokens',
      },
      {
        ar: 'ينخفض استهلاك VRAM لأن التوكنات المقسّمة تستهلك ذاكرة أقل',
        en: 'VRAM usage drops because split tokens consume less memory',
      },
    ],
    correctIndices: [0],
    hints: [
      {
        ar: 'المحولات تفوتر وتولّد وتحسب الانتباه و KV Cache على عدد التوكنات T، وليس عدد الكلمات.',
        en: 'Transformers bill, decode one step at a time, and allocate KV Cache strictly by token count T — not word count.',
      },
      {
        ar: 'ثلاثة أضعاف التوكنات تعني 3x خطوات توليد تسلسلية، و 3x استهلاكاً من نافذة السياق و KV Cache، وتكلفة تربيعية أكبر في prefill.',
        en: '3x tokens means 3x sequential decode steps, 3x context & KV Cache usage, and higher prefill attention cost.',
      },
      {
        ar: 'الخيار الأول يجمع الآثار الثلاثة الحرجة لخصوبة التقطيع العربية.',
        en: 'Option 1 accurately captures all three production impacts of high Arabic tokenizer fertility.',
      },
    ],
    explanation: {
      ar: 'ارتفاع خصوبة التقطيع (Tokens/Word) في العربية يضرب الأداء من 3 جهات معاً: الفوترة، تقليص السياق الفعلي المتاح للمستندات (RAG)، وتضخيم زمن التوليد وذاكرة KV Cache. لذلك يُعد اختيار مُقطّع واعٍ بالعربية قراراً معمارياً حاسماً.',
      en: 'High Arabic fertility penalizes production systems on three fronts simultaneously: token billing, shrinking effective RAG context capacity, and inflating decode latency + KV Cache VRAM.',
    },
    misconceptionNote: {
      ar: 'تقدير ميزانية سياق تطبيق عربي بقاعدة الإنجليزية القديمة (1 token ≈ 0.75 words) يسبب قصّاً مفاجئاً للمستندات وتجاوزاً غير متوقع للتكلفة.',
      en: 'Estimating Arabic context budgets with the English rule of thumb (1 token ≈ 0.75 words) causes silent prompt truncation and budget overruns.',
    },
  },

  'q-aib203-causal-mask-minigpt': {
    id: 'q-aib203-causal-mask-minigpt',
    lessonId: 'aib-203-bpe-causal-attention-minigpt',
    courseCode: 'AIB-203',
    qualityStatus: 'published',
    type: 'matching',
    difficulty: 'applied',
    skillTags: ['transformers', 'causal-attention', 'pre-norm', 'positional-encoding'],
    sourceRef: 'AIB-203 • Lesson 1 — Core Components of a Decoder Transformer (Mini-GPT)',
    references: [
      {
        title: { ar: 'ورقة Attention Is All You Need', en: 'Attention Is All You Need' },
        url: 'https://arxiv.org/abs/1706.03762',
        publisher: 'arXiv',
      },
    ],
    prompt: {
      ar: 'طابق كل مكوّن أساسي في معمارية Mini-GPT (Decoder-Only Transformer) مع دوره الهندسي الدقيق:',
      en: 'Match each core component of a Decoder-Only Transformer (Mini-GPT) with its exact engineering role:',
    },
    matchingPairs: [
      {
        id: 'p-causal-mask',
        left: { ar: 'القناع السببي (-∞ في المثلث العلوي)', en: 'Causal Mask (-inf upper triangle)' },
        right: { ar: 'يمنع التوكن t من رؤية التوكنات المستقبلية t+1..T أثناء التدريب', en: 'Prevents token t from attending to future tokens t+1..T during training' },
      },
      {
        id: 'p-rope',
        left: { ar: 'الترميز الموضعي الدوّار (RoPE)', en: 'Rotary Position Embedding (RoPE)' },
        right: { ar: 'يُشفّر المسافات النسبية بين التوكنات عبر تدوير متجهات Q و K', en: 'Encodes relative token distances by rotating Q and K vectors' },
      },
      {
        id: 'p-prenorm',
        left: { ar: 'التطبيع المسبق (Pre-Norm + Residual)', en: 'Pre-Norm + Residual Stream' },
        right: { ar: 'يحافظ على مسار تدرج نظيف عبر الطبقات العميقة ويثبّت التدريب', en: 'Preserves a clean gradient highway across deep layers for stable training' },
      },
      {
        id: 'p-multihead',
        left: { ar: 'الانتباه متعدد الرؤوس (Multi-Head Attention)', en: 'Multi-Head Attention' },
        right: { ar: 'يتيح تتبّع علاقات نحوية ودلالية وموضعية مختلفة بالتوازي', en: 'Tracks distinct syntactic, semantic, and positional relationships in parallel' },
      },
    ],
    hints: [
      {
        ar: 'بدون القناع السببي (-inf قبل Softmax)، سيغش النموذج برؤية الكلمة التالية مباشرة!',
        en: 'Without the -inf causal mask before Softmax, next-token prediction would trivially cheat by peeking ahead.',
      },
      {
        ar: 'الانتباه نفسه غير حساس للترتيب (Permutation-equivariant)، لذا نحتاج RoPE لإدخال الموضع النسبي.',
        en: 'Pure attention is permutation-equivariant, so RoPE injects relative token positions into Q and K.',
      },
      {
        ar: 'Pre-Norm يضع التطبيع قبل الكتلة الفرعية ويبقي اتصال البقايا (x + sublayer(norm(x))) نظيفاً لتدفق التدرجات.',
        en: 'Pre-Norm keeps the residual stream x + sublayer(norm(x)) unobstructed for deep gradient flow.',
      },
    ],
    explanation: {
      ar: 'تتكامل هذه العناصر الأربعة في كل نموذج لغوي حديث (GPT/Llama/Qwen): القناع السببي للتنبؤ التلقائي، RoPE للترتيب النسبي، Pre-Norm لاستقرار التدرج، وتعدد الرؤوس لتمثيل العلاقات المتوازية.',
      en: 'Modern LLMs combine these four pillars: causal masking for autoregressive training, RoPE for relative positioning, Pre-Norm residual highways for stability, and multiple heads for parallel relation tracking.',
    },
    misconceptionNote: {
      ar: 'تطبيق القناع السببي بعد Softmax بدلاً من قبله (بتصفير الأوزان دون إعادة التطبيع) يجعل مجموع أوزان الانتباه أقل من 1 ويفسد المخرجات.',
      en: 'Applying the causal mask after Softmax instead of setting -inf before Softmax breaks probability normalization.',
    },
  },

  'q-aib203-kv-cache-scaling': {
    id: 'q-aib203-kv-cache-scaling',
    lessonId: 'aib-203-posttraining-kvcache-lora-eval',
    courseCode: 'AIB-203',
    qualityStatus: 'published',
    type: 'single_choice',
    difficulty: 'architectural',
    skillTags: ['kv-cache', 'vram', 'gqa', 'inference'],
    sourceRef: 'AIB-203 • Lesson 2 — KV Cache Memory Scaling & GQA',
    references: [
      {
        title: { ar: 'ورقة GQA: Grouped-Query Attention', en: 'GQA: Training Generalized Multi-Query Transformer Models' },
        url: 'https://arxiv.org/abs/2305.13245',
        publisher: 'arXiv',
      },
    ],
    prompt: {
      ar: 'لماذا ينفد VRAM خادم استدلال LLM أحياناً تحت ضغط المستخدمين المتزامنين (High Concurrency + Long Context) رغم أن أوزان النموذج نفسها لا تشغل سوى نصف ذاكرة البطاقة؟',
      en: 'Why does an LLM inference server frequently hit CUDA OOM under high concurrency and long contexts even when the model weights occupy only half of GPU VRAM?',
    },
    options: [
      {
        ar: 'لأن ذاكرة KV Cache تنمو خطياً مع (عدد الطلبات المتزامنة × طول السياق × عدد الطبقات × رؤوس KV) وتستهلك النصف المتبقي بسرعة',
        en: 'Because KV Cache grows linearly with (concurrent batch × context length × layers × KV heads), rapidly exhausting the remaining VRAM',
      },
      {
        ar: 'لأن أوزان النموذج تتضاعف نسخةً كاملة في الذاكرة لكل مستخدم جديد',
        en: 'Because model weights are duplicated in full for every concurrent user',
      },
      {
        ar: 'لأن دالة Softmax تكتب ملفات مؤقتة داخل VRAM ولا تحذفها',
        en: 'Because Softmax writes permanent temporary files inside VRAM',
      },
      {
        ar: 'لأن التقطيع BPE يعمل حصرياً على الـ GPU ويستهلك 40GB',
        en: 'Because BPE tokenization runs exclusively on GPU and uses 40GB',
      },
    ],
    correctIndices: [0],
    hints: [
      {
        ar: 'تذكّر معادلة حجم KV Cache: 2 × layers × n_kv_heads × head_dim × seq_len × batch_size × dtype_bytes.',
        en: 'Recall KV Cache size = 2 × layers × n_kv_heads × head_dim × seq_len × batch_size × dtype_bytes.',
      },
      {
        ar: 'أوزان النموذج ثابتة ومشتركة بين الطلبات، أما KV Cache فمخصّص لكل جلسة ويتوسع مع طول المحادثة.',
        en: 'Model weights are shared across requests, whereas KV Cache is allocated per active sequence and grows with context length.',
      },
      {
        ar: 'الخيار الأول يفسر سبب OOM الفعلي وأهمية GQA و PagedAttention في الإنتاج.',
        en: 'Option 1 accurately explains concurrency OOMs and why GQA / PagedAttention matter in serving.',
      },
    ],
    explanation: {
      ar: 'أوزان النموذج تُحمَّل مرة واحدة فقط في VRAM، لكن كل طلب متزامن يحتفظ بمتجهات K و V لكل توكن سابق عبر جميع الطبقات. لذلك اعتمدت النماذج الحديثة Grouped-Query Attention (GQA) لتقليل n_kv_heads وتقليص حجم KV Cache بـ 4x إلى 8x.',
      en: 'Weights are loaded once, but each active request caches K and V tensors for every prior token across all layers. That is why modern LLMs adopt Grouped-Query Attention (GQA) to shrink KV Cache by 4x–8x.',
    },
    misconceptionNote: {
      ar: 'حساب متطلبات GPU بناءً على حجم ملف الأوزان فقط (مثلاً 14GB لنموذج 7B bf16) دون احتساب KV Cache والتزامن يؤدي حتماً لانهيار الخادم تحت الحمل.',
      en: 'Sizing GPUs purely from weight file size (e.g., 14GB for 7B bf16) without budgeting KV Cache and concurrency guarantees OOM under load.',
    },
  },

  'q-aib203-lora-qlora-stages': {
    id: 'q-aib203-lora-qlora-stages',
    lessonId: 'aib-203-posttraining-kvcache-lora-eval',
    courseCode: 'AIB-203',
    qualityStatus: 'published',
    type: 'short_answer',
    assessmentMode: 'self_rubric',
    difficulty: 'architectural',
    skillTags: ['lora', 'qlora', 'sft', 'dpo', 'arabert', 'fine-tuning'],
    sourceRef: 'AIB-203 • Lesson 2 — Post-Training Stages (SFT/DPO) & LoRA/QLoRA',
    references: [
      {
        title: { ar: 'ورقة QLoRA', en: 'QLoRA: Efficient Finetuning of Quantized LLMs' },
        url: 'https://arxiv.org/abs/2305.14314',
        publisher: 'arXiv',
      },
      {
        title: { ar: 'توثيق Hugging Face PEFT', en: 'Hugging Face PEFT Docs' },
        url: 'https://huggingface.co/docs/peft/index',
        publisher: 'Hugging Face',
      },
    ],
    prompt: {
      ar: 'فريقك يريد تخصيص نموذج لفهم تذاكر الدعم العربي على بطاقة GPU واحدة (16GB VRAM). اشرح باختصار: (1) الفرق بين Pretraining و SFT و DPO، و(2) كيف يوفّر LoRA/QLoRA الذاكرة دون تعديل كل الأوزان، و(3) متى تفضّل AraBERT Encoder على LLM توليدي.',
      en: 'Your team wants to adapt a model for Arabic support tickets on a single 16GB GPU. Briefly explain: (1) Pretraining vs SFT vs DPO, (2) how LoRA/QLoRA cuts VRAM without full weight updates, and (3) when an AraBERT encoder beats a generative LLM.',
    },
    rubricChecklist: [
      {
        ar: 'يميز بين Pretraining (تنبؤ التوكن التالي على تريليونات التوكنات)، SFT (اتباع التعليمات على أزواج منظمة)، و DPO (المواءمة بتفضيلات أزواج مقبول/مرفوض).',
        en: 'Distinguishes Pretraining (next-token modeling), SFT (instruction pairs), and DPO (chosen/rejected preference alignment).',
      },
      {
        ar: 'يشرح فكرة LoRA (تجميد الأوزان الأصلية W وتدريب مصفوفتين منخفضتي الرتبة B·A برتبة r) وإضافة التكميم 4-bit NF4 في QLoRA لتقليل VRAM.',
        en: 'Explains LoRA (freezing base W and training low-rank adapters ΔW = B·A) plus 4-bit NF4 base quantization in QLoRA.',
      },
      {
        ar: 'يوضح أن AraBERT (Encoder) أسرع وأرخص وأعلى دقة في التصنيف/استخراج الكيانات المنظم مقارنة بـ LLM توليدي كبير.',
        en: 'Identifies that an AraBERT encoder is faster, cheaper, and often stronger for structured classification/NER than a large generative LLM.',
      },
    ],
    hints: [
      {
        ar: 'فكّر في خط الأنابيب الثلاثي لبناء نموذج محادثة: تعلم اللغة العامة ← تعلم صيغة الحوار ← مواءمة التفضيلات.',
        en: 'Think of the 3-stage LLM recipe: broad language modeling -> instruction following -> preference alignment.',
      },
      {
        ar: 'لماذا يستهلك التدريب الكامل (Full Fine-Tuning) 4 أضعاف حجم الأوزان؟ بسبب حالات AdamW (m, v) والتدرجات؛ LoRA يدرب <1% فقط!',
        en: 'Full fine-tuning needs ~4x weight memory for AdamW states + gradients; LoRA restricts optimizer states to <1% adapter params.',
      },
      {
        ar: 'في التصنيف الثابت (مثل توجيه تذاكر الدعم إلى 8 أقسام)، نموذج Encoder عربي صغير بحجم 135M معامل يعمل في <10ms.',
        en: 'For fixed-label routing (e.g., 8 support queues), a 135M AraBERT encoder runs in <10ms on modest hardware.',
      },
    ],
    explanation: {
      ar: 'Pretraining يبني المعرفة اللغوية، SFT يعلّم بنية الاستجابة للتعليمات، و DPO يصقل التفضيلات والأمان. يُجمّد LoRA الأوزان الأساسية ويدرّب مصفوفات رفيعة B·A (و QLoRA يكمّم الأساس إلى 4-bit) مما يمكّن الضبط على 16GB، بينما يظل AraBERT الخيار الأفضل والأرخص للتصنيف واستخراج الكيانات.',
      en: 'Pretraining builds language priors, SFT teaches instruction formatting, and DPO aligns preferences. LoRA freezes base weights and trains low-rank B·A adapters (QLoRA adds 4-bit NF4 base quantization) to fit 16GB GPUs, while AraBERT remains superior in cost/latency for classification & NER.',
    },
    misconceptionNote: {
      ar: 'اللجوء الفوري لضبط LLM بحجم 7B لمهمة تصنيف بسيطة يحلها AraBERT أو خط TF-IDF/Linear في 5 مللي ثانية هدرٌ هندسي شائع.',
      en: 'Immediately fine-tuning a 7B LLM for simple ticket routing that AraBERT or a linear pipeline solves in 5ms is a classic over-engineering trap.',
    },
  },
};
