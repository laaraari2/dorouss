import { InteractiveLesson } from "../types";

export const audioUtils = {
  decode(base64: string) {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  },
  encode(bytes: Uint8Array) {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  },
  async decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> {
    // Detect WAV container ("RIFF" header returned by gemini-3.8-flash-lite-tts)
    const isWav =
      data.byteLength >= 12 &&
      data[0] === 0x52 &&
      data[1] === 0x49 &&
      data[2] === 0x46 &&
      data[3] === 0x46;

    if (isWav) {
      const wavSlice = data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength);
      return await ctx.decodeAudioData(wavSlice);
    }

    const sampleCount = Math.floor(data.byteLength / 2);
    const dataInt16 = new Int16Array(data.buffer, data.byteOffset, sampleCount);
    const frameCount = Math.floor(dataInt16.length / numChannels);
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  },
  speakWithBrowserTTS(
    rawText: string,
    options?: { isFrench?: boolean; rate?: number; onEnd?: () => void }
  ): () => void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !rawText?.trim()) {
      options?.onEnd?.();
      return () => {};
    }
    try {
      window.speechSynthesis.cancel();
      const cleaned = rawText
        .replace(/\$\$[\s\S]*?\$\$/g, ' ')
        .replace(/\$[^$]*\$/g, ' ')
        .replace(/[#*_`>~]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 1000);
      if (!cleaned) {
        options?.onEnd?.();
        return () => {};
      }

      const utterance = new SpeechSynthesisUtterance(cleaned);
      const hasArabic = /[\u0600-\u06FF]/.test(cleaned);
      const targetLang = hasArabic && !options?.isFrench ? 'ar-MA' : 'fr-FR';
      utterance.lang = targetLang;
      utterance.rate = options?.rate ?? 1;

      const voices = window.speechSynthesis.getVoices();
      const preferredVoice =
        voices.find((v) => v.lang.toLowerCase().startsWith(targetLang.toLowerCase())) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(targetLang.split('-')[0]));
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      if (options?.onEnd) {
        utterance.onend = () => options.onEnd?.();
        utterance.onerror = () => options.onEnd?.();
      }
      window.speechSynthesis.speak(utterance);
      return () => {
        try {
          utterance.onend = null;
          utterance.onerror = null;
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      };
    } catch {
      options?.onEnd?.();
      return () => {};
    }
  }
};

export class GeminiService {
  private static ttsMemoryCache = new Map<string, string>();
  private static ttsQuotaBlockedUntil = 0;

  private static isFrenchRequired(subject: string, isInternational: boolean): boolean {
    const frenchKeywords = ['français', 'french', 'الفرنسية', 'physique', 'svt', 'sciences de la vie', 'biof', 'chimie'];
    return isInternational || frenchKeywords.some(kw => subject.toLowerCase().includes(kw));
  }

  private static async postJson<T = any>(url: string, body: any): Promise<T> {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 75000);

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      const rawText = await res.text();
      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      let parsed: any = null;

      if (rawText && (contentType.includes('application/json') || rawText.trim().startsWith('{') || rawText.trim().startsWith('['))) {
        try {
          parsed = JSON.parse(rawText);
        } catch {
          parsed = null;
        }
      }

      if (!res.ok) {
        throw new Error(
          parsed?.error ||
            (rawText.trim().startsWith('<')
              ? 'الخادم في طور الإقلاع أو مشغول مؤقتاً، يرجى إعادة المحاولة.'
              : `Request failed with status ${res.status}`)
        );
      }

      if (!parsed) {
        throw new Error('استجابة غير صالحة من الخادم، يرجى إعادة المحاولة.');
      }

