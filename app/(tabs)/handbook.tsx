import { FontAwesome5, Ionicons, MaterialIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from 'react-native';
import Animated, {
  BounceIn,
  FadeInDown,
  FadeInUp,
  LightSpeedInRight,
  SlideInRight,
} from 'react-native-reanimated';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Типы отходов с детальной информацией
const WASTE_TYPES = [
  {
    id: 1,
    name: 'Пластик',
    icon: 'plastic',
    color: '#00B894',
    types: ['PET (1)', 'HDPE (2)', 'PVC (3)', 'LDPE (4)', 'PP (5)', 'PS (6)', 'OTHER (7)'],
    description: 'Пластик - ең көп қолданылатын материалдардың бірі. Ол мұнайдан жасалады және табиғи ортада 100-2000 жыл аралығында ыдырайды.',
    decomposition: '450-1000 жыл',
    rules: [
      'Бөтелкелерді сығымдап, қақпақтарын алып тастаңыз',
      'Тағам қалдықтарын тазалаңыз',
      'Аралас материалдарды (фольга, этикетка) алып тастаңыз',
      'Қабыршақты және жұқа пластиктерді бөлек жинаңыз'
    ],
    recycling: 'Қайта өңдеу зауыттарында балқытылып, жаңа бұйымдар жасалады',
    examples: 'Су бөтелкелері, сүт қаптары, шампунь бөтелкелері, тамақ ыдыстары',
    dont: ['Ойыншықтар', 'CD/DVD дискілер', 'Түтікшелер', 'Аралас пластиктер'],
    containerColor: 'Сары контейнер',
    facts: [
      'Бір пластикалық бөтелке 1000 жылдан астам уақытта ыдырайды',
      'Әлемде жылына 400 миллион тонна пластик өндіріледі',
      'Тек 9% пластик қайта өңделеді',
      'Мұхиттарда 150 миллион тонна пластик қоқыс бар'
    ]
  },
  {
    id: 2,
    name: 'Қағаз',
    icon: 'paper',
    color: '#0984E3',
    types: ['Картон', 'Газет қағазы', 'Офис қағазы', 'Журналдар', 'Конверттер'],
    description: 'Қағаз - ағаш талшықтарынан жасалады. Бұл ең жақсы қайта өңделетін материалдардың бірі, 6-8 рет қайта өңделуі мүмкін.',
    decomposition: '2-6 ай',
    rules: [
      'Конверттердің пластик терезелерін алып тастаңыз',
      'Картонды тегістеңіз',
      'Ылғалды және майлы қағаздарды тастамаңыз',
      'Фактураларды (термоқағаз) бөлек жинаңыз'
    ],
    recycling: 'Суда езеді, масса жасалып, жаңа қағазға айналады',
    examples: 'Газеттер, журналдар, қораптар, кітаптар, дәптерлер',
    dont: ['Тәрелкелер мен стақандар', 'Фотолар', 'Қағаз салфеткалар', 'Диаграммалық қағаз'],
    containerColor: 'Көк контейнер',
    facts: [
      '1 тонна қағазды қайта өңдеу 17 ағашты құтқарады',
      'Қағазды қайта өңдеу суды 60% үнемдейді',
      'Қағаз 5-7 рет қайта өңделуі мүмкін',
      'Бір тонна қайта өңделген қағаз 4000 кВт/сағ энергияны үнемдейді'
    ]
  },
  {
    id: 3,
    name: 'Шыны',
    icon: 'glass',
    color: '#6C5CE7',
    types: ['Түссіз шыны', 'Жасыл шыны', 'Қоңыр шыны', 'Көк шыны'],
    description: 'Шыны - құм, сода және әктен жасалады. Бұл шексіз қайта өңделуі мүмкін материал - оның сапасы уақыт өте келе төмендемейді.',
    decomposition: '1 миллион жыл',
    rules: [
      'Бөтелкелер мен банкаларды жуыңыз',
      'Қақпақтарды алып тастаңыз',
      'Сынық шыныды жыныстық қапта сақтаңыз',
      'Түрлі түсті шыныларды араластырмаңыз'
    ],
    recycling: 'Ұсақталып, балқытылып, жаңа шыны бұйымдары жасалады',
    examples: 'Шыны бөтелкелер, банкалар, әйнектер, парфюмерия ыдыстары',
    dont: ['Шыны әйнектер', 'Керамика', 'Фарфор', 'Автокөлік әйнектері'],
    containerColor: 'Жасыл контейнер',
    facts: [
      'Шыны 1 миллион жылдан астам уақытта ыдырайды',
      'Қайта өңделген шыны 30% аз энергия тұтынады',
      'Бір шыны бөтелке 25 рет қайта өңделуі мүмкін',
      'Қайта өңделген шыны 50% аз атмосфераға ластаушы заттар шығарады'
    ]
  },
  {
    id: 4,
    name: 'Металл',
    icon: 'metal',
    color: '#FDCB6E',
    types: ['Алюминий', 'Болат', 'Темір', 'Мыс', 'Қорғасын'],
    description: 'Металл - жер қойнауынан алынатын минералдар. Олар жоғары құндылыққа ие және шексіз қайта өңделуі мүмкін.',
    decomposition: '200-500 жыл',
    rules: [
      'Консерві банкаларын жуыңыз',
      'Қақпақтарды алып тастаңыз',
      'Кішкене металл бөлшектерді бірге жинаңыз',
      'Магнитті тексеру арқылы металл түрін анықтаңыз'
    ],
    recycling: 'Балқытылып, жаңа металл бұйымдарына айналады',
    examples: 'Консерві банкалары, алюминий банкалар, кастрюльдер, сымдар',
    dont: ['Аэрозольді баллондар', 'Улы заттардың ыдыстары', 'Электроника', 'Зымырандар'],
    containerColor: 'Қызыл контейнер',
    facts: [
      'Алюминийді қайта өңдеу 95% аз энергия тұтынады',
      'Бір металл банканы қайта өңдеу теледидарды 3 сағат жұмыс істеуге жеткілікті энергияны үнемдейді',
      'Металл шексіз қайта өңделуі мүмкін',
      'Бір тонна қайта өңделген болат 1.5 тонна темір кенін үнемдейді'
    ]
  },
  {
    id: 5,
    name: 'Органика',
    icon: 'organic',
    color: '#A29BFE',
    types: ['Тағам қалдықтары', 'Өсімдік қалдықтары', 'Шәй, кофе қалдықтары', 'Жапырақтар'],
    description: 'Органикалық қалдықтар - табиғи жолмен ыдырайтын қалдықтар. Олар компосттау арқылы тыңайтқышқа айналады.',
    decomposition: '2 апта - 2 ай',
    rules: [
      'Майлы және ет қалдықтарын бөлек жинаңыз',
      'Өсімдік қалдықтарын ұсақтаңыз',
      'Сүт өнімдерін қоспаңыз',
      'Қағаз қалдықтарымен араластырмаңыз'
    ],
    recycling: 'Компосттау процесі арқылы тыңайтқышқа айналады',
    examples: 'Жеміс-көкеніс қалдықтары, қауазықтар, жапырақтар, шәй пакеттері',
    dont: ['Ет, балық қалдықтары', 'Майлы заттар', 'Сүйектер', 'Химиялық заттар'],
    containerColor: 'Қоңыр контейнер',
    facts: [
      'Органикалық қалдықтар полигондарда метан газын шығарады',
      'Компосттау топырақтың құнарлылығын арттырады',
      'Үй қалдықтарының 30-40% органикалық қалдықтар',
      'Компосттау ластануды 50% азайтады'
    ]
  },
  {
    id: 6,
    name: 'Электроника',
    icon: 'electronics',
    color: '#FF7675',
    types: ['Телефондар', 'Компьютерлер', 'Теледидарлар', 'Батареялар', 'Сымдар'],
    description: 'Электрондық қалдықтар құрамында улы металдар бар (қорғасын, сынап, кадмий). Олар арнайы жинау пункттарында жиналады.',
    decomposition: '1000+ жыл',
    rules: [
      'Батареяларды бөлек жинаңыз',
      'Желілік құрылғыларды арнайы пункттерге табыстаңыз',
      'Желілік бөлшектерді бөлек сақтаңыз',
      'Деректерді өшіріңіз'
    ],
    recycling: 'Арнайы зауыттарда құрамдас бөліктерге бөлінеді және қайта өңделеді',
    examples: 'Ұялы телефондар, ноутбуктер, теледидарлар, батареялар, зарядтағыштар',
    dont: ['Құралыстар', 'Желілік аспаптар', 'Электр сымдары'],
    containerColor: 'Қара контейнер',
    facts: [
      'Электрондық қалдықтар әлемдегі ең тез өсетін қалдық түрі',
      '1 тонна ұялы телефонда 1 кг алтын бар',
      'Батареялар топырақты және суды ластайды',
      'Электрондық қалдықтардың тек 20% қайта өңделеді'
    ]
  }
];

// Маркировка пластика
const PLASTIC_MARKS = [
  { code: 'PET', number: 1, name: 'Полиэтилентерефталат', usage: 'Су бөтелкелері, майлы өнімдердің ыдыстары', recyclable: true },
  { code: 'HDPE', number: 2, name: 'Жоғары тығыздықты полиэтилен', usage: 'Сүт қаптары, шампунь бөтелкелері', recyclable: true },
  { code: 'PVC', number: 3, name: 'Поливинилхлорид', usage: 'Түтікшелер, еден жабыны, терезе рамалары', recyclable: false },
  { code: 'LDPE', number: 4, name: 'Төмен тығыздықты полиэтилен', usage: 'Бағандар, қаптар, сығылмалы бөтелкелер', recyclable: true },
  { code: 'PP', number: 5, name: 'Полипропилен', usage: 'Қасық-шаныштар, йогурт стакандары', recyclable: true },
  { code: 'PS', number: 6, name: 'Полистирол', usage: 'Қақпақтар, кофе стакандары, ойыншықтар', recyclable: false },
  { code: 'OTHER', number: 7, name: 'Басқа пластиктер', usage: 'CD дискілер, күн көзілдіріктер, бильярд шарлары', recyclable: false },
];

// Проблемы мусора в мире
const GLOBAL_WASTE_PROBLEMS = [
  {
    title: 'Қоқыс мөлшері',
    description: 'Әлемде жылына 2,1 миллиард тонна қатты тұрмыстық қалдық жиналады. 2050 жылға қарай бұл көрсеткіш 3,4 миллиард тоннаға жетеді.',
    icon: '🌍'
  },
  {
    title: 'Мұхит ластануы',
    description: 'Әр жыл сайын 8-12 миллион тонна пластик мұхиттарға түседі. Бұл әр минут сайын бір жүк кеменің қоқысын төгуге тең.',
    icon: '🌊'
  },
  {
    title: 'Климат өзгерісі',
    description: 'Қоқыс полигондары әлемдік метан эмиссиясының 5%-ын құрайды. Метан CO2-дан 28 есе қуатты жылылық газы.',
    icon: '🔥'
  },
  {
    title: 'Экожүйе зақымы',
    description: 'Қоқыс 700-ден астам теңіз түріне зиян келтіреді. Құстар мен балықтар пластиктен өледі.',
    icon: '🐠'
  }
];

export default function HandbookScreen() {
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === 'dark';
  const [expandedSection, setExpandedSection] = useState<number | null>(null);
  const [selectedWaste, setSelectedWaste] = useState<number>(1);

  const colors = {
    background: isDarkMode ? '#0A1929' : '#F0F7FF',
    card: isDarkMode ? '#132F4C' : '#FFFFFF',
    text: isDarkMode ? '#E6F1FF' : '#1A202C',
    textSecondary: isDarkMode ? '#8BB4FF' : '#4A5568',
    primary: '#00B894',
    primaryLight: '#55EFC4',
    accent: '#0984E3',
    border: isDarkMode ? '#1E4976' : '#CBD5E0',
  };

  const toggleSection = (id: number) => {
    setExpandedSection(expandedSection === id ? null : id);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />
      
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Заголовок */}
        <Animated.View 
          entering={FadeInDown.duration(600)}
          style={styles.header}
        >
          <View style={styles.titleContainer}>
            <MaterialIcons name="menu-book" size={36} color={colors.primary} />
            <View>
              <Text style={[styles.title, { color: colors.text }]}>
                ҚОҚЫС ЖІКТЕУ АНЫҚТАМАЛЫҒЫ
              </Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                Толық нұсқаулық және фактілер
              </Text>
            </View>
          </View>
        </Animated.View>

        {/* Быстрый выбор типа отходов */}
        <Animated.View 
          entering={FadeInUp.delay(200)}
          style={styles.quickSelector}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Негізгі қоқыс түрлері
          </Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.wasteSelector}
          >
            {WASTE_TYPES.map((waste) => (
              <TouchableOpacity
                key={waste.id}
                onPress={() => setSelectedWaste(waste.id)}
                style={[
                  styles.wasteTypeButton,
                  { 
                    backgroundColor: selectedWaste === waste.id ? waste.color : colors.card,
                    borderColor: selectedWaste === waste.id ? waste.color : colors.border,
                  }
                ]}
              >
                {waste.icon === 'plastic' && <FontAwesome5 name="wine-bottle" size={20} color={selectedWaste === waste.id ? 'white' : waste.color} />}
                {waste.icon === 'paper' && <FontAwesome5 name="newspaper" size={20} color={selectedWaste === waste.id ? 'white' : waste.color} />}
                {waste.icon === 'glass' && <FontAwesome5 name="glass-whiskey" size={20} color={selectedWaste === waste.id ? 'white' : waste.color} />}
                {waste.icon === 'metal' && <FontAwesome5 name="cogs" size={20} color={selectedWaste === waste.id ? 'white' : waste.color} />}
                {waste.icon === 'organic' && <FontAwesome5 name="leaf" size={20} color={selectedWaste === waste.id ? 'white' : waste.color} />}
                {waste.icon === 'electronics' && <FontAwesome5 name="laptop" size={20} color={selectedWaste === waste.id ? 'white' : waste.color} />}
                <Text style={[
                  styles.wasteTypeButtonText,
                  { color: selectedWaste === waste.id ? 'white' : colors.text }
                ]}>
                  {waste.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Animated.View>

        {/* Детальная информация о выбранном типе */}
        <Animated.View 
          entering={SlideInRight.delay(400)}
          style={[styles.detailCard, { backgroundColor: colors.card }]}
        >
          {WASTE_TYPES.filter(w => w.id === selectedWaste).map((waste) => (
            <View key={waste.id}>
              <View style={styles.detailHeader}>
                <View style={[styles.detailIcon, { backgroundColor: waste.color + '20' }]}>
                  {waste.icon === 'plastic' && <FontAwesome5 name="wine-bottle" size={28} color={waste.color} />}
                  {waste.icon === 'paper' && <FontAwesome5 name="newspaper" size={28} color={waste.color} />}
                  {waste.icon === 'glass' && <FontAwesome5 name="glass-whiskey" size={28} color={waste.color} />}
                  {waste.icon === 'metal' && <FontAwesome5 name="cogs" size={28} color={waste.color} />}
                  {waste.icon === 'organic' && <FontAwesome5 name="leaf" size={28} color={waste.color} />}
                  {waste.icon === 'electronics' && <FontAwesome5 name="laptop" size={28} color={waste.color} />}
                </View>
                <View style={styles.detailTitleContainer}>
                  <Text style={[styles.detailTitle, { color: colors.text }]}>
                    {waste.name}
                  </Text>
                  <View style={styles.detailBadges}>
                    <View style={[styles.containerBadge, { backgroundColor: waste.color }]}>
                      <Ionicons name="trash-bin" size={14} color="white" />
                      <Text style={styles.containerBadgeText}>
                        {waste.containerColor}
                      </Text>
                    </View>
                    <View style={[styles.decompositionBadge, { backgroundColor: waste.color + '30' }]}>
                      <Ionicons name="time" size={14} color={waste.color} />
                      <Text style={[styles.decompositionText, { color: waste.color }]}>
                        {waste.decomposition}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>

              <Text style={[styles.detailDescription, { color: colors.textSecondary }]}>
                {waste.description}
              </Text>

              {/* Правила сортировки */}
              <View style={styles.rulesSection}>
                <Text style={[styles.sectionSubtitle, { color: colors.text }]}>
                  📋 Дұрыс жіктеу ережелері:
                </Text>
                {waste.rules.map((rule, index) => (
                  <View key={index} style={styles.ruleItem}>
                    <Ionicons name="checkmark-circle" size={18} color={waste.color} />
                    <Text style={[styles.ruleText, { color: colors.textSecondary }]}>
                      {rule}
                    </Text>
                  </View>
                ))}
              </View>

              {/* Примеры */}
              <View style={styles.examplesSection}>
                <View style={styles.examplesRow}>
                  <View style={styles.exampleColumn}>
                    <Text style={[styles.sectionSubtitle, { color: colors.text }]}>
                      ✅ Қайта өңдеуге болады:
                    </Text>
                    <Text style={[styles.examplesText, { color: colors.textSecondary }]}>
                      {waste.examples}
                    </Text>
                  </View>
                  <View style={styles.exampleColumn}>
                    <Text style={[styles.sectionSubtitle, { color: colors.text }]}>
                      ❌ Қайта өңдеуге болмайды:
                    </Text>
                    <Text style={[styles.examplesText, { color: colors.textSecondary }]}>
                      {waste.dont.join(', ')}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Интересные факты */}
              <View style={styles.factsSection}>
                <Text style={[styles.sectionSubtitle, { color: colors.text }]}>
                  🔍 Қызықты фактілер:
                </Text>
                {waste.facts.map((fact, index) => (
                  <View key={index} style={styles.factItem}>
                    <Ionicons name="information-circle" size={18} color={waste.color} />
                    <Text style={[styles.factText, { color: colors.textSecondary }]}>
                      {fact}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          ))}
        </Animated.View>

        {/* Глобальные проблемы мусора */}
        <Animated.View 
          entering={FadeInUp.delay(600)}
          style={styles.problemsSection}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            🌎 Әлемдік қоқыс проблемалары
          </Text>
          <View style={styles.problemsGrid}>
            {GLOBAL_WASTE_PROBLEMS.map((problem, index) => (
              <View 
                key={index}
                style={[styles.problemCard, { backgroundColor: colors.card }]}
              >
                <Text style={styles.problemIcon}>{problem.icon}</Text>
                <Text style={[styles.problemTitle, { color: colors.text }]}>
                  {problem.title}
                </Text>
                <Text style={[styles.problemDescription, { color: colors.textSecondary }]}>
                  {problem.description}
                </Text>
              </View>
            ))}
          </View>
        </Animated.View>

        {/* Маркировка пластика */}
        <Animated.View 
          entering={BounceIn.delay(800)}
          style={styles.plasticMarksSection}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            ♻️ Пластик маркировкалары (1-7)
          </Text>
          <Text style={[styles.marksDescription, { color: colors.textSecondary }]}>
            Пластик тармалдарының астындағы үшбұрыштық символ оның қайта өңделу мүмкіндігін көрсетеді
          </Text>
          <View style={styles.marksGrid}>
            {PLASTIC_MARKS.map((mark) => (
              <View 
                key={mark.number}
                style={[styles.markCard, { backgroundColor: colors.card }]}
              >
                <View style={[
                  styles.markNumber, 
                  { backgroundColor: mark.recyclable ? '#00B894' : '#FF7675' }
                ]}>
                  <Text style={styles.markNumberText}>{mark.number}</Text>
                  <Text style={styles.markCodeSmall}>{mark.code}</Text>
                </View>
                <View style={styles.markInfo}>
                  <Text style={[styles.markName, { color: colors.text }]}>
                    {mark.name}
                  </Text>
                  <Text style={[styles.markUsage, { color: colors.textSecondary }]}>
                    {mark.usage}
                  </Text>
                  <View style={[
                    styles.recyclableBadge,
                    { backgroundColor: mark.recyclable ? '#00B89420' : '#FF767520' }
                  ]}>
                    <Ionicons 
                      name={mark.recyclable ? "checkmark-circle" : "close-circle"} 
                      size={14} 
                      color={mark.recyclable ? '#00B894' : '#FF7675'} 
                    />
                    <Text style={[
                      styles.recyclableText,
                      { color: mark.recyclable ? '#00B894' : '#FF7675' }
                    ]}>
                      {mark.recyclable ? 'Қайта өңделеді' : 'Қайта өңделмейді'}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        </Animated.View>

        {/* Важность сортировки */}
        <Animated.View 
          entering={LightSpeedInRight.delay(1000)}
          style={[styles.importanceCard, { backgroundColor: colors.primary }]}
        >
          <Text style={styles.importanceTitle}>
            Неге қоқысты жіктеу маңызды?
          </Text>
          
          <View style={styles.importanceItems}>
            <View style={styles.importanceItem}>
              <Ionicons name="leaf" size={24} color="white" />
              <View style={styles.importanceTextContainer}>
                <Text style={styles.importanceItemTitle}>
                  Табиғатты қорғау
                </Text>
                <Text style={styles.importanceItemDescription}>
                  Топырақты, суды және ауаны ластанудан сақтайды
                </Text>
              </View>
            </View>

            <View style={styles.importanceItem}>
              <Ionicons name="repeat" size={24} color="white" />
              <View style={styles.importanceTextContainer}>
                <Text style={styles.importanceItemTitle}>
                  Ресурстарды үнемдеу
                </Text>
                <Text style={styles.importanceItemDescription}>
                  Жаңа материалдарды өндіруге кететін энергияны үнемдейді
                </Text>
              </View>
            </View>

            <View style={styles.importanceItem}>
              <Ionicons name="business" size={24} color="white" />
              <View style={styles.importanceTextContainer}>
                <Text style={styles.importanceItemTitle}>
                  Экономикалық тиімділік
                </Text>
                <Text style={styles.importanceItemDescription}>
                  Қайта өңдеу саласында жаңа жұмыс орындарын құрады
                </Text>
              </View>
            </View>

            <View style={styles.importanceItem}>
              <Ionicons name="heart" size={24} color="white" />
              <View style={styles.importanceTextContainer}>
                <Text style={styles.importanceItemTitle}>
                  Денсаулықты сақтау
                </Text>
                <Text style={styles.importanceItemDescription}>
                  Улы заттардың адам денсаулығына әсерін азайтады
                </Text>
              </View>
            </View>
          </View>
        </Animated.View>

        {/* Раскрывающиеся секции с дополнительной информацией */}
        <Animated.View 
          entering={FadeInUp.delay(1200)}
          style={styles.expandableSection}
        >
          {[
            {
              id: 1,
              title: 'Қоқысты қалай дұрыс жіктеуге болады?',
              content: `1. Үйде 4 негізгі контейнер қолданыңыз:
   • Пластик үшін - сары
   • Қағаз үшін - көк
   • Шыны үшін - жасыл
   • Органика үшін - қоңыр

2. Қоқысты тазалаңыз:
   • Ыдыстарды жуыңыз
   • Этикеткаларды алып тастаңыз
   • Қақпақтарды бөлек сақтаңыз

3. Дұрыс сақтаңыз:
   • Ылғалды қалдықтарды құрғатыңыз
   • Пластик бөтелкелерді сығымдаңыз
   • Әр материалды бөлек сақтаңыз

4. Арнайы қалдықтарды бөлек жинаңыз:
   • Батареялар
   • Электроника
   • Шыны әйнектер
   • Құрылыс қалдықтары`
            },
            {
              id: 2,
              title: 'Қазақстандағы қайта өңдеу жағдайы',
              content: `Қазақстанда қайта өңдеу саласы дамуда, бірақ әлі де көптеген мәселелер бар:

• Тек 15-20% қатты тұрмыстық қалдық қайта өңделеді
• 2025 жылға қарай бұл көрсеткішті 30% дейін арттыру жоспарлануда
• Елде 50-ден астам қайта өңдеу кәсіпорны бар
• Ең ірі кәсіпорындар: Алматы, Нұр-Сұлтан, Шымкент қалаларында

Негізгі мәселелер:
1. Азаматтардың экологиялық санасының төмендігі
2. Жинау инфрақұрылымының жетіспеушілігі
3. Қайта өңдеу технологияларының ескілігі
4. Заңнамалық базаның жетілмегендігі

Даму бағыттары:
• Сыныптау станцияларын салу
• Халықты ағарту жұмыстарын жүргізу
• Жаңа технологияларды енгізу
• Шетелдік тәжірибені қолдану`
            },
            {
              id: 3,
              title: 'Қоқысты жіктеудің мифтері мен шындығы',
              content: `Миф 1: "Барлық пластик қайта өңделеді"
Шындығы: Тек белгіленген маркировкасы бар пластиктер қайта өңделеді

Миф 2: "Қайта өңделген өнімдердің сапасы төмен"
Шындығы: Қайта өңделген материалдардың сапасы бастапқысынан кем емес

Миф 3: "Жіктеу - уақыттың ысырабы"
Шындығы: Күніне 5 минут жіктеу әлемді тазартуға көмектеседі

Миф 4: "Менің үлесім аз, еш нәрсені өзгертпейді"
Шындығы: Әр адамның үлесі маңызды. 1 миллион адам жіктегенде, бұл әлемдік проблемаларды шешеді

Миф 5: "Қайта өңдеу энергияны тұтынады"
Шындығы: Қайта өңдеу жаңа материалдар өндіруге қарағанда әлдеқайда аз энергия тұтынады`
            }
          ].map((section) => (
            <TouchableOpacity
              key={section.id}
              onPress={() => toggleSection(section.id)}
              style={[styles.expandableCard, { backgroundColor: colors.card }]}
            >
              <View style={styles.expandableHeader}>
                <Text style={[styles.expandableTitle, { color: colors.text }]}>
                  {section.title}
                </Text>
                <Ionicons 
                  name={expandedSection === section.id ? 'chevron-up' : 'chevron-down'} 
                  size={24} 
                  color={colors.textSecondary} 
                />
              </View>
              
              {expandedSection === section.id && (
                <Animated.View 
                  entering={FadeInUp}
                  style={styles.expandableContent}
                >
                  <Text style={[styles.expandableText, { color: colors.textSecondary }]}>
                    {section.content}
                  </Text>
                </Animated.View>
              )}
            </TouchableOpacity>
          ))}
        </Animated.View>

        {/* Призыв к действию */}
        <View style={[styles.callToAction, { backgroundColor: colors.card }]}>
          <Ionicons name="megaphone" size={48} color={colors.primary} />
          <Text style={[styles.callToActionTitle, { color: colors.text }]}>
            ӘРЕКЕТ ЕТУ УАҚЫТЫ!
          </Text>
          <Text style={[styles.callToActionText, { color: colors.textSecondary }]}>
            Қоқысты жіктеу - бұл тек контейнерлерге тастау емес. Бұл болашақ ұрпақтар үшін жауапкершілік, біздің ғаламшарды қорғау және өз өмір сапамызды жақсарту.
          </Text>
          <View style={styles.actionSteps}>
            <View style={styles.actionStep}>
              <Text style={[styles.actionStepNumber, { color: colors.primary }]}>1</Text>
              <Text style={[styles.actionStepText, { color: colors.text }]}>
                Бүгіннен бастаңыз
              </Text>
            </View>
            <View style={styles.actionStep}>
              <Text style={[styles.actionStepNumber, { color: colors.primary }]}>2</Text>
              <Text style={[styles.actionStepText, { color: colors.text }]}>
                Отбасыңызды үйретіңіз
              </Text>
            </View>
            <View style={styles.actionStep}>
              <Text style={[styles.actionStepNumber, { color: colors.primary }]}>3</Text>
              <Text style={[styles.actionStepText, { color: colors.text }]}>
                Достарыңызбен бөлісіңіз
              </Text>
            </View>
            <View style={styles.actionStep}>
              <Text style={[styles.actionStepNumber, { color: colors.primary }]}>4</Text>
              <Text style={[styles.actionStepText, { color: colors.text }]}>
                Өзгерісті бастаңыз
              </Text>
            </View>
          </View>
          <Text style={[styles.finalMessage, { color: colors.primary }]}>
            ♻️ Әр қоқыс - бұл құнды ресурс! ♻️
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 50,
    paddingBottom: 40,
  },
  header: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    lineHeight: 30,
  },
  subtitle: {
    fontSize: 14,
    marginTop: 4,
    opacity: 0.8,
  },
  quickSelector: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
  },
  wasteSelector: {
    gap: 10,
    paddingRight: 20,
  },
  wasteTypeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 2,
    marginRight: 10,
  },
  wasteTypeButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  detailCard: {
    marginHorizontal: 20,
    borderRadius: 20,
    padding: 20,
    marginBottom: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  detailIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  detailTitleContainer: {
    flex: 1,
  },
  detailTitle: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 8,
  },
  detailBadges: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  containerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  containerBadgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  decompositionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  decompositionText: {
    fontSize: 12,
    fontWeight: '600',
  },
  detailDescription: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 20,
  },
  sectionSubtitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 10,
  },
  rulesSection: {
    marginBottom: 20,
  },
  ruleItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
    gap: 10,
  },
  ruleText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  examplesSection: {
    marginBottom: 20,
  },
  examplesRow: {
    flexDirection: 'row',
    gap: 16,
  },
  exampleColumn: {
    flex: 1,
  },
  examplesText: {
    fontSize: 14,
    lineHeight: 20,
  },
  factsSection: {
    marginBottom: 10,
  },
  factItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
    gap: 10,
  },
  factText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  problemsSection: {
    paddingHorizontal: 20,
    marginBottom: 25,
  },
  problemsGrid: {
    gap: 12,
  },
  problemCard: {
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  problemIcon: {
    fontSize: 32,
    marginBottom: 12,
  },
  problemTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  problemDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  plasticMarksSection: {
    paddingHorizontal: 20,
    marginBottom: 25,
  },
  marksDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
    color: '#666',
  },
  marksGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  markCard: {
    width: (SCREEN_WIDTH - 52) / 2,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  markNumber: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  markNumberText: {
    color: 'white',
    fontSize: 24,
    fontWeight: '700',
  },
  markCodeSmall: {
    color: 'white',
    fontSize: 10,
    fontWeight: '600',
    marginTop: -4,
  },
  markInfo: {
    flex: 1,
  },
  markName: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 6,
    lineHeight: 18,
  },
  markUsage: {
    fontSize: 12,
    marginBottom: 10,
    lineHeight: 16,
  },
  recyclableBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  recyclableText: {
    fontSize: 10,
    fontWeight: '600',
  },
  importanceCard: {
    marginHorizontal: 20,
    borderRadius: 20,
    padding: 24,
    marginBottom: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 8,
  },
  importanceTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: 'white',
    marginBottom: 20,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  importanceItems: {
    gap: 16,
  },
  importanceItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  importanceTextContainer: {
    flex: 1,
  },
  importanceItemTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: 'white',
    marginBottom: 4,
  },
  importanceItemDescription: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.9)',
    lineHeight: 18,
  },
  expandableSection: {
    paddingHorizontal: 20,
    marginBottom: 25,
  },
  expandableCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  expandableHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  expandableTitle: {
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
    marginRight: 10,
    lineHeight: 22,
  },
  expandableContent: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  expandableText: {
    fontSize: 14,
    lineHeight: 22,
  },
  callToAction: {
    marginHorizontal: 20,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  callToActionTitle: {
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 12,
  },
  callToActionText: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 20,
  },
  actionSteps: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 16,
    marginBottom: 20,
  },
  actionStep: {
    alignItems: 'center',
    width: (SCREEN_WIDTH - 120) / 2,
  },
  actionStepNumber: {
    fontSize: 32,
    fontWeight: '800',
    marginBottom: 8,
  },
  actionStepText: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  finalMessage: {
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 10,
  },
});