import { Lesson } from '../types/academy';

/**
 * M4 Wave 2 (Second Half) & Wave 3:
 * - AIB-202: Deep Learning with PyTorch (2 lessons)
 * - AIB-203: NLP, Transformers & LLMs — Gateway to M5 Advanced NLP (2 lessons)
 */
export const M4_SEM23_DEEP_LESSONS: Record<string, Lesson> = {
  // =========================================================================
  // AIB-202: Deep Learning with PyTorch
  // =========================================================================
  'aib-202-autograd-tensors-nn-module': {
    schemaVersion: 3,
    id: 'lesson-aib-202-1',
    slug: 'aib-202-autograd-tensors-nn-module',
    courseCode: 'AIB-202',
    courseSlug: 'deep-learning-pytorch',
    qualityStatus: 'published',
    tier: 'core',
    environmentScope: 'mixed',
    title: {
      ar: 'الانتشار العكسي Autograd، دورة حياة الموترات على GPU، وبناء حلقة تدريب PyTorch',
      en: 'Autograd Backpropagation, GPU Tensor Lifecycle, nn.Module & PyTorch Training Loops',
    },
    subtitle: {
      ar: 'كيف يبني PyTorch الرسم الحسابي الديناميكي، ترتيب خطوات التدريب الصحيح، وتجنب أخطاء zero_grad و OOM الصامتة.',
      en: 'Master PyTorch dynamic autograd graphs, canonical train/eval loops, DataLoader batching, and catching silent zero_grad and OOM graph leaks.',
    },
    estimatedMinutes: 28,
    verifiedSource: true,
    sourceRef: {
      ar: 'AIB-202 • المنهج المعتمد — Micro-Autograd، PyTorch Tensors/GPU، nn.Module، وحلقة التدريب',
      en: 'AIB-202 • Official Curriculum — Micro-Autograd, PyTorch Tensors/GPU, nn.Module & Training Loops',
    },
    references: [
      {
        title: { ar: 'توثيق PyTorch: آليات Autograd', en: 'PyTorch Docs: Autograd Mechanics' },
        url: 'https://pytorch.org/docs/stable/notes/autograd.html',
        publisher: 'PyTorch Foundation',
      },
      {
        title: { ar: 'دليل PyTorch: حلقة التحسين والتدريب', en: 'PyTorch Tutorial: Optimization Loop' },
        url: 'https://pytorch.org/tutorials/beginner/basics/optimization_tutorial.html',
        publisher: 'PyTorch Foundation',
      },
    ],
    nextLessonSlug: 'aib-202-adamw-norm-cnn-attention-transfer',
    blocks: [
      {
        id: 'b202-1-outcome',
        type: 'outcome',
        title: { ar: 'مخرجات التعلم لهذا الدرس', en: 'Lesson Learning Outcomes' },
        items: [
          {
            ar: 'تفسير كيف يسجّل Autograd العمليات في رسم بياني ديناميكي (DAG) ويطبّق قاعدة السلسلة عند loss.backward().',
            en: 'Explain how PyTorch Autograd records a dynamic computation DAG and executes reverse-mode chain rule on loss.backward().',
          },
          {
            ar: 'كتابة حلقة تدريب وتحقق خالية من الأخطاء الصامتة (zero_grad، clip_grad_norm_، model.eval()، torch.inference_mode()، loss.item()).',
            en: 'Write bug-free train/eval loops using zero_grad(set_to_none=True), clip_grad_norm_, model.eval(), torch.inference_mode(), and loss.item().',
          },
          {
            ar: 'تطبيق اختبار Overfit على دفعة واحدة كفحص صحة سريع قبل حرق ساعات GPU.',
            en: 'Use the single-batch overfit sanity check to verify architecture and gradients before launching long GPU runs.',
          },
        ],
      },
      {
        id: 'b202-1-text',
        type: 'text',
        title: { ar: 'تشريح حلقة التدريب الاحترافية في PyTorch', en: 'Anatomy of a Production PyTorch Training Loop' },
        body: {
          ar: 'معظم أعطال التعلم العميق ليست في معادلات التفاضل بل في أربعة أخطاء هندسية صامتة داخل حلقة التدريب: (1) نسيان optimizer.zero_grad(set_to_none=True) فتتراكم التدرجات عبر الدفعات، (2) نسيان نقل المدخلات والنموذج إلى نفس الجهاز (device)، (3) تخزين loss كـ Tensor داخل قائمة مما يُبقي الرسم الحسابي كله في VRAM حتى ينهار بـ CUDA OOM بدل استخدام loss.item()، و(4) نسيان model.eval() + torch.inference_mode() أثناء التقييم فتبقى طبقات Dropout نشطة!',
          en: 'Most deep learning bugs are not exotic math errors — they are four silent loop mistakes: (1) forgetting optimizer.zero_grad(set_to_none=True) causing gradient accumulation, (2) device mismatches between model and batch tensors, (3) appending raw loss tensors (retaining the entire autograd graph until CUDA OOM) instead of loss.item(), and (4) omitting model.eval() + torch.inference_mode() during evaluation so Dropout stays active.',
        },
      },
      {
        id: 'b202-1-viz',
        type: 'interactive_viz',
        title: { ar: 'محاكي عملي: دورة حياة الموترات ووضع الجهاز CPU/GPU', en: 'Interactive Lab: CPU vs GPU Tensor Placement' },
        interactiveVizConfig: {
          vizId: 'cpu-gpu-device',
          goal: {
            ar: 'اختبر نقل النموذج والموترات بين CPU و CUDA وتأكّد من سبب خطأ عدم تطابق الجهاز عند غياب .to(device).',
            en: 'Simulate moving model and input tensors across CPU and CUDA to observe device mismatch failures and proper .to(device) placement.',
          },
        },
      },
      {
        id: 'b202-1-trace',
        type: 'code_trace',
        title: { ar: 'تتبّع خطوة تدريب وتقييم نظيفة في PyTorch', en: 'Code Trace: Canonical PyTorch Train & Eval Step' },
        codeTraceConfig: {
          language: 'python',
          steps: [
            {
              code: 'model.train(); optimizer.zero_grad(set_to_none=True)',
              explanation: {
                ar: 'تفعيل وضع التدريب وتصفير التدرجات بإلغاء تخصيصها (أسرع وأقل ذاكرة من ملئها بالأصفار).',
                en: 'Enables train mode (Dropout/BatchNorm updates) and clears gradients efficiently via set_to_none=True.',
              },
              stateTag: 'step 1: zero_grad',
            },
            {
              code: 'logits = model(x.to(device)); loss = criterion(logits, y.to(device))',
              explanation: {
                ar: 'التمرير الأمامي يبني الرسم الحسابي الديناميكي ويحسب الخسارة على نفس الجهاز.',
                en: 'Forward pass builds the dynamic autograd graph on the matching compute device.',
              },
              stateTag: 'step 2: forward',
            },
            {
              code: 'loss.backward(); torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)',
              explanation: {
                ar: 'حساب التدرجات عبر الانتشار العكسي ثم قص معيارها لحماية الأوزان من انفجار التدرجات.',
                en: 'Backpropagates gradients and clips global L2 norm to 1.0 before any weight update.',
              },
              stateTag: 'step 3: backward+clip',
            },
            {
              code: 'optimizer.step(); running_loss += loss.item()',
              explanation: {
                ar: 'تحديث الأوزان ثم استخراج رقم float مجرد بـ loss.item() لتحرير الرسم الحسابي من VRAM فوراً.',
                en: 'Applies weight update and detaches a Python float via loss.item() so VRAM frees immediately.',
              },
              stateTag: 'step 4: step + item()',
            },
          ],
          summary: {
            ar: 'انضباط الخطوات الأربع + اختبار Overfit على دفعة واحدة يوفران ساعات من تصحيح الأخطاء الصامتة.',
            en: 'Exact 4-step discipline plus a single-batch overfit test eliminates hours of silent training bugs.',
          },
        },
      },
      {
        id: 'b202-1-quiz-1',
        type: 'quiz',
        title: { ar: 'تحقق فهم ١: خطأ نسيان zero_grad() الصامت', en: 'Checkpoint 1: The Silent zero_grad() Bug' },
        quizQuestionId: 'q-aib202-zero-grad-bug',
      },
      {
        id: 'b202-1-quiz-2',
        type: 'quiz',
        title: { ar: 'تحقق فهم ٢: الترتيب القياسي لخطوة التدريب في PyTorch', en: 'Checkpoint 2: Canonical PyTorch Training Step Order' },
        quizQuestionId: 'q-aib202-train-eval-loop-order',
      },
      {
        id: 'b202-1-project',
        type: 'project_link',
        title: { ar: 'ربط المشروع: حلقة التدريب واختبار Overfit لدفعة واحدة', en: 'Project Link: Training Loop & Single-Batch Overfit' },
        projectLinkConfig: {
          projectSlug: 'pytorch-cnn-transfer-classifier',
          milestoneId: 'ms-202-1',
          rationale: {
            ar: 'نفّذ dl/train_loop.py وتحقق من هبوط الخسارة نحو الصفر على دفعة واحدة في المرحلة الأولى من مشروع AIB-202.',
            en: 'Implement dl/train_loop.py and verify monotonic single-batch overfit convergence in Milestone 1.',
          },
        },
      },
    ],
  },

  'aib-202-adamw-norm-cnn-attention-transfer': {
    schemaVersion: 3,
    id: 'lesson-aib-202-2',
    slug: 'aib-202-adamw-norm-cnn-attention-transfer',
    courseCode: 'AIB-202',
    courseSlug: 'deep-learning-pytorch',
    qualityStatus: 'published',
    tier: 'core',
    environmentScope: 'mixed',
    title: {
      ar: 'AdamW، التطبيع (LayerNorm مقابل BatchNorm)، الدقة المختلطة bf16، والانتقال إلى Attention',
      en: 'AdamW + Cosine LR, LayerNorm vs BatchNorm, bf16 AMP, CNN/RNN to Attention & Transfer Learning',
    },
    subtitle: {
      ar: 'مقارنة التطبيع بين الرؤية والنصوص، تسريع التدريب بـ bf16/AMP، حفظ safetensors، ولماذا حلت آلية الانتباه محل RNNs.',
      en: 'Contrast BatchNorm vs LayerNorm/RMSNorm, accelerate runs with bf16 AMP and safetensors, and trace the architectural leap from CNN/RNN to Attention.',
    },
    estimatedMinutes: 27,
    verifiedSource: true,
    sourceRef: {
      ar: 'AIB-202 • المنهج المعتمد — AdamW، LayerNorm/BatchNorm، AMP bf16، safetensors، و Transfer Learning',
      en: 'AIB-202 • Official Curriculum — AdamW, Normalization, AMP bf16, safetensors & Transfer Learning',
    },
    references: [
      {
        title: { ar: 'توثيق PyTorch: الدقة المختلطة AMP', en: 'PyTorch Docs: Automatic Mixed Precision' },
        url: 'https://pytorch.org/docs/stable/amp.html',
        publisher: 'PyTorch Foundation',
      },
      {
        title: { ar: 'توثيق PyTorch: nn.LayerNorm', en: 'PyTorch Docs: nn.LayerNorm' },
        url: 'https://pytorch.org/docs/stable/generated/torch.nn.LayerNorm.html',
        publisher: 'PyTorch Foundation',
      },
      {
        title: { ar: 'توثيق Hugging Face safetensors', en: 'Hugging Face safetensors' },
        url: 'https://huggingface.co/docs/safetensors/index',
        publisher: 'Hugging Face',
      },
    ],
    nextLabSlug: 'ai-simulators',
    blocks: [
      {
        id: 'b202-2-outcome',
        type: 'outcome',
        title: { ar: 'مخرجات التعلم لهذا الدرس', en: 'Lesson Learning Outcomes' },
        items: [
          {
            ar: 'توضيح لماذا تفضّل المحولات LayerNorm/RMSNorm بينما تشيع BatchNorm في الشبكات الالتفافية CNNs.',
            en: 'Explain why Transformers standardize on LayerNorm/RMSNorm while CNNs traditionally used BatchNorm.',
          },
          {
            ar: 'تهيئة AdamW (بفصل weight decay عن bias و norm) وجدولة Warmup + Cosine Decay والدقة المختلطة bf16.',
            en: 'Configure AdamW (excluding bias/norm from decay), Warmup + Cosine LR schedules, and bf16 AMP.',
          },
          {
            ar: 'فهم سبب تفوق آلية الانتباه (Attention) على RNNs في التوازي والاعتماديات بعيدة المدى، وتطبيق Transfer Learning بـ safetensors.',
            en: 'Understand why Attention replaced RNNs for parallelism and long-range context, and checkpoint Transfer Learning runs with safetensors.',
          },
        ],
      },
      {
        id: 'b202-2-text',
        type: 'text',
        title: { ar: 'وصفة التدريب العصبي الحديثة والجسر نحو المحولات', en: 'The Modern Neural Training Recipe & Bridge to Transformers' },
        body: {
          ar: 'تعتمد الشبكات العميقة الحديثة على أربعة أعمدة متكاملة: (1) مُحسِّن AdamW مع Warmup خطي يليه Cosine Decay لتفادي الصدمات المبكرة في الأوزان، (2) تطبيع LayerNorm/RMSNorm الذي يعمل لكل توكن على حدة دون الاعتماد على حجم الدفعة، (3) الدقة المختلطة bfloat16 (في بطاقات Ampere فأحدث) التي تخفض استهلاك التنشيطات وتضاعف السرعة مع بقاء مدى الأس مساوياً لـ fp32، و(4) الانتقال من معالجة RNN التسلسلية البطيئة O(T) خطوة بخطوة إلى آلية Attention التي تربط أي توكنين مباشرة بالتوازي على الـ GPU.',
          en: 'Modern deep learning rests on four pillars: (1) AdamW with linear Warmup + Cosine Decay (excluding bias/norm weights from decay), (2) LayerNorm/RMSNorm acting independently per token regardless of batch size, (3) bfloat16 mixed precision cutting activation VRAM and doubling tensor-core throughput while retaining fp32 dynamic range, and (4) replacing sequential RNN bottlenecks with parallel Attention connecting distant tokens in O(1) path length.',
        },
      },
      {
        id: 'b202-2-pred',
        type: 'prediction',
        title: { ar: 'توقّع السلوك: Transfer Learning بتجميد العمود الفقري', en: 'Predict Behavior: Transfer Learning Backbone Freezing' },
        predictionConfig: {
          prompt: {
            ar: 'عند تطبيق Transfer Learning على مجموعة بيانات صغيرة (1,200 مثال)، لماذا نبدأ بتجميد طبقات العمود الفقري (requires_grad=False) وتدريب رأس التصنيف الجديد أولاً لعدة دورات قبل فك التجميد بمعدل تعلم أصغر بـ 10x؟',
            en: 'When applying Transfer Learning on a small dataset (1,200 samples), why freeze backbone layers (requires_grad=False) to warm up the new classification head first before unfreezing at a 10x smaller LR?',
          },
          snippet: 'for p in model.backbone.parameters():\n    p.requires_grad = False\noptimizer = torch.optim.AdamW(model.head.parameters(), lr=1e-3)',
          options: [
            {
              ar: 'لمنع التدرجات العشوائية الكبيرة من الرأس الجديد غير المدرَّب من تدمير التمثيلات المسبقة القيّمة في العمود الفقري',
              en: 'To stop noisy, high-magnitude gradients from the randomly initialized head from destroying pretrained backbone representations',
            },
            {
              ar: 'لأن PyTorch يمنع تدريب أكثر من طبقة واحدة في نفس الوقت',
              en: 'Because PyTorch forbids training more than one layer simultaneously',
            },
            {
              ar: 'لأن تجميد الطبقات يحوّل النموذج تلقائياً إلى Decision Tree',
              en: 'Because freezing layers automatically converts the model into a decision tree',
            },
          ],
          correctIndex: 0,
          hint: {
            ar: 'الرأس الجديد مهيّأ بأوزان عشوائية في الخطوة 0، فما حجم خطئه وتدرجاته العائدة للخلف في أول دفعة؟',
            en: 'The fresh linear head starts with random weights at step 0 — how large are its initial gradients backpropagated into the backbone?',
          },
          explanation: {
            ar: 'التدرجات الكبيرة غير المستقرة من الرأس العشوائي في البداية قد تمسح الميزات البصرية أو اللغوية القيّمة المتعلمة مسبقاً (Catastrophic Forgetting)؛ التسخين بالرأس المجمد ثم فك التجميد بـ LR منخفض يحافظ على التعميم.',
            en: 'Large noisy gradients from a random head can overwrite pretrained features (catastrophic forgetting). Warming up the head first, then unfreezing with a small LR, preserves pretrained knowledge.',
          },
        },
      },
      {
        id: 'b202-2-quiz-1',
        type: 'quiz',
        title: { ar: 'تحقق فهم ١: لماذا LayerNorm/RMSNorm في النصوص والمحولات؟', en: 'Checkpoint 1: Why LayerNorm/RMSNorm Dominates Transformers' },
        quizQuestionId: 'q-aib202-layernorm-vs-batchnorm',
      },
      {
        id: 'b202-2-quiz-2',
        type: 'quiz',
        title: { ar: 'تحقق فهم ٢: الدقة المختلطة bf16 و inference_mode و safetensors', en: 'Checkpoint 2: bf16 AMP, inference_mode & safetensors' },
        quizQuestionId: 'q-aib202-amp-safetensors',
      },
      {
        id: 'b202-2-project',
        type: 'project_link',
        title: { ar: 'ربط المشروع: تدريب AdamW + AMP + safetensors', en: 'Project Link: AdamW + AMP + safetensors Checkpointing' },
        projectLinkConfig: {
          projectSlug: 'pytorch-cnn-transfer-classifier',
          milestoneId: 'ms-202-2',
          rationale: {
            ar: 'أضف جدولة CosineAnnealingLR والدقة المختلطة وحفظ safetensors لإتمام مشروع AIB-202.',
            en: 'Add CosineAnnealingLR, bf16/fp16 AMP, and safetensors checkpointing to complete Milestone 2.',
          },
        },
      },
    ],
  },

  // =========================================================================
  // AIB-203: NLP, Transformers & LLMs (Gateway to M5 Advanced NLP)
  // =========================================================================
  'aib-203-bpe-causal-attention-minigpt': {
    schemaVersion: 3,
    id: 'lesson-aib-203-1',
    slug: 'aib-203-bpe-causal-attention-minigpt',
    courseCode: 'AIB-203',
    courseSlug: 'transformers-llm-foundations',
    qualityStatus: 'published',
    tier: 'core',
    environmentScope: 'mixed',
    title: {
      ar: 'التقطيع BPE وخصوبة العربية، الانتباه الذاتي السببي، وتشريح Mini-GPT',
      en: 'BPE Tokenization & Arabic Fertility, Causal Self-Attention & Mini-GPT Architecture',
    },
    subtitle: {
      ar: 'كيف تُقسَّم النصوص العربية إلى توكنات، وكيف يبني القناع السببي و RoPE و Pre-Norm نواة كل نموذج لغوي حديث.',
      en: 'Analyze Arabic BPE fertility economics and dissect the Causal Self-Attention, RoPE, and Pre-Norm block inside every modern decoder LLM.',
    },
    estimatedMinutes: 28,
    verifiedSource: true,
    sourceRef: {
      ar: 'AIB-203 • المنهج المعتمد — BPE وخصوبة العربية، Causal Self-Attention، Pre-Norm Transformer، و Mini-GPT',
      en: 'AIB-203 • Official Curriculum — BPE & Arabic Fertility, Causal Attention & Mini-GPT',
    },
    references: [
      {
        title: { ar: 'ورقة Attention Is All You Need (Vaswani et al.)', en: 'Attention Is All You Need (Vaswani et al.)' },
        url: 'https://arxiv.org/abs/1706.03762',
        publisher: 'arXiv',
      },
      {
        title: { ar: 'توثيق Hugging Face Tokenizers', en: 'Hugging Face Tokenizers Documentation' },
        url: 'https://huggingface.co/docs/tokenizers/index',
        publisher: 'Hugging Face',
      },
    ],
    nextLessonSlug: 'aib-203-posttraining-kvcache-lora-eval',
    blocks: [
      {
        id: 'b203-1-outcome',
        type: 'outcome',
        title: { ar: 'مخرجات التعلم لهذا الدرس', en: 'Lesson Learning Outcomes' },
        items: [
          {
            ar: 'قياس أثر خصوبة التقطيع (Tokenizer Fertility) في العربية على الفوترة ونافذة السياق وزمن التوليد.',
            en: 'Quantify how Arabic BPE tokenizer fertility directly drives API billing, context capacity, and decode latency.',
          },
          {
            ar: 'تنفيذ القناع السببي (Causal Mask = -inf قبل Softmax) واختبار عدم تسرب التوكنات المستقبلية.',
            en: 'Implement Causal Masking (-inf before Softmax) and unit-test future-token non-leakage.',
          },
          {
            ar: 'الربط بين Pre-Norm و RoPE و Multi-Head Attention داخل كتلة Mini-GPT.',
            en: 'Synthesize Pre-Norm residual highways, RoPE positional rotations, and Multi-Head Attention in a Mini-GPT block.',
          },
        ],
      },
      {
        id: 'b203-1-text',
        type: 'text',
        title: { ar: 'اقتصاديات التقطيع العربي ومعادلة الانتباه السببي', en: 'Arabic Tokenization Economics & Causal Self-Attention' },
        body: {
          ar: 'قبل أن يرى المحوّل أي كلمة عربية، يحوّلها المُقطِّع (BPE أو Unigram) إلى معرّفات توكنات. إذا كان المُقطّع مدرَّباً أساساً على الإنجليزية، فقد يقسم كلمة عربية واحدة مثل "والمستشفيات" إلى 4 أو 5 أجزاء! هذا ما نسميه ارتفاع خصوبة التقطيع (Fertility = Tokens / Word)، وهو يضاعف الفاتورة ويقلص السياق الفعلي. وبعد تحويل التوكنات إلى تضمينات، تحسب كتلة Mini-GPT الانتباه الذاتي المقيَّد بقناع مثلثي علوي (-∞) قبل Softmax حتى يرى التوكن t ما سبقه فقط (0..t) دون أي غش من المستقبل.',
          en: 'Before a Transformer reads Arabic, a subword tokenizer (BPE/Unigram) splits text into token IDs. English-centric tokenizers often shatter morphologically rich Arabic words into 3–5 pieces (high Fertility = Tokens/Word), multiplying API cost, decode steps, and context consumption. Inside the Mini-GPT block, Scaled Dot-Product Attention applies an upper-triangular -inf causal mask BEFORE Softmax so position t attends strictly to 0..t with zero future leakage.',
        },
      },
      {
        id: 'b203-1-viz',
        type: 'interactive_viz',
        title: { ar: 'عدسة التقطيع BPE والانتباه السببي التفاعلية', en: 'Interactive Lab: BPE Tokenization & Attention Lens' },
        interactiveVizConfig: {
          vizId: 'token-attention-lens',
          goal: {
            ar: 'قارن تقسيم النصوص العربية والإنجليزية إلى توكنات وافحص توزيع أوزان الانتباه السببي بين التوكنات.',
            en: 'Inspect subword tokenization across Arabic/English text and explore how causal attention distributes weights across prior tokens.',
          },
        },
      },
      {
        id: 'b203-1-trace',
        type: 'code_trace',
        title: { ar: 'تتبّع كتلة Causal Self-Attention في Mini-GPT', en: 'Code Trace: Pre-Norm Causal Self-Attention Block' },
        codeTraceConfig: {
          language: 'python',
          steps: [
            {
              code: 'q, k, v = self.qkv(self.norm1(x)).chunk(3, dim=-1)',
              explanation: {
                ar: 'تطبيق Pre-Norm أولاً ثم إسقاط خطي واحد لإنتاج Q و K و V وتقسيمها إلى n_heads.',
                en: 'Applies Pre-Norm first, then a fused linear projection producing Q, K, and V tensors.',
              },
              stateTag: 'Pre-Norm + QKV',
            },
            {
              code: 'scores = (q @ k.transpose(-2, -1)) * (head_dim ** -0.5)',
              explanation: {
                ar: 'القسمة على sqrt(d_k) تمنع تضخم تباين الضرب النقطي وتشبع تدرجات Softmax.',
                en: 'Scaling by 1/sqrt(d_k) prevents dot-product variance explosion and Softmax saturation.',
              },
              stateTag: 'shape (B,H,T,T)',
            },
            {
              code: 'scores = scores.masked_fill(causal_mask[:T, :T] == 0, float("-inf"))',
              explanation: {
                ar: 'تعيين المثلث العلوي إلى -inf قبل Softmax يجعل exp(-inf) = 0 تماماً، فيُحجب المستقبل كلياً.',
                en: 'Setting upper triangle to -inf before Softmax yields exact 0.0 weight on all future tokens.',
              },
              stateTag: 'causal mask',
            },
            {
              code: 'x = x + self.proj(torch.softmax(scores, dim=-1) @ v)',
              explanation: {
                ar: 'ضرب أوزان الانتباه في V ثم إضافتها إلى مسار البقايا (Residual Stream) النظيف.',
                en: 'Mixes V vectors by attention weights and adds back into the clean residual stream.',
              },
              stateTag: 'residual stream',
            },
          ],
          summary: {
            ar: 'القناع السببي قبل Softmax + تطبيع 1/sqrt(d_k) + مسار البقايا Pre-Norm هي المعادلة الكاملة لكتلة Mini-GPT.',
            en: 'Pre-Softmax causal masking + 1/sqrt(d_k) scaling + Pre-Norm residuals define the core Mini-GPT block.',
          },
        },
      },
      {
        id: 'b203-1-quiz-1',
        type: 'quiz',
        title: { ar: 'تحقق فهم ١: الأثر الإنتاجي لخصوبة التقطيع العربي', en: 'Checkpoint 1: Production Impact of Arabic BPE Fertility' },
        quizQuestionId: 'q-aib203-arabic-bpe-fertility',
      },
      {
        id: 'b203-1-quiz-2',
        type: 'matching',
        title: { ar: 'تحقق فهم ٢: مطابقة مكونات Mini-GPT بأدوارها الهندسية', en: 'Checkpoint 2: Matching Mini-GPT Components to Roles' },
        quizQuestionId: 'q-aib203-causal-mask-minigpt',
      },
      {
        id: 'b203-1-project',
        type: 'project_link',
        title: { ar: 'ربط المشروع: تدقيق خصوبة العربية وكتلة Causal Attention', en: 'Project Link: Arabic Fertility Audit & Causal Block' },
        projectLinkConfig: {
          projectSlug: 'arabic-minigpt-arabert-lora-studio',
          milestoneId: 'ms-203-1',
          rationale: {
            ar: 'نفّذ llm/causal_block.py مع اختبار عدم تسرب المستقبل وتقرير خصوبة التقطيع في المرحلة الأولى من مشروع AIB-203.',
            en: 'Build llm/causal_block.py with future-invariance unit tests and an Arabic fertility benchmark in Milestone 1.',
          },
        },
      },
    ],
  },

  'aib-203-posttraining-kvcache-lora-eval': {
    schemaVersion: 3,
    id: 'lesson-aib-203-2',
    slug: 'aib-203-posttraining-kvcache-lora-eval',
    courseCode: 'AIB-203',
    courseSlug: 'transformers-llm-foundations',
    qualityStatus: 'published',
    tier: 'core',
    environmentScope: 'mixed',
    title: {
      ar: 'ما بعد التدريب (SFT/DPO)، رياضيات ذاكرة KV Cache، وضبط AraBERT و LoRA/QLoRA',
      en: 'Post-Training (SFT/DPO), KV Cache VRAM Math, AraBERT & LoRA/QLoRA Fine-Tuning',
    },
    subtitle: {
      ar: 'كيف يتحول النموذج الأساسي إلى مساعد مفيد، لماذا يستهلك KV Cache الـ VRAM تحت التزامن، وكيف نضبط النماذج بـ LoRA على بطاقة واحدة.',
      en: 'Trace Pretraining -> SFT -> DPO, calculate KV Cache VRAM under concurrency, and compare AraBERT encoders vs 4-bit QLoRA decoder tuning.',
    },
    estimatedMinutes: 28,
    verifiedSource: true,
    sourceRef: {
      ar: 'AIB-203 • المنهج المعتمد — SFT/DPO، KV Cache و GQA، و Hugging Face / AraBERT / LoRA-QLoRA',
      en: 'AIB-203 • Official Curriculum — SFT/DPO, KV Cache/GQA, AraBERT & LoRA/QLoRA',
    },
    references: [
      {
        title: { ar: 'ورقة LoRA: التكييف منخفض الرتبة', en: 'LoRA: Low-Rank Adaptation of LLMs' },
        url: 'https://arxiv.org/abs/2106.09685',
        publisher: 'arXiv',
      },
      {
        title: { ar: 'ورقة QLoRA للتدريب المكمَّم 4-bit', en: 'QLoRA: Efficient Finetuning of Quantized LLMs' },
        url: 'https://arxiv.org/abs/2305.14314',
        publisher: 'arXiv',
      },
      {
        title: { ar: 'ورقة GQA: Grouped-Query Attention', en: 'GQA: Grouped-Query Attention' },
        url: 'https://arxiv.org/abs/2305.13245',
        publisher: 'arXiv',
      },
    ],
    nextLabSlug: 'ai-simulators',
    blocks: [
      {
        id: 'b203-2-outcome',
        type: 'outcome',
        title: { ar: 'مخرجات التعلم لهذا الدرس', en: 'Lesson Learning Outcomes' },
        items: [
          {
            ar: 'التمييز الدقيق بين مراحل بناء النماذج اللغوية: Pretraining و SFT و DPO/RLHF.',
            en: 'Distinguish the 3 lifecycle stages of modern LLMs: Pretraining, SFT, and DPO/RLHF preference alignment.',
          },
          {
            ar: 'حساب استهلاك VRAM لذاكرة KV Cache بدلالة عدد الطبقات ورؤوس KV (GQA) وطول السياق والتزامن.',
            en: 'Compute KV Cache VRAM growth as a function of layers, GQA KV heads, context length, and concurrent batch size.',
          },
          {
            ar: 'تحديد متى نستخدم Encoder عربي سريع مثل AraBERT ومتى نختار LoRA/QLoRA لضبط نموذج توليدي.',
            en: 'Decide cleanly between a fast Arabic encoder (AraBERT) vs LoRA/QLoRA adaptation of a generative decoder LLM.',
          },
        ],
      },
      {
        id: 'b203-2-text',
        type: 'text',
        title: { ar: 'معادلة KV Cache وذكاء الضبط الاقتصادي LoRA/QLoRA', en: 'KV Cache Memory Math & Parameter-Efficient LoRA/QLoRA' },
        body: {
          ar: 'أثناء التوليد التلقائي، يحفظ الخادم متجهات K و V لكل توكن سابق في KV Cache حتى لا يعيد حساب السياق من الصفر في كل خطوة (تحويل التكلفة من O(T²) إلى O(T) لكل توكن جديد). لكن حجم KV Cache ينمو خطياً مع عدد الطلبات المتزامنة × طول السياق! وللتخصيص على بطاقة 16GB فقط، يقوم LoRA بتجميد الأوزان الأصلية W وتدريب مصفوفتين منخفضتي الرتبة B·A (بأقل من 1% من المعاملات)، بينما يضيف QLoRA تكميم الأوزان المجمدة إلى 4-bit NF4 لتقليل VRAM بشكل هائل دون فقدان يُذكر في الجودة.',
          en: 'During autoregressive decoding, caching past K and V tensors avoids recomputing the full prefix at each step, but KV Cache scales linearly with concurrency × context length — frequently triggering OOMs before weights do (mitigated by GQA and PagedAttention). For fine-tuning on a single 16GB GPU, LoRA freezes base weights W and learns tiny low-rank updates ΔW = B·A (<1% params), while QLoRA quantizes frozen base weights to 4-bit NF4.',
        },
      },
      {
        id: 'b203-2-viz',
        type: 'interactive_viz',
        title: { ar: 'مختبر حساب VRAM و KV Cache التفاعلي', en: 'Interactive Lab: VRAM & KV Cache Memory Calculator' },
        interactiveVizConfig: {
          vizId: 'vram-kv-cache-lab',
          goal: {
            ar: 'غيّر حجم النموذج، طول السياق، التزامن، والتكميم لمشاهدة كيف يتجاوز KV Cache سعة البطاقة وتأثير GQA.',
            en: 'Adjust parameter count, context length, concurrency, and quantization to see KV Cache VRAM scaling in real time.',
          },
        },
      },
      {
        id: 'b203-2-callout',
        type: 'callout',
        calloutTone: 'tip',
        title: { ar: 'جسر مباشر نحو التخصص المتقدم (Advanced NLP & Arabic Language Intelligence)', en: 'Gateway to Advanced NLP & Arabic Language Intelligence' },
        body: {
          ar: 'إتقانك لـ AIB-203 (خصوبة التقطيع العربي، القناع السببي، KV Cache، AraBERT، و LoRA) يجهّزك مباشرة للانتقال إلى مسار هندسة اللغويات العربية المتقدمة (NLP-A إلى NLP-F) الذي يغطي الصرف العربي، اللهجات، البحث العربي، والتقييم الدقيق.',
          en: 'Mastering AIB-203 (Arabic BPE fertility, causal masking, KV Cache math, AraBERT, and LoRA) prepares you directly for the Advanced NLP & Arabic Language Intelligence specialization track.',
        },
      },
      {
        id: 'b203-2-quiz-1',
        type: 'quiz',
        title: { ar: 'تحقق فهم ١: لماذا يسبّب KV Cache نفاد VRAM تحت التزامن؟', en: 'Checkpoint 1: Why KV Cache Triggers Concurrency OOM' },
        quizQuestionId: 'q-aib203-kv-cache-scaling',
      },
      {
        id: 'b203-2-quiz-2',
        type: 'quiz',
        title: { ar: 'تقييم ذاتي معماري: مراحل SFT/DPO و LoRA/QLoRA مقابل AraBERT', en: 'Architectural Rubric Check: SFT/DPO, LoRA/QLoRA vs AraBERT' },
        quizQuestionId: 'q-aib203-lora-qlora-stages',
      },
      {
        id: 'b203-2-project',
        type: 'project_link',
        title: { ar: 'ربط المشروع: حاسبة KV Cache وإعداد ضبط AraBERT / LoRA', en: 'Project Link: KV Cache Calculator & AraBERT/LoRA Config' },
        projectLinkConfig: {
          projectSlug: 'arabic-minigpt-arabert-lora-studio',
          milestoneId: 'ms-203-2',
          rationale: {
            ar: 'نفّذ llm/kv_budget.py وملف configs/lora_arabic.yaml لإتمام مشروع AIB-203 بالكامل.',
            en: 'Build llm/kv_budget.py and configs/lora_arabic.yaml to complete Milestone 2 of the AIB-203 project.',
          },
        },
      },
      {
        id: 'b203-2-reflection',
        type: 'reflection',
        title: { ar: 'تأمل هندسي', en: 'Engineering Reflection' },
        body: {
          ar: 'قبل أن تقرر تدريب LoRA لنموذج لغوي على تذاكر دعم عربية، ما التجربتان الأرخص اللتان يجب أن تجربهما أولاً لإثبات الحاجة الفعلية للضبط الدقيق؟',
          en: 'Before launching a LoRA fine-tuning run for Arabic support tickets, which two cheaper baselines should you benchmark first to prove fine-tuning is truly needed?',
        },
      },
    ],
  },
};
