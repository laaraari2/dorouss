export type CycleId = 'primary' | 'middle' | 'secondary';

export interface CurriculumSubjectMeta {
  name: string;
  nameFr: string;
  icon: string;
  color: string;
  canBeBiof?: boolean;
  defaultBiof?: boolean;
}

export interface LessonGroup {
  semester: string;
  semesterFr: string;
  lessons: string[];
  lessonsFr?: string[];
}

export interface CurriculumSection {
  id: CycleId;
  name: string;
  nameFr: string;
  levels: string[];
  icon: string;
  color: string;
}

export function getCurrentAcademicYear(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth(); // 0 = Jan, 8 = Sep
  const startYear = month >= 8 ? year : year - 1;
  return `${startYear}-${startYear + 1}`;
}

export const CURRENT_ACADEMIC_YEAR = getCurrentAcademicYear();

export const CURRICULUM_SECTIONS: CurriculumSection[] = [
  {
    id: 'primary',
    name: 'التعليم الابتدائي',
    nameFr: 'Enseignement Primaire',
    levels: ['الأول ابتدائي', 'الثاني ابتدائي', 'الثالث ابتدائي', 'الرابع ابتدائي', 'الخامس ابتدائي', 'السادس ابتدائي'],
    icon: 'fa-child-reaching',
    color: 'from-emerald-600 to-teal-500',
  },
  {
    id: 'middle',
    name: 'التعليم الإعدادي',
    nameFr: 'Collège',
    levels: ['الأولى إعدادي', 'الثانية إعدادي', 'الثالثة إعدادي'],
    icon: 'fa-book-open',
    color: 'from-indigo-600 to-purple-500',
  },
  {
    id: 'secondary',
    name: 'التعليم الثانوي التأهيلي',
    nameFr: 'Lycée Qualifiant',
    levels: ['الجذع المشترك', 'أولى باكالوريا', 'ثانية باكالوريا'],
    icon: 'fa-graduation-cap',
    color: 'from-amber-600 to-orange-500',
  },
];

export const SUBJECTS_BY_CYCLE: Record<CycleId, CurriculumSubjectMeta[]> = {
  primary: [
    { name: 'اللغة العربية', nameFr: 'Langue Arabe', icon: 'fa-book', color: 'bg-emerald-500' },
    { name: 'التربية الإسلامية', nameFr: 'Éducation Islamique', icon: 'fa-mosque', color: 'bg-teal-600' },
    { name: 'الرياضيات', nameFr: 'Mathématiques', icon: 'fa-calculator', color: 'bg-blue-500', canBeBiof: true },
    { name: 'النشاط العلمي', nameFr: 'Éveil Scientifique', icon: 'fa-flask', color: 'bg-amber-500', canBeBiof: true },
    { name: 'الاجتماعيات', nameFr: 'Histoire-Géographie', icon: 'fa-earth-africa', color: 'bg-orange-500' },
    { name: 'اللغة الفرنسية', nameFr: 'Français', icon: 'fa-language', color: 'bg-rose-500', defaultBiof: true },
  ],
  middle: [
    { name: 'اللغة العربية', nameFr: 'Langue Arabe', icon: 'fa-pen-nib', color: 'bg-orange-500' },
    { name: 'التربية الإسلامية', nameFr: 'Éducation Islamique', icon: 'fa-mosque', color: 'bg-teal-600' },
    { name: 'الاجتماعيات', nameFr: 'Histoire-Géo & Éd. Civique', icon: 'fa-earth-africa', color: 'bg-orange-600' },
    { name: 'الرياضيات', nameFr: 'Mathématiques', icon: 'fa-calculator', color: 'bg-blue-500', canBeBiof: true },
    { name: 'الفيزياء والكيمياء', nameFr: 'Physique-Chimie', icon: 'fa-atom', color: 'bg-indigo-500', canBeBiof: true },
    { name: 'علوم الحياة والأرض', nameFr: 'SVT', icon: 'fa-leaf', color: 'bg-emerald-500', canBeBiof: true },
    { name: 'اللغة الفرنسية', nameFr: 'Français', icon: 'fa-language', color: 'bg-rose-600', defaultBiof: true },
    { name: 'اللغة الإنجليزية', nameFr: 'English', icon: 'fa-globe', color: 'bg-sky-600', defaultBiof: true },
  ],
  secondary: [
    { name: 'الرياضيات', nameFr: 'Mathématiques', icon: 'fa-square-root-variable', color: 'bg-blue-600', canBeBiof: true },
    { name: 'الفيزياء والكيمياء', nameFr: 'Physique-Chimie', icon: 'fa-microscope', color: 'bg-indigo-600', canBeBiof: true },
    { name: 'علوم الحياة والأرض', nameFr: 'SVT', icon: 'fa-dna', color: 'bg-emerald-600', canBeBiof: true },
    { name: 'الفلسفة', nameFr: 'Philosophie', icon: 'fa-brain', color: 'bg-purple-600' },
    { name: 'التربية الإسلامية', nameFr: 'Éducation Islamique', icon: 'fa-mosque', color: 'bg-teal-600' },
    { name: 'الاجتماعيات', nameFr: 'Histoire-Géographie', icon: 'fa-earth-africa', color: 'bg-orange-600' },
    { name: 'اللغة العربية', nameFr: 'Langue Arabe', icon: 'fa-book', color: 'bg-amber-600' },
    { name: 'اللغة الفرنسية', nameFr: 'Français', icon: 'fa-language', color: 'bg-rose-500', defaultBiof: true },
  ],
};

