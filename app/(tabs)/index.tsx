import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import {
  Alert,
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
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming
} from 'react-native-reanimated';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === 'dark';
  const pulseAnim = useSharedValue(0);

  // Анимация пульсации для кнопки сканирования
  useEffect(() => {
    pulseAnim.value = withRepeat(
      withTiming(1, { duration: 2000 }),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: interpolate(pulseAnim.value, [0, 1], [1, 1.05]) }
      ],
      shadowOpacity: interpolate(pulseAnim.value, [0, 1], [0.3, 0.5]),
    };
  });

  // Цвета для темы
  const colors = {
    background: isDarkMode ? '#0A1929' : '#F0F7FF',
    card: isDarkMode ? '#132F4C' : '#FFFFFF',
    text: isDarkMode ? '#E6F1FF' : '#1A202C',
    textSecondary: isDarkMode ? '#8BB4FF' : '#4A5568',
    primary: '#00B894', // Экозелёный
    primaryLight: '#55EFC4',
    primaryDark: '#00A085',
    accent: '#0984E3',
    danger: '#FF7675',
    warning: '#FDCB6E',
    success: '#00B894',
    border: isDarkMode ? '#1E4976' : '#CBD5E0',
    gradientStart: isDarkMode ? '#132F4C' : '#FFFFFF',
    gradientEnd: isDarkMode ? '#0A1929' : '#F0F7FF',
  };

  // Функции навигации
  const navigateToScan = () => {
    router.push('/scan');
  };

  const navigateToHandbook = () => {
    router.push('/handbook');
  };

  const navigateToResult = () => {
    router.push('/result');
  };

  const handleQuickDemo = () => {
    Alert.alert(
      'Демо-режим',
      'Мысалдық суретті талдау үшін "Нәтиже" экранына өтіңіз',
      [
        { text: 'Жабу', style: 'cancel' },
        { text: 'Нәтижеге өту', onPress: navigateToResult },
      ]
    );
  };

  // Типы отходов с иконками
  const wasteTypes = [
    { type: 'plastic', name: 'Пластик', icon: 'plastic', color: '#00B894', examples: 'Бөтелке, қап, ойыншық' },
    { type: 'paper', name: 'Қағаз', icon: 'paper', color: '#0984E3', examples: 'Газет, журнал, қорап' },
    { type: 'glass', name: 'Шыны', icon: 'glass', color: '#6C5CE7', examples: 'Ыдыс, бөтелке, банка' },
    { type: 'metal', name: 'Металл', icon: 'metal', color: '#FDCB6E', examples: 'Банка, қаңылтыр, кастрюль' },
  ];

  // Советы по сортировке
  const tips = [
    'Суретте тек бір зат болуы керек',
    'Жақсы жарықта түсіріңіз',
    'Зат анық көрінуі керек',
    'Аралас қоқысты бөлек суретке түсіріңіз',
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />
      
      {/* Фон с градиентом */}
      <LinearGradient
        colors={[colors.gradientStart, colors.gradientEnd]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      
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
            <Ionicons name="leaf" size={32} color={colors.primary} />
            <Text style={[styles.title, { color: colors.text }]}>
              ECOSORT AI
            </Text>
          </View>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Ақылды қоқыс жіктеуші
          </Text>
        </Animated.View>

        {/* Основная кнопка сканирования */}
        <Animated.View 
          entering={FadeInUp.delay(200).duration(700)}
          style={styles.mainButtonContainer}
        >
          <Animated.View style={[animatedStyle]}>
            <TouchableOpacity 
              onPress={navigateToScan}
              activeOpacity={0.9}
              style={styles.scanButton}
            >
              <LinearGradient
                colors={[colors.primary, colors.primaryDark]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
              
              <View style={styles.scanButtonContent}>
                <View style={styles.cameraIconContainer}>
                  <Ionicons name="camera" size={42} color="white" />
                  <View style={styles.cameraRing}>
                    <Ionicons name="aperture" size={24} color="rgba(255,255,255,0.7)" />
                  </View>
                </View>
                
                <View style={styles.scanButtonTextContainer}>
                  <Text style={styles.scanButtonTitle}>
                    ҚОҚЫСТЫ СКАНЕРЛЕУ
                  </Text>
                  <Text style={styles.scanButtonDescription}>
                    Камерамен сканерлеңіз немесе галереядан суретті таңдаңыз
                  </Text>
                </View>
                
                <View style={styles.scanArrow}>
                  <Ionicons name="arrow-forward-circle" size={36} color="white" />
                </View>
              </View>
            </TouchableOpacity>
          </Animated.View>
          
          <Text style={[styles.scanHint, { color: colors.textSecondary }]}>
            AI қоқысты автоматты түрде танып, жіктейді
          </Text>
        </Animated.View>

        {/* Типы отходов */}
        <Animated.View 
          entering={FadeInUp.delay(600)}
          style={styles.wasteTypesContainer}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Жіктеу түрлері
          </Text>
          
          <View style={styles.wasteTypesGrid}>
            {wasteTypes.map((item, index) => (
              <Animated.View
                key={item.type}
                entering={BounceIn.delay(100 * index)}
                style={[styles.wasteTypeCard, { backgroundColor: colors.card }]}
              >
                <View style={[styles.wasteIconContainer, { backgroundColor: item.color + '20' }]}>
                  {item.icon === 'plastic' && <FontAwesome5 name="wine-bottle" size={24} color={item.color} />}
                  {item.icon === 'paper' && <FontAwesome5 name="newspaper" size={24} color={item.color} />}
                  {item.icon === 'glass' && <FontAwesome5 name="glass-whiskey" size={24} color={item.color} />}
                  {item.icon === 'metal' && <FontAwesome5 name="cogs" size={24} color={item.color} />}
                </View>
                <Text style={[styles.wasteTypeName, { color: colors.text }]}>
                  {item.name}
                </Text>
                <Text style={[styles.wasteExamples, { color: colors.textSecondary }]}>
                  {item.examples}
                </Text>
              </Animated.View>
            ))}
          </View>
        </Animated.View>

        {/* Как это работает */}
        <Animated.View 
          entering={FadeInUp.delay(800)}
          style={[styles.howItWorksCard, { backgroundColor: colors.card }]}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Қалай жұмыс істейді?
          </Text>
          
          <View style={styles.stepsContainer}>
            <View style={styles.step}>
              <View style={[styles.stepNumber, { backgroundColor: colors.primary }]}>
                <Text style={styles.stepNumberText}>1</Text>
              </View>
              <View style={styles.stepContent}>
                <Text style={[styles.stepTitle, { color: colors.text }]}>
                  Суретке түсіру
                </Text>
                <Text style={[styles.stepDesc, { color: colors.textSecondary }]}>
                  Қоқыстың суретін түсіріңіз
                </Text>
              </View>
            </View>
            
            <View style={[styles.stepDivider, { backgroundColor: colors.border }]} />
            
            <View style={styles.step}>
              <View style={[styles.stepNumber, { backgroundColor: colors.accent }]}>
                <Text style={styles.stepNumberText}>2</Text>
              </View>
              <View style={styles.stepContent}>
                <Text style={[styles.stepTitle, { color: colors.text }]}>
                  AI талдауы
                </Text>
                <Text style={[styles.stepDesc, { color: colors.textSecondary }]}>
                  Жасанды интеллект қоқысты таниды
                </Text>
              </View>
            </View>
            
            <View style={[styles.stepDivider, { backgroundColor: colors.border }]} />
            
            <View style={styles.step}>
              <View style={[styles.stepNumber, { backgroundColor: colors.success }]}>
                <Text style={styles.stepNumberText}>3</Text>
              </View>
              <View style={styles.stepContent}>
                <Text style={[styles.stepTitle, { color: colors.text }]}>
                  Нәтиже
                </Text>
                <Text style={[styles.stepDesc, { color: colors.textSecondary }]}>
                  Қай контейнерге тастау керектігін біліңіз
                </Text>
              </View>
            </View>
          </View>
        </Animated.View>

        {/* Советы */}
        <Animated.View 
          entering={FadeInUp.delay(1000)}
          style={styles.tipsContainer}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Кеңестер
          </Text>
          
          <View style={styles.tipsGrid}>
            {tips.map((tip, index) => (
              <View 
                key={index}
                style={[styles.tipCard, { backgroundColor: colors.card }]}
              >
                <View style={[styles.tipIcon, { backgroundColor: colors.primary + '20' }]}>
                  <Ionicons name="bulb-outline" size={20} color={colors.primary} />
                </View>
                <Text style={[styles.tipText, { color: colors.text }]}>
                  {tip}
                </Text>
              </View>
            ))}
          </View>
        </Animated.View>

        {/* Экологическая статистика */}
        <Animated.View 
          entering={FadeInUp.delay(1200)}
          style={[styles.ecoStatsCard, { backgroundColor: colors.primary }]}
        >
          <Text style={styles.ecoStatsTitle}>
            Бірге табиғатты қорғайық
          </Text>
          <Text style={styles.ecoStatsText}>
            Дұрыс жіктелген 1 тонна қағаз 17 ағашты құтқарады
          </Text>
          <View style={styles.ecoIconContainer}>
            <Ionicons name="earth" size={40} color="rgba(255,255,255,0.9)" />
            <Ionicons name="recycle" size={40} color="rgba(255,255,255,0.9)" />
            <Ionicons name="leaf" size={40} color="rgba(255,255,255,0.9)" />
          </View>
        </Animated.View>

        {/* Футер */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>
            Жасалды ♻️ Қазақстан үшін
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
    paddingBottom: 30,
  },
  header: {
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    marginLeft: 12,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    opacity: 0.9,
  },
  mainButtonContainer: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  scanButton: {
    height: 160,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 20,
    elevation: 8,
  },
  scanButtonContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  cameraIconContainer: {
    position: 'relative',
    marginRight: 20,
  },
  cameraRing: {
    position: 'absolute',
    top: -10,
    right: -10,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanButtonTextContainer: {
    flex: 1,
  },
  scanButtonTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: 'white',
    marginBottom: 6,
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  scanButtonDescription: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    lineHeight: 20,
  },
  scanArrow: {
    marginLeft: 10,
  },
  scanHint: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 12,
    fontStyle: 'italic',
  },
  quickActionsContainer: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    gap: 16,
  },
  quickActionCard: {
    flex: 1,
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  quickActionIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  quickActionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
    textAlign: 'center',
  },
  quickActionDesc: {
    fontSize: 12,
    textAlign: 'center',
  },
  wasteTypesContainer: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  wasteTypesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  wasteTypeCard: {
    width: (SCREEN_WIDTH - 52) / 2,
    borderRadius: 18,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  wasteIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  wasteTypeName: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  wasteExamples: {
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 14,
  },
  howItWorksCard: {
    marginHorizontal: 20,
    marginBottom: 30,
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  stepsContainer: {
    marginTop: 8,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  stepNumber: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  stepNumberText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  stepDesc: {
    fontSize: 13,
  },
  stepDivider: {
    height: 1,
    marginLeft: 18,
    marginRight: 16,
  },
  tipsContainer: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  tipsGrid: {
    gap: 12,
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  tipIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  tipText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
  },
  ecoStatsCard: {
    marginHorizontal: 20,
    marginBottom: 30,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 8,
  },
  ecoStatsTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: 'white',
    textAlign: 'center',
    marginBottom: 8,
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  ecoStatsText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },
  ecoIconContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 30,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 20,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 13,
  },
});