      return parsed as T;
    } finally {
      window.clearTimeout(timeoutId);
    }
  }

  static async fetchLocalExams(level: string, subject: string, isBIOF: boolean) {
    try {
      const data = await this.postJson<{ text: string }>('/api/gemini/generate', {
        prompt: `اقترح نماذج وهيكل امتحانات محلية وجهوية موحدة في المغرب لمادة "${subject}" مستوى "${level}" ${isBIOF ? '(BIOF - بالفرنسية)' : ''} مع توزيع النقط حسب الأطر المرجعية الرسمية للموسم الدراسي الحالي.`,
        temperature: 0.2,
      });
      return data.text || null;
    } catch (e) {
      return null;
    }
  }

  static async generateLessonSummary(level: string, subject: string, lessonTitle: string, isInternational: boolean = false) {
    const forceFrench = this.isFrenchRequired(subject, isInternational);
    const prompt = forceFrench
      ? `Tâche: Rédiger un résumé pédagogique clair, structuré et complet pour la leçon "${lessonTitle}" (${level} - ${subject}, Programme National Marocain).
Inclure:
1. Notions et définitions clés.
2. Axes principaux et formules/règles à retenir (en Markdown et LaTeX si besoin).
3. Synthèse finale prête pour la révision.
Répondez en FRANÇAIS académique.`
      : `المهمة: توليد ملخص بيداغوجي مركز وشامل لدرس "${lessonTitle}" للمستوى "${level}" في مادة "${subject}" وفق المنهاج المغربي الرسمي.
يجب أن يتضمن الملخص:
1. المفاهيم والمصطلحات الأساسية (تعاريف واضحة ومضبوطة).
2. المحاور والأفكار الرئيسية والقواعد الأساسية.
3. خلاصة جامعة مركزة (ما يجب ضبطه للفرض أو الامتحان).
الأسلوب: تربوي منظم وواضح للتلميذ والأستاذ. استخدم Markdown و LaTeX عند الحاجة.`;

    try {
      const data = await this.postJson<{ text: string }>('/api/gemini/generate', {
        prompt,
        temperature: 0.3,
      });
      return data.text || '';
    } catch (e) {
      return null;
    }
  }

  static async generateInteractiveLesson(level: string, subject: string, lessonTitle: string, isInternational: boolean = false): Promise<InteractiveLesson | null> {
    const forceFrench = this.isFrenchRequired(subject, isInternational);
    try {
      return await this.postJson<InteractiveLesson>('/api/gemini/interactive-lesson', {
        level,
        subject,
        lessonTitle,
        isInternational: forceFrench,
      });
    } catch (e) {
      console.error('Interactive lesson error:', e);
      return null;
    }
  }

  static async generateLessonExplanation(level: string, subject: string, lessonTitle: string, isInternational: boolean = false) {
    const forceFrench = this.isFrenchRequired(subject, isInternational);
    const prompt = forceFrench
      ? `Rédigez une explication pédagogique professionnelle en FRANÇAIS pour la leçon "${lessonTitle}" destinée aux élèves de "${level}" dans la matière "${subject}" (Programme Marocain).
Sections à inclure: 1. Objectifs du cours, 2. Explication détaillée avec exemples concrets, 3. Résumé/Conclusion.
Utilisez le format Markdown et LaTeX pour les formules. Répondez UNIQUEMENT en français.`
      : `اشرح درس "${lessonTitle}" للمستوى "${level}" مادة "${subject}" حسب المنهاج المغربي الرسمي.
الأقسام: 1. أهداف الدرس، 2. شرح المفاهيم بالأمثلة التطبيقية، 3. خلاصة مركزة.
استخدم لغة تربوية رصينة وواضحة. استخدم Markdown و LaTeX.`;

    try {
      const data = await this.postJson<{ text: string }>('/api/gemini/generate', {
        prompt,
        temperature: 0.2,
      });
      return data.text || '';
    } catch (e) {
      return null;
    }
  }

  static async generateLessonPlan(level: string, subject: string, topic: string, isInternational: boolean = false) {
    const forceFrench = this.isFrenchRequired(subject, isInternational);
    const prompt = forceFrench
      ? `Générez une fiche pédagogique officielle (Lesson Plan) en FRANÇAIS selon les normes du Ministère de l'Éducation Nationale du Maroc pour la leçon "${topic}" (${level}, ${subject}). Format JSON.`
      : `المهمة: توليد جذاذة تربوية رسمية متكاملة باللغة العربية وفق التوجيهات التربوية للمنهاج المغربي لدرس "${topic}" (${level}، مادة ${subject}). Format JSON.`;

    try {
      const data = await this.postJson<{ text: string }>('/api/gemini/generate', {
        prompt,
        schemaType: 'LESSON_PLAN',
        temperature: 0.25,
      });
      return JSON.parse(data.text || '{}');
    } catch (e) {
      return null;
    }
  }

  static async generateSpeech(text: string): Promise<string | null> {
    const normalized = text?.trim();
    if (!normalized) return null;

    const cached = this.ttsMemoryCache.get(normalized);
    if (cached) return cached;

    if (Date.now() < this.ttsQuotaBlockedUntil) {
      return null;
    }

    try {
      const data = await this.postJson<{
        audioBase64: string | null;
        ttsFallback?: boolean;
        reason?: string;
      }>('/api/gemini/tts', { text: normalized });

      if (data.reason === 'quota_exceeded') {
        this.ttsQuotaBlockedUntil = Date.now() + 15 * 60 * 1000;
      }

      if (data.audioBase64) {
        if (this.ttsMemoryCache.size >= 40) {
          const firstKey = this.ttsMemoryCache.keys().next().value;
          if (firstKey) this.ttsMemoryCache.delete(firstKey);
        }
        this.ttsMemoryCache.set(normalized, data.audioBase64);
        return data.audioBase64;
      }
      return null;
    } catch {
      return null;
    }
  }

  static async generateImage(_prompt: string, _aspectRatio: "1:1" | "4:3" | "16:9") {
    // Visual illustrations are rendered natively via interactive diagrams in the lesson studio
    return null;
  }

  static async generateVideo(_prompt: string, onProgress: (msg: string) => void) {
    onProgress('استخدم مشغل الدروس التفاعلي كالفيديو داخل كل درس لعرض فوري وسريع.');
    return null;
  }

  static getCachedLesson(level: string, subject: string, title: string) {
    const key = `lesson_data_${level}_${subject}_${title}`;
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  }

  static saveLessonToCache(level: string, subject: string, title: string, content: string, imageUrl: string | null) {
    const key = `lesson_data_${level}_${subject}_${title}`;
    localStorage.setItem(key, JSON.stringify({ content, imageUrl, timestamp: Date.now() }));

    const savedList = localStorage.getItem('saved_lessons_index');
    const index = savedList ? JSON.parse(savedList) : [];
    const lessonId = `${level}-${subject}-${title}`;
    if (!index.includes(lessonId)) {
      index.push(lessonId);
      localStorage.setItem('saved_lessons_index', JSON.stringify(index));
    }
  }

  static isLessonSaved(level: string, subject: string, title: string): boolean {
    const savedList = localStorage.getItem('saved_lessons_index');
    if (!savedList) return false;
    const index = JSON.parse(savedList);
    return index.includes(`${level}-${subject}-${title}`);
  }

  static async generateExam(level: string, subject: string, topics: string, semester: string, examNumber: string, isStandardized: boolean = false): Promise<{ exam: any } | null> {
    const isBIOF = subject.toLowerCase().includes('biof') || subject.toLowerCase().includes('français') || subject.toLowerCase().includes('french') || subject.toLowerCase().includes('physique') || subject.toLowerCase().includes('svt');

    const examTypeLabel = isStandardized
      ? (isBIOF ? "Examen Local Normalisé (3AC)" : "الامتحان المحلي الموحد (الثالثة إعدادي)")
      : (isBIOF ? "Contrôle Continu" : "فرض محروس");

    const prompt = isBIOF
      ? `Task: Generate a comprehensive Moroccan ${examTypeLabel} in FRENCH for "${level}", subject: "${subject}".
Curriculum: Moroccan Official Program.
Topics: ${topics}.
${isStandardized ? "CRITICAL: Adhere to the 'Cadre Référentiel' for 3rd Year Middle School. Ensure total points = 20." : "Structure: Multiple exercises with clear instructions and specific points (total 20)."}
Format: JSON only.`
      : `المهمة: توليد ${examTypeLabel} مغربي احترافي متكامل، مستوى ${level}، مادة ${subject} (${semester} - نموذج ${examNumber}).
المرجع: المنهاج المغربي الرسمي.
الدروس: ${topics}.
${isStandardized ? "تنبيه بيداغوجي: التزم بالإطار المرجعي للامتحان المحلي الموحد. المجموع يجب أن يكون 20 نقطة مع سلم تنقيط دقيق وتصحيح مفصل." : "القواعد: تمارين متنوعة ومنظمة مع سلم تنقيط دقيق (المجموع 20) وتصحيح مفصل."}
JSON format.`;

    try {
      const data = await this.postJson<{ text: string }>('/api/gemini/generate', {
        prompt,
        schemaType: 'EXAM',
        temperature: 0.25,
      });
      const text = data.text?.trim();
      if (!text) return null;
      return { exam: JSON.parse(text) };
    } catch (e) {
      return null;
    }
  }

  static async generateQuiz(level: string, subject: string, topics: string[], isInternational: boolean = false, numQuestions: number = 10) {
    const forceFrench = this.isFrenchRequired(subject, isInternational);
    const topicsStr = topics.join(', ');
    const prompt = `Task: Generate a high-quality educational quiz (Multiple Choice Questions) for Moroccan students.
Context: Level ${level}, Subject ${subject}.
Topics to cover: ${topicsStr}.
Requirements:
1. Provide EXACTLY ${numQuestions} questions.
2. Each question must have 4 options.
3. Ensure a mix of difficulty levels.
4. Provide a clear pedagogical explanation for the correct answer.
Language: ${forceFrench ? 'FRENCH (BIOF style)' : 'ARABIC (Official Moroccan Curriculum style)'}.
Format: Return ONLY a valid JSON object matching the response schema.`;

    try {
      const data = await this.postJson<{ text: string }>('/api/gemini/generate', {
        prompt,
        schemaType: 'QUIZ',
        temperature: 0.3,
      });
      return JSON.parse(data.text || '{}');
    } catch (e) {
      return null;
    }
  }

  static async generateMarketingContent(target: string, platform: string) {
    const prompt = `You are a world-class Moroccan Marketing & Sales Expert.
Task: Write a high-conversion sales copy for the app "Prof Maroc AI" created by "Mustapha Laaraari".
Target Audience: ${target}
Platform: ${platform}
Core Features to highlight: Complete built-in Moroccan curriculum database, Instant Golden Lesson Plans, Interactive Video-Style Lessons, AI Summaries, Automatic Exam Generation, Handwritten correction scanner, and Interactive Quizzes.
Language Style: If platform is WhatsApp/Facebook, use Moroccan Darija (Professional and warm). If LinkedIn, use Modern Standard Arabic or French.
Return only valid JSON.`;

    try {
      const data = await this.postJson<{ text: string }>('/api/gemini/generate', {
        prompt,
        schemaType: 'MARKETING',
        temperature: 0.5,
      });
      return JSON.parse(data.text || '{}');
    } catch (e) {
      console.error('Marketing Gen Error:', e);
      return null;
    }
  }

  static async generateText(prompt: string, _history: any[] = [], systemInstruction?: string) {
    try {
      return await this.postJson<{ text: string }>('/api/gemini/generate', {
        prompt,
        systemInstruction,
      });
    } catch (e) {
      return { text: '' };
    }
  }

  static saveToLibrary(item: any) {
    const saved = localStorage.getItem('prof_maroc_library');
    const items = saved ? JSON.parse(saved) : [];
    items.unshift({ ...item, id: Date.now().toString(), date: new Date().toLocaleDateString() });
    localStorage.setItem('prof_maroc_library', JSON.stringify(items));
  }

  static getLibraryItems(): any[] {
    const saved = localStorage.getItem('prof_maroc_library');
    return saved ? JSON.parse(saved) : [];
  }

  static async analyzeAnswerSheet(image: string, context: string) {
    try {
      const data = await this.postJson<{ text: string }>('/api/gemini/vision', {
        images: [image],
        prompt: `أنت أستاذ مغربي خبير في التصحيح البيداغوجي. صحح ورقة التلميذ التالية بدقة مع إعطاء النقطة والملاحظات التربوية. السياق: ${context}`,
      });
      return data.text || '';
    } catch (e) {
      return 'Error';
    }
  }

  static async analyzeDualImages(arImage: string, frImage: string) {
    try {
      const data = await this.postJson<{ text: string }>('/api/gemini/vision', {
        images: [arImage, frImage],
        prompt: 'قارن وحلل هاتين الوثيقتين البيداغوجيتين (العربية والفرنسية) بدقة، واستخرج أوجه التشابه والمصطلحات المقابلة.',
      });
      return data.text || '';
    } catch (e) {
      return 'Error';
    }
  }

  static async generateParentReport(studentName: string, subject: string, performance: string) {
    try {
      const data = await this.postJson<{ text: string }>('/api/gemini/generate', {
        prompt: `اكتب تقريراً تربوياً احترافياً ومهذباً لولي أمر التلميذ "${studentName}" في مادة "${subject}" بناءً على الملاحظات التالية: ${performance}`,
      });
      return data.text || '';
    } catch (e) {
      return '';
    }
  }
}
