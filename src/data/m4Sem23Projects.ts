import { ProjectBrief } from '../types/academy';

export const M4_SEM23_PROJECTS: ProjectBrief[] = [
  {
    id: 'proj-aib111-stat-bootstrap',
    slug: 'stat-model-bootstrap-ci',
    courseCode: 'AIB-111',
    qualityStatus: 'published',
    title: {
      ar: 'مشروع AIB-111: مختبر تقييم النماذج الإحصائي وحساب فترات الثقة بـ Bootstrap',
      en: 'AIB-111 Project: Statistical Model Evaluation & Bootstrap Confidence Interval Lab',
    },
    summary: {
      ar: 'بناء أداة تقييم إحصائية تقارن نموذجين لتصنيف النصوص أو التوليد باستخدام بايز، خسارة Cross-Entropy، حيرة اللغة (Perplexity)، وفترات الثقة Bootstrap 95% بدل الاعتماد على رقم دقة واحد مضلل.',
      en: 'Build a statistical evaluation toolkit comparing two classifiers or LMs using Bayes posteriors, Cross-Entropy loss, Perplexity, and 95% Bootstrap confidence intervals instead of misleading single-point accuracy.',
    },
    scenario: {
      ar: 'يزعم زميلك أن النموذج B يتفوق على النموذج A لأن دقته 84.2% مقابل 83.1% على عينة اختبار من 200 مثال فقط. مطلوب منك إثبات ما إذا كان الفارق ذا دلالة إحصائية أم مجرد ضوضاء عينة.',
      en: 'A teammate claims Model B beats Model A because accuracy is 84.2% vs 83.1% on a 200-sample test set. You must determine whether the gap is statistically meaningful or sampling noise.',
    },
    expectedOutcome: {
      ar: 'وحدة Python نظيفة تحسب Cross-Entropy و KL Divergence و Perplexity و Bootstrap CI (10,000 إعادة سحب) وتنتج قراراً هندسياً موثقاً حول أفضلية النموذج ومعايرة احتمالاته.',
      en: 'A clean Python module computing Cross-Entropy, KL Divergence, Perplexity, and 10,000-resample Bootstrap CIs, producing an auditable engineering decision report.',
    },
    verifiedSource: true,
    prerequisites: ['AIB-110', 'AIB-111'],
    references: [
      {
        title: { ar: 'توثيق SciPy: scipy.stats.bootstrap', en: 'SciPy Docs: scipy.stats.bootstrap' },
        url: 'https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.bootstrap.html',
        publisher: 'SciPy',
      },
      {
        title: { ar: 'توثيق NumPy: مولّد الأرقام العشوائية الحديث', en: 'NumPy Docs: Random Generator' },
        url: 'https://numpy.org/doc/stable/reference/random/generator.html',
        publisher: 'NumPy',
      },
    ],
    milestones: [
      {
        id: 'ms-111-1',
        title: {
          ar: '١. محرك بايز وخسارة الإنتروبيا المتقاطعة (Cross-Entropy)',
          en: '1. Bayes Posterior & Cross-Entropy Loss Engine',
        },
        description: {
          ar: 'تنفيذ حساب الاحتمال البعدي لبايز وتفادي خطأ معدل الأساس، مع حساب Cross-Entropy مستقر عددياً (log-sum-exp) لربط MLE بالتدريب.',
          en: 'Implement Bayes posterior estimation with base-rate checks and numerically stable Cross-Entropy (log-sum-exp) linking MLE to neural loss.',
        },
        linkedLessonSlug: 'aib-111-bayes-mle-cross-entropy',
        acceptanceCriteria: [
          {
            ar: 'تجنب طفح الأعداد (overflow/underflow) عبر طرح max(logits) قبل دالة exp.',
            en: 'Prevents float overflow/underflow by subtracting max(logits) before exp.',
          },
          {
            ar: 'تغطية اختبار وحدة يثبت أن الثقة الخاطئة العالية تنتج عقوبة لوغاريتمية أكبر بكثير من التردد.',
            en: 'Unit test proving overconfident wrong predictions incur exponentially larger log-loss than uncertain ones.',
          },
        ],
        deliverables: [
          {
            ar: 'وحدة stats_eval/losses.py تحسب stable_softmax و cross_entropy_loss.',
            en: 'stats_eval/losses.py implementing stable_softmax and cross_entropy_loss.',
          },
          {
            ar: 'تقرير مختصر يوضح أثر معدل الأساس (Base Rate) في مصنّف حالات نادرة.',
            en: 'Short note demonstrating base-rate effects on a rare-event classifier.',
          },
        ],
      },
      {
        id: 'ms-111-2',
        title: {
          ar: '٢. الحرارة (Temperature) و KL و Perplexity وفترات الثقة Bootstrap',
          en: '2. Softmax Temperature, KL, Perplexity & Paired Bootstrap CI',
        },
        description: {
          ar: 'قياس أثر Temperature على توزيع التوليد، وحساب Perplexity و Paired Bootstrap CI بـ seed ثابت للتحقق من تفوق نموذج على آخر.',
          en: 'Measure Temperature scaling effects on decoding entropy, compute Perplexity, and run deterministic-seed Paired Bootstrap CI to test model superiority.',
        },
        linkedLessonSlug: 'aib-111-softmax-kl-perplexity-ci',
        acceptanceCriteria: [
          {
            ar: 'استخدام np.random.default_rng(42) لإعادة إنتاج مطابقة 100% عبر الأجهزة.',
            en: 'Uses np.random.default_rng(42) for 100% reproducible intervals across machines.',
          },
          {
            ar: 'عرض فترة ثقة 95% للفرق بين النموذجين (delta CI) وليس نقطتي دقة منفصلتين فقط.',
            en: 'Reports 95% CI on paired difference (delta CI) rather than raw point accuracy alone.',
          },
        ],
        deliverables: [
          {
            ar: 'وحدة stats_eval/bootstrap.py تحسب paired_bootstrap_ci و perplexity.',
            en: 'stats_eval/bootstrap.py implementing paired_bootstrap_ci and perplexity.',
          },
          {
            ar: 'مقارنة موثقة لـ 3 قيم حرارة (T=0.2, 1.0, 1.8) مع إنتروبيا التوزيع الناتج.',
            en: 'Documented comparison of T=0.2, 1.0, 1.8 showing resulting Shannon entropy.',
          },
        ],
      },
    ],
    rubric: [
      {
        ar: 'استقرار عددي تام في Softmax و Log-Softmax و KL Divergence دون NaN أو -inf.',
        en: 'Complete numerical stability in Softmax, Log-Softmax, and KL Divergence with zero NaN/-inf.',
      },
      {
        ar: 'حساب فترات ثقة Paired Bootstrap ببذرة عشوائية ثابتة وتفسير هندسي سليم لنتيجة الاختبار.',
        en: 'Deterministic Paired Bootstrap CIs with rigorous engineering interpretation of significance.',
      },
      {
        ar: 'فصل واضح بين الاحتمال الشرطي P(Y|X) ومعدل الأساس P(Y) في التحليل.',
        en: 'Clear distinction between likelihood, prior base rate, and posterior probability.',
      },
    ],
    reflectionQuestions: [
      {
        ar: 'لماذا قد يحقق نموذج دقة 99% ومع ذلك يكون عديم الفائدة في كشف الاحتيال أو الهلوسة النادرة؟',
        en: 'Why can a 99% accurate model still be useless on rare fraud or hallucination detection?',
      },
      {
        ar: 'متى يكون خفض Perplexity غير كافٍ وحده لإثبات تحسّن جودة نموذج محادثة؟',
        en: 'When is lower Perplexity alone insufficient to prove a chat LLM actually improved?',
      },
    ],
  },

  {
    id: 'proj-aib120-arabic-etl',
    slug: 'reproducible-parquet-arabic-etl',
    courseCode: 'AIB-120',
    qualityStatus: 'published',
    title: {
      ar: 'مشروع AIB-120: خط بيانات عربي قابل للتكرار (Parquet + تنظيف آمن + منع التسريب)',
      en: 'AIB-120 Project: Reproducible Arabic Text & Tabular ETL Pipeline (Parquet + Anti-Leakage)',
    },
    summary: {
      ar: 'بناء خط ETL متكامل يقرأ نصوصاً وبيانات مجدولة خام، ينظّف النصوص العربية بوعي صرفي غير هدّام، يتحقق من المخطط (Schema)، يزيل التكرار قبل التقسيم، ويصدر ملفات Parquet مضغوطة ومفهرسة.',
      en: 'Build an end-to-end reproducible ETL pipeline ingesting raw Arabic/tabular datasets, applying morphology-aware non-destructive Arabic cleaning, deduplicating prior to splitting, and emitting schema-validated Parquet shards.',
    },
    scenario: {
      ar: 'تستقبل شركتك ملفات CSV عربية مختلطة من 4 مصادر فيها تشكيل غير متسق، تطويل (ـ)، سطور مكررة، وقيم مفقودة. النموذج السابق حقق 96% في التقييم ثم فشل في الإنتاج بسبب تسرب النصوص المكررة بين Train و Test.',
      en: 'Your company ingests messy multi-source Arabic CSVs with inconsistent diacritics, Tatweel elongations, duplicate records, and nulls. The prior model scored 96% offline then failed in production due to train/test duplicate leakage.',
    },
    expectedOutcome: {
      ar: 'خط معالجة بـ Python و Pandas/PyArrow ينتج شرائح train.parquet و val.parquet و test.parquet خالية من التسريب، مع تقرير جودة JSON وإعدادات تطبيع قابلة للتكوين حسب المهمة.',
      en: 'A Pandas/PyArrow pipeline outputting leakage-free train/val/test Parquet shards, a JSON data-quality report, and task-configurable Arabic normalization flags.',
    },
    verifiedSource: true,
    prerequisites: ['AIB-102', 'AIB-120'],
    references: [
      {
        title: { ar: 'توثيق Apache Parquet', en: 'Apache Parquet Documentation' },
        url: 'https://parquet.apache.org/docs/',
        publisher: 'Apache Software Foundation',
      },
      {
        title: { ar: 'توثيق Pandas: الإدخال والإخراج بـ Parquet', en: 'Pandas Docs: Parquet IO' },
        url: 'https://pandas.pydata.org/docs/user_guide/io.html#parquet',
        publisher: 'PyData',
      },
      {
        title: { ar: 'توثيق DVC لإصدارات البيانات', en: 'DVC Data Versioning Docs' },
        url: 'https://dvc.org/doc',
        publisher: 'Iterative',
      },
    ],
    milestones: [
      {
        id: 'ms-120-1',
        title: {
          ar: '١. معالجة متجهة (Vectorized) وتخزين عمودي بـ Parquet وفحص Schema',
          en: '1. Vectorized Pandas/NumPy Pipeline, Schema Checks & Parquet Output',
        },
        description: {
          ar: 'استبدال الحلقات البطيئة بعمليات NumPy/Pandas المتجهة، التحقق من أنواع الأعمدة والقيم الشاذة، والحفظ بتنسيق Parquet مع ضغط Snappy/Zstd.',
          en: 'Replace row loops with vectorized NumPy/Pandas ops, enforce column types/null contracts, and write compressed Parquet artifacts.',
        },
        linkedLessonSlug: 'aib-120-numpy-pandas-parquet-sql',
        acceptanceCriteria: [
          {
            ar: 'عدم استخدام iterrows() في التحويلات العددية أو النصية الأساسية.',
            en: 'Zero iterrows() loops in core numeric or text transformations.',
          },
          {
            ar: 'إصدار ملفات Parquet مع مقارنة موثقة للحجم وسرعة القراءة مقابل CSV.',
            en: 'Emits Parquet files with documented size and read-latency benchmark vs CSV.',
          },
        ],
        deliverables: [
          {
            ar: 'سكربت etl/ingest_parquet.py مع فحوصات null/schema تلقائية.',
            en: 'etl/ingest_parquet.py with automated null and schema assertions.',
          },
          {
            ar: 'ملف data_quality_report.json يوثق عدد الصفوف الخام والنظيفة والمحذوفة.',
            en: 'data_quality_report.json logging raw, valid, and quarantined row counts.',
          },
        ],
      },
      {
        id: 'ms-120-2',
        title: {
          ar: '٢. تطبيع عربي آمن وإزالة التكرار قبل التقسيم (Zero Leakage)',
          en: '2. Morphology-Safe Arabic Cleaning & Pre-Split Deduplication',
        },
        description: {
          ar: 'إزالة التطويل (U+0640) وتطبيع Unicode NFC، وحفظ خيار التشكيل والتاء المربوطة حسب المهمة، ثم إزالة التكرار وتنفيذ التقسيم الطبقي/المجموعي قبل أي fit().',
          en: 'Strip Tatweel (U+0640), normalize Unicode NFC, keep diacritics/Taa-Marbuta configurable by task, deduplicate prior to splitting, and ensure zero fit() leakage.',
        },
        linkedLessonSlug: 'aib-120-arabic-prep-anti-leakage',
        acceptanceCriteria: [
          {
            ar: 'تقاطع معرّفات النصوص أو الـ Hash بين train و test يساوي صفراً تماماً.',
            en: 'Exact normalized-text hash intersection between train and test equals 0.',
          },
          {
            ar: 'اختبار وحدة يثبت أن التطبيع الافتراضي لا يدمج "مدرسة" مع "مدرسه" عند تفعيل الوضع المحافظ.',
            en: 'Unit test proving conservative mode does not destructively collapse ة into ه.',
          },
        ],
        deliverables: [
          {
            ar: 'وحدة etl/arabic_cleaner.py بخيارات strip_tatweel و normalize_alef و preserve_taa_marbuta.',
            en: 'etl/arabic_cleaner.py with explicit flags for Tatweel, Alef, and Taa-Marbuta.',
          },
          {
            ar: 'اختبار pytest يؤكد خلو شرائح train/val/test من التكرار وتسرب المجموعات.',
            en: 'pytest suite asserting zero cross-split duplicate or group leakage.',
          },
        ],
      },
    ],
    rubric: [
      {
        ar: 'تحويلات متجهة نظيفة وتنسيق Parquet مضغوط مع التحقق من المخطط.',
        en: 'Clean vectorized transforms and schema-checked compressed Parquet storage.',
      },
      {
        ar: 'تطبيع عربي قابل للتكوين يراعي التاء المربوطة والألف المقصورة والتشكيل دون تدمير المعنى.',
        en: 'Configurable Arabic normalization respecting ة/ه, ى/ي, and diacritics without semantic loss.',
      },
      {
        ar: 'إثبات رياضي/اختباري لعدم تسرب البيانات عبر إزالة التكرار قبل التقسيم.',
        en: 'Automated test proving zero duplicate/group leakage across splits.',
      },
    ],
    reflectionQuestions: [
      {
        ar: 'لماذا يجب إزالة النصوص المكررة قبل train_test_split وليس بعده؟',
        en: 'Why must deduplication happen before train_test_split rather than after?',
      },
      {
        ar: 'في أي مهمة عربية يكون حذف التشكيل مفيداً وفي أي مهمة يدمّر دقة النموذج؟',
        en: 'For which Arabic task does stripping diacritics help, and for which task does it destroy accuracy?',
      },
    ],
  },

  {
    id: 'proj-aib201-churn-pipeline',
    slug: 'end-to-end-churn-ml-pipeline',
    courseCode: 'AIB-201',
    qualityStatus: 'published',
    title: {
      ar: 'مشروع AIB-201: خط تعلم آلة إنتاجي متكامل للتنبؤ بتسرّب العملاء (Imbalanced ML)',
      en: 'AIB-201 Project: End-to-End Imbalanced Churn ML Pipeline with Calibration & Safe Packaging',
    },
    summary: {
      ar: 'بناء خط تعلم آلة حقيقي بـ scikit-learn Pipeline + ColumnTransformer يقارن Logistic Regression و Gradient Boosting عبر Stratified CV ومقياس PR-AUC مع معايرة الاحتمالات وضبط عتبة القرار.',
      en: 'Build a leak-proof scikit-learn Pipeline + ColumnTransformer comparing Logistic Regression vs Gradient Boosting via Stratified CV, PR-AUC, probability calibration, and cost-aware threshold tuning.',
    },
    scenario: {
      ar: 'نسبة تسرّب العملاء في منصة SaaS هي 6% فقط. فريق التسويق لا يستطيع التواصل إلا مع أعلى 10% مخاطرة، والنموذج القديم كان يضرب التحقق بالـ Scaler قبل التقسيم ويحفظ الأوزان بصيغة pickle غير الآمنة.',
      en: 'Customer churn in a SaaS product is only 6%. Retention ops can contact at most the top 10% highest-risk accounts, and the legacy script leaked StandardScaler before CV while serializing via untrusted pickle.',
    },
    expectedOutcome: {
      ar: 'خط scikit-learn معزول تماماً داخل Pipeline مع تقرير PR-AUC و Brier Score ومخطط معايرة وتوصية عتبة قرار (Threshold) وتوثيق مخاطر أمن التسلسل.',
      en: 'A fully encapsulated scikit-learn Pipeline with Stratified CV PR-AUC/Brier reports, calibration curve metrics, business threshold table, and serialization security policy.',
    },
    verifiedSource: true,
    prerequisites: ['AIB-111', 'AIB-120', 'AIB-201'],
    references: [
      {
        title: { ar: 'توثيق scikit-learn: Pipelines و ColumnTransformer', en: 'scikit-learn Docs: Pipelines & Composite Estimators' },
        url: 'https://scikit-learn.org/stable/modules/compose.html',
        publisher: 'scikit-learn',
      },
      {
        title: { ar: 'توثيق scikit-learn: أخطاء شائعة وتسرب البيانات', en: 'scikit-learn Docs: Common Pitfalls & Data Leakage' },
        url: 'https://scikit-learn.org/stable/common_pitfalls.html',
        publisher: 'scikit-learn',
      },
    ],
    milestones: [
      {
        id: 'ms-201-1',
        title: {
          ar: '١. نموذج خط أساس + Pipeline مانع للتسريب + Stratified K-Fold CV',
          en: '1. Baseline Model + Leak-Proof Pipeline + Stratified K-Fold CV',
        },
        description: {
          ar: 'تغليف Imputer و StandardScaler و OneHotEncoder داخل ColumnTransformer، واختبار أثر تنظيم L1/L2 عبر StratifiedKFold.',
          en: 'Wrap Imputer, StandardScaler, and OneHotEncoder inside ColumnTransformer and benchmark L1/L2 regularization under StratifiedKFold.',
        },
        linkedLessonSlug: 'aib-201-erm-regularization-cv',
        acceptanceCriteria: [
          {
            ar: 'كل خطوة preprocessing تُنفَّذ بـ fit داخل كل fold تدريب فقط.',
            en: 'All preprocessing fit() calls occur strictly inside each training fold.',
          },
          {
            ar: 'مقارنة رقمية واضحة بين خط الأساس (Logistic Regression) ونموذج Gradient Boosting.',
            en: 'Reproducible benchmark table comparing Logistic Regression baseline vs Gradient Boosting.',
          },
        ],
        deliverables: [
          {
            ar: 'وحدة ml/train_pipeline.py مبنية على ColumnTransformer + Pipeline.',
            en: 'ml/train_pipeline.py built on ColumnTransformer + Pipeline.',
          },
          {
            ar: 'ملف metrics/cv_report.json يوثق المتوسط والانحراف المعياري عبر 5 طيات.',
            en: 'metrics/cv_report.json logging mean and std across 5 stratified folds.',
          },
        ],
      },
      {
        id: 'ms-201-2',
        title: {
          ar: '٢. تقييم PR-AUC ومعايرة الاحتمالات وسياسة التسلسل الآمن',
          en: '2. PR-AUC Threshold Tuning, Calibration & Safe Model Serialization',
        },
        description: {
          ar: 'اختيار عتبة القرار المثلى حسب تكلفة الخطأ (False Positive vs False Negative)، معايرة الاحتمالات، وتوثيق بدائل pickle الآمنة (ONNX / safetensors / skops).',
          en: 'Tune decision threshold by business cost, calibrate predicted probabilities, and document safe serialization alternatives to untrusted pickle (ONNX/skops/safetensors).',
        },
        linkedLessonSlug: 'aib-201-metrics-trees-pipelines',
        acceptanceCriteria: [
          {
            ar: 'تقرير يقارن ROC-AUC مقابل PR-AUC ويبرّر اختيار عتبة القرار غير الافتراضية (ليست 0.5).',
            en: 'Report contrasting ROC-AUC vs PR-AUC and justifying a cost-tuned threshold (not default 0.5).',
          },
          {
            ar: 'عدم تحميل أي ملف pickle من مصدر غير موثوق مع توثيق صيغة التصدير الآمنة.',
            en: 'Explicit policy forbidding untrusted pickle loads with safe export path documented.',
          },
        ],
        deliverables: [
          {
            ar: 'وحدة ml/evaluate_threshold.py لحساب Precision@K و Recall و PR-AUC و Brier Score.',
            en: 'ml/evaluate_threshold.py computing Precision@K, Recall, PR-AUC, and Brier Score.',
          },
          {
            ar: 'بطاقة نموذج MODEL_CARD.md تشمل العتبة المعتمدة وحدود الاستخدام وأمن الملفات.',
            en: 'MODEL_CARD.md documenting threshold, limitations, and artifact security.',
          },
        ],
      },
    ],
    rubric: [
      {
        ar: 'عزل تام لكل المعالجات المسبقة داخل scikit-learn Pipeline دون أي تسرب للتحقق.',
        en: 'Strict preprocessing isolation inside scikit-learn Pipeline with zero CV leakage.',
      },
      {
        ar: 'استخدام PR-AUC و Precision@K ومعايرة الاحتمالات لبيانات غير متوازنة.',
        en: 'Proper PR-AUC, Precision@K, and calibration evaluation on imbalanced classes.',
      },
      {
        ar: 'توثيق أمني صريح لمخاطر تنفيذ الشيفرة العشوائية في pickle واختيار بديل آمن.',
        en: 'Explicit security mitigation for pickle arbitrary-code-execution risks.',
      },
    ],
    reflectionQuestions: [
      {
        ar: 'لماذا يمكن لـ ROC-AUC أن يبدو ممتازاً (0.94) على بيانات غير متوازنة بينما يعاني فريق التشغيل من كثرة الإنذارات الكاذبة؟',
        en: 'Why can ROC-AUC look stellar (0.94) on imbalanced data while ops suffers excessive false alarms?',
      },
      {
        ar: 'ما الفرق الجوهري بين تسلسل الأوزان بـ safetensors أو ONNX وبين تحميل ملف pickle؟',
        en: 'What is the fundamental security difference between loading safetensors/ONNX vs pickle?',
      },
    ],
  },

  {
    id: 'proj-aib202-pytorch-classifier',
    slug: 'pytorch-cnn-transfer-classifier',
    courseCode: 'AIB-202',
    qualityStatus: 'published',
    title: {
      ar: 'مشروع AIB-202: مصنّف تعلّم عميق بـ PyTorch (Autograd + حلقة تدريب + Transfer Learning)',
      en: 'AIB-202 Project: Production-Grade PyTorch Classifier (Autograd + AMP + Transfer Learning)',
    },
    summary: {
      ar: 'بناء خط تدريب PyTorch نظيف يبدأ باختبار مصغّر للانتشار العكسي، ثم يدرب نموذجاً عصبياً باستخدام Dataset/DataLoader و AdamW + Cosine Schedule و torch.amp وحفظ الأوزان بصيغة safetensors.',
      en: 'Build a disciplined PyTorch training pipeline starting with a micro-autograd check, progressing to Dataset/DataLoader, AdamW + Cosine schedule, bf16/fp16 AMP, and safetensors checkpointing.',
    },
    scenario: {
      ar: 'تحتاج لبناء مصنّف صور/نصوص سريع وموثوق بدقة عالية على بطاقة GPU واحدة (12GB VRAM) دون نسيان zero_grad() أو تعطل التقييم بسبب بقاء BatchNorm/Dropout في وضع train().',
      en: 'You must train a reliable neural classifier on a single 12GB GPU without silent gradient accumulation bugs, OOM crashes, or train()/eval() mode mismatches.',
    },
    expectedOutcome: {
      ar: 'حزمة PyTorch معيارية تتضمن فحص Overfit على دفعة واحدة، حلقة تدريب/تحقق نظيفة بـ torch.inference_mode()، جدولة تعلم AdamW + Cosine، وحفظ نقاط التفتيش بـ safetensors.',
      en: 'A modular PyTorch training repo with a 1-batch overfit sanity check, torch.inference_mode() eval loop, AdamW + Cosine LR, and safetensors checkpoints.',
    },
    verifiedSource: true,
    prerequisites: ['AIB-201', 'AIB-202'],
    references: [
      {
        title: { ar: 'توثيق PyTorch الرسمي: Autograd', en: 'PyTorch Official Docs: Autograd Mechanics' },
        url: 'https://pytorch.org/docs/stable/notes/autograd.html',
        publisher: 'PyTorch Foundation',
      },
      {
        title: { ar: 'توثيق PyTorch: الدقة المختلطة torch.amp', en: 'PyTorch Docs: Automatic Mixed Precision' },
        url: 'https://pytorch.org/docs/stable/amp.html',
        publisher: 'PyTorch Foundation',
      },
      {
        title: { ar: 'توثيق Hugging Face safetensors', en: 'Hugging Face safetensors Docs' },
        url: 'https://huggingface.co/docs/safetensors/index',
        publisher: 'Hugging Face',
      },
    ],
    milestones: [
      {
        id: 'ms-202-1',
        title: {
          ar: '١. محرك Autograd + وحدة nn.Module + اختبار Overfit لدفعة واحدة',
          en: '1. Autograd Sanity Check + nn.Module + Single-Batch Overfit Test',
        },
        description: {
          ar: 'التحقق من تدرجات Autograd، ضبط ترتيب zero_grad -> forward -> loss -> backward -> step، وإثبات قدرة الشبكة على خفض خسارة دفعة واحدة إلى ~0.',
          en: 'Verify autograd gradients, enforce zero_grad -> forward -> loss -> backward -> step order, and prove the model can overfit a single batch to ~0 loss.',
        },
        linkedLessonSlug: 'aib-202-autograd-tensors-nn-module',
        acceptanceCriteria: [
          {
            ar: 'استدعاء optimizer.zero_grad(set_to_none=True) قبل كل خطوة تحديث وتفعيل model.eval() + torch.inference_mode() في التقييم.',
            en: 'Calls optimizer.zero_grad(set_to_none=True) each step and model.eval() + torch.inference_mode() during eval.',
          },
          {
            ar: 'اختبار آلي يؤكد أبعاد الموترات (B, ...) وعدم حدوث تسرب رسم بياني (detached metrics).',
            en: 'Automated test validating tensor shapes and detached scalar logging (loss.item()).',
          },
        ],
        deliverables: [
          {
            ar: 'وحدة dl/train_loop.py مع حلقة تدريب وتحقق مفصولة بوضوح.',
            en: 'dl/train_loop.py with cleanly separated train_epoch and eval_epoch functions.',
          },
          {
            ar: 'سجل اختبار single-batch overfit يثبت هبوط الخسارة بشكل رتيب.',
            en: 'Single-batch overfit test log proving monotonic loss drop.',
          },
        ],
      },
      {
        id: 'ms-202-2',
        title: {
          ar: '٢. تحسين التدريب بـ AdamW + AMP (bf16) + Transfer Learning + safetensors',
          en: '2. AdamW + Cosine LR, Mixed Precision (AMP), Transfer Learning & safetensors',
        },
        description: {
          ar: 'تفعيل تجميد ثم فك تجميد الطبقات في Transfer Learning، تطبيق Gradient Clipping، وحفظ الأوزان بصيغة safetensors مع قياس استهلاك VRAM.',
          en: 'Apply staged backbone freeze/unfreeze transfer learning, gradient clipping, AMP mixed precision, and safetensors checkpointing with VRAM tracking.',
        },
        linkedLessonSlug: 'aib-202-adamw-norm-cnn-attention-transfer',
        acceptanceCriteria: [
          {
            ar: 'فصل weight decay عن أوزان LayerNorm/BatchNorm و bias في AdamW.',
            en: 'Excludes bias and normalization parameters from AdamW weight decay.',
          },
          {
            ar: 'حفظ وتحميل الأوزان عبر safetensors.torch.save_file/load_file بدون torch.load غير الآمن.',
            en: 'Saves and restores checkpoints via safetensors.torch without unsafe pickle torch.load.',
          },
        ],
        deliverables: [
          {
            ar: 'وحدة dl/transfer_train.py بجدولة CosineAnnealingLR و clip_grad_norm_.',
            en: 'dl/transfer_train.py with CosineAnnealingLR and clip_grad_norm_.',
          },
          {
            ar: 'تقرير مقارنة VRAM والزمن بين fp32 و bf16/fp16 AMP.',
            en: 'VRAM and throughput benchmark comparing fp32 vs bf16/fp16 AMP.',
          },
        ],
      },
    ],
    rubric: [
      {
        ar: 'صحة دورة التدريب والتقييم (zero_grad, train/eval, inference_mode, loss.item).',
        en: 'Exact PyTorch train/eval discipline (zero_grad, train/eval, inference_mode, loss.item).',
      },
      {
        ar: 'استخدام AdamW و Gradient Clipping و AMP لثبات التدرجات وكفاءة الذاكرة.',
        en: 'Proper AdamW decay groups, gradient clipping, and AMP stability.',
      },
      {
        ar: 'تصدير الأوزان بـ safetensors مع اختبار إعادة تحميل حتمي.',
        en: 'Safe safetensors checkpointing verified by deterministic reload test.',
      },
    ],
    reflectionQuestions: [
      {
        ar: 'ماذا يحدث عملياً إذا نسيت استدعاء model.eval() قبل قياس دقة نموذج يحتوي على Dropout و BatchNorm؟',
        en: 'What concretely goes wrong if you forget model.eval() before scoring a model with Dropout and BatchNorm?',
      },
      {
        ar: 'لماذا يُعد تخزين loss مباشرة في قائمة (losses.append(loss)) سبباً شهيراً لنفاد الذاكرة OOM في PyTorch؟',
        en: 'Why does appending the raw loss tensor (losses.append(loss)) cause classic PyTorch OOM memory leaks?',
      },
    ],
  },

  {
    id: 'proj-aib203-minigpt-lora',
    slug: 'arabic-minigpt-arabert-lora-studio',
    courseCode: 'AIB-203',
    qualityStatus: 'published',
    title: {
      ar: 'مشروع AIB-203: تشريح Mini-GPT وقياس خصوبة التقطيع العربي وضبط AraBERT/LoRA',
      en: 'AIB-203 Project: Mini-GPT Causal Attention, Arabic Tokenizer Fertility & AraBERT/LoRA Tuning',
    },
    summary: {
      ar: 'بناء كتلة Transformer سببية مصغّرة (Pre-Norm + Causal Mask)، قياس خصوبة التقطيع BPE على النصوص العربية مقابل الإنجليزية، وحساب ميزانية KV Cache قبل تطبيق ضبط LoRA/QLoRA.',
      en: 'Implement a Pre-Norm Causal Transformer block (Mini-GPT), benchmark Arabic vs English BPE tokenizer fertility, calculate KV Cache VRAM budgets, and configure a LoRA/QLoRA fine-tuning run.',
    },
    scenario: {
      ar: 'قبل اعتماد نموذج لغوي لخدمة عملاء عربية، اكتشفت أن الفاتورة وتأخير التوليد أعلى بـ 3 أضعاف المتوقع! عليك تشخيص خصوبة التقطيع (Fertility)، حجم KV Cache، ومقارنة Fine-Tuning كامل مقابل LoRA.',
      en: 'Before shipping an Arabic support LLM, latency and token cost spike 3x above forecast. You must audit BPE tokenizer fertility, compute KV Cache memory growth, and design a LoRA/QLoRA adaptation plan.',
    },
    expectedOutcome: {
      ar: 'مستودع هندسي يحتوي تنفيذ Causal Self-Attention باختبار قناع سببي، أداة مقارنة Tokenizer Fertility عربية/إنجليزية، حاسبة KV Cache، وإعداد LoRA/AraBERT موثق.',
      en: 'An engineering repo with unit-tested Causal Self-Attention, an Arabic/English tokenizer fertility benchmark, a KV Cache calculator, and a documented AraBERT/LoRA configuration.',
    },
    verifiedSource: true,
    prerequisites: ['AIB-202', 'AIB-203'],
    references: [
      {
        title: { ar: 'ورقة Attention Is All You Need (Vaswani et al.)', en: 'Attention Is All You Need (Vaswani et al.)' },
        url: 'https://arxiv.org/abs/1706.03762',
        publisher: 'arXiv',
      },
      {
        title: { ar: 'ورقة LoRA: Low-Rank Adaptation of LLMs', en: 'LoRA: Low-Rank Adaptation of Large Language Models' },
        url: 'https://arxiv.org/abs/2106.09685',
        publisher: 'arXiv',
      },
      {
        title: { ar: 'توثيق Hugging Face PEFT (LoRA / QLoRA)', en: 'Hugging Face PEFT Documentation' },
        url: 'https://huggingface.co/docs/peft/index',
        publisher: 'Hugging Face',
      },
    ],
    milestones: [
      {
        id: 'ms-203-1',
        title: {
          ar: '١. قياس خصوبة BPE للعربية + كتلة Causal Self-Attention (Mini-GPT)',
          en: '1. Arabic BPE Fertility Audit + Pre-Norm Causal Self-Attention Block',
        },
        description: {
          ar: 'قياس نسبة tokens/word بين العربية والإنجليزية، وبناء قناع سببي (torch.tril) يثبت أن التوكن t لا يطّلع أبداً على t+1.',
          en: 'Benchmark Arabic vs English tokens-per-word fertility and build a causal mask (torch.tril) with unit tests proving token t never attends to t+1.',
        },
        linkedLessonSlug: 'aib-203-bpe-causal-attention-minigpt',
        acceptanceCriteria: [
          {
            ar: 'اختبار وحدة يغيّر التوكن الأخير في التسلسل ويثبت أن مخرجات التوكنات السابقة لا تتغير إطلاقاً.',
            en: 'Unit test mutating future token t+1 and asserting logits at position t remain bit-for-bit invariant.',
          },
          {
            ar: 'جدول مقارنة لخصوبة التقطيع (Fertility) على 10 جمل عربية (فصحى ولهجات) مقابل ترجمتها الإنجليزية.',
            en: 'Fertility comparison table across 10 MSA/dialectal Arabic vs English sentence pairs.',
          },
        ],
        deliverables: [
          {
            ar: 'وحدة llm/causal_block.py تتضمن Pre-Norm Multi-Head Causal Attention.',
            en: 'llm/causal_block.py implementing Pre-Norm Multi-Head Causal Attention.',
          },
          {
            ar: 'تقرير benchmarks/arabic_fertility.md يوضح الأثر على التكلفة ونافذة السياق.',
            en: 'benchmarks/arabic_fertility.md detailing cost and context-window impact.',
          },
        ],
      },
      {
        id: 'ms-203-2',
        title: {
          ar: '٢. حاسبة ذاكرة KV Cache + إعداد ضبط AraBERT / LoRA (PEFT)',
          en: '2. KV Cache Memory Calculator + AraBERT / LoRA (PEFT) Tuning Plan',
        },
        description: {
          ar: 'حساب استهلاك KV Cache لعدة أطوال سياق وتزامن (Concurrency)، وإعداد تهيئة LoRA (r, alpha, target_modules) أو AraBERT لتصنيف نصوص عربية مع مقارنة المعاملات القابلة للتدريب.',
          en: 'Compute KV Cache VRAM across context lengths & batch concurrency, and configure a PEFT LoRA / AraBERT fine-tuning setup comparing trainable parameter counts.',
        },
        linkedLessonSlug: 'aib-203-posttraining-kvcache-lora-eval',
        acceptanceCriteria: [
          {
            ar: 'حاسبة KV Cache تراعي GQA (n_kv_heads) ودقة التكميم (bf16/fp8) وتتحقق من حد VRAM.',
            en: 'KV Cache calculator accounts for GQA (n_kv_heads), dtype bytes, and batch/context scaling.',
          },
          {
            ar: 'تحديد واضح لـ r و lora_alpha و target_modules (q_proj, v_proj...) مع نسبة المعاملات المدرَّبة < 2%.',
            en: 'Explicit LoRA r, alpha, and target_modules yielding <2% trainable parameters.',
          },
        ],
        deliverables: [
          {
            ar: 'وحدة llm/kv_budget.py لحساب ميزانية VRAM للأوزان + KV Cache.',
            en: 'llm/kv_budget.py estimating weights + KV Cache VRAM budgets.',
          },
          {
            ar: 'ملف configs/lora_arabic.yaml + تقرير تقييم قبل وبعد الضبط الدقيق.',
            en: 'configs/lora_arabic.yaml + before/after fine-tuning evaluation summary.',
          },
        ],
      },
    ],
    rubric: [
      {
        ar: 'تنفيذ دقيق للقناع السببي (Causal Mask) مدعوم باختبار عدم تسرب المستقبل.',
        en: 'Exact causal mask implementation backed by future-leakage invariance test.',
      },
      {
        ar: 'تحليل عملي لخصوبة التقطيع العربية وربطها بزمن الاستجابة والتكلفة الفعلية.',
        en: 'Quantitative Arabic tokenizer fertility audit linked to latency and token cost.',
      },
      {
        ar: 'معادلة KV Cache دقيقة وتصميم LoRA/QLoRA واقعي لميزانية VRAM محدودة.',
        en: 'Accurate KV Cache VRAM formula and realistic LoRA/QLoRA parameter budget.',
      },
    ],
    reflectionQuestions: [
      {
        ar: 'كيف يضاعف ارتفاع خصوبة التقطيع العربي (مثلاً 3.5 توكن/كلمة) من ضغط KV Cache واستهلاك نافذة السياق في الوقت نفسه؟',
        en: 'How does high Arabic tokenizer fertility (e.g., 3.5 tokens/word) simultaneously inflate KV Cache pressure and shrink effective context length?',
      },
      {
        ar: 'متى تختار نموذج Encoder متخصص مثل AraBERT ومتى تختار Decoder LLM مضبوطاً بـ LoRA؟',
        en: 'When do you choose a specialized encoder like AraBERT versus a LoRA-tuned decoder LLM?',
      },
    ],
  },
];
