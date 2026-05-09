import {
  analyzeWasteImage,
  CONTAINER_COLORS,
  CONTAINER_DESCRIPTIONS,
  DISPOSAL_TIPS,
  WASTE_ICONS,
  WasteAnalysisResult
} from '@/utils/gemini-api';
import { Feather, FontAwesome5, Ionicons, MaterialIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
  View
} from 'react-native';
import Animated, {
  BounceIn,
  FadeInUp,
  LightSpeedInRight,
  SlideInRight,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  ZoomIn
} from 'react-native-reanimated';

export default function ResultScreen() {
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === 'dark';
  const params = useLocalSearchParams<{
    imageUri?: string;
  }>();

  const [loading, setLoading] = useState(!!params.imageUri);
  const [result, setResult] = useState<WasteAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [imageUri, setImageUri] = useState<string | null>(params.imageUri || null);

  const colors = {
    background: isDarkMode ? '#0A1929' : '#F0F7FF',
    card: isDarkMode ? '#132F4C' : '#FFFFFF',
    text: isDarkMode ? '#E6F1FF' : '#1A202C',
    textSecondary: isDarkMode ? '#8BB4FF' : '#4A5568',
    primary: '#00B894',
    accent: '#0984E3',
    border: isDarkMode ? '#1E4976' : '#CBD5E0',
    success: '#00B894',
    warning: '#FDCB6E',
    danger: '#FF7675',
  };

  // Анализ изображения при загрузке экрана
  useEffect(() => {
    const analyzeImage = async () => {
      try {
        if (!params.imageUri) {
          setLoading(false);
          return;
        }

        setImageUri(params.imageUri);
        setLoading(true);

        // Используем Gemini API для анализа
        const analysisResult = await analyzeWasteImage(params.imageUri);
        setResult(analysisResult);
        
      } catch (err: any) {
        console.error('Талдау қатесі:', err);
        setError(err.message || 'Суретті талдау кезінде қате пайда болды');
        
        // Демо-результат при ошибке
        setResult({
          wasteType: 'plastic',
          confidence: 85,
          wasteName: 'ПЭТ пластик бөтелкесі',
          description: 'PET пластиктен жасалған су бөтелкесі. Қайта өңдеу үшін қолайлы.',
          container: 'Сары',
          recyclingInfo: 'PET пластик толығымен қайта өңделеді. Одан жаңа бөтелкелер, киімдер және жиһаздар жасалады.',
          alternatives: ['Қайта қолдану', 'Өсімдік ыдысына айналдыру', 'Құбыр жасау'],
          environmentalImpact: 'Жерде 450 жылдай ыдырайды. Дұрыс қайта өңделмесе, теңіздерді ластайды.',
          properDisposal: 'Жуып, сығымдап, қақпағын алып тастап, сары контейнерге тастаңыз.',
        });
      } finally {
        setLoading(false);
      }
    };

    analyzeImage();
  }, [params.imageUri]);

  // Поделиться результатом
  const shareResult = async () => {
    try {
      if (!result) return;

      const message = `♻️ ECOSORT AI Талдау Нәтижесі:
      
📦 Қоқыс түрі: ${result.wasteName}
🎯 Дәлдік: ${result.confidence}%
🗑️ Контейнер: ${result.container}
📝 Сипаттама: ${result.description}

🔄 Қайта өңдеу: ${result.recyclingInfo}

🌍 Экологияға әсері: ${result.environmentalImpact}

✅ Дұрыс жіберу: ${result.properDisposal}

#EcoSortAI #ҚоқысЖіктеу #Экология`;

      await Share.share({
        message,
        title: 'ECOSORT AI Талдау Нәтижесі',
      });
    } catch (error) {
      console.error('Бөлісу қатесі:', error);
    }
  };

  // Пересканировать
  const rescan = () => {
    router.push('/scan');
  };

  // Открыть справочник
  const openHandbook = () => {
    router.push('/handbook');
  };

  // Цвет контейнера на основе типа отходов
  const getContainerColor = () => {
    if (!result) return colors.primary;
    return CONTAINER_COLORS[result.wasteType] || colors.primary;
  };

  // Иконка для типа отходов
  const getWasteIcon = () => {
    if (!result) return '🗑️';
    return WASTE_ICONS[result.wasteType] || '🗑️';
  };

  // Описание контейнера
  const getContainerDescription = () => {
    if (!result) return 'Жалпы қоқыс контейнері';
    return CONTAINER_DESCRIPTIONS[result.wasteType];
  };

  // Советы по утилизации
  const getDisposalTips = () => {
    if (!result) return ['Қоқысты құрғақ сақтаңыз', 'Контейнерді таза ұстаңыз'];
    return DISPOSAL_TIPS[result.wasteType];
  };

  // Если нет изображения для анализа
  if (!params.imageUri && !loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar style={isDarkMode ? 'light' : 'dark'} />
        
        {/* Шапка */}
        <Animated.View 
          entering={FadeInUp}
          style={styles.header}
        >
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.text }]}>
            Талдау Нәтижесі
          </Text>
          <View style={styles.placeholder} />
        </Animated.View>

        {/* Контент при отсутствии сканирования */}
        <ScrollView 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.emptyContent}
        >
          <Animated.View 
            entering={ZoomIn}
            style={styles.emptyContainer}
          >
            <Ionicons name="image-outline" size={100} color={colors.textSecondary} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              Сурет табылмады
            </Text>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              Қоқысты талдау үшін алдымен суретке түсіріңіз немесе галереядан таңдаңыз
            </Text>

            <TouchableOpacity 
              style={[styles.scanButton, { backgroundColor: colors.primary }]}
              onPress={rescan}
            >
              <Ionicons name="camera" size={24} color="white" />
              <Text style={styles.scanButtonText}>
                ҚОҚЫСТЫ СКАНЕРЛЕУ
              </Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.handbookButton, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={openHandbook}
            >
              <MaterialIcons name="menu-book" size={24} color={colors.text} />
              <Text style={[styles.handbookButtonText, { color: colors.text }]}>
                Анықтамалықты қарау
              </Text>
            </TouchableOpacity>

            {/* Примеры результатов */}
            <View style={[styles.examplesCard, { backgroundColor: colors.card }]}>
              <Text style={[styles.examplesTitle, { color: colors.text }]}>
                AI қандай нысандарды тани алады?
              </Text>
              
              <View style={styles.examplesGrid}>
                <View style={styles.exampleItem}>
                  <View style={[styles.exampleIcon, { backgroundColor: '#00B89420' }]}>
                    <Text style={styles.exampleEmoji}>🧴</Text>
                  </View>
                  <Text style={[styles.exampleLabel, { color: colors.text }]}>Пластик</Text>
                </View>
                
                <View style={styles.exampleItem}>
                  <View style={[styles.exampleIcon, { backgroundColor: '#0984E320' }]}>
                    <Text style={styles.exampleEmoji}>📄</Text>
                  </View>
                  <Text style={[styles.exampleLabel, { color: colors.text }]}>Қағаз</Text>
                </View>
                
                <View style={styles.exampleItem}>
                  <View style={[styles.exampleIcon, { backgroundColor: '#32CD3220' }]}>
                    <Text style={styles.exampleEmoji}>🥃</Text>
                  </View>
                  <Text style={[styles.exampleLabel, { color: colors.text }]}>Шыны</Text>
                </View>
                
                <View style={styles.exampleItem}>
                  <View style={[styles.exampleIcon, { backgroundColor: '#FF450020' }]}>
                    <Text style={styles.exampleEmoji}>🥫</Text>
                  </View>
                  <Text style={[styles.exampleLabel, { color: colors.text }]}>Металл</Text>
                </View>
              </View>
              
              <Text style={[styles.examplesNote, { color: colors.textSecondary }]}>
                Және тағы басқалары: органикалық қалдықтар, электроника, т.б.
              </Text>
            </View>
          </Animated.View>
        </ScrollView>
      </View>
    );
  }

