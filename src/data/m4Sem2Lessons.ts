import { Lesson } from '../types/academy';

/**
 * M4 Wave 1 & Wave 2 (First Half):
 * - AIB-111: Probability & Statistics for AI (2 lessons)
 * - AIB-120: Data Engineering & Arabic Text Prep (2 lessons)
 * - AIB-201: Machine Learning Engineering (2 lessons)
 */
export const M4_SEM2_LESSONS: Record<string, Lesson> = {
  // =========================================================================
  // AIB-111: Probability & Statistics for AI
  // =========================================================================
  'aib-111-bayes-mle-cross-entropy': {
    schemaVersion: 3,
    id: 'lesson-aib-111-1',
    slug: 'aib-111-bayes-mle-cross-entropy',
    courseCode: 'AIB-111',
    courseSlug: 'probability-statistics',
    qualityStatus: 'published',
    tier: 'core',
    environmentScope: 'mixed',
    title: {
      ar: 'مبرهنة بايز، تقدير الأرجحية العظمى MLE، واشتقاق Cross-Entropy',
      en: 'Bayes Theorem, MLE/MAP & Deriving MSE and Cross-Entropy Losses',
    },
    subtitle: {
      ar: 'لماذا تفشل التنبيهات عند إهمال معدل الأساس، وكيف تُشتق دوال خسارة الشبكات العصبية والتنظيم مباشرة من الاحتمالات.',
      en: 'Why production detectors fail without base rates, and how neural loss functions and L1/L2 regularizers emerge directly from MLE and MAP.',
    },
    estimatedMinutes: 24,
    verifiedSource: true,
    sourceRef: {
      ar: 'AIB-111 • المنهج المعتمد — بايز، التوزيعات، MLE/MAP، وخسارة Cross-Entropy',
      en: 'AIB-111 • Official Curriculum — Bayes, Distributions, MLE/MAP & Cross-Entropy',
    },
    references: [
      {
        title: { ar: 'مراجعة ستانفورد CS229 للاحتمالات', en: 'Stanford CS229 Probability Review' },
        url: 'https://cs229.stanford.edu/section/cs229-prob.pdf',
        publisher: 'Stanford University',
      },
      {
        title: { ar: 'توثيق PyTorch: nn.CrossEntropyLoss', en: 'PyTorch Docs: nn.CrossEntropyLoss' },
        url: 'https://pytorch.org/docs/stable/generated/torch.nn.CrossEntropyLoss.html',
        publisher: 'PyTorch Foundation',
      },
    ],
    nextLessonSlug: 'aib-111-softmax-kl-perplexity-ci',
    blocks: [
      {
        id: 'b111-1-outcome',
        type: 'outcome',
        title: { ar: 'مخرجات التعلم لهذا الدرس', en: 'Lesson Learning Outcomes' },
        items: [
          {
            ar: 'تطبيق مبرهنة بايز لتحديث الاحتمالات وتجنب مغالطة معدل الأساس (Base-Rate Fallacy) في كواشف الاحتيال والهلوسة.',
            en: 'Apply Bayes theorem to compute calibrated posteriors and avoid the base-rate fallacy in fraud and hallucination monitors.',
          },
          {
            ar: 'ربط تقدير الأرجحية العظمى (MLE) مباشرةً بخسارة MSE (ضوضاء غاوسية) وخسارة Cross-Entropy (توزيع فئوي/توكنات).',
            en: 'Derive MSE (Gaussian noise) and Cross-Entropy (Categorical/Next-Token) losses directly from Maximum Likelihood Estimation (MLE).',
          },
          {
            ar: 'فهم MAP وكيف ينتج تنظيم L2 (Weight Decay) من توزيع مسبق غاوسي وتنظيم L1 من توزيع لابلاسي.',
            en: 'Understand how MAP priors yield L2 Weight Decay (Gaussian prior) and L1 Sparsity (Laplace prior).',
          },
        ],
      },
      {
        id: 'b111-1-text',
        type: 'text',
        title: { ar: 'من عدم اليقين إلى دوال الخسارة في الذكاء الاصطناعي', en: 'From Uncertainty to AI Loss Functions' },
        body: {
          ar: 'كل نموذج ذكاء اصطناعي حديث — من مصنّف Naive Bayes البسيط حتى نموذج لغوي بمليارات المعاملات — هو في جوهره مُقدّر لتوزيع احتمالي P(y | x; θ). عندما ندرّب النموذج بتقليل Cross-Entropy، فإننا عملياً نعظّم لوغاريتم احتمالية البيانات الحقيقية (MLE). وعندما نضيف Weight Decay (L2) فإننا نطبّق تقدير MAP الذي يفضّل الأوزان الصغيرة لتجنب التخصيص المفرط.',
          en: 'Every modern AI model — from a Naive Bayes spam filter to a multi-billion parameter LLM — estimates a conditional probability distribution P(y | x; θ). Minimizing Cross-Entropy is mathematically identical to maximizing data log-likelihood (MLE), and adding L2 Weight Decay is equivalent to MAP estimation with a zero-mean Gaussian prior on weights.',
        },
      },
      {
        id: 'b111-1-trace',
        type: 'code_trace',
        title: { ar: 'تتبّع حساب بايز وخسارة Cross-Entropy المستقرة عددياً', en: 'Code Trace: Bayes Posterior & Stable Cross-Entropy' },
        codeTraceConfig: {
          language: 'python',
          steps: [
            {
              code: 'prior = 0.01; tpr = 0.95; fpr = 0.05',
              explanation: {
                ar: 'معدل الأساس للهلوسة النادرة 1% فقط، مع كاشف حساسيته 95% وإنذارات كاذبة 5%.',
                en: 'Rare hallucination base rate is 1%, with 95% sensitivity and 5% false-positive rate.',
              },
              stateTag: 'prior=0.01',
            },
            {
              code: 'posterior = (tpr * prior) / (tpr * prior + fpr * (1 - prior))',
              explanation: {
                ar: 'النتيجة 0.161 (16.1% فقط!) لأن 5% من الـ 99% السليمة تُنتج إنذارات كاذبة تفوق الحالات الحقيقية بـ 5 أضعاف.',
                en: 'Yields 0.161 (~16.1% precision!) because 5% false alarms on 99% clean traffic swamp rare positives.',
              },
              stateTag: 'posterior=0.161',
            },
            {
              code: 'shifted = logits - np.max(logits)',
              explanation: {
                ar: 'طرح أكبر logit قبل exp() يمنع overflow (طفح float64) ويحافظ على النتيجة الرياضية دون أي تغيير.',
                en: 'Subtracting max(logits) before exp() prevents float overflow while keeping Softmax mathematically exact.',
              },
              stateTag: 'log-sum-exp guard',
            },
            {
              code: 'log_probs = shifted - np.log(np.sum(np.exp(shifted)))',
              explanation: {
                ar: 'حساب log_softmax مباشرة أكثر استقراراً عددياً من log(softmax(x)) خاصة عند الاحتمالات القريبة من الصفر.',
                en: 'Computing log_softmax directly avoids log(0) underflow compared to taking log(softmax(x)).',
              },
              stateTag: 'stable NLL',
            },
            {
              code: 'ce_loss = -log_probs[gold_token_id]',
              explanation: {
                ar: 'خسارة Cross-Entropy تساوي سالب لوغاريتم احتمال التوكن الصحيح؛ إذا كان الاحتمال 0.99 فالخسارة ≈ 0.01، وإذا كان 0.01 تقفز الخسارة إلى 4.6!',
                en: 'Cross-Entropy is -log P(gold): probability 0.99 gives loss ~0.01, while confident wrongness (0.01) spikes loss to 4.6!',
              },
              stateTag: 'MLE == min CE',
            },
          ],
          summary: {
            ar: 'معادلتا بايز و Log-Sum-Exp هما الأساس الرياضي لتقييم الكواشف وتدريب النماذج دون NaN.',
            en: 'Bayes theorem and numerically stable log-sum-exp underpin reliable detector evaluation and NaN-free neural training.',
          },
        },
      },
      {
        id: 'b111-1-pred',
        type: 'prediction',
        title: { ar: 'توقّع السلوك: أثر الثقة المفرطة الخاطئة على الخسارة', en: 'Predict Output: Overconfident Wrongness Penalty' },
        predictionConfig: {
          prompt: {
            ar: 'توقّع مصنّفان الفئة الصحيحة باحتمالين مختلفين: النموذج A أعطى الفئة الصحيحة احتمال 0.50 (متردد)، والنموذج B أعطاها 0.01 (واثق بخطئه). كيف تقارن خسارة Cross-Entropy (-ln p)؟',
            en: 'Two classifiers score the true label differently: Model A assigns p = 0.50 (uncertain), Model B assigns p = 0.01 (confidently wrong). How do their Cross-Entropy losses (-ln p) compare?',
          },
          snippet: 'loss_A = -math.log(0.50)\nloss_B = -math.log(0.01)',
          options: [
            { ar: 'loss_A ≈ 0.69 بينما تقفز loss_B ≈ 4.61 (عقوبة أشد بأكثر من 6.6 أضعاف للثقة الخاطئة)', en: 'loss_A ≈ 0.69 while loss_B ≈ 4.61 (>6.6x harsher penalty for confident wrongness)' },
            { ar: 'loss_A و loss_B متساويتان لأن كليهما أخطأ في التصنيف', en: 'loss_A and loss_B are equal because both misclassified the example' },
            { ar: 'loss_A أكبر من loss_B لأن 0.50 أكبر من 0.01', en: 'loss_A is larger than loss_B because 0.50 > 0.01' },
          ],
          correctIndex: 0,
          hint: {
            ar: 'تذكّر أن اللوغاريتم الطبيعي يقترب من −∞ كلما اقترب p من الصفر، لذا فإن −ln(p) ينفجر عند p → 0.',
            en: 'Recall ln(p) approaches -infinity as p -> 0, so -ln(p) penalizes confident errors sharply.',
          },
          explanation: {
            ar: 'Cross-Entropy مقياس تقييم سليم (Proper Scoring Rule): يُكافئ المعايرة الصادقة ويعاقب النموذج بشدة عندما يكون واثقاً من إجابة خاطئة.',
            en: 'Cross-Entropy is a strictly proper scoring rule: it rewards honest uncertainty and heavily penalizes overconfident mistakes.',
          },
        },
      },
      {
        id: 'b111-1-quiz-1',
        type: 'quiz',
        title: { ar: 'تحقق فهم ١: مغالطة معدل الأساس في كاشف الهلوسة', en: 'Checkpoint 1: Base-Rate Fallacy in Hallucination Monitoring' },
        quizQuestionId: 'q-aib111-bayes-base-rate',
      },
      {
        id: 'b111-1-quiz-2',
        type: 'matching',
        title: { ar: 'تحقق فهم ٢: مطابقة MLE/MAP بدوال الخسارة والتنظيم', en: 'Checkpoint 2: Matching MLE/MAP to ML Losses & Regularizers' },
        quizQuestionId: 'q-aib111-mle-loss-mapping',
      },
      {
        id: 'b111-1-project',
        type: 'project_link',
        title: { ar: 'ربط المشروع: محرك بايز وخسارة Cross-Entropy', en: 'Project Link: Bayes & Cross-Entropy Engine' },
        projectLinkConfig: {
          projectSlug: 'stat-model-bootstrap-ci',
          milestoneId: 'ms-111-1',
          rationale: {
            ar: 'طبّق دالة stable_softmax و cross_entropy_loss واختبر أثر معدل الأساس في المرحلة الأولى من مشروع AIB-111.',
            en: 'Implement stable_softmax and cross_entropy_loss and verify base-rate effects in Milestone 1 of the AIB-111 project.',
          },
        },
      },
      {
        id: 'b111-1-source',
        type: 'source',
        title: { ar: 'المصادر الأولية المعتمدة', en: 'Verified Primary References' },
        body: {
          ar: 'مبني على مراجعة الاحتمالات لستانفورد CS229 وتوثيق PyTorch الرسمي لدوال الخسارة وتوافق AIB-111 في المنهج المعتمد.',
          en: 'Grounded in Stanford CS229 Probability Review, official PyTorch CrossEntropyLoss docs, and the official AIB-111 syllabus.',
        },
      },
    ],
  },

  'aib-111-softmax-kl-perplexity-ci': {
    schemaVersion: 3,
    id: 'lesson-aib-111-2',
    slug: 'aib-111-softmax-kl-perplexity-ci',
    courseCode: 'AIB-111',
    courseSlug: 'probability-statistics',
    qualityStatus: 'published',
    tier: 'core',
    environmentScope: 'mixed',
    title: {
      ar: 'حرارة Softmax، تباعد KL، حيرة اللغة Perplexity، وفترات الثقة Bootstrap',
      en: 'Softmax Temperature, KL Divergence, Perplexity & Bootstrap Confidence Intervals',
    },
    subtitle: {
      ar: 'كيف نتحكم بعشوائية توليد النماذج اللغوية، نقيس المسافة بين التوزيعات، ونثبت تفوق نموذج إحصائياً عبر Bootstrap.',
      en: 'Control LLM sampling entropy via temperature, measure distribution shifts with KL/Perplexity, and prove model improvements with Paired Bootstrap CIs.',
    },
    estimatedMinutes: 25,
    verifiedSource: true,
    sourceRef: {
      ar: 'AIB-111 • المنهج المعتمد — Softmax Temperature، KL Divergence، Perplexity، و Bootstrap CI',
      en: 'AIB-111 • Official Curriculum — Softmax Temperature, KL Divergence, Perplexity & Bootstrap CI',
    },
    references: [
      {
        title: { ar: 'توثيق Hugging Face: استراتيجيات التوليد', en: 'Hugging Face Docs: Generation Strategies' },
        url: 'https://huggingface.co/docs/transformers/generation_strategies',
        publisher: 'Hugging Face',
      },
      {
        title: { ar: 'توثيق SciPy: scipy.stats.bootstrap', en: 'SciPy Docs: scipy.stats.bootstrap' },
        url: 'https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.bootstrap.html',
        publisher: 'SciPy',
      },
    ],
    nextLabSlug: 'python-sandbox',
    blocks: [
      {
        id: 'b111-2-outcome',
        type: 'outcome',
        title: { ar: 'مخرجات التعلم لهذا الدرس', en: 'Lesson Learning Outcomes' },
        items: [
          {
            ar: 'التنبؤ بأثر تغيير معامل Temperature على حدة توزيع Softmax وإنتروبيا التوليد.',
            en: 'Predict how Softmax Temperature shifts distribution sharpness and Shannon entropy during LLM decoding.',
          },
          {
            ar: 'تفسير KL Divergence (عدم التماثل ودوره في RLHF/التقطير) وحدود مقارنة Perplexity عبر Tokenizers مختلفة.',
            en: 'Interpret KL Divergence (asymmetry in RLHF/distillation) and why raw Perplexity cannot compare different tokenizers.',
          },
          {
            ar: 'تطبيق Paired Bootstrap CI لتقرير ما إذا كان تفوق نموذج على آخر حقيقياً أم ضوضاء عينة.',
            en: 'Use Paired Bootstrap Confidence Intervals to distinguish genuine model gains from sampling noise.',
          },
        ],
      },
      {
        id: 'b111-2-text',
        type: 'text',
        title: { ar: 'إنتروبيا التوليد وتباعد التوزيعات واختبار الدلالة', en: 'Decoding Entropy, Divergence & Statistical Significance' },
        body: {
          ar: 'أثناء توليد النص، تُقسَم logits على الحرارة T قبل Softmax: قيمة T < 1 تشدّ التوزيع نحو التوكن الأكثر ترجيحاً (دقة أعلى للبرمجة والـ JSON)، بينما T > 1 تسطّحه لزيادة الإبداع وخطر الهلوسة. وعند تقييم نموذجين، لا يكفي أن يكون المتوسط أعلى بـ 1% على 200 سؤال؛ بل نستخدم Paired Bootstrap لإعادة سحب الفروق 10,000 مرة وحساب فترة ثقة 95% للفرق (Delta CI). إذا احتوت الفترة على الصفر، فالتفوق غير مثبت إحصائياً.',
          en: 'During LLM decoding, logits are scaled by 1/T before Softmax: T < 1 sharpens probability mass for deterministic code/JSON, while T > 1 increases diversity and hallucination risk. When comparing two models on a finite test set, raw mean deltas mislead — Paired Bootstrap resamples per-item deltas 10,000 times to build a 95% CI; if 0 lies inside the interval, the improvement is not yet statistically established.',
        },
      },
      {
        id: 'b111-2-trace',
        type: 'code_trace',
        title: { ar: 'تتبّع Paired Bootstrap CI وحساب Perplexity', en: 'Code Trace: Paired Bootstrap CI & Perplexity' },
        codeTraceConfig: {
          language: 'python',
          steps: [
            {
              code: 'rng = np.random.default_rng(42)',
              explanation: {
                ar: 'بذرة عشوائية ثابتة تضمن حصول كل عضو في الفريق على نفس فترة الثقة بالضبط.',
                en: 'Fixed RNG seed guarantees bit-for-bit reproducible intervals across teammates and CI.',
              },
              stateTag: 'seed=42',
            },
            {
              code: 'deltas = scores_b - scores_a  # shape (N,)',
              explanation: {
                ar: 'الاقتران على نفس الأسئلة (Paired) يلغي التباين الناتج عن صعوبة الأسئلة ويعطي قوة إحصائية أعلى.',
                en: 'Pairing on identical test items cancels question-difficulty variance for sharper intervals.',
              },
              stateTag: 'paired deltas',
            },
            {
              code: 'idx = rng.integers(0, len(deltas), size=(10000, len(deltas)))',
              explanation: {
                ar: 'إعادة السحب مع الإرجاع (Resampling with replacement) لـ 10,000 عينة افتراضية دون افتراض توزيع غاوسي.',
                en: 'Draws 10,000 resamples with replacement without assuming Gaussian score distributions.',
              },
              stateTag: '10k resamples',
            },
            {
              code: 'lo, hi = np.percentile(deltas[idx].mean(axis=1), [2.5, 97.5])',
              explanation: {
                ar: 'إذا كانت lo > 0 فالنموذج B يتفوق بثقة 95%؛ أما إذا عبرت الفترة الصفر (مثل [-0.01, +0.03]) فلا دلالة كافية.',
                en: 'If lo > 0, Model B wins at 95% confidence; if the CI crosses 0 (e.g., [-0.01, +0.03]), evidence is inconclusive.',
              },
              stateTag: '95% delta CI',
            },
          ],
          summary: {
            ar: 'Paired Bootstrap أداة سريعة وخالية من الافتراضات التوزيعية لحسم قرارات ترقية النماذج في الإنتاج.',
            en: 'Paired Bootstrap is a fast, distribution-free statistical gate for deciding model promotions.',
          },
        },
      },
      {
        id: 'b111-2-misconceptions',
        type: 'misconceptions',
        title: { ar: 'أخطاء إحصائية شائعة في تقييم نماذج AI', en: 'Common Statistical Pitfalls in AI Evals' },
        misconceptions: [
          {
            mistake: {
              ar: 'مقارنة Perplexity لنموذج بمُقطّع عربي (مفردات 128K) مع نموذج بمُقطّع آخر (مفردات 32K) مباشرة.',
              en: 'Comparing token-level Perplexity directly across models with different tokenizers (32K vs 128K vocab).',
            },
            correction: {
              ar: 'التوكنات الأطول ترفع صعوبة التنبؤ لكل توكن، لذا تُستخدم وحدة Bits-Per-Byte (BPB) للمقارنة العادلة بين المُقطّعات المختلفة.',
              en: 'Longer subwords inflate per-token perplexity; always normalize to Bits-Per-Byte (BPB) across tokenizers.',
            },
          },
          {
            mistake: {
              ar: 'افتراض أن KL(P || Q) مسافة متماثلة مثل المسافة الإقليدية.',
              en: 'Assuming KL(P || Q) is symmetric like Euclidean distance.',
            },
            correction: {
              ar: 'KL غير متماثل: Forward KL يُجبر النموذج على تغطية كل القمم (mode-covering) بينما Reverse KL يركّز على قمة واحدة (mode-seeking) وهذا يغيّر سلوك التقطير و RLHF.',
              en: 'KL is asymmetric: Forward KL is mode-covering while Reverse KL is mode-seeking, profoundly shaping distillation and RLHF.',
            },
          },
        ],
      },
      {
        id: 'b111-2-quiz-1',
        type: 'quiz',
        title: { ar: 'تحقق فهم ١: أثر حرارة Softmax على التوزيع والإنتروبيا', en: 'Checkpoint 1: Softmax Temperature & Entropy' },
        quizQuestionId: 'q-aib111-softmax-temperature',
      },
      {
        id: 'b111-2-quiz-2',
        type: 'quiz',
        title: { ar: 'تحقق فهم ٢: Perplexity و KL و Paired Bootstrap', en: 'Checkpoint 2: Perplexity, KL & Paired Bootstrap' },
        quizQuestionId: 'q-aib111-perplexity-bootstrap',
      },
      {
        id: 'b111-2-project',
        type: 'project_link',
        title: { ar: 'ربط المشروع: حاسبة Perplexity و Bootstrap CI', en: 'Project Link: Perplexity & Bootstrap CI' },
        projectLinkConfig: {
          projectSlug: 'stat-model-bootstrap-ci',
          milestoneId: 'ms-111-2',
          rationale: {
            ar: 'نفّذ وحدة paired_bootstrap_ci وقارن إنتروبيا التوزيع عند T=0.2 و T=1.0 و T=1.8 لإتمام مشروع AIB-111.',
            en: 'Implement paired_bootstrap_ci and benchmark T=0.2/1.0/1.8 entropy to finish the AIB-111 project.',
          },
        },
      },
      {
        id: 'b111-2-reflection',
        type: 'reflection',
        title: { ar: 'تأمل هندسي', en: 'Engineering Reflection' },
        body: {
          ar: 'ما أقل عدد من أمثلة الاختبار الذي تراه كافياً قبل اعتماد ترقية نموذج في الإنتاج، وكيف يغيّر حجم العينة عرض فترة الثقة؟',
          en: 'How does evaluation sample size N affect the width of a Bootstrap confidence interval before promoting a model to production?',
        },
      },
    ],
  },

  // =========================================================================
  // AIB-120: Data Engineering & Arabic Text Preparation
  // =========================================================================
  'aib-120-numpy-pandas-parquet-sql': {
    schemaVersion: 3,
    id: 'lesson-aib-120-1',
    slug: 'aib-120-numpy-pandas-parquet-sql',
    courseCode: 'AIB-120',
    courseSlug: 'data-engineering',
    qualityStatus: 'published',
    tier: 'core',
    environmentScope: 'mixed',
    title: {
      ar: 'هندسة البيانات المتجهة بـ NumPy و Pandas، والتخزين العمودي Parquet و DVC',
      en: 'Vectorized NumPy/Pandas Pipelines, Columnar Parquet, SQL & DVC Reproducibility',
    },
    subtitle: {
      ar: 'تسريع معالجة ملايين السجلات بالتوجيه الشعاعي، الانتقال من CSV الهش إلى Apache Parquet، وإصدار البيانات بـ DVC.',
      en: 'Eliminate Python loop bottlenecks with vectorization, replace brittle CSVs with schema-enforced Apache Parquet, and version datasets cleanly with DVC.',
    },
    estimatedMinutes: 26,
    verifiedSource: true,
    sourceRef: {
      ar: 'AIB-120 • المنهج المعتمد — NumPy، Pandas، EDA، PostgreSQL، Parquet، و DVC',
      en: 'AIB-120 • Official Curriculum — NumPy, Pandas, EDA, PostgreSQL, Parquet & DVC',
    },
    references: [
      {
        title: { ar: 'توثيق Apache Parquet', en: 'Apache Parquet Documentation' },
        url: 'https://parquet.apache.org/docs/',
        publisher: 'Apache Software Foundation',
      },
      {
        title: { ar: 'توثيق Pandas: تحسين الأداء والتوجيه الشعاعي', en: 'Pandas Docs: Enhancing Performance' },
        url: 'https://pandas.pydata.org/docs/user_guide/enhancingperf.html',
        publisher: 'PyData',
      },
      {
        title: { ar: 'توثيق DVC لإدارة إصدارات البيانات', en: 'DVC Documentation' },
        url: 'https://dvc.org/doc',
        publisher: 'Iterative',
      },
    ],
    nextLessonSlug: 'aib-120-arabic-prep-anti-leakage',
    blocks: [
      {
        id: 'b120-1-outcome',
        type: 'outcome',
        title: { ar: 'مخرجات التعلم لهذا الدرس', en: 'Lesson Learning Outcomes' },
        items: [
          {
            ar: 'تحويل حلقات Python البطيئة (iterrows) إلى عمليات NumPy/Pandas متجهة أسرع بـ 50x–200x.',
            en: 'Replace slow Python row loops (iterrows) with vectorized NumPy/Pandas ops running 50x–200x faster.',
          },
          {
            ar: 'توضيح مزايا التخزين العمودي Apache Parquet (حفظ الأنواع، Projection Pushdown، الضغط) مقارنة بـ CSV.',
            en: 'Articulate why columnar Apache Parquet (embedded schema, projection pushdown, compression) outperforms CSV for AI datasets.',
          },
          {
            ar: 'بناء فحص جودة بيانات (EDA + Schema) وإصدار مجموعات البيانات عبر DVC دون تلويث Git بملفات ثنائية ضخمة.',
            en: 'Enforce automated schema/null checks and version large datasets with DVC without committing blobs to Git.',
          },
        ],
      },
      {
        id: 'b120-1-text',
        type: 'text',
        title: { ar: 'لماذا تفشل معظم مشاريع الذكاء الاصطناعي في طبقة البيانات؟', en: 'Why Most AI Failures Start in the Data Layer' },
        body: {
          ar: 'في أنظمة الإنتاج، يقضي مهندس الـ AI Backend أكثر من 60% من وقته في ضمان جودة البيانات وقابليتها للتكرار. ملفات CSV تفقد أنواع البيانات بصمت (مثل تحويل الأرقام الهاتفية أو المعرفات إلى float) وتجبرك على قراءة 100% من الأعمدة في كل مرة. بينما يخزّن Apache Parquet البيانات عمودياً مع مخطط صارم وضغط Snappy/Zstd، ويحافظ DVC على ربط كل إصدار نموذج بـ Hash دقيق للبيانات التي درّبته.',
          en: 'In production AI systems, broken schemas, silent null spikes, and untraceable dataset edits cause more outages than model math. CSV silently guesses types and forces full-row scans; Apache Parquet enforces typed columnar storage with projection pushdown and compression, while DVC binds every training run to an immutable dataset hash.',
        },
      },
      {
        id: 'b120-1-trace',
        type: 'code_trace',
        title: { ar: 'تتبّع خط معالجة متجه وتصدير Parquet مضغوط', en: 'Code Trace: Vectorized Transform & Parquet Export' },
        codeTraceConfig: {
          language: 'python',
          steps: [
            {
              code: 'df = pd.read_parquet("data/raw_tickets.parquet", columns=["id", "text", "label"])',
              explanation: {
                ar: 'ميزة Projection Pushdown تقرأ الأعمدة الثلاثة المطلوبة فقط وتقفز عن عشرات الأعمدة غير اللازمة.',
                en: 'Projection pushdown reads only the 3 requested columns and skips all other columns on disk.',
              },
              stateTag: 'columnar read',
            },
            {
              code: 'assert df["label"].notna().all(), "Null labels detected"',
              explanation: {
                ar: 'بوابة جودة مبكرة (Fail-Fast) توقف الخط فور اكتشاف تسميات مفقودة بدلاً من تسميم التدريب.',
                en: 'Fail-fast schema guard aborts early instead of letting NaN labels silently poison training.',
              },
              stateTag: 'schema guard',
            },
            {
              code: 'df["char_len"] = df["text"].str.len()',
              explanation: {
                ar: 'عملية متجهة عبر السلسلة كاملة بدلاً من حلقة Python البطيئة df.iterrows().',
                en: 'Vectorized string length computation avoiding slow Python-level df.iterrows() loops.',
              },
              stateTag: 'vectorized op',
            },
            {
              code: 'df.to_parquet("data/clean_v1.parquet", compression="zstd", index=False)',
              explanation: {
                ar: 'حفظ الشريحة النظيفة بضغط Zstd ومخطط صريح، ثم تتبّعها بـ dvc add data/clean_v1.parquet.',
                en: 'Persists schema-typed Zstd Parquet shard, ready to version via dvc add data/clean_v1.parquet.',
              },
              stateTag: 'zstd + DVC',
            },
          ],
          summary: {
            ar: 'القراءة العمودية + حراسة المخطط + التحويل المتجه + تتبّع DVC = خط بيانات قابل للتدقيق والإنتاج.',
            en: 'Columnar reads + fail-fast schema guards + vectorization + DVC hashing yield auditable pipelines.',
          },
        },
      },
      {
        id: 'b120-1-callout',
        type: 'callout',
        calloutTone: 'info',
        title: { ar: 'متى نستخدم PostgreSQL ومتى نستخدم Parquet؟', en: 'PostgreSQL vs Apache Parquet Rule of Thumb' },
        body: {
          ar: 'استخدم PostgreSQL (مع pgvector عند الحاجة) للمعاملات الحية والتحديثات المتزامنة والاستعلامات المفهرسة في خدمة FastAPI الخلفية؛ وصدّر لقطات التدريب التحليلية إلى Apache Parquet (و DuckDB للاستعلام السريع) لضمان سرعة القراءة التسلسلية وقابلية التكرار.',
          en: 'Use PostgreSQL (+ pgvector) for transactional live state, concurrent writes, and indexed API queries; export immutable training snapshots to Apache Parquet (queried via Pandas/PyArrow/DuckDB) for reproducible high-throughput ML pipelines.',
        },
      },
      {
        id: 'b120-1-quiz-1',
        type: 'quiz',
        title: { ar: 'تحقق فهم ١: لماذا يتفوق Parquet على CSV؟', en: 'Checkpoint 1: Why Parquet Beats CSV' },
        quizQuestionId: 'q-aib120-parquet-vs-csv',
      },
      {
        id: 'b120-1-quiz-2',
        type: 'quiz',
        title: { ar: 'تحقق فهم ٢: التوجيه الشعاعي وإصدارات البيانات بـ DVC', en: 'Checkpoint 2: Vectorization & DVC Versioning' },
        quizQuestionId: 'q-aib120-vectorization-dvc',
      },
      {
        id: 'b120-1-project',
        type: 'project_link',
        title: { ar: 'ربط المشروع: خط استيعاب Parquet وفحص المخطط', en: 'Project Link: Vectorized Parquet ETL' },
        projectLinkConfig: {
          projectSlug: 'reproducible-parquet-arabic-etl',
          milestoneId: 'ms-120-1',
          rationale: {
            ar: 'ابنِ etl/ingest_parquet.py مع فحص القيم المفقودة وتقرير الجودة في المرحلة الأولى من مشروع AIB-120.',
            en: 'Build etl/ingest_parquet.py with automated null/schema checks and quality reporting in Milestone 1.',
          },
        },
      },
    ],
  },

  'aib-120-arabic-prep-anti-leakage': {
    schemaVersion: 3,
    id: 'lesson-aib-120-2',
    slug: 'aib-120-arabic-prep-anti-leakage',
    courseCode: 'AIB-120',
    courseSlug: 'data-engineering',
    qualityStatus: 'published',
    tier: 'core',
    environmentScope: 'mixed',
    title: {
      ar: 'تنظيف وتطبيع النصوص العربية بوعي صرفي ومنع تسرب البيانات (Anti-Leakage)',
      en: 'Morphology-Aware Arabic Text Preparation & Leakage-Free Splitting',
    },
    subtitle: {
      ar: 'تنظيف آمن للتطويل و Unicode، مخاطر طمس التاء المربوطة والتشكيل، وإزالة التكرار قبل التقسيم الطبقي والمجموعي.',
      en: 'Safe Unicode/Tatweel normalization, avoiding destructive ة/diacritic folding, and pre-split deduplication to guarantee zero train/test leakage.',
    },
    estimatedMinutes: 25,
    verifiedSource: true,
    sourceRef: {
      ar: 'AIB-120 • المنهج المعتمد — تهيئة النصوص العربية ومنع تسرب البيانات',
      en: 'AIB-120 • Official Curriculum — Arabic Text Prep & Anti-Leakage Engineering',
    },
    references: [
      {
        title: { ar: 'توثيق CAMeL Tools لمعالجة العربية', en: 'CAMeL Tools Documentation' },
        url: 'https://camel-tools.readthedocs.io/en/latest/',
        publisher: 'CAMeL Lab (NYU Abu Dhabi)',
      },
      {
        title: { ar: 'توثيق scikit-learn: منع تسرب البيانات', en: 'scikit-learn Docs: Data Leakage' },
        url: 'https://scikit-learn.org/stable/common_pitfalls.html#data-leakage',
        publisher: 'scikit-learn',
      },
    ],
    nextLabSlug: 'python-sandbox',
    blocks: [
      {
        id: 'b120-2-outcome',
        type: 'outcome',
        title: { ar: 'مخرجات التعلم لهذا الدرس', en: 'Lesson Learning Outcomes' },
        items: [
          {
            ar: 'التمييز بين التنظيف الآمن دائماً (Unicode NFC، إزالة التطويل U+0640، إزالة أحرف التحكم الخفية) وبين التطبيع المشروط بالمهمة.',
            en: 'Separate always-safe cleanup (Unicode NFC, Tatweel U+0640 removal, invisible control chars) from task-dependent orthographic folding.',
          },
          {
            ar: 'شرح لماذا يسبّب استبدال التاء المربوطة (ة→ه) وحذف التشكيل العشوائي فقداناً دلالياً في النماذج العصبية العربية.',
            en: 'Explain why blind ة→ه and diacritic stripping introduce semantic collisions in modern Arabic neural models.',
          },
          {
            ar: 'تطبيق الترتيب الهندسي الصارم: تنظيف وإزالة التكرار ← تقسيم طبقي/مجموعي ← fit() على Train فقط.',
            en: 'Enforce the strict anti-leakage order: clean & deduplicate -> stratified/group split -> fit() on Train only.',
          },
        ],
      },
      {
        id: 'b120-2-text',
        type: 'text',
        title: { ar: 'قواعد التنظيف الذهبية للنصوص العربية في أنظمة الذكاء الاصطناعي', en: 'Golden Rules of Arabic Text Preparation for AI' },
        body: {
          ar: 'الإنترنت العربي مليء بتشوهات ترميز غير مرئية: أحرف التطويل (مـرحـبـاً)، أشكال العرض القديمة (Presentation Forms)، علامات الاتجاه الخفية (LRM/RLM)، والتشكيل الجزئي العشوائي. لكن الخطأ الهندسي المعاكس هو التطبيع العدواني الأعمى: قلب "مدرسة" إلى "مدرسه" يخلطها بضمير الغائب (مُدرّسُه)، وحذف التشكيل في مهمة تشكيل آلي أو نطق (TTS) يدمّر الإشارة المطلوبة! لذلك نصمّم دالة تنظيف عربية ذات أعلام صريحة (Flags) مضبوطة حسب المهمة.',
          en: 'Real-world Arabic corpora contain hidden encoding noise: Tatweel elongation (U+0640), legacy Arabic presentation forms, stray BiDi marks, and inconsistent diacritics. Yet aggressive legacy normalizers cause equal damage: folding ة→ه conflates "مدرسة" (school) with "مدرسه" (his teacher), and stripping diacritics ruins TTS or diacritization models. Always design Arabic cleaning with explicit task-aware flags.',
        },
      },
      {
        id: 'b120-2-trace',
        type: 'code_trace',
        title: { ar: 'تتبّع منظّف النصوص العربية ذي الأعلام الصريحة', en: 'Code Trace: Task-Configurable Arabic Text Cleaner' },
        codeTraceConfig: {
          language: 'python',
          steps: [
            {
              code: 'text = unicodedata.normalize("NFKC", text)',
              explanation: {
                ar: 'توحيد أشكال العرض العربية القديمة (Presentation Forms) إلى أحرف Unicode القياسية.',
                en: 'Normalizes legacy Arabic Presentation Forms into canonical Unicode codepoints.',
              },
              stateTag: 'Unicode NFKC',
            },
            {
              code: 'text = text.replace("\\u0640", "")  # strip Tatweel (ـ)',
              explanation: {
                ar: 'إزالة التطويل الزخرفي (كـشـيـدة) خطوة آمنة دائماً توحّد تمثيل الكلمات وتقلل تفتت التوكنات.',
                en: 'Removing decorative Tatweel (Kashida) is always safe and prevents unnecessary subword fragmentation.',
              },
              stateTag: 'strip Tatweel',
            },
            {
              code: 'if strip_diacritics: text = AR_DIACRITICS_RE.sub("", text)',
              explanation: {
                ar: 'حذف التشكيل خيار صريح يُفعَّل للبحث/التصنيف العام ويُعطَّل في مهام التشكيل أو الشعر أو النطق.',
                en: 'Diacritic removal is opt-in: helpful for retrieval/topic routing, disabled for diacritization/TTS.',
              },
              stateTag: 'task-aware flag',
            },
            {
              code: 'if normalize_alef: text = ALEF_RE.sub("ا", text)  # keep ة intact!',
              explanation: {
                ar: 'توحيد أشكال الألف (أ/إ/آ→ا) عند الحاجة، مع الإبقاء على التاء المربوطة (ة) سليمة في الوضع المحافظ.',
                en: 'Optional Alef folding (أ/إ/آ -> ا) while preserving Taa Marbuta (ة) intact by default.',
              },
              stateTag: 'preserve ة',
            },
          ],
          summary: {
            ar: 'التنظيف الآمن + الأعلام الصريحة يحمي المعنى الصرفي العربي ويجنبك تلوث بيانات التدريب.',
            en: 'Safe canonicalization plus explicit flags protects Arabic morphology across downstream tasks.',
          },
        },
      },
      {
        id: 'b120-2-flashcards',
        type: 'flashcards',
        title: { ar: 'بطاقات استرجاع سريع: العربية ومنع التسريب', en: 'Quick-Recall Flashcards: Arabic Prep & Anti-Leakage' },
        flashcards: [
          {
            id: 'fc-120-tatweel',
            front: { ar: 'ما رمز Unicode لحرف التطويل (ـ) وهل إزالته آمنة؟', en: 'What is the Unicode codepoint for Tatweel (ـ) and is stripping it safe?' },
            back: { ar: 'U+0640 — إزالته آمنة دائماً وتمنع تكسّر التوكنات وتضاعف المفردات.', en: 'U+0640 — stripping it is always safe and eliminates artificial token splits.' },
            tag: 'Arabic',
          },
          {
            id: 'fc-120-dedup',
            front: { ar: 'متى نزيل النصوص المكررة: قبل أم بعد train_test_split؟', en: 'Should deduplication run before or after train_test_split?' },
            back: { ar: 'قبل التقسيم حتماً؛ وإلا ستتكرر نفس الجملة في Train و Test وتنتج دقة وهمية.', en: 'Strictly BEFORE splitting; otherwise identical texts leak into both Train and Test.' },
            tag: 'Leakage',
          },
          {
            id: 'fc-120-group',
            front: { ar: 'متى نحتاج GroupKFold بدل KFold العادي؟', en: 'When do you need GroupKFold instead of standard KFold?' },
            back: { ar: 'عندما يمتلك المستخدم/العميل/المستند الواحد عدة صفوف؛ لمنع ظهور نفس الكيان في Train و Val معاً.', en: 'Whenever one user/author/document spans multiple rows so the same entity never appears in both Train and Val.' },
            tag: 'Splitting',
          },
        ],
      },
      {
        id: 'b120-2-quiz-1',
        type: 'quiz',
        title: { ar: 'تحقق فهم ١: فخ التطبيع الأعمى للتاء المربوطة', en: 'Checkpoint 1: The Blind ة→ه Normalization Trap' },
        quizQuestionId: 'q-aib120-arabic-normalization-trap',
      },
      {
        id: 'b120-2-quiz-2',
        type: 'quiz',
        title: { ar: 'تحقق فهم ٢: الترتيب المانع لتسرب البيانات', en: 'Checkpoint 2: Leakage-Free Pipeline Ordering' },
        quizQuestionId: 'q-aib120-data-leakage-order',
      },
      {
        id: 'b120-2-project',
        type: 'project_link',
        title: { ar: 'ربط المشروع: منظّف عربي واختبار صفر تسريب', en: 'Project Link: Arabic Cleaner & Zero-Leakage Tests' },
        projectLinkConfig: {
          projectSlug: 'reproducible-parquet-arabic-etl',
          milestoneId: 'ms-120-2',
          rationale: {
            ar: 'نفّذ etl/arabic_cleaner.py واكتب اختبار pytest يثبت أن تقاطع الـ Hashes بين train و test يساوي 0.',
            en: 'Implement etl/arabic_cleaner.py and add a pytest check asserting 0 hash overlap across train/test.',
          },
        },
      },
    ],
  },

  // =========================================================================
  // AIB-201: Machine Learning Engineering
  // =========================================================================
  'aib-201-erm-regularization-cv': {
    schemaVersion: 3,
    id: 'lesson-aib-201-1',
    slug: 'aib-201-erm-regularization-cv',
    courseCode: 'AIB-201',
    courseSlug: 'machine-learning',
    qualityStatus: 'published',
    tier: 'core',
    environmentScope: 'mixed',
    title: {
      ar: 'مبدأ ERM، الانحدار الخطي واللوجستي، التحيّز والتباين، والتحقق المتقاطع',
      en: 'Empirical Risk Minimization, Bias-Variance, L1/L2 Regularization & Stratified CV',
    },
    subtitle: {
      ar: 'تشخيص Overfitting و Underfitting بدقة، ضبط تعقيد النموذج بالتنظيم، وتصميم Cross-Validation خالٍ من التسريب.',
      en: 'Diagnose overfitting vs underfitting rigorously, control capacity via L1/L2 regularization, and design leak-proof Stratified/Temporal Cross-Validation.',
    },
    estimatedMinutes: 26,
    verifiedSource: true,
    sourceRef: {
      ar: 'AIB-201 • المنهج المعتمد — ERM، التحيّز والتباين، L1/L2، و Stratified/Temporal CV',
      en: 'AIB-201 • Official Curriculum — ERM, Bias-Variance, L1/L2 & Stratified/Temporal CV',
    },
    references: [
      {
        title: { ar: 'توثيق scikit-learn: التحقق المتقاطع', en: 'scikit-learn Docs: Cross-Validation' },
        url: 'https://scikit-learn.org/stable/modules/cross_validation.html',
        publisher: 'scikit-learn',
      },
      {
        title: { ar: 'توثيق scikit-learn: النماذج الخطية', en: 'scikit-learn Docs: Linear Models' },
        url: 'https://scikit-learn.org/stable/modules/linear_model.html',
        publisher: 'scikit-learn',
      },
    ],
    nextLessonSlug: 'aib-201-metrics-trees-pipelines',
    blocks: [
      {
        id: 'b201-1-outcome',
        type: 'outcome',
        title: { ar: 'مخرجات التعلم لهذا الدرس', en: 'Lesson Learning Outcomes' },
        items: [
          {
            ar: 'تشخيص التحيّز العالي (Underfitting) مقابل التباين العالي (Overfitting) من منحنيات خطأ التدريب والتحقق.',
            en: 'Diagnose High Bias (Underfitting) vs High Variance (Overfitting) from train vs validation error gaps.',
          },
          {
            ar: 'المفاضلة بين تنظيم L1 (انتقاء الميزات/الأصفار) و L2 (تقييد الأوزان المستمر) داخل نماذج خطية ولوجستية.',
            en: 'Choose between L1 (feature sparsity) and L2 (smooth shrinkage) regularization in linear/logistic models.',
          },
          {
            ar: 'اختيار استراتيجية التقسيم السليمة (StratifiedKFold مقابل GroupKFold مقابل TimeSeriesSplit) داخل Pipeline.',
            en: 'Select the right CV splitter (StratifiedKFold vs GroupKFold vs TimeSeriesSplit) wrapped inside a Pipeline.',
          },
        ],
      },
      {
        id: 'b201-1-text',
        type: 'text',
        title: { ar: 'لا تبدأ بشبكة عميقة قبل خط أساس خطي متين', en: 'Never Skip a Disciplined Linear Baseline' },
        body: {
          ar: 'القاعدة الذهبية في هندسة تعلم الآلة: ابدأ دائماً بخط أساس بسيط وسريع وقابل للتفسير (مثل LogisticRegression بـ L2 أو Ridge) داخل Pipeline نظيف، واحسب متوسط وانحراف مقياسك عبر StratifiedKFold. إذا فشل خط الأساس في التدريب والتحقق معاً فالمشكلة High Bias (نقص ميزات أو سعة)؛ أما إذا أتقن التدريب وانهار في التحقق فالمشكلة High Variance (Overfitting) تُعالج بالتنظيم وتبسيط الميزات وتوسيع البيانات.',
          en: 'The golden rule of ML engineering: always ship a fast, interpretable linear baseline (L2 LogisticRegression or Ridge) inside a leak-proof Pipeline and measure mean ± std via StratifiedKFold. High train + high val error signals High Bias (underfitting); tiny train + high val error signals High Variance (overfitting), solved by stronger regularization, feature pruning, or more data.',
        },
      },
      {
        id: 'b201-1-trace',
        type: 'code_trace',
        title: { ar: 'تتبّع Pipeline مانع للتسريب مع StratifiedKFold', en: 'Code Trace: Leak-Proof Pipeline with StratifiedKFold' },
        codeTraceConfig: {
          language: 'python',
          steps: [
            {
              code: 'pipe = Pipeline([("prep", col_transformer), ("clf", LogisticRegression(C=0.5, max_iter=1000))])',
              explanation: {
                ar: 'كل خطوات المعالجة المسبقة والنموذج مغلّفة في كائن واحد؛ معامل C الأصغر يعني تنظيماً L2 أقوى (C = 1/λ).',
                en: 'Preprocessing and classifier live inside one Pipeline; smaller C means stronger L2 regularization (C = 1/λ).',
              },
              stateTag: 'C = 1/lambda',
            },
            {
              code: 'cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)',
              explanation: {
                ar: 'تقسيم طبقي بـ 5 طيات يضمن نفس نسبة الفئة النادرة (مثلاً 6% تسرّب) في كل طية تدريب وتحقق.',
                en: '5-fold stratified split guarantees identical rare-class ratios (e.g., 6% churn) across all folds.',
              },
              stateTag: 'stratified 5-fold',
            },
            {
              code: 'scores = cross_val_score(pipe, X_train, y_train, cv=cv, scoring="average_precision")',
              explanation: {
                ar: 'لكل طية، يُستدعى prep.fit على 4 طيات تدريب فقط و prep.transform على طية التحقق، مع تقييم PR-AUC.',
                en: 'For each fold, prep.fit runs on 4 train folds only and transforms the held-out fold, scoring PR-AUC.',
              },
              stateTag: 'zero fold leakage',
            },
            {
              code: 'print(f"PR-AUC: {scores.mean():.3f} ± {scores.std():.3f}")',
              explanation: {
                ar: 'الإبلاغ عن المتوسط ± الانحراف المعياري يكشف عدم استقرار النموذج عبر الطيات بدلاً من إخفائه.',
                en: 'Reporting mean ± std exposes fold instability rather than hiding variance behind a single number.',
              },
              stateTag: 'mean ± std',
            },
          ],
          summary: {
            ar: 'تغليف المعالجات داخل Pipeline + StratifiedKFold + الحفاظ على Test مقفلاً للنهاية = تقييم صادق وموثوق.',
            en: 'Pipeline encapsulation + StratifiedKFold + locked Test split guarantees honest generalization estimates.',
          },
        },
      },
      {
        id: 'b201-1-quiz-1',
        type: 'quiz',
        title: { ar: 'تحقق فهم ١: تشخيص التحيّز والتباين والتنظيم', en: 'Checkpoint 1: Diagnosing Bias-Variance & Regularization' },
        quizQuestionId: 'q-aib201-bias-variance-reg',
      },
      {
        id: 'b201-1-quiz-2',
        type: 'quiz',
        title: { ar: 'تحقق فهم ٢: استراتيجيات التحقق المتقاطع وحراسة التسريب', en: 'Checkpoint 2: Cross-Validation & Leakage Guards' },
        quizQuestionId: 'q-aib201-cv-leakage-guards',
      },
      {
        id: 'b201-1-project',
        type: 'project_link',
        title: { ar: 'ربط المشروع: خط الأساس والتحقق الطبقي لتسرّب العملاء', en: 'Project Link: Churn Baseline & Stratified CV' },
        projectLinkConfig: {
          projectSlug: 'end-to-end-churn-ml-pipeline',
          milestoneId: 'ms-201-1',
          rationale: {
            ar: 'ابنِ ColumnTransformer + Pipeline وقارن خط الأساس الخطي مع Gradient Boosting في المرحلة الأولى من مشروع AIB-201.',
            en: 'Build a leak-proof ColumnTransformer + Pipeline comparing linear baseline vs Gradient Boosting in Milestone 1.',
          },
        },
      },
    ],
  },

  'aib-201-metrics-trees-pipelines': {
    schemaVersion: 3,
    id: 'lesson-aib-201-2',
    slug: 'aib-201-metrics-trees-pipelines',
    courseCode: 'AIB-201',
    courseSlug: 'machine-learning',
    qualityStatus: 'published',
    tier: 'core',
    environmentScope: 'mixed',
    title: {
      ar: 'مقاييس الفئات النادرة (PR-AUC)، المعايرة، Gradient Boosting، وأمن التسلسل (ONNX/safetensors)',
      en: 'Imbalanced Metrics (PR-AUC), Calibration, Gradient Boosting & Safe Model Packaging',
    },
    subtitle: {
      ar: 'لماذا يخدعك ROC-AUC في الفئات النادرة، كيف تتفوق أشجار التعزيز على الجداول، ولماذا يُمنع تحميل pickle غير الموثوق.',
      en: 'Why ROC-AUC deceives on rare classes, why Gradient Boosting dominates tabular data, and why untrusted pickle files are a critical RCE risk.',
    },
    estimatedMinutes: 26,
    verifiedSource: true,
    sourceRef: {
      ar: 'AIB-201 • المنهج المعتمد — PR-AUC، المعايرة، Trees/GBM، وخطورة pickle مقابل ONNX/safetensors',
      en: 'AIB-201 • Official Curriculum — PR-AUC, Calibration, Trees/GBM & Safe Serialization',
    },
    references: [
      {
        title: { ar: 'توثيق scikit-learn: معايرة الاحتمالات', en: 'scikit-learn Docs: Probability Calibration' },
        url: 'https://scikit-learn.org/stable/modules/calibration.html',
        publisher: 'scikit-learn',
      },
      {
        title: { ar: 'توثيق Python: تحذير أمان pickle', en: 'Python Docs: pickle Security Warning' },
        url: 'https://docs.python.org/3/library/pickle.html',
        publisher: 'Python Software Foundation',
      },
    ],
    nextLabSlug: 'python-sandbox',
    blocks: [
      {
        id: 'b201-2-outcome',
        type: 'outcome',
        title: { ar: 'مخرجات التعلم لهذا الدرس', en: 'Lesson Learning Outcomes' },
        items: [
          {
            ar: 'تبرير اختيار PR-AUC (Average Precision) و Precision@K على ROC-AUC و Accuracy في البيانات غير المتوازنة.',
            en: 'Justify PR-AUC and Precision@K over ROC-AUC and Accuracy on imbalanced classification tasks.',
          },
          {
            ar: 'معرفة متى تتفوق نماذج Gradient Boosting (LightGBM/XGBoost/HistGradientBoosting) على الشبكات العميقة في البيانات المجدولة.',
            en: 'Understand why Gradient Boosted Trees dominate heterogeneous tabular datasets over vanilla neural nets.',
          },
          {
            ar: 'تحصين خطوط النشر برفض pickle غير الموثوق لصالح ONNX / skops / safetensors ومعايرة عتبة القرار حسب التكلفة.',
            en: 'Harden serving pipelines by replacing untrusted pickle artifacts with ONNX/skops/safetensors and cost-aware threshold tuning.',
          },
        ],
      },
      {
        id: 'b201-2-text',
        type: 'text',
        title: { ar: 'أشجار التعزيز المجدولة، معايرة الاحتمالات، وأمن ملفات النماذج', en: 'Tabular Gradient Boosting, Calibration & Artifact Security' },
        body: {
          ar: 'على البيانات المجدولة المختلطة (أرقام + فئات + قيم مفقودة)، لا تزال نماذج Gradient Boosted Decision Trees (مثل HistGradientBoosting و LightGBM) خط الدفاع الأقوى والأسرع. لكن الناتج الخام predict_proba لا يكون دائماً معايرَ الاحتمال ولا يجب قطعه عند 0.5 تلقائياً: نُعايره بـ CalibratedClassifierCV ونختار العتبة وفق تكلفة الإنذار الكاذب مقابل تفويت العميل. وأخيراً، تذكّر أن ملف pickle ليس مجرد أرقام بل شيفرة بايثون قابلة للتنفيذ الفوري (RCE)، لذلك تعتمد الأنظمة الإنتاجية ONNX أو skops أو safetensors.',
          en: 'On heterogeneous tabular data (mixed numeric, categorical, missing values), Gradient Boosted Trees remain the strongest accuracy-per-compute choice. However, raw scores must be calibrated (Brier score / reliability curve) and thresholded by real business cost rather than 0.5. Finally, remember that pickle files execute arbitrary Python bytecode upon load — production services must adopt non-executable formats like ONNX, skops, or safetensors.',
        },
      },
      {
        id: 'b201-2-callout',
        type: 'callout',
        calloutTone: 'warning',
        title: { ar: 'تحذير أمني حرج: لا تستدعِ pickle.load() على ملف نموذج غير موثوق', en: 'Security Warning: Never pickle.load() Untrusted Models' },
        body: {
          ar: 'يمكن لمهاجم زرع دالة __reduce__ داخل ملف .pkl أو .joblib تنفّذ أوامر shell وتسرق مفاتيح .env في لحظة تحميل النموذج داخل خادم FastAPI. استخدم ONNX Runtime أو skops.io للنماذج الكلاسيكية و safetensors لأوزان PyTorch/Transformers.',
          en: 'An attacker can embed a malicious __reduce__ payload inside a .pkl/.joblib file that executes shell commands and exfiltrates .env secrets the instant FastAPI loads it. Use ONNX Runtime or skops.io for sklearn models and safetensors for PyTorch/Transformers.',
        },
      },
      {
        id: 'b201-2-quiz-1',
        type: 'quiz',
        title: { ar: 'تحقق فهم ١: PR-AUC مقابل ROC-AUC في الفئات النادرة', en: 'Checkpoint 1: PR-AUC vs ROC-AUC on Rare Events' },
        quizQuestionId: 'q-aib201-pr-auc-imbalanced',
      },
      {
        id: 'b201-2-quiz-2',
        type: 'quiz',
        title: { ar: 'تقييم ذاتي معماري: أمن التسلسل ومعايرة العتبة', en: 'Architectural Rubric Check: Serialization Security & Thresholding' },
        quizQuestionId: 'q-aib201-pickle-vs-safetensors',
      },
      {
        id: 'b201-2-project',
        type: 'project_link',
        title: { ar: 'ربط المشروع: ضبط العتبة، المعايرة، وبطاقة النموذج', en: 'Project Link: Threshold Tuning, Calibration & Model Card' },
        projectLinkConfig: {
          projectSlug: 'end-to-end-churn-ml-pipeline',
          milestoneId: 'ms-201-2',
          rationale: {
            ar: 'أضف وحدة تقييم Precision@K و Brier Score وبطاقة النموذج الأمنية لإتمام مشروع AIB-201.',
            en: 'Complete ml/evaluate_threshold.py and MODEL_CARD.md with artifact security policy for Milestone 2.',
          },
        },
      },
      {
        id: 'b201-2-reflection',
        type: 'reflection',
        title: { ar: 'تأمل هندسي', en: 'Engineering Reflection' },
        body: {
          ar: 'إذا كانت تكلفة تفويت عميل متسرّب هي 200$ وتكلفة مكالمة الاحتفاظ هي 10$، هل سترفع أم ستخفض عتبة القرار عن 0.50 ولماذا؟',
          en: 'If missing a churning customer costs $200 while a retention outreach costs $10, would you raise or lower your probability threshold relative to 0.50, and why?',
        },
      },
    ],
  },
};