// Complete Moroccan National Curriculum Data (Level -> Subject -> Semesters & Lessons)
export const MOROCCAN_CURRICULUM_DATA: Record<string, Record<string, LessonGroup[]>> = {
  // ======================== التعليم الابتدائي ========================
  'الأول ابتدائي': {
    'اللغة العربية': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'الوحدة 1: الأسرة (الحروف: د، م، ر، ب)',
          'الوحدة 2: المدرسة (الحروف: س، ف، ل، ص)',
          'الوحدة 3: الهندام والنظافة (الحروف: ذ، ز، ط، ض)',
          'القراءة المقطعية والوعي الصوتي',
          'الكتابة والنقل والإملاء التمهيدي',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'الوحدة 4: الحي والقرية (الحروف: ن، ع، ت، ظ)',
          'الوحدة 5: البيئة والطبيعة (الحروف: ح، هـ، خ، غ)',
          'الوحدة 6: اللعب والمرح (الحروف: ك، ش، ي، و)',
          'التواصل الشفهي وبناء الجمل البسيطة',
          'أنشطة القراءة الطليقة والإنتاج الكتابي',
        ],
      },
    ],
    'التربية الإسلامية': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'التزكية: سورة الفاتحة وسورة الإخلاص',
          'التزكية: الله ربي الخالق الرازق',
          'الاقتداء: مولد الرسول صلى الله عليه وسلم ونشأته',
          'الاستجابة: أتهيأ للوضوء وأصلي',
          'القسط والحكمة: أحب والدي وأحترمهما',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'التزكية: سورة الفيل وسورة قريش',
          'الاقتداء: الرسول الأمين في صغره',
          'الاستجابة: أحافظ على نظافة بدني وثيابي',
          'القسط: أحفظ الأمانة وأقول الصدق',
          'الحكمة: أرحم الحيوان وأرفق به',
        ],
      },
    ],
    'الرياضيات': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'الأعداد من 1 إلى 5: قراءة وكتابة ومقارنة',
          'الأعداد من 6 إلى 9 ومفهوم الصفر',
          'الجمع في نطاق الأعداد من 0 إلى 9',
          'تنظيم الفضاء: فوق، تحت، أمام، وراء',
          'الأعداد من 10 إلى 20 ومقارنتها',
        ],
        lessonsFr: [
          'Les nombres de 1 à 5 : lecture et comparaison',
          'Les nombres de 6 à 9 et le zéro',
          'Addition des nombres de 0 à 9',
          'Repérage dans l’espace',
          'Les nombres de 10 à 20',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'الأعداد من 21 إلى 50 ثم إلى 99',
          'الطرح دون احتفاظ والجمع بالاحتفاظ',
          'الأشكال الهندسية: المربع، المستطيل، المثلث، القرص',
          'قياس الأطوال والكتل بالمقارنة المباشرة',
          'قراءة الساعة التامة واليوم والأسبوع',
        ],
        lessonsFr: [
          'Les nombres de 21 à 99',
          'Soustraction sans retenue et addition avec retenue',
          'Figures géométriques simples',
          'Comparaison des longueurs et masses',
          'Lecture de l’heure et jours de la semaine',
        ],
      },
    ],
    'النشاط العلمي': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'الحواس الخمس واكتشاف المحيط',
          'أجزاء جسم الإنسان والحركة والمفاصل',
          'التغذية الصحية ونمو الطفل',
        ],
        lessonsFr: [
          'Les cinq sens et la découverte du milieu',
          'Les parties du corps humain et les articulations',
          'Alimentation saine et croissance',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'الماء في الطبيعة وأهميته للكائنات الحية',
          'النباتات والحيوانات في محيطنا',
          'أوقات اليوم وفصول السنة الأربعة',
        ],
        lessonsFr: [
          'L’eau dans la nature et son importance',
          'Les plantes et les animaux de notre milieu',
          'Les moments de la journée et les saisons',
        ],
      },
    ],
    'اللغة الفرنسية': [
      {
        semester: 'Semestre 1',
        semesterFr: 'Semestre 1',
        lessons: [
          'Unité 1 : La famille (Se présenter)',
          'Unité 2 : L’école (Les fournitures scolaires)',
          'Unité 3 : La nourriture et la santé',
        ],
      },
      {
        semester: 'Semestre 2',
        semesterFr: 'Semestre 2',
        lessons: [
          'Unité 4 : Mon village, ma ville',
          'Unité 5 : Mes amis les animaux',
          'Unité 6 : Les fêtes et les jeux',
        ],
      },
    ],
  },

  'الثاني ابتدائي': {
    'اللغة العربية': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'الوحدة 1: العائلة (النص الوظيفي والقراءة)',
          'الوحدة 2: الحياة المدرسية (الجملة الاسمية والفعلية)',
          'الوحدة 3: التغذية والصحة (المفرد والمثنى)',
          'الإملاء: التاء المربوطة والمبسوطة',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'الوحدة 4: القرية والمدينة (الضمائر المنفصلة)',
          'الوحدة 5: عالم الحيوان (الجملة الفعلية وأزمنة الفعل)',
          'الوحدة 6: الحفلات والأعياد (الاستفهام والنهي)',
          'التعبير الكتابي: ترتيب جمل وبناء فقرة',
        ],
      },
    ],
    'التربية الإسلامية': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'التزكية: سورة الفلق وسورة الناس وسورة المسد',
          'التزكية: الله الواحد الأحد السميع البصير',
          'الاقتداء: كفالة الرسول صلى الله عليه وسلم ورعايته',
          'الاستجابة: أتقن الوضوء وأؤدي الصلوات المفروضة',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'التزكية: سورة الشرح وسورة الضحى',
          'الاقتداء: الرسول الكريم في صدقه وأمانته',
          'الاستجابة: أذكر الله وأدعوه',
          'القسط والحكمة: أتعاون مع أصدقائي وأصل رحمي',
        ],
      },
    ],
    'الرياضيات': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'الأعداد من 0 إلى 999: قراءة وتفكيك ومقارنة',
          'الجمع والطرح بالاحتفاظ في نطاق 999',
          'قياس الأطوال: المتر والسنتيمتر',
          'الزاوية القائمة والمستقيمات المتوازية والمتعامدة',
        ],
        lessonsFr: [
          'Les nombres de 0 à 999',
          'Addition et soustraction avec retenue (0 à 999)',
          'Mesure des longueurs : mètre et centimètre',
          'Angle droit, droites parallèles et perpendiculaires',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'مفهوم الضرب وجداول الضرب (من 2 إلى 9)',
          'الضرب في عدد من رقم واحد',
          'قياس الكتل: الكيلوغرام والغرام',
          'المجسمات الهندسية والزمن (الساعة والدقيقة)',
        ],
        lessonsFr: [
          'Sens de la multiplication et tables de 2 à 9',
          'Multiplication par un nombre à un chiffre',
          'Mesure des masses : kg et g',
          'Solides géométriques et lecture de l’heure',
        ],
      },
    ],
    'النشاط العلمي': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'صحة الإنسان والحواس والتنفس',
          'النمو والتغذية والأسنان',
          'الحالات الثلاث للمادة (صلبة، سائلة، غازية)',
        ],
        lessonsFr: [
          'Santé humaine, sens et respiration',
          'Croissance, alimentation et dents',
          'Les trois états de la matière',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'تنوع النباتات وأجزاء النبتة',
          'تنوع الحيوانات وأوساط عيشها',
          'الحركة والقوى البسيطة (الدفع والجذب)',
        ],
        lessonsFr: [
          'Diversité et parties des plantes',
          'Diversité des animaux et milieux de vie',
          'Mouvements et forces simples',
        ],
      },
    ],
    'اللغة الفرنسية': [
      {
        semester: 'Semestre 1',
        semesterFr: 'Semestre 1',
        lessons: [
          'Unité 1 : La vie familiale',
          'Unité 2 : La vie scolaire',
          'Unité 3 : La nourriture et la santé',
        ],
      },
      {
        semester: 'Semestre 2',
        semesterFr: 'Semestre 2',
        lessons: [
          'Unité 4 : Mon village, ma ville',
          'Unité 5 : Le monde des animaux',
          'Unité 6 : Les fêtes et les voyages',
        ],
      },
    ],
  },

  'الثالث ابتدائي': {
    'اللغة العربية': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'الوحدة 1: عالم الأصدقاء (أقسام الكلمة)',
          'الوحدة 2: الحياة التعاونية (الجملة الفعلية: الفاعل)',
          'الوحدة 3: الوقاية من الأخطار (المفعول به)',
          'الإملاء: الهمزة المتطرفة واللام القمرية والشمسية',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'الوحدة 4: الحرف والمهن (المبتدأ والخبر)',
          'الوحدة 5: الماء والحياة (الفعل المضارع والأمر)',
          'الوحدة 6: الرحلات والأسفار (النعت وحروف الجر)',
          'التعبير الكتابي: كتابة حكاية أو رسالة قصيرة',
        ],
      },
    ],
    'التربية الإسلامية': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'التزكية: سورة الأعلى وسورة الطارق',
          'التزكية: الله الخالق الباري المصور',
          'الاقتداء: بدء الوحي ونزول القرآن في غار حراء',
          'الاستجابة: فرائض الوضوء ونواقضه',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'التزكية: سورة البروج وسورة الانشقاق',
          'الاقتداء: صبر الرسول وثباته في الدعوة',
          'الاستجابة: الصلوات الخمس وأوقاتها',
          'القسط والحكمة: أحافظ على الماء وأتجنب الغش',
        ],
      },
    ],
    'الرياضيات': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'الأعداد من 0 إلى 9999: قراءة وكتابة ومقارنة',
          'الجمع والطرح في نطاق 9999',
          'الضرب في عدد من رقمين',
          'قياس الأطوال (km, m, dm, cm, mm)',
          'محيط المربع والمستطيل والمثلث',
        ],
        lessonsFr: [
          'Les nombres de 0 à 9999',
          'Addition et soustraction (0 à 9999)',
          'Multiplication par un nombre à deux chiffres',
          'Mesure des longueurs (km, m, cm, mm)',
          'Périmètre du carré, rectangle et triangle',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'القسمة الإقليدية: تقديم وحساب الخارج المضبوط',
          'الأعداد الكسرية: تقديم، مقارنة وجمع',
          'التماثل المحوري والمجسمات',
          'قياس السعة (L, cL, mL) والكتل (kg, g)',
          'تنظيم ومعالجة البيانات (الجداول والمبيانات)',
        ],
        lessonsFr: [
          'La division euclidienne',
          'Les fractions : introduction, comparaison et addition',
          'Symétrie axiale et solides',
          'Mesures de capacité et de masse',
          'Organisation et traitement des données',
        ],
      },
    ],
    'النشاط العلمي': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'التنفس والتغذية عند الإنسان',
          'خصائص الهواء والاحتراقات البسيطة',
          'الذوبان والخلائط وفصل مكوناتها',
        ],
        lessonsFr: [
          'Respiration et nutrition chez l’Homme',
          'Propriétés de l’air et combustions',
          'Mélanges, dissolution et séparation',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'تصنيف الكائنات الحية والسلاسل الغذائية',
          'الضوء والظلال والدارات الكهربائية البسيطة',
          'الحرارة والمحرار والشمس كمصدر للطاقة',
        ],
        lessonsFr: [
          'Classification des êtres vivants et chaînes alimentaires',
          'Lumière, ombres et circuits électriques simples',
          'Chaleur, thermomètre et énergie solaire',
        ],
      },
    ],
    'اللغة الفرنسية': [
      {
        semester: 'Semestre 1',
        semesterFr: 'Semestre 1',
        lessons: [
          'Unité 1 : Le monde des amis',
          'Unité 2 : La vie associative',
          'Unité 3 : La protection contre les dangers',
        ],
      },
      {
        semester: 'Semestre 2',
        semesterFr: 'Semestre 2',
        lessons: [
          'Unité 4 : Métiers et professions',
          'Unité 5 : L’eau et la vie',
          'Unité 6 : Voyages et excursions',
        ],
      },
    ],
  },

  'الرابع ابتدائي': {
    'اللغة العربية': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'الوحدة 1: الحضارة المغربية (الجملة المفيدة وعلامات الترقيم)',
          'الوحدة 2: الحياة الثقافية والفنية (الفعل الصحيح والمعتل)',
          'الوحدة 3: الهوايات (الفاعل الظاهر والضمير، المفعول به)',
          'الإملاء: التاء المربوطة والمبسوطة وهمزتا الوصل والقطع',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'الوحدة 4: الفلاحة والصناعة والتجارة (كان وأخواتها، إن وأخواتها)',
          'الوحدة 5: الغابة (الفعل المضارع المنصوب والمجزوم)',
          'الوحدة 6: السياحة (الأسماء الموصولة وأسماء الإشارة)',
          'التعبير الكتابي: تلخيص نص وتوليد الأفكار',
        ],
      },
    ],
    'التربية الإسلامية': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'التزكية: سورة الإنسان وسورة العلق',
          'التزكية: أؤمن بالله وكتبه ورسله',
          'الاقتداء: إسلام خديجة وعلي رضي الله عنهما',
          'الاستجابة: شروط الصلاة وفرائضها وسننها',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'التزكية: سورة المزمل وسورة الليل',
          'الاقتداء: تبليغ الرسالة والصبر على الأذى',
          'الاستجابة: صلاة الجماعة والجمعة ومبطلات الصلاة',
          'القسط والحكمة: أرعى حق المسكين وأصلح بين المتخاصمين',
        ],
      },
    ],
    'الرياضيات': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'الأعداد من 0 إلى 999 999: قراءة، كتابة، مقارنة وترتيب',
          'الجمع والطرح والضرب في نطاق الأعداد الكبيرة',
          'تنظيم ومعالجة البيانات وقياس المساحات (المتر المربع)',
          'المضاعفات والقواسم وقابلية القسمة على 2 و3 و5 و9',
          'الأعداد الكسرية: الاختزال، توحيد المقام، الجمع والطرح',
        ],
        lessonsFr: [
          'Les grands nombres jusqu’à 999 999',
          'Addition, soustraction et multiplication',
          'Traitement des données et mesure des aires (m²)',
          'Multiples, diviseurs et critères de divisibilité',
          'Fractions : simplification, addition et soustraction',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'الأعداد العشرية: تقديم، مقارنة والجمع والطرح',
          'القسمة الإقليدية على عدد من رقمين',
          'التناسبية: معامل التناسب والسرعة المتوسطة',
          'مساحة ومحيط الأشكال الهندسية (المربع، المستطيل، المعين)',
          'الدائرة والقرص والتكبير والتصغير',
        ],
        lessonsFr: [
          'Les nombres décimaux : comparaison et opérations',
          'Division euclidienne par un nombre à deux chiffres',
          'Proportionnalité et vitesse moyenne',
          'Périmètre et aire (carré, rectangle, losange)',
          'Cercle, disque, agrandissement et réduction',
        ],
      },
    ],
    'النشاط العلمي': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'صحة الإنسان والوقاية من الأمراض',
          'تأثير الإنسان على البيئة والتلوث',
          'تغيرات المادة (الانصهار، التبخر، التجمد)',
        ],
        lessonsFr: [
          'Santé humaine et prévention des maladies',
          'Impact de l’Homme sur l’environnement',
          'Changements d’état de la matière',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'توالد الكائنات الحية وتكيف النباتات والحيوانات',
          'مصادر الطاقة والدارات الكهربائية البسيطة',
          'حركة الأرض والقمر وتعاقب الليل والنهار والفصول',
        ],
        lessonsFr: [
          'Reproduction et adaptation des êtres vivants',
          'Sources d’énergie et circuits électriques',
          'Mouvement de la Terre et de la Lune',
        ],
      },
    ],
    'الاجتماعيات': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'التاريخ: تاريخ أسرتي والخط الزمني',
          'التاريخ: تاريخ مدرستي وحساب الزمن التاريخي',
          'الجغرافيا: قاعة الدرس ومحيطها (المفتاح والمقياس)',
          'التربية المدنية: هويتي الوطنية والعلم والنشيد الوطني',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'التاريخ: التراث المحلي في مدينتي أو قريتي',
          'الجغرافيا: الأنشطة الاقتصادية لسكان جهتنا',
          'التربية المدنية: حقوقي وواجباتي في المدرسة والأسرة',
          'التربية المدنية: ميثاق القسم والتعاون المدرسي',
        ],
      },
    ],
    'اللغة الفرنسية': [
      {
        semester: 'Semestre 1',
        semesterFr: 'Semestre 1',
        lessons: [
          'Unité 1 : La civilisation marocaine',
          'Unité 2 : La vie culturelle et artistique',
          'Unité 3 : Les loisirs',
        ],
      },
      {
        semester: 'Semestre 2',
        semesterFr: 'Semestre 2',
        lessons: [
          'Unité 4 : L’agriculture, l’industrie et le commerce',
          'Unité 5 : La forêt',
          'Unité 6 : Le tourisme',
        ],
      },
    ],
  },

  'الخامس ابتدائي': {
    'اللغة العربية': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'الوحدة 1: مغاربة العالم (المجرد والمزيد، المصادر)',
          'الوحدة 2: الواجبات والحقوق (الصحيح والمعتل، النواسخ الفعلية والحرفية)',
          'الوحدة 3: وسائل الاتصال والتواصل (المثنى والجمع بأنواعه)',
          'الإملاء: الهمزة المتوسطة والتنوين',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'الوحدة 4: الابتكارات والاختراعات (المفعول المطلق والمفعول لأجله)',
          'الوحدة 5: عالم البحار والفضاء (النعت والتوكيد)',
          'الوحدة 6: الألعاب والرياضة (الحال المفردة والجملة)',
          'التعبير الكتابي: كتابة مقال وتوسيع فكرة',
        ],
      },
    ],
    'التربية الإسلامية': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'التزكية: سورة الملك وسورة الحاقة',
          'التزكية: الإيمان بالله وملائكته واليوم الآخر',
          'الاقتداء: الهجرة إلى الحبشة ودعوة أهل الطائف',
          'الاستجابة: صلاة التراويح والعيدين والاستسقاء',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'التزكية: سورة المعارج وسورة المدثر',
          'الاقتداء: استشعار مسؤولية الدعوة والحكمة فيها',
          'الاستجابة: الصيام: معناه، شروطه، فوائده ومبطلاته',
          'القسط والحكمة: أعتني بالبيئة وأعترف بالفضل لأهله',
        ],
      },
    ],
    'الرياضيات': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'الملايين والملايير: قراءة وكتابة ومقارنة',
          'العمليات الأربع على الأعداد الصحيحة والعشرية',
          'الزوايا وأنواعها، المثلثات وإنشاءاتها الهندسية',
          'المضاعفات والقواسم والأعداد الكسرية (الضرب والقسمة)',
          'قياس الأطوال والكتل والمساحات (الهكتار والآر)',
        ],
        lessonsFr: [
          'Les millions et les milliards',
          'Les 4 opérations sur les entiers et décimaux',
          'Angles et constructions géométriques des triangles',
          'Multiples, diviseurs et multiplication/division des fractions',
          'Unités agraires (ha, a, ca) et mesures',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'الأعداد الستينية: الجمع والطرح',
          'التناسبية: النسبة المئوية، سلم التصاميم والخرائط',
          'مساحة المثلث ومتوازي الأضلاع وشبه المنحرف',
          'محيط الدائرة ومساحة القرص',
          'الموشور القائم والأسطوانة القائمة: المساحات الجانبية والكلية',
        ],
        lessonsFr: [
          'Nombres sexagésimaux : addition et soustraction',
          'Proportionnalité : pourcentage et échelle',
          'Aire du triangle, parallélogramme et trapèze',
          'Périmètre du cercle et aire du disque',
          'Prisme droit et cylindre droit',
        ],
      },
    ],
    'النشاط العلمي': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'الهضم والجهاز الهضمي والتنفس والدوران الدموي',
          'الجهاز البولي والتغذية المتوازنة',
          'التربة: مكوناتها، خصوبتها وحمايتها من التصحر',
        ],
        lessonsFr: [
          'Digestion, respiration et circulation sanguine',
          'Appareil urinaire et alimentation équilibrée',
          'Le sol : composition, fertilité et protection',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'الحفاظ على الكتلة والذوبان وفصل الخلائط',
          'الطاقة: أشكالها وتحولاتها والمغناطيس والكهرومغناطيسية',
          'المجموعة الشمسية وحركة الأرض حول الشمس',
        ],
        lessonsFr: [
          'Conservation de la masse et mélanges',
          'Énergie, transformations et électromagnétisme',
          'Le système solaire et les mouvements de la Terre',
        ],
      },
    ],
    'الاجتماعيات': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'التاريخ: المغرب القديم: الفينيقيون والقرطاجيون والممالك الأمازيغية',
          'التاريخ: الدولة الإدريسية وبناء فاس والمرابطون والموحدون',
          'الجغرافيا: خريطة المغرب: الموقع والحدود والتضاريس والمناخ',
          'التربية المدنية: الحق في الحياة، الحماية، والمشاركة',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'التاريخ: المرينيون والسعديون والعلويون: إشعاع حضاري',
          'الجغرافيا: توزيع السكان في المغرب والموارد المائية والفلاحية',
          'الجغرافيا: الصناعة والسياحة والتجارة بالمغرب',
          'التربية المدنية: السلامة الطرقية، التضامن، واحترام القوانين',
        ],
      },
    ],
    'اللغة الفرنسية': [
      {
        semester: 'Semestre 1',
        semesterFr: 'Semestre 1',
        lessons: [
          'Unité 1 : Les Marocains du monde',
          'Unité 2 : Devoirs et droits',
          'Unité 3 : Les technologies de l’information et de la communication',
        ],
      },
      {
        semester: 'Semestre 2',
        semesterFr: 'Semestre 2',
        lessons: [
          'Unité 4 : Inventions et créations',
          'Unité 5 : Le monde des océans et de l’espace',
          'Unité 6 : Jeux et sports',
        ],
      },
    ],
  },

  'السادس ابتدائي': {
    'اللغة العربية': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'الوحدة 1: حضارات كونية (تصريف الفعل الصحيح والمعتل)',
          'الوحدة 2: المواطنة والسلوك المدني (نصب وجزم المضارع والأفعال الخمسة)',
          'الوحدة 3: العلم والتكنولوجيا (الأسماء الخمسة، الميزان الصرفي، اسم الفاعل والمفعول)',
          'الإملاء: همزتا الوصل والقطع، همزة ابن، الألف اللينة',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'الوحدة 4: الطاقة في حياتنا (إعراب المثنى والجمع، الأسماء المقصورة والمنقوصة)',
          'الوحدة 5: تحديات العالم المعاصر (جمع التكسير، التمييز، الحال والجملة الحالية)',
          'الوحدة 6: إبداعات وفنون (الممنوع من الصرف، التوكيد، اسم الآلة واسم التفضيل)',
          'الاستعداد للامتحان الإقليمي الموحد (فهم المقروء والشكل والتعبير الكتابي)',
        ],
      },
    ],
    'التربية الإسلامية': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'التزكية: سورة الملك وسورة القلم وسورة المرسلات',
          'التزكية: الإيمان بالقدر خيره وشره ومعرفة الله من خلال مخلوقاته',
          'الاقتداء: بعثة الرسول صلى الله عليه وسلم والدعوة السرية والجهرية',
          'الاستجابة: مراتب الدين، سنن الصيام ومبيحات الإفطار',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'التزكية: سورة الجن وسورة نوح',
          'الاقتداء: صبر آل ياسر وحصار الشعب وقصة أم سلمة',
          'الاستجابة: صلاة التطوع وذكر الله وتلاوة القرآن',
          'القسط والحكمة: أفي بالعهد وأقدر المرأة وأساند المظلوم',
        ],
      },
    ],
    'الرياضيات': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'الملايين والملايير: العمليات الأربع وحل المسائل',
          'التوازي والتعامد وإنشاء الأشكال الهندسية والزوايا',
          'الأعداد العشرية والكسرية: المقارنة والعمليات الأربع',
          'المضاعفات والقواسم والأعداد الأولية والقوى 2 و3',
          'وحدات قياس الحجوم والسعات (m³, dm³, L) والمحيط والمساحة',
        ],
        lessonsFr: [
          'Grands nombres : les 4 opérations',
          'Parallélisme, perpendicularité et angles',
          'Nombres décimaux et fractions : opérations',
          'Multiples, diviseurs et puissances (carré et cube)',
          'Unités de volume et de capacité (m³, dm³, L)',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'التناسبية: الرأسمال وسعر الفائدة، الكتلة الحجمية، السرعة المتوسطة',
          'حجم الموشور القائم والأسطوانة القائمة والمكعب ومتوازي المستطيلات',
          'المساحات والمحيطات في المضلعات والقرص',
          'التماثل المحوري والإزاحة والتكبير والتصغير',
          'الاستعداد للامتحان الإقليمي الموحد (الأعداد، الهندسة، القياس، المسائل)',
        ],
        lessonsFr: [
          'Proportionnalité : capital, taux, masse volumique, vitesse',
          'Volumes : cube, pavé droit, prisme et cylindre',
          'Périmètres et aires des polygones et du disque',
          'Symétrie axiale, translation et agrandissement',
          'Préparation à l’Examen Normalisé Provincial',
        ],
      },
    ],
    'النشاط العلمي': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'مكونات الهواء والاحتراقات والتغيرات الكيميائية والفيزيائية',
          'الجهاز العصبي: الحساسية الشعورية، التحركية الإرادية واللاإرادية',
          'التوازن الغذائي وسوء التغذية وهدر الطعام',
        ],
        lessonsFr: [
          'L’air, combustions et transformations de la matière',
          'Le système nerveux : sensibilité et motricité',
          'Équilibre alimentaire et gaspillage',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'التوازن البيئي والعلاقات الغذائية في الوسط الطبيعي',
          'البلوغ والأعضاء التناسلية والتوالد عند الإنسان',
          'الطاقة الكهربائية: الإنتاج، الاستعمال والترشيد والرافعات',
        ],
        lessonsFr: [
          'Équilibre écologique et relations trophiques',
          'Puberté et reproduction humaine',
          'Énergie électrique et leviers',
        ],
      },
    ],
    'الاجتماعيات': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'التاريخ: منهجية عمل المؤرخ وأصول الإنسان العاقل بالمغرب (جبل إيغود)',
          'التاريخ: المغرب القديم: الحضارة الأمازيغية ومظاهر التأثير الفينيقي والروماني',
          'الجغرافيا: خريطة العالم المسطحة والكرة الأرضية: القارات والمحيطات',
          'التربية المدنية: أشارك في وضع ميثاق القسم وأحترم الحريات',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'التاريخ: المغرب في العصر الوسيط والحديث (الأدارسة، المرابطون، الموحدون، السعديون، العلويون)',
          'الجغرافيا: موقع المغرب ومميزاته الطبيعية والبشرية والاقتصادية',
          'التربية المدنية: الديمقراطية المحلية ومجلس الجماعة والمساواة بين الجنسين',
          'الاستعداد للامتحان الإقليمي الموحد في الاجتماعيات',
        ],
      },
    ],
    'اللغة الفرنسية': [
      {
        semester: 'Semestre 1',
        semesterFr: 'Semestre 1',
        lessons: [
          'Unité 1 : Des civilisations universelles',
          'Unité 2 : La citoyenneté et le comportement civique',
          'Unité 3 : Sciences et technologies',
        ],
      },
      {
        semester: 'Semestre 2',
        semesterFr: 'Semestre 2',
        lessons: [
          'Unité 4 : L’énergie dans notre vie',
          'Unité 5 : Les défis du monde contemporain',
          'Unité 6 : Créativité et arts (Préparation Examen Provincial)',
        ],
      },
    ],
  },

  // ======================== التعليم الإعدادي ========================
  'الأولى إعدادي': {
    'اللغة العربية': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'مجال القيم الإسلامية: الميزان الصرفي، المجرد والمزيد',
          'مجال القيم الوطنية والإنسانية: المعرب والمبني، الفعل الصحيح والمعتل',
          'مجال القيم الحضارية: النكرة والمعرفة، الضمائر المتصلة والمنفصلة',
          'التعبير والإنشاء: مهارة التفسير والتلخيص',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'المجال الاجتماعي والاقتصادي: أسماء الإشارة، الأسماء الموصولة',
          'المجال السكاني: أحوال المبتدأ والخبر، النواسخ الفعلية والحرفية',
          'المجال الفني والثقافي: الفعل اللازم والمتعدي، نائب الفاعل',
          'التعبير والإنشاء: مهارة كتابة الرسائل والبحث عن المعلومات',
        ],
      },
    ],
    'التربية الإسلامية': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'التزكية: سورة ق (الشطر الأول والثاني) - العقيدة الصحيحة',
          'الاقتداء: دار الأرقم بن أبي الأرقم: التعارف والتآخي',
          'الاستجابة: العبادة غاية الخلق: أركان الإسلام ومفهوم الطهارة',
          'القسط والحكمة: حق الله: تقوى الله، وحق النفس: حفظ الصحة',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'التزكية: سورة لقمان (الوصايا التربوية) - النظر والتفكر',
          'الاقتداء: صبر السابقين الأولين وهجرتهم إلى الحبشة',
          'الاستجابة: الصلاة: أحكامها ومقاصدها والغسل والتيمم',
          'القسط والحكمة: حق الغير: الرفق واللين، وإتقان العمل',
        ],
      },
    ],
    'الاجتماعيات': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'التاريخ: حضارة بلاد الرافدين وحضارة مصر القديمة',
          'التاريخ: الحضارة الإغريقية ونشأة الدولة الإسلامية',
          'الجغرافيا: الأرض: شكلها، تمثيلها والإحداثيات الجغرافية',
          'التربية على المواطنة: الكرامة، الحرية، المساواة، العدل',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'التاريخ: الخلفاء الراشدون والخلافة الإسلامية الكبرى (الأمويون والعباسيون)',
          'الجغرافيا: اليابس والماء، الغلاف الجوي والأنشطة البشرية',
          'التربية على المواطنة: التسامح، الديمقراطية، السلم، القاعدة القانونية',
        ],
      },
    ],
    'الرياضيات': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'العمليات على الأعداد الصحيحة والعشرية',
          'الكتابات الكسرية ومقارنة الأعداد الكسرية',
          'المستقيم وأجزاؤه (التوازي والتعامد)',
          'الأعداد العشرية النسبية: التقديم، الجمع، الطرح، الضرب والقسمة',
          'القوى في الأعداد العشرية النسبية',
          'المتفاوتة المثلثية وواسط قطعة ومجموع زوايا مثلث',
        ],
        lessonsFr: [
          'Opérations sur les nombres entiers et décimaux',
          'Écritures fractionnaires et opérations sur les fractions',
          'Notions de géométrie : parallélisme et perpendicularité',
          'Nombres décimaux relatifs : comparaison et opérations',
          'Puissances d’un nombre relatif',
          'Inégalité triangulaire, médiatrice et somme des angles',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'النشر والتعميل',
          'المعادلات من الدرجة الأولى بمجهول واحد',
          'التماثل المركزي ومتوازي الأضلاع والرباعيات الخاصة',
          'الزوايا المكونة من متوازيين وقاطع والدائرة',
          'المستقيم المدرج والمعلم في المستوى والتناسبية',
          'الموشور القائم والأسطوانة القائمة والإحصاء',
        ],
        lessonsFr: [
          'Développement et factorisation',
          'Équations du premier degré à une inconnue',
          'Symétrie centrale, parallélogramme et quadrilatères particuliers',
          'Angles formés par deux parallèles et une sécante & Cercle',
          'Repérage dans le plan et proportionnalité',
          'Prisme droit, cylindre et statistiques',
        ],
      },
    ],
    'الفيزياء والكيمياء': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'الماء في طبيعتنا وحالات المادة الثلاث',
          'قياس الحجم والكتلة والكتلة الحجمية',
          'الضغط والضغط الجوي والحرارة وتغيرات الحالة الفيزيائية',
          'الخلائط وفصل مكونات الخليط والذوبان والماء الصافي',
        ],
        lessonsFr: [
          'L’eau dans notre environnement et les 3 états de la matière',
          'Mesure de volume, masse et masse volumique',
          'Pression, pression atmosphérique et changements d’état',
          'Les mélanges, séparation, dissolution et traitement des eaux',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'الكهرباء من حولنا والدارة الكهربائية البسيطة',
          'الموصلات والعوازل والتركيب على التوالي وعلى التوازي',
          'التيار الكهربائي المستمر: الشدة والتوتر والمقاومة',
          'الوقاية من أخطار التيار الكهربائي',
        ],
        lessonsFr: [
          'L’électricité autour de nous et le circuit électrique simple',
          'Conducteurs, isolants, montage en série et en dérivation',
          'Courant électrique continu : intensité, tension et résistance',
          'Prévention des dangers du courant électrique',
        ],
      },
    ],
    'علوم الحياة والأرض': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'استكشاف وسط طبيعي وتنوع مكوناته',
          'التنفس في أوساط مختلفة (الهوائي والمائي)',
          'التغذية عند الكائنات الحية (العاشبة واللاحمة والنباتات الخضراء)',
          'العلاقات الغذائية والتوازنات الطبيعية',
        ],
        lessonsFr: [
          'Découverte d’un milieu naturel',
          'La respiration dans différents milieux',
          'L’alimentation chez les êtres vivants',
          'Relations trophiques et équilibres naturels',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'الخرجة الجيولوجية وتصنيف الصخور الرسوبية',
          'مراحل تشكل الصخور الرسوبية (الحث، النقل، الترسب، التصخر)',
          'المستحاثات والسلم الزمني الجيولوجي',
          'الموارد المائية وطرق ترشيدها وحمايتها',
        ],
        lessonsFr: [
          'Sortie géologique et classification des roches sédimentaires',
          'Formation des roches sédimentaires (érosion, transport, dépôt, diagenèse)',
          'Les fossiles et l’échelle stratigraphique',
          'Les ressources en eau et leur protection',
        ],
      },
    ],
    'اللغة الفرنسية': [
      {
        semester: 'Semestre 1',
        semesterFr: 'Semestre 1',
        lessons: [
          'Séquence 1 : Découvrir la structure du conte',
          'Séquence 2 : Rédiger le début et les péripéties d’un conte',
          'Séquence 3 : La description et les personnages du conte',
        ],
      },
      {
        semester: 'Semestre 2',
        semesterFr: 'Semestre 2',
        lessons: [
          'Séquence 4 : Le récit fantastique ou d’aventures',
          'Séquence 5 : Rédiger un dialogue dans un récit',
          'Séquence 6 : Le portrait moral et physique',
        ],
      },
    ],
  },

  'الثانية إعدادي': {
    'اللغة العربية': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'المجال الإسلامي والوطني: المثنى وملحقاته، جمع المذكر والمؤنث السالمان',
          'جمع التكسير (القلة والكثرة) والفاعل والمفعول به',
          'المفعول المطلق والمفعول لأجله والمفعول فيه',
          'التعبير والإنشاء: تلخيص نصوص وتقنية البحث عن المعلومات',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'المجال الاجتماعي والسكاني: المفعول معه، الحال، الاستثناء',
          'العدد: تذكيره وتأنيثه وإعرابه، التمييز',
          'النعت، التوكيد، العطف، البدل',
          'التعبير والإنشاء: التحويل والمحاكاة',
        ],
      },
    ],
    'التربية الإسلامية': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'التزكية: سورة النجم (الأشطر 1-3) - عالم الغيب والشهادة',
          'الاقتداء: هجرة الرسول صلى الله عليه وسلم إلى المدينة وبناء المسجد',
          'الاستجابة: الصيام: أحكامه ومقاصده وأعذار الفطر',
          'القسط والحكمة: حق الله: تعظيم حدود الله، وحق النفس: التوسط والاعتدال',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'التزكية: سورة الحجرات (أخلاق المؤمنين) - القرآن نور وهداية',
          'الاقتداء: غزوة بدر وأحد ودروس الثبات والشورى',
          'الاستجابة: الصوم وأعمال البر والصدقات',
          'القسط والحكمة: حق الغير: التآخي والمحبة، وحسن الخلق',
        ],
      },
    ],
    'الاجتماعيات': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'التاريخ: دراسة الدولة الإدريسية وازدهار الدولة المغربية (المرابطون والموحدون)',
          'التاريخ: تراجع الجهاد وبداية الغزو الإيبيري (الدولة المرينية والسعدية)',
          'الجغرافيا: المغرب: موقع استراتيجي، تضاريس وموارد سطحية وباطنية',
          'التربية على المواطنة: مقومات الدولة المغربية والدستور',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'التاريخ: النهضة الأوروبية، الاكتشافات الجغرافية والثورة الفلاحية والصناعية',
          'الجغرافيا: السكان بالمغرب، الفلاحة، الصيد البحري، الصناعة والتجارة والسياحة',
          'التربية على المواطنة: البرلمان، الحكومة، القضاء، الأحزاب والنقابات وحرية التعبير',
        ],
      },
    ],
    'الرياضيات': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'الأعداد الجذرية: التقديم، الجمع، الطرح، الضرب والقسمة',
          'القوى في مجموعة الأعداد الجذرية',
          'التماثل المحوري',
          'المستقيمات الهامة في مثلث (الارتفاعات، المنصفات، المتوسطات، الواسطات)',
          'المثلث القائم الزاوية والدائرة',
        ],
        lessonsFr: [
          'Les nombres rationnels : présentation et 4 opérations',
          'Puissances d’un nombre rationnel',
          'Symétrie axiale',
          'Droites remarquables dans un triangle',
          'Triangle rectangle et cercle',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'الحساب الحرفي (النشر والتعميل) والمعادلات',
          'الترتيب والعمليات والمتراجحات البسيطة',
          'المتجهات والإزاحة',
          'الهرم ومخروط الدوران (المساحات والحجوم)',
          'التناسبية والدالة الخطية والإحصاء',
        ],
        lessonsFr: [
          'Calcul littéral et équations',
          'Ordre et opérations',
          'Vecteurs et translation',
          'Pyramide et cône de révolution',
          'Proportionnalité et statistiques',
        ],
      },
    ],
    'الفيزياء والكيمياء': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'الهواء من حولنا وبعض خصائصه',
          'الذرات والجزيئات والاحتراقات (الكربون، البوتان، السجائر)',
          'مفهوم التفاعل الكيميائي وقوانين التفاعل الكيميائي (انحفاظ الكتلة)',
          'المواد الطبيعية والمواد المصنعة وتلوث الهواء',
        ],
        lessonsFr: [
          'L’air qui nous entoure et ses propriétés',
          'Atomes, molécules et combustions',
          'La réaction chimique et ses lois',
          'Matières naturelles, synthétiques et pollution de l’air',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'الضوء من حولنا ومصادر الضوء وانتشاره المستقيمي',
          'تبدد الضوء الأبيض والألوان والعلبة المظلمة',
          'العدسات الرقيقة والصورة المحصل عليها بعدسة مجمعة',
          'التيار الكهربائي المتناوب الجيبي والتركيب الكهربائي المنزلي',
        ],
        lessonsFr: [
          'La lumière et sa propagation rectiligne',
          'Dispersion de la lumière blanche et couleurs',
          'Les lentilles minces et formation des images',
          'Courant alternatif sinusoïdal et installation domestique',
        ],
      },
    ],
    'علوم الحياة والأرض': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'نظرية تكتونية الصفائح والبراكين والزلازل وعلاقتها بالصفائح',
          'تشكل السلاسل الجبلية وتشوه الصخور التكتونية (الطيات والفوالق)',
          'التغيرات الصهارية والنشاط الباطني للأرض',
        ],
        lessonsFr: [
          'La tectonique des plaques, séismes et volcans',
          'Déformations tectoniques et formation des chaînes de montagnes',
          'Magmatisme et dynamique interne du globe',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'التوالد عند الحيوانات والتوالد عند النباتات (الزهرية واللازهرية)',
          'التوالد عند الإنسان (الأجهزة التناسلية، الإخصاب، الحمل والولادة)',
          'الوراثة البشرية البسيطة وتنظيم النسل',
        ],
        lessonsFr: [
          'Reproduction chez les animaux et les végétaux',
          'Reproduction chez l’Homme (fécondation, grossesse, accouchement)',
          'Notions d’hérédité humaine',
        ],
      },
    ],
    'اللغة الفرنسية': [
      {
        semester: 'Semestre 1',
        semesterFr: 'Semestre 1',
        lessons: [
          'Séquence 1 : Le journal scolaire (La Une et l’éditorial)',
          'Séquence 2 : Rédiger un article de presse et un fait divers',
          'Séquence 3 : L’interview journalistique',
        ],
      },
      {
        semester: 'Semestre 2',
        semesterFr: 'Semestre 2',
        lessons: [
          'Séquence 4 : Découvrir le texte théâtral',
          'Séquence 5 : La scène d’exposition et le nœud théâtral',
          'Séquence 6 : Rédiger et jouer une scène de théâtre',
        ],
      },
    ],
  },

  'الثالثة إعدادي': {
    'اللغة العربية': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'اسم الفاعل وصيغ المبالغة وعملهما',
          'اسم المفعول وعمله',
          'اسما الزمان والمكان واسم الآلة',
          'الإعلال والإبدال في الأسماء والأفعال',
          'التعبير والإنشاء: مهارة كتابة اليوميات، وصف رحلة، التعليق والحكم',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'الإضافة (المعنوية واللفظية)',
          'الممنوع من الصرف',
          'اسم التفضيل: صياغته وأحواله',
          'أسلوب التعجب، أسلوب المدح والذم، أسلوب النداء، أسلوب الاختصاص، أسلوب الاستفهام',
          'التعبير والإنشاء: السيرة الذاتية والغيرية، القصة العجيبة، النقد والحكم',
        ],
      },
    ],
    'التربية الإسلامية': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'التزكية: سورة الحشر (كاملة) - أسماء الله الحسنى والعقيدة والشريعة',
          'الاقتداء: هجرة الرسول وبناء الدولة: المسجد والمؤاخاة ووثيقة المدينة',
          'الاستجابة: العبادة صفة إيمان ودليل خضوع، الزكاة: أحكامها ومقاصدها',
          'القسط والحكمة: حق الله: تقوى الله، وحق النفس: الصبر واليقين، وحق الغير: الإيثار',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'التزكية: سورة الحديد - القرآن الكريم منهاج حياة وتوجيهات للإنفاق',
          'الاقتداء: الرسول صلى الله عليه وسلم نموذج الاستقامة، وأساليب التعايش',
          'الاستجابة: الإنفاق في سبيل الله: صوره ومقاصده، وإمارة المؤمنين',
          'القسط والحكمة: التعارف والتعايش، وصناعة المعروف، ورعاية البيئة والجمال',
        ],
      },
    ],
    'الاجتماعيات': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'التاريخ: ازدهار الرأسمالية الأوروبية خلال القرن 19، والإمبريالية وليدة الرأسمالية',
          'التاريخ: الضغط الاستعماري على المغرب ومحاولات الإصلاح',
          'التاريخ: الحرب العالمية الأولى، أزمة 1929، وظاهرة الأنظمة الديكتاتورية',
          'الجغرافيا: المغرب العربي: عناصر الوحدة والتنوع، التكتل الإقليمي، والاتحاد الأوروبي',
          'التربية على المواطنة: المشاركة حق وواجب، كيف نعالج مشكلاً اجتماعياً، والمرافق العمومية',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'التاريخ: الحرب العالمية الثانية، القضية الفلسطينية، نظام الحماية بالمغرب والكفاح من أجل الاستقلال',
          'التاريخ: المراحل الكبرى لبناء الدولة المغربية الحديثة',
          'الجغرافيا: الولايات المتحدة الأمريكية قوة عالمية، اليابان قوة تكنولوجية، روسيا ومصر ونيجيريا',
          'التربية على المواطنة: الحفاظ على التراث، الحفاظ على الموارد الطبيعية، المغرب وحوار الأديان والسلم العالمي',
        ],
      },
    ],
    'الرياضيات': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'المتطابقات الهامة: النشر والتعميل',
          'القوى والجذور المربعة',
          'مبرهنة طاليس (المباشرة والعكسية)',
          'الترتيب والعمليات',
          'مبرهنة فيتاغورس (المباشرة والعكسية)',
          'الحساب المثلثي والزوايا المحيطية والمركزية والمثلثات المتشابهة',
        ],
        lessonsFr: [
          'Identités remarquables : Développement et factorisation',
          'Puissances et Racines carrées',
          'Théorème de Thalès (direct et réciproque)',
          'Ordre et opérations',
          'Théorème de Pythagore (direct et réciproque)',
          'Trigonométrie & Angles inscrits / au centre',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'المعادلات والمتراجحات من الدرجة الأولى بمجهول واحد',
          'المتجهات والإزاحة',
          'الإحداثيات في المستوى ومعادلة مستقيم',
          'نظمة معادلتين من الدرجة الأولى بمجهولين',
          'الدالة الخطية والدالة التآلفية',
          'الهندسة الفضائية (الحجوم والتكبير والتصغير) والإحصاء',
        ],
        lessonsFr: [
          'Équations et inéquations du 1er degré',
          'Vecteurs et translation',
          'Repère dans le plan & Équation d’une droite',
          'Systèmes de deux équations du 1er degré',
          'Fonctions linéaires et fonctions affines',
          'Géométrie dans l’espace & Statistiques',
        ],
      },
    ],
    'الفيزياء والكيمياء': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'أمثلة لبعض المواد المستعملة في حياتنا اليومية (الفلزات، البلاستيك، الزجاج)',
          'الذرات والأيونات ومكونات الذرة',
          'أكسدة بعض الفلزات في الهواء (الحديد والألومنيوم)',
          'تفاعل المواد العضوية مع ثنائي الأوكسجين',
          'المحاليل الحمضية والقاعدية (مقياس pH)',
          'تفاعلات بعض المواد مع المحاليل الحمضية والقاعدية وروائز الكشف عن الأيونات',
        ],
        lessonsFr: [
          'Quelques matériaux au quotidien (métaux, plastiques, verres)',
          'Les atomes et les ions',
          'Oxydation des métaux dans l’air',
          'Combustion des matériaux organiques',
          'Solutions acides et basiques (pH)',
          'Action des solutions acides/basiques et tests d’identification des ions',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'الحركة والسكون (المرجع، المسار، السرعة المتوسطة، طبيعة الحركة)',
          'التأثيرات الميكانيكية ومفهوم القوة',
          'توازن جسم خاضع لقوتين والوزن والكتلة',
          'المقاومة الكهربائية وقانون أوم',
          'القدرة الكهربائية والطاقة الكهربائية',
        ],
        lessonsFr: [
          'Mouvement et repos, vitesse moyenne',
          'Actions mécaniques et notion de force',
          'Équilibre d’un corps soumis à deux forces, Poids et Masse',
          'Résistance électrique et loi d’Ohm',
          'Puissance et énergie électriques',
        ],
      },
    ],
    'علوم الحياة والأرض': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'التربية الغذائية (الأغذية البسيطة والمركبة، الكلتات، الفاقات الغذائية)',
          'الهضم والامتصاص المعوي',
          'التنفس عند الإنسان والوقاية من أمراض الجهاز التنفسي',
          'الدم والدوران الدموي عند الإنسان',
          'الإبراز البولي وصحة الجهاز البولي',
        ],
        lessonsFr: [
          'Éducation nutritionnelle et carences alimentaires',
          'Digestion et absorption intestinale',
          'La respiration chez l’Homme',
          'Le sang et la circulation sanguine',
          'L’excrétion urinaire',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'الجهاز العصبي: الحساسية الشعورية، التحركية الإرادية والانعكاسية',
          'الجهاز العضلي وخصائص العضلة الهيكلية',
          'عالم الجراثيم (البكتيريا، الفيروسات، الفطريات، الحيوانات الأولية)',
          'المناعة الطبيعية والمناعة النوعية (الخلطية والخلوية)',
          'اضطرابات الجهاز المناعي (الأرجيات، السيدا) وتدعيم المناعة (التلقيح والاستمصال)',
        ],
        lessonsFr: [
          'Le système nerveux (sensibilité consciente, motricité volontaire et réflexe)',
          'Le système musculaire',
          'Les microbes',
          'L’immunité naturelle et l’immunité spécifique',
          'Dysfonctionnements du système immunitaire et aide immunitaire',
        ],
      },
    ],
    'اللغة الفرنسية': [
      {
        semester: 'Semestre 1',
        semesterFr: 'Semestre 1',
        lessons: [
          'Séquence 1 : Rédiger une lettre conventionnelle (demande d’autorisation)',
          'Séquence 2 : Rédiger une lettre d’invitation et de remerciement',
          'Séquence 3 : Rédiger une lettre personnelle / de vœux',
        ],
      },
      {
        semester: 'Semestre 2',
        semesterFr: 'Semestre 2',
        lessons: [
          'Séquence 4 : Rédiger la situation initiale et les péripéties d’une nouvelle',
          'Séquence 5 : Rédiger la chute d’une nouvelle réaliste ou policière',
          'Séquence 6 : Préparation à l’Examen Régional (Compréhension & Production écrite)',
        ],
      },
    ],
    'اللغة الإنجليزية': [
      {
        semester: 'Semestre 1',
        semesterFr: 'Semestre 1',
        lessons: [
          'Unit 1 : Hello! (Greetings, Verb To Be, Pronouns)',
          'Unit 2 : School (Classroom objects, Have got, Prepositions)',
          'Unit 3 : Family & Home (Possessive adjectives, There is/are)',
          'Unit 4 : Food & Drink (Countable/Uncountable, Present Simple)',
        ],
      },
      {
        semester: 'Semestre 2',
        semesterFr: 'Semestre 2',
        lessons: [
          'Unit 5 : Free Time & Hobbies (Present Continuous, Can/Can’t)',
          'Unit 6 : Health & Body (Should/Shouldn’t, Must)',
          'Unit 7 : Environment & Travel (Past Simple, Future with Going to)',
        ],
      },
    ],
  },

  // ======================== التعليم الثانوي التأهيلي ========================
  'الجذع المشترك': {
    'الرياضيات': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'مبادئ في الحسابيات (الزوجية، الأعداد الأولية، القاسم المشترك الأكبر)',
          'الحساب المتجهي في المستوى',
          'الإسقاط في المستوى',
          'المجموعات (N, Z, D, Q, R) والترتيب في R',
          'الحدوديات والمعادلات والمتراجحات والنظمات',
        ],
        lessonsFr: [
          'Arithmétique dans N (parité, nombres premiers, PGCD/PPCM)',
          'Calcul vectoriel dans le plan',
          'La projection dans le plan',
          'Les ensembles de nombres et Ordre dans R',
          'Polynômes, équations, inéquations et systèmes',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'الحساب المثلثي (الجزء 1 و 2)',
          'المستقيم في المستوى',
          'عموميات حول الدوال العددية والدوال المرجعية',
          'التحويلات الاعتيادية في المستوى والجداء السلمي',
          'الهندسة الفضائية',
        ],
        lessonsFr: [
          'Calcul trigonométrique (Partie 1 & 2)',
          'La droite dans le plan',
          'Généralités sur les fonctions numériques et fonctions de référence',
          'Transformations du plan & Produit scalaire',
          'Géométrie dans l’espace',
        ],
      },
    ],
    'الفيزياء والكيمياء': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'التجاذب الكوني ومبدأ القصور',
          'الأمثلة الميكانيكية (الحركة، القوة، توازن جسم صلب)',
          'الأنواع الكيميائية واستخراجها وفصلها وتصنيعها',
          'نموذج الذرة والهندسة الفضائية لبعض الجزيئات والترتيب الدوري للعناصر',
        ],
        lessonsFr: [
          'Gravitation universelle et principe d’inertie',
          'Mouvement, force et équilibre d’un solide',
          'Espèces chimiques, extraction, séparation et synthèse',
          'Modèle de l’atome, géométrie des molécules et classification périodique',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'كمية المادة والتركيز المولي والتحول الكيميائي',
          'التيار الكهربائي المستمر والتوتر الكهربائي',
          'تجميع الموصلات الأومية ومميزات ثنائيات القطب النشيطة وغير النشيطة',
          'مضخم التوتر والترانزستور',
        ],
        lessonsFr: [
          'Quantité de matière, concentration molaire et transformation chimique',
          'Courant électrique continu et tension électrique',
          'Association des conducteurs ohmiques et caractéristiques des dipôles',
          'Le transistor et l’amplificateur opérationnel',
        ],
      },
    ],
    'علوم الحياة والأرض': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'علم البيئة (الإيكولوجيا): الخرجة الإيكولوجية والعوامل التربوية والمناخية',
          'تدفق المادة والطاقة داخل الحميلة البيئية والتوازنات الطبيعية',
        ],
        lessonsFr: [
          'Écologie : sortie écologique, facteurs édaphiques et climatiques',
          'Flux de matière et d’énergie dans l’écosystème et équilibres naturels',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'التوالد الجنسي عند النباتات الزهرية واللازهرية',
          'التوالد اللاجنسي وتطبيقاته في الميدان الفلاحي والتقني',
          'التعديل الوراثي عند النباتات',
        ],
        lessonsFr: [
          'Reproduction sexuée chez les plantes à fleurs et sans fleurs',
          'Reproduction asexuée et applications agronomiques',
          'Modification génétique des plantes',
        ],
      },
    ],
    'الفلسفة': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'مجزوءة الفلسفة: نشأة الفلسفة وأهم محطاتها التاريخية',
          'الفلسفة الإغريقية، الإسلامية، الحديثة والمعاصرة',
          'لماذا نتفلسف؟ وأدوات الفعل الفلسفي (السؤال، الدهشة، الشك، البرهنة)',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'مجزوءة الإنسان: الطبيعة والثقافة (الإنسان كائن ثقافي)',
          'التمييز بين الطبيعي والثقافي والمؤسسة الاجتماعية',
          'الإنسان والبيئة وعلاقة الإنسان بالطبيعة',
        ],
      },
    ],
    'التربية الإسلامية': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'التوحيد والحرية، الإيمان والعلم، الإيمان والفلسفة',
          'الاقتداء: محمد صلى الله عليه وسلم المبعوث رحمة للعالمين',
          'الاستجابة: فقه العبادات (الزكاة، الحج، مقاصدها)',
          'القسط والحكمة: حق الله: تعظيم الحرمات، وحق النفس: العفة والاعتدال',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'أصول العقيدة وسبل ترسيخها ومقومات الوسطية',
          'الاقتداء: إيثار الرسول وسماحته وتعامله مع أهل الكتاب',
          'الاستجابة: الشورى والديمقراطية، وأحكام الأسرة في الإسلام',
          'القسط والحكمة: المبادرة الإيجابية وتدبير الاختلاف',
        ],
      },
    ],
    'الاجتماعيات': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'التاريخ: العالم المتوسطي في القرنين 15 و 16 (التحولات الفكرية والفنية)',
          'التاريخ: الإصلاح الديني والحركة الإنسية بأوروبا',
          'الجغرافيا: المجموعات البنيوية الكبرى وأشكال التضاريس والنطاقات المناخية',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'التاريخ: العالم الإسلامي وتصدي السعديين والعثمانيين للمد الإيبيري',
          'التاريخ: عصر الأنوار والثورات الاجتماعية والسياسية بأوروبا',
          'الجغرافيا: المنظومة البيئية، التوازنات والكوارث الطبيعية والضغط الديمغرافي',
        ],
      },
    ],
    'اللغة العربية': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'نصوص: النمط السردي، الحجاجي، الوصفي',
          'علوم اللغة: الخبر والإنشاء، الحقيقة والمجاز، التشبيه',
          'التعبير والإنشاء: إنتاج نص سردي وحجاجي',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'نصوص: النمط الحواري، الإعلامي، التفسيري',
          'علوم اللغة: الاستعارة، الكناية، الطباق والمقابلة، السجع والجناس',
          'العروض: البحور الشعرية الأولى (الطويل، الكامل، البسيط)',
        ],
      },
    ],
    'اللغة الفرنسية': [
      {
        semester: 'Semestre 1',
        semesterFr: 'Semestre 1',
        lessons: [
          'Module 1 : La typologie des textes (narratif, descriptif, argumentatif)',
          'Module 2 : La nouvelle réaliste (Aux champs de Guy de Maupassant)',
        ],
      },
      {
        semester: 'Semestre 2',
        semesterFr: 'Semestre 2',
        lessons: [
          'Module 3 : La nouvelle fantastique (La Vénus d’Ille / Le Chevalier double)',
          'Module 4 : La comédie (Le Bourgeois gentilhomme de Molière)',
        ],
      },
    ],
  },

  'أولى باكالوريا': {
    'الرياضيات': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'مبادئ في المنطق الرياضي',
          'عموميات حول الدوال العددية',
          'المتتاليات العددية (الحسابية والهندسية)',
          'المرجح في المستوى والجداء السلمي في المستوى وتطبيقاته',
          'الحساب المثلثي والدوران في المستوى',
        ],
        lessonsFr: [
          'Notions de logique mathématique',
          'Généralités sur les fonctions numériques',
          'Suites numériques (arithmétiques et géométriques)',
          'Barycentre dans le plan & Produit scalaire',
          'Calcul trigonométrique & Rotation dans le plan',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'نهاية دالة عددية',
          'اشتقاق دالة عددية وتطبيقاته',
          'دراسة الدوال العددية وتمثيلها المبياني',
          'المتجهات في الفضاء وتحليلية الفضاء',
          'التعداد والاحتمالات (مسلك العلوم الرياضية)',
        ],
        lessonsFr: [
          'Limites d’une fonction numérique',
          'Dérivabilité d’une fonction et applications',
          'Étude et représentation graphique des fonctions',
          'Vecteurs et géométrie analytique dans l’espace',
          'Dénombrement (Sciences Maths)',
        ],
      },
    ],
    'الفيزياء والكيمياء': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'حركة دوران جسم صلب غير قابل للتشويه حول محور ثابت',
          'شغل وقدرة قوة والطاقة الحركية والطاقة الميكانيكية',
          'المقادير الفيزيائية المرتبطة بكمية المادة، الغازات والتركيز',
          'تتبع تحول كيميائي وجدول التقدم والموصلية والمحاليل الكهرليتية',
        ],
        lessonsFr: [
          'Mouvement de rotation d’un solide autour d’un axe fixe',
          'Travail, puissance d’une force, énergie cinétique et mécanique',
          'Quantité de matière, gaz et concentrations',
          'Suivi d’une transformation chimique et conductimétrie',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'الانتقال الطاقي في الدارة الكهربائية والطاقة الكهربائية الممنوحة والمكتسبة',
          'المجال المغناطيسي والكهربائي والتفاعلات حمض-قاعدة والأكسدة-اختزال',
          'المعايرة المباشرة والكيمياء العضوية (الهيدروكربورات والمجموعات المميزة)',
          'البصريات: شروط الرؤية، المرايا المستوية والعدسات',
        ],
        lessonsFr: [
          'Transfert d’énergie dans un circuit électrique',
          'Champ magnétique, réactions acido-basiques et d’oxydoréduction',
          'Titrage direct et chimie organique',
          'Optique : conditions de visibilité et miroirs/lentilles',
        ],
      },
    ],
    'علوم الحياة والأرض': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'الظواهر الجيولوجية الخارجية: إنجاز الخريطة الجغرافية القديمة لمنطقة رسوبية',
          'استرداد التاريخ الجيولوجي لمنطقة رسوبية ومبادئ التاريخ النسبي',
          'التربة والغطاء النباتي والحاجيات الغذائية للنباتات اليخضورية',
        ],
        lessonsFr: [
          'Phénomènes géologiques externes : paléogéographie d’un bassin sédimentaire',
          'Stratigraphie et reconstitution de l’histoire géologique',
          'Production de la matière organique et flux d’énergie',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'التواصلات الهرمونية والعصبية (تنظيم تحلون الدم، السيالة العصبية)',
          'الاندماج العصبي والتنظيم الهيرموني العصبي',
          'مبادئ علم المناعة والربط الوظيفي بين الأعضاء',
        ],
        lessonsFr: [
          'La communication hormonale (régulation de la glycémie)',
          'La communication nerveuse et intégration neuro-hormonale',
          'Fonctions de relation et régulation biologique',
        ],
      },
    ],
    'الفلسفة': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'مجزوءة ما الإنسان؟: الوعي واللاوعي',
          'الرغبة والحاجة والسعادة',
          'اللغة والتواصل، المجتمع والتبادل',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'مجزوءة الفاعلية والإبداع: التقنية والعلم',
          'الشغل والتبادل',
          'الفن والإبداع والخيال',
        ],
      },
    ],
    'التربية الإسلامية': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'سورة يوسف (الشطر 1، 2، 3) - الإيمان والغيب، الإيمان والعلم',
          'صلح الحديبية وفتح مكة، فقه الأسرة: الزواج (أحكامه ومقاصده)',
          'الوفاء بالأمانة والمسؤولية، الكفاءة والاستحقاق، السبعة الذين يظلهم الله',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'سورة يوسف (الشطر 4، 5، 6) - الإيمان والفلسفة، الإيمان وعمارة الأرض',
          'الرسول صلى الله عليه وسلم مفاوضاً ومستشيراً، فقه الأسرة: الطلاق ورعاية الأطفال',
          'العفو والتسامح، الصبر واليقين، وقاية المجتمع من الفواحش (الامتحان الجهوي)',
        ],
      },
    ],
    'الاجتماعيات': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'التاريخ: التحولات الاقتصادية والمالية والاجتماعية والفكرية في العالم خلال القرن 19',
          'التاريخ: التنافس الإمبريالي واندلاع الحرب العالمية الأولى',
          'التاريخ: اليقظة الفكرية بالمشرق العربي والضغط الاستعماري على المغرب',
          'الجغرافيا: مفهوم التنمية وتفاوتاتها، المجال المغربي: الموارد الطبيعية والبشرية',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'التاريخ: أوروبا من نهاية الحرب العالمية الأولى إلى أزمة 1929، والحرب العالمية الثانية',
          'التاريخ: نظام الحماية بالمغرب والاستغلال الاستعماري ونضال المغرب من أجل الاستقلال',
          'الجغرافيا: الاختيارات الكبرى لإعداد التراب الوطني، التهيئة الحضرية والريفية، العالم العربي، الولايات المتحدة، الاتحاد الأوروبي، والصين (الجهوي)',
        ],
      },
    ],
    'اللغة العربية': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'مجزوءة أنواع الخطاب: الإشهاري، الصحفي، السياسي',
          'قضايا معاصرة: التنمية، التكنولوجيا، الهجرة',
          'علوم اللغة: التمييز، العدد، الأمر والنهي، الاستفهام، التمني',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'مجزوءة مفاهيم: الحداثة، التواصل، الإبداع',
          'مجزوءة القيم الإنسانية في الشعر العربي: التضامن، التسامح، الجمال',
          'علوم اللغة: المصادر، النسبة، الاستعارة، الطباق والمقابلة، وتقنيات تحليل نص/صورة',
        ],
      },
    ],
    'اللغة الفرنسية': [
      {
        semester: 'Semestre 1',
        semesterFr: 'Semestre 1',
        lessons: [
          'Œuvre 1 : La Boîte à Merveilles (Ahmed Sefrioui) - Autobiographie et culture marocaine',
          'Étude des chapitres et champs lexicaux & figures de style',
        ],
      },
      {
        semester: 'Semestre 2',
        semesterFr: 'Semestre 2',
        lessons: [
          'Œuvre 2 : Antigone (Jean Anouilh) - La tragédie moderne',
          'Œuvre 3 : Le Dernier Jour d’un Condamné (Victor Hugo) - Plaidoyer contre la peine de mort (Examen Régional)',
        ],
      },
    ],
  },

  'ثانية باكالوريا': {
    'الرياضيات': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'النهايات والاتصال ومبرهنة القيم الوسيطية',
          'الاشتقاق ودراسة الدوال العددية ونقط الانعطاف',
          'المتتاليات العددية ونهاية متتالية',
          'الدوال اللوغاريتمية (ln)',
          'الدوال الأسية (exp)',
          'الدوال الأصلية',
        ],
        lessonsFr: [
          'Limites et continuité (TVI et fonction réciproque)',
          'Dérivabilité et étude des fonctions',
          'Suites numériques et convergence',
          'Fonctions logarithmiques (ln)',
          'Fonctions exponentielles (exp)',
          'Fonctions primitives',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'الأعداد العقدية (الشكل الجبري، المثلثي، الأسي، التحويلات)',
          'الحساب التكاملي وحساب المساحات والحجوم',
          'المعادلات التفاضلية',
          'الجداء السلمي والجداء المتجهي في الفضاء (تحليلية الفلكة)',
          'حساب الاحتمالات والمتغيرات العشوائية (الاستعداد للامتحان الوطني)',
        ],
        lessonsFr: [
          'Les nombres complexes (formes algébrique, trigonométrique, exponentielle)',
          'Calcul intégral et calcul d’aires/volumes',
          'Équations différentielles',
          'Géométrie dans l’espace (Produit scalaire, produit vectoriel, sphère)',
          'Calcul des probabilités (Préparation Examen National)',
        ],
      },
    ],
    'الفيزياء والكيمياء': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'الموجات الميكانيكية المتوالية والدورية والموجات الضوئية',
          'التناقص الإشعاعي والنوى والكتلة والطاقة',
          'التحولات السريعة والبطيئة والتتبع الزمني لتحول كيميائي',
          'التحولات الكيميائية التي تحدث في المنحيين وتوازن مجموعة كيميائية (pH, Ka)',
          'ثنائي القطب RC وثنائي القطب RL والذبذبات الحرة RLC',
        ],
        lessonsFr: [
          'Ondes mécaniques progressives, périodiques et ondes lumineuses',
          'Décroissance radioactive, noyaux, masse et énergie',
          'Transformations lentes/rapides et suivi temporel',
          'Équilibre d’un système chimique et réactions acido-basiques',
          'Dipôles RC, RL et circuit RLC libre',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'التذبذبات القسرية في دارة RLC وتضمين الوسع (AM)',
          'قوانين نيوتن، السقوط الرأسي، الحركات المستوية (القذيفة) والأقمار الاصطناعية',
          'حركة الدوران والنواس المرن واللي والبسيط والمظاهر الطاقية وميكانيك نيوتن والكم',
          'الأعمدة الكهربائية وتحصيل الطاقة والتحولات القسرية (التحليل الكهربائي)',
          'تفاعلات الأسترة والحلمأة والتحكم في تطور المجموعات الكيميائية',
        ],
        lessonsFr: [
          'Oscillations forcées et modulation d’amplitude',
          'Lois de Newton, chute verticale, mouvements plans et satellites',
          'Pendules oscillants et aspects énergétiques',
          'Piles électrochimiques et électrolyse',
          'Réactions d’estérification et d’hydrolyse',
        ],
      },
    ],
    'علوم الحياة والأرض': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'استهلاك المادة العضوية وتدفق الطاقة (التنفس الخلوي والتخمر)',
          'دور العضلة الهيكلية المخططة في تحويل الطاقة',
          'طبيعة الخبر الوراثي وآلية تعبيره (ADN, ARN، التركيب البروتيني)',
          'نقل الخبر الوراثي عبر التوالد الجنسي (الانقسام الاختزالي) والقوانين الإحصائية',
        ],
        lessonsFr: [
          'Consommation de la matière organique et flux d’énergie (Respiration & Fermentation)',
          'Rôle du muscle strié squelettique dans la conversion d’énergie',
          'Nature et expression de l’information génétique (ADN, ARN, synthèse des protéines)',
          'Transmission de l’information génétique (Méiose) et lois statistiques de Mendel',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'الوراثة البشرية وعلم وراثة الساكنة',
          'علم المناعة: الاستجابة المناعية غير النوعية والنوعية ومشاكل المناعة',
          'استعمال المواد العضوية وغير العضوية وتلوث الأوساط الطبيعية (المياه، الهواء، التربة)',
          'الظواهر الجيولوجية المصاحبة لنشوء السلاسل الجبلية وعلاقتها بتكتونية الصفائح (التحول والكرانيتية)',
        ],
        lessonsFr: [
          'Génétique humaine et génétique des populations',
          'Immunologie et dysfonctionnements immunitaires',
          'Utilisation des matières organiques/inorganiques et pollutions',
          'Géologie : chaînes de montagnes, métamorphisme et granitisation',
        ],
      },
    ],
    'الفلسفة': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'مجزوءة الوضع البشري: الشخص (الهوية، القيمة، الضرورة والحرية)',
          'مجزوءة الوضع البشري: الغير (الوجود، المعرفة، العلاقة مع الغير) والتاريخ',
          'مجزوءة المعرفة: النظرية والتجربة (التجربة والتجريب، العقلانية العلمية)',
          'مجزوءة المعرفة: مسألة العلمية في العلوم الإنسانية والحقيقة (الرأي، معايير الحقيقة، القيمة)',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'مجزوءة السياسة: الدولة (المشروعية والغايات، طبيعة السلطة السياسية، الدولة بين الحق والعنف)',
          'مجزوءة السياسة: الحق والعدالة والعنف',
          'مجزوءة الأخلاق: الواجب (الواجب والإكراه، الوعي الأخلاقي، الواجب والمجتمع)',
          'مجزوءة الأخلاق: السعادة والحرية (منهجية تحليل نص/سؤال/قولة للامتحان الوطني)',
        ],
      },
    ],
    'التربية الإسلامية': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'التزكية: سورة ياسين (المحاور الأساسية) - التوحيد والإيمان والغيب',
          'الاقتداء: خصائص الرسالة المحمدية وعالميتها',
          'الاستجابة: الاجتهاد والتجديد في الفقه الإسلامي',
          'القسط والحكمة: التوسط والاعتدال، المبادرة والإبداع',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'التزكية: العقيدة والعمل الصالح، منهج الإسلام في بناء الفكر',
          'الاقتداء: إعمال العقل والتثبت في تلقي الأخبار',
          'الاستجابة: المقاصد الكبرى للشريعة الإسلامية',
          'القسط والحكمة: الحق والعدالة، السلم والتعايش وبناء الحضارة',
        ],
      },
    ],
    'الاجتماعيات': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'التاريخ: العالم غداة الحرب العالمية الأولى والثورة الروسية وأزمات الديمقراطيات',
          'التاريخ: أزمة العالم الرأسمالي الكبرى لسنة 1929 والحرب العالمية الثانية',
          'التاريخ: المغرب تحت نظام الحماية والاستغلال الاستعماري وسقوط الإمبراطورية العثمانية',
          'الجغرافيا: العولمة (المفهوم، الآليات، الفاعلون)، تنظيم المجال العالمي، وتفاوت النمو بين الشمال والجنوب',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'التاريخ: نظام القطبية الثنائية والحرب الباردة، تصفية الاستعمار وبروز العالم الثالث، النظام العالمي الجديد',
          'التاريخ: حركات التحرر بالمشرق العربي، القضية الفلسطينية، واستقلال المغرب وبناء الدولة الحديثة',
          'الجغرافيا: التكتلات الاقتصادية (الاتحاد الأوروبي، ألينا، آسيان) وقوى اقتصادية كبرى (الولايات المتحدة، فرنسا، اليابان، الصين، البرازيل، كوريا الجنوبية)',
        ],
      },
    ],
    'اللغة العربية': [
      {
        semester: 'الدورة الأولى',
        semesterFr: 'Semestre 1',
        lessons: [
          'إحياء النموذج في الشعر العربي الحديث',
          'سؤال الذات في الشعر العربي (الرومانسية العربية)',
          'تكسير البنية وتجديد الرؤيا في الشعر الحديث',
          'مؤلف ظاهرة الشعر الحديث لأحمد المعداوي المجاطي',
        ],
      },
      {
        semester: 'الدورة الثانية',
        semesterFr: 'Semestre 2',
        lessons: [
          'الأشكال النثرية الحديثة: القصة القصيرة والمسرحية',
          'المناهج النقدية الحديثة: المنهج الاجتماعي والمنهج البنيوي',
          'مؤلف اللص والكلاب لنجيب محفوظ (الاستعداد للامتحان الوطني)',
        ],
      },
    ],
    'اللغة الفرنسية': [
      {
        semester: 'Semestre 1',
        semesterFr: 'Semestre 1',
        lessons: [
          'Œuvre 1 : Candide ou l’Optimisme (Voltaire) - Le conte philosophique',
          'Étude des thèmes : l’optimisme, la guerre, le fanatisme, l’Eldorado',
        ],
      },
      {
        semester: 'Semestre 2',
        semesterFr: 'Semestre 2',
        lessons: [
          'Œuvre 2 : Il était une fois un vieux couple heureux (Mohammed Khair-Eddine)',
          'Œuvre 3 : Le Père Goriot (Honoré de Balzac) - Le roman réaliste',
        ],
      },
    ],
  },
};