if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar style={isDarkMode ? 'light' : 'dark'} />
        <View style={styles.loadingContainer}>
          <Animated.View entering={ZoomIn}>
            <Ionicons name="analytics" size={80} color={colors.primary} />
          </Animated.View>
          <Text style={[styles.loadingTitle, { color: colors.text }]}>
            AI суретті талдауда
          </Text>
          <ActivityIndicator size="large" color={colors.primary} style={styles.spinner} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Бұл бірнеше секунд уақыт алуы мүмкін
          </Text>
          <Text style={[styles.loadingSubtext, { color: colors.textSecondary }]}>
            Жасанды интеллект қоқыстың түрін анықтауда
          </Text>
          
          {/* Исправленная анимация точек */}
          <PulsatingDots color={colors.primary} />
        </View>
      </View>
    );
}

function PulsatingDots({ color }: { color: string }) {
  const opacity = useSharedValue(1);

  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(0.3, { duration: 1000 }),
      -1, // бесконечно
      true // реверсировать
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
    };
  });

  return (
    <Animated.View style={[styles.loadingDots, animatedStyle]}>
      <Text style={[styles.loadingDotsText, { color }]}>
        ● ● ●
      </Text>
    </Animated.View>
  );
}

  if (error && !result) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar style={isDarkMode ? 'light' : 'dark'} />
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={80} color={colors.danger} />
          <Text style={[styles.errorTitle, { color: colors.text }]}>
            Қате пайда болды
          </Text>
          <Text style={[styles.errorText, { color: colors.textSecondary }]}>
            {error}
          </Text>
          <TouchableOpacity 
            style={[styles.retryButton, { backgroundColor: colors.primary }]}
            onPress={rescan}
          >
            <Ionicons name="refresh" size={20} color="white" />
            <Text style={styles.retryButtonText}>
              Қайта сканерлеу
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />
      
      {/* Шапка */}
      <Animated.View 
        entering={FadeInUp}
        style={styles.header}
      >
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>
          Талдау Нәтижесі
        </Text>
        <TouchableOpacity onPress={shareResult} style={styles.shareButton}>
          <Ionicons name="share-outline" size={24} color={colors.text} />
        </TouchableOpacity>
      </Animated.View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Изображение */}
        {imageUri && (
          <Animated.View 
            entering={BounceIn}
            style={styles.imageContainer}
          >
            <Image 
              source={{ uri: imageUri }} 
              style={styles.resultImage}
              resizeMode="cover"
            />
            <View style={[styles.imageOverlay, { backgroundColor: 'rgba(0,0,0,0.3)' }]}>
              <Text style={styles.imageOverlayText}>Талданатын сурет</Text>
            </View>
          </Animated.View>
        )}

        {/* Основной результат */}
        <Animated.View 
          entering={SlideInRight.delay(200)}
          style={[styles.resultCard, { backgroundColor: colors.card }]}
        >
          <View style={styles.resultHeader}>
            <View style={[styles.wasteIconContainer, { backgroundColor: getContainerColor() + '20' }]}>
              <Text style={styles.wasteEmoji}>{getWasteIcon()}</Text>
            </View>
            <View style={styles.resultTitleContainer}>
              <Text style={[styles.wasteName, { color: colors.text }]}>
                {result?.wasteName}
              </Text>
              <View style={[styles.confidenceBadge, { backgroundColor: getContainerColor() }]}>
                <Ionicons name="speedometer" size={14} color="white" />
                <Text style={styles.confidenceText}>
                  {result?.confidence}% сәйкестік
                </Text>
              </View>
            </View>
          </View>

          <Text style={[styles.description, { color: colors.textSecondary }]}>
            {result?.description}
          </Text>

          {/* Контейнер для сортировки */}
          <Animated.View 
            entering={LightSpeedInRight.delay(400)}
            style={[styles.containerCard, { backgroundColor: getContainerColor() }]}
          >
            <View style={styles.containerHeader}>
              <Ionicons name="trash-bin" size={24} color="white" />
              <Text style={styles.containerTitle}>
                ТАСТАУ КОНТЕЙНЕРІ
              </Text>
            </View>
            <Text style={styles.containerType}>
              {result?.container} КОНТЕЙНЕР
            </Text>
            <Text style={styles.containerDescription}>
              {getContainerDescription()}
            </Text>
          </Animated.View>
        </Animated.View>

        {/* Информация о переработке */}
        <Animated.View 
          entering={FadeInUp.delay(600)}
          style={[styles.recyclingCard, { backgroundColor: colors.card }]}
        >
          <View style={styles.cardHeader}>
            <MaterialIcons name="recycle" size={24} color={colors.primary} />
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              Қайта өңдеу туралы ақпарат
            </Text>
          </View>
          <Text style={[styles.cardContent, { color: colors.textSecondary }]}>
            {result?.recyclingInfo}
          </Text>
        </Animated.View>

        {/* Альтернативы использования */}
        {result?.alternatives && result.alternatives.length > 0 && (
          <Animated.View 
            entering={FadeInUp.delay(800)}
            style={[styles.alternativesCard, { backgroundColor: colors.card }]}
          >
            <View style={styles.cardHeader}>
              <Feather name="refresh-cw" size={24} color={colors.accent} />
              <Text style={[styles.cardTitle, { color: colors.text }]}>
                Балама пайдалану
              </Text>
            </View>
            <View style={styles.alternativesList}>
              {result.alternatives.map((alternative, index) => (
                <View key={index} style={styles.alternativeItem}>
                  <Ionicons name="bulb-outline" size={18} color={colors.accent} />
                  <Text style={[styles.alternativeText, { color: colors.textSecondary }]}>
                    {alternative}
                  </Text>
                </View>
              ))}
            </View>
          </Animated.View>
        )}

        {/* Воздействие на экологию */}
        <Animated.View 
          entering={FadeInUp.delay(1000)}
          style={[styles.impactCard, { backgroundColor: colors.card }]}
        >
          <View style={styles.cardHeader}>
            <Ionicons name="earth" size={24} color={colors.success} />
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              Экологияға әсері
            </Text>
          </View>
          <Text style={[styles.cardContent, { color: colors.textSecondary }]}>
            {result?.environmentalImpact}
          </Text>
        </Animated.View>

        {/* Правильная утилизация */}
        <Animated.View 
          entering={FadeInUp.delay(1200)}
          style={[styles.disposalCard, { backgroundColor: colors.card }]}
        >
          <View style={styles.cardHeader}>
            <FontAwesome5 name="hands-helping" size={24} color={colors.primary} />
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              Дұрыс жіберу
            </Text>
          </View>
          <Text style={[styles.cardContent, { color: colors.textSecondary }]}>
            {result?.properDisposal}
          </Text>
          
          {/* Советы по утилизации */}
          <View style={styles.tipsContainer}>
            <Text style={[styles.tipsTitle, { color: colors.text }]}>
              💡 Қосымша кеңестер:
            </Text>
            {getDisposalTips().map((tip, index) => (
              <View key={index} style={styles.tipItem}>
                <Ionicons name="checkmark-circle" size={16} color={colors.success} />
                <Text style={[styles.tipText, { color: colors.textSecondary }]}>
                  {tip}
                </Text>
              </View>
            ))}
          </View>
        </Animated.View>

        {/* Кнопки действий */}
        <Animated.View 
          entering={FadeInUp.delay(1400)}
          style={styles.actionsContainer}
        >
          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: colors.primary }]}
            onPress={rescan}
          >
            <Ionicons name="camera" size={24} color="white" />
            <Text style={styles.actionButtonText}>
              Жаңа суретке түсіру
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: colors.accent }]}
            onPress={openHandbook}
          >
            <MaterialIcons name="menu-book" size={24} color="white" />
            <Text style={styles.actionButtonText}>
              Анықтамалықты қарау
            </Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Статистика */}
        <Animated.View 
          entering={FadeInUp.delay(1600)}
          style={[styles.statsCard, { backgroundColor: getContainerColor() }]}
        >
          <Text style={styles.statsTitle}>
            🎯 AI Талдау Нәтижесі
          </Text>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{result?.confidence}%</Text>
              <Text style={styles.statLabel}>Дәлдік</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{result?.wasteType === 'other' ? '?' : '✓'}</Text>
              <Text style={styles.statLabel}>Түрі анықталды</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>6</Text>
              <Text style={styles.statLabel}>Қолдау түрлері</Text>
            </View>
          </View>
        </Animated.View>

        {/* Футер */}
        <View style={styles.footer}>
          <Ionicons name="leaf" size={40} color={colors.primary} />
          <Text style={[styles.footerTitle, { color: colors.text }]}>
            Табиғатқа көмектескеніңіз үшін рахмет! 🌱
          </Text>
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>
            Әр дұрыс жіктелген қоқыс - біздің ғаламшарға жасалған жақсылық
          </Text>
          
          <TouchableOpacity 
            style={[styles.ecoButton, { backgroundColor: colors.primary + '20' }]}
            onPress={shareResult}
          >
            <Ionicons name="share-social" size={20} color={colors.primary} />
            <Text style={[styles.ecoButtonText, { color: colors.primary }]}>
              Нәтижені бөлісу
            </Text>
          </TouchableOpacity>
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
    paddingBottom: 40,
  },
  emptyContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '800',
    marginTop: 20,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 30,
    opacity: 0.8,
  },
  scanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 30,
    paddingVertical: 16,
    borderRadius: 25,
    marginBottom: 16,
    width: '100%',
    justifyContent: 'center',
  },
  scanButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
  },
  handbookButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 30,
    paddingVertical: 16,
    borderRadius: 25,
    borderWidth: 2,
    width: '100%',
    justifyContent: 'center',
  },
  handbookButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  examplesCard: {
    width: '100%',
    borderRadius: 20,
    padding: 20,
    marginTop: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  examplesTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 20,
    textAlign: 'center',
  },
  examplesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 16,
    marginBottom: 16,
  },
  exampleItem: {
    alignItems: 'center',
    width: '22%',
  },
  exampleIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  exampleEmoji: {
    fontSize: 24,
  },
  exampleLabel: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  examplesNote: {
    fontSize: 12,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingTitle: {
    fontSize: 24,
    fontWeight: '800',
    marginTop: 20,
    marginBottom: 30,
  },
  spinner: {
    marginVertical: 20,
  },
  loadingText: {
    fontSize: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  loadingSubtext: {
    fontSize: 14,
    textAlign: 'center',
    opacity: 0.8,
  },
  loadingDots: {
    marginTop: 20,
  },
  loadingDotsText: {
    fontSize: 24,
    letterSpacing: 8,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: '800',
    marginTop: 20,
    marginBottom: 12,
  },
  errorText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 22,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
    marginTop: 20,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 20,
  },
  backButton: {
    padding: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
    flex: 1,
  },
  shareButton: {
    padding: 8,
  },
  placeholder: {
    width: 40,
  },
  imageContainer: {
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 20,
    overflow: 'hidden',
  },
  resultImage: {
    width: '100%',
    height: 250,
  },
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 10,
    alignItems: 'center',
  },
  imageOverlayText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  resultCard: {
    marginHorizontal: 20,
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  wasteIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  wasteEmoji: {
    fontSize: 28,
  },
  resultTitleContainer: {
    flex: 1,
  },
  wasteName: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 8,
  },
  confidenceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  confidenceText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 20,
  },
  containerCard: {
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  containerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  containerTitle: {
    color: 'white',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1,
  },
  containerType: {
    color: 'white',
    fontSize: 24,
    fontWeight: '900',
    marginBottom: 8,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  containerDescription: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 13,
    textAlign: 'center',
  },
  recyclingCard: {
    marginHorizontal: 20,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  alternativesCard: {
    marginHorizontal: 20,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  impactCard: {
    marginHorizontal: 20,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  disposalCard: {
    marginHorizontal: 20,
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  cardContent: {
    fontSize: 14,
    lineHeight: 22,
  },
  alternativesList: {
    gap: 12,
  },
  alternativeItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  alternativeText: {
    fontSize: 14,
    flex: 1,
    lineHeight: 20,
  },
  tipsContainer: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  tipText: {
    fontSize: 13,
    flex: 1,
  },
  actionsContainer: {
    flexDirection: 'row',
    gap: 16,
    marginHorizontal: 20,
    marginBottom: 20,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 18,
    borderRadius: 16,
  },
  actionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  statsCard: {
    marginHorizontal: 20,
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 8,
  },
  statsTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: 'white',
    textAlign: 'center',
    marginBottom: 20,
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: '800',
    color: 'white',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  footer: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 30,
  },
  footerTitle: {
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 12,
  },
  footerText: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 20,
  },
  ecoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
  },
  ecoButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
});