export function findCycleForLevel(level: string): CycleId {
  for (const sec of CURRICULUM_SECTIONS) {
    if (sec.levels.includes(level)) return sec.id;
  }
  if (level.includes('ابتدائي')) return 'primary';
  if (level.includes('إعدادي')) return 'middle';
  return 'secondary';
}

export function getSubjectsForLevel(level: string): CurriculumSubjectMeta[] {
  const levelData = MOROCCAN_CURRICULUM_DATA[level];
  const cycleId = findCycleForLevel(level);
  const cycleSubjects = SUBJECTS_BY_CYCLE[cycleId] || [];
  if (!levelData) return cycleSubjects;
  return cycleSubjects.filter((sub) => Boolean(levelData[sub.name]));
}

export function getLessonGroups(level: string, subject: string, isBiof: boolean = false): LessonGroup[] {
  const levelData = MOROCCAN_CURRICULUM_DATA[level];
  if (!levelData) return [];

  // Handle slight level/subject naming variations cleanly
  const normalizedSubject = levelData[subject]
    ? subject
    : Object.keys(levelData).find((k) => k.includes(subject) || subject.includes(k)) || '';

  const groups = levelData[normalizedSubject] || [];
  return groups.map((g) => ({
    ...g,
    lessons: isBiof && g.lessonsFr && g.lessonsFr.length > 0 ? g.lessonsFr : g.lessons,
  }));
}

export function getFlatLessons(level: string, subject: string, isBiof: boolean = false): string[] {
  const groups = getLessonGroups(level, subject, isBiof);
  return groups.flatMap((g) => g.lessons);
}

export function getTotalCurriculumLessonsCount(): number {
  let count = 0;
  for (const level of Object.keys(MOROCCAN_CURRICULUM_DATA)) {
    const subjects = MOROCCAN_CURRICULUM_DATA[level];
    for (const sub of Object.keys(subjects)) {
      for (const group of subjects[sub]) {
        count += group.lessons.length;
      }
    }
  }
  return count;
}
