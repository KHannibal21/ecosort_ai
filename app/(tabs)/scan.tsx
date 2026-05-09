import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import CameraModal from '../camera-modal';

export default function ScanScreen() {
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === 'dark';
  const [cameraModalVisible, setCameraModalVisible] = useState(false);

  const colors = {
    background: isDarkMode ? '#0A1929' : '#F0F7FF',
    card: isDarkMode ? '#132F4C' : '#FFFFFF',
    text: isDarkMode ? '#E6F1FF' : '#1A202C',
    textSecondary: isDarkMode ? '#8BB4FF' : '#4A5568',
    primary: '#00B894',
    accent: '#0984E3',
    border: isDarkMode ? '#1E4976' : '#CBD5E0',
    scanArea: isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
  };

  // Запрос разрешений при монтировании
  useEffect(() => {
    (async () => {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Рұқсат қажет', 'Камераны қолдануға рұқсат беру керек');
      }
    })();
  }, []);

  // Открыть камеру
  const openCamera = () => {
    setCameraModalVisible(true);
  };

  // Выбрать из галереи
  const pickFromGallery = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Рұқсат қажет', 'Галереяға қол жеткізуге рұқсат беру керек');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0].uri) {
        await processImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Галереядан сурет таңдау қатесі:', error);
      Alert.alert('Қате', 'Суретті таңдау кезінде қате пайда болды');
    }
  };

  // Обработка изображения (кадрирование и отправка)
  const processImage = async (imageUri: string) => {
    try {
      // Кадрирование по квадрату
      const manipulatedImage = await manipulateAsync(
        imageUri,
        [
          { resize: { width: 800 } },
          { crop: {
            originX: 0,
            originY: 0,
            width: 600,
            height: 600,
          }},
        ],
        { compress: 0.8, format: SaveFormat.JPEG }
      );

      // Сразу переходим на экран результата
      router.push({
        pathname: '/result',
        params: { 
          imageUri: manipulatedImage.uri,
        }
      });
      
    } catch (error) {
      console.error('Суретті өңдеу қатесі:', error);
      Alert.alert('Қате', 'Суретті өңдеу кезінде қате пайда болды');
    }
  };

  // Обработка фото из камеры
  const handleCameraPhoto = (imageUri: string) => {
    setCameraModalVisible(false);
    processImage(imageUri);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />
      
      {/* Заголовок */}
      <Animated.View 
        entering={FadeInUp.duration(600)}
        style={styles.header}
      >
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>
          Қоқысты сканерлеу
        </Text>
        <View style={styles.placeholder} />
      </Animated.View>

      {/* Основной контент с ScrollView */}
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Инструкция */}
        <Animated.View 
          entering={FadeInUp.delay(200)}
          style={[styles.instructionCard, { backgroundColor: colors.card }]}
        >
          <View style={styles.instructionIcon}>
            <FontAwesome5 name="camera" size={32} color={colors.primary} />
          </View>
          <Text style={[styles.instructionTitle, { color: colors.text }]}>
            Нысанды қалай суретке түсіру керек?
          </Text>
          
          <View style={styles.instructionSteps}>
            <View style={styles.step}>
              <View style={[styles.stepNumber, { backgroundColor: colors.primary }]}>
                <Text style={styles.stepNumberText}>1</Text>
              </View>
              <Text style={[styles.stepText, { color: colors.text }]}>
                Нысанды жақсы жарықтандырыңыз
              </Text>
            </View>
            
            <View style={styles.step}>
              <View style={[styles.stepNumber, { backgroundColor: colors.accent }]}>
                <Text style={styles.stepNumberText}>2</Text>
              </View>
              <Text style={[styles.stepText, { color: colors.text }]}>
                Ақ фонда суретке түсіріңіз
              </Text>
            </View>
            
            <View style={styles.step}>
              <View style={[styles.stepNumber, { backgroundColor: colors.primary }]}>
                <Text style={styles.stepNumberText}>3</Text>
              </View>
              <Text style={[styles.stepText, { color: colors.text }]}>
                Нысанды анық көрсетіңіз
              </Text>
            </View>
            
            <View style={styles.step}>
              <View style={[styles.stepNumber, { backgroundColor: colors.accent }]}>
                <Text style={styles.stepNumberText}>4</Text>
              </View>
              <Text style={[styles.stepText, { color: colors.text }]}>
                Тек бір нысанды суретке түсіріңіз
              </Text>
            </View>
          </View>
        </Animated.View>

        {/* Основные кнопки выбора */}
        <Animated.View 
          entering={FadeInUp.delay(400)}
          style={styles.buttonsContainer}
        >
          {/* Камера */}
          <TouchableOpacity 
            style={[styles.optionButton, { backgroundColor: colors.card }]}
            onPress={openCamera}
          >
            <View style={[styles.optionIcon, { backgroundColor: colors.primary + '20' }]}>
              <Ionicons name="camera" size={32} color={colors.primary} />
            </View>
            <Text style={[styles.optionTitle, { color: colors.text }]}>
              Камерамен түсіру
            </Text>
            <Text style={[styles.optionDescription, { color: colors.textSecondary }]}>
              Нақты нысанды сканерлеу
            </Text>
            <View style={styles.optionBadge}>
              <Text style={styles.optionBadgeText}>ҰСЫНЫЛАДЫ</Text>
            </View>
          </TouchableOpacity>

          {/* Галерея */}
          <TouchableOpacity 
            style={[styles.optionButton, { backgroundColor: colors.card }]}
            onPress={pickFromGallery}
          >
            <View style={[styles.optionIcon, { backgroundColor: colors.accent + '20' }]}>
              <Ionicons name="images" size={32} color={colors.accent} />
            </View>
            <Text style={[styles.optionTitle, { color: colors.text }]}>
              Галереядан таңдау
            </Text>
            <Text style={[styles.optionDescription, { color: colors.textSecondary }]}>
              Сақталған суретті таңдау
            </Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Советы */}
        <Animated.View 
          entering={FadeInUp.delay(600)}
          style={[styles.tipsCard, { backgroundColor: colors.card }]}
        >
          <View style={styles.tipsHeader}>
            <Ionicons name="bulb" size={20} color={colors.primary} />
            <Text style={[styles.tipsTitle, { color: colors.text }]}>
              Кеңестер:
            </Text>
          </View>
          
          <View style={styles.tipsContent}>
            <View style={styles.tipItem}>
              <Ionicons name="checkmark-circle" size={16} color={colors.primary} />
              <Text style={[styles.tipText, { color: colors.textSecondary }]}>
                Жақсы жарықта суретке түсіріңіз
              </Text>
            </View>
            <View style={styles.tipItem}>
              <Ionicons name="checkmark-circle" size={16} color={colors.primary} />
              <Text style={[styles.tipText, { color: colors.textSecondary }]}>
                Бір уақытта бір нысанды суретке түсіріңіз
              </Text>
            </View>
            <View style={styles.tipItem}>
              <Ionicons name="checkmark-circle" size={16} color={colors.primary} />
              <Text style={[styles.tipText, { color: colors.textSecondary }]}>
                Нысан анық және толық көрінуі керек
              </Text>
            </View>
            <View style={styles.tipItem}>
              <Ionicons name="checkmark-circle" size={16} color={colors.primary} />
              <Text style={[styles.tipText, { color: colors.textSecondary }]}>
                Аралас материалдарды бөлек суретке түсіріңіз
              </Text>
            </View>
          </View>
        </Animated.View>

        {/* Примеры хороших фото */}
        <Animated.View 
          entering={FadeInUp.delay(800)}
          style={[styles.examplesCard, { backgroundColor: colors.card }]}
        >
          <Text style={[styles.examplesTitle, { color: colors.text }]}>
            Жақсы суреттер мысалдары:
          </Text>
          
          <View style={styles.examplesGrid}>
            <View style={styles.example}>
              <View style={[styles.exampleIcon, { backgroundColor: '#00B89420' }]}>
                <Ionicons name="checkmark-done" size={24} color="#00B894" />
              </View>
              <Text style={[styles.exampleText, { color: colors.text }]}>
                Анық көрінетін бөтелке
              </Text>
            </View>
            
            <View style={styles.example}>
              <View style={[styles.exampleIcon, { backgroundColor: '#00B89420' }]}>
                <Ionicons name="checkmark-done" size={24} color="#00B894" />
              </View>
              <Text style={[styles.exampleText, { color: colors.text }]}>
                Жарық жақсы
              </Text>
            </View>
            
            <View style={styles.example}>
              <View style={[styles.exampleIcon, { backgroundColor: '#FF767520' }]}>
                <Ionicons name="close" size={24} color="#FF7675" />
              </View>
              <Text style={[styles.exampleText, { color: colors.text }]}>
                Бұлыңғыр сурет
              </Text>
            </View>
            
            <View style={styles.example}>
              <View style={[styles.exampleIcon, { backgroundColor: '#FF767520' }]}>
                <Ionicons name="close" size={24} color="#FF7675" />
              </View>
              <Text style={[styles.exampleText, { color: colors.text }]}>
                Бірнеше нысан
              </Text>
            </View>
          </View>
        </Animated.View>

        {/* Информация о том, как работает AI */}
        <Animated.View 
          entering={FadeInUp.delay(1000)}
          style={[styles.aiInfoCard, { backgroundColor: colors.card }]}
        >
          <View style={styles.aiInfoHeader}>
            <Ionicons name="hardware-chip" size={24} color={colors.primary} />
            <Text style={[styles.aiInfoTitle, { color: colors.text }]}>
              AI қалай жұмыс істейді?
            </Text>
          </View>
          
          <View style={styles.aiInfoContent}>
            <View style={styles.aiStep}>
              <View style={[styles.aiStepNumber, { backgroundColor: colors.primary }]}>
                <Text style={styles.aiStepNumberText}>1</Text>
              </View>
              <View style={styles.aiStepContent}>
                <Text style={[styles.aiStepTitle, { color: colors.text }]}>
                  Суретті өңдеу
                </Text>
                <Text style={[styles.aiStepDesc, { color: colors.textSecondary }]}>
                  AI суретті талдап, негізгі белгілерін анықтайды
                </Text>
              </View>
            </View>
            
            <View style={styles.aiStep}>
              <View style={[styles.aiStepNumber, { backgroundColor: colors.accent }]}>
                <Text style={styles.aiStepNumberText}>2</Text>
              </View>
              <View style={styles.aiStepContent}>
                <Text style={[styles.aiStepTitle, { color: colors.text }]}>
                  Салғастыру
                </Text>
                <Text style={[styles.aiStepDesc, { color: colors.textSecondary }]}>
                  Жүздеген мысалдармен салыстырып, қоқыс түрін анықтайды
                </Text>
              </View>
            </View>
            
            <View style={styles.aiStep}>
              <View style={[styles.aiStepNumber, { backgroundColor: '#6C5CE7' }]}>
                <Text style={styles.aiStepNumberText}>3</Text>
              </View>
              <View style={styles.aiStepContent}>
                <Text style={[styles.aiStepTitle, { color: colors.text }]}>
                  Нәтиже
                </Text>
                <Text style={[styles.aiStepDesc, { color: colors.textSecondary }]}>
                  Қайта өңдеу контейнері мен ақпарат береді
                </Text>
              </View>
            </View>
          </View>
          
          <View style={[styles.aiAccuracy, { backgroundColor: colors.primary + '20' }]}>
            <Text style={[styles.aiAccuracyText, { color: colors.primary }]}>
              🎯 AI дәлдігі: 94%
            </Text>
            <Text style={[styles.aiAccuracySubtext, { color: colors.textSecondary }]}>
              1000+ сурет негізінде жаттықтырылған
            </Text>
          </View>
        </Animated.View>

        {/* Поддержка типов отходов */}
        <Animated.View 
          entering={FadeInUp.delay(1200)}
          style={[styles.supportedTypesCard, { backgroundColor: colors.card }]}
        >
          <Text style={[styles.supportedTypesTitle, { color: colors.text }]}>
            Қолдау көрсетілетін қоқыс түрлері:
          </Text>
          
          <View style={styles.typesGrid}>
            <View style={styles.typeItem}>
              <View style={[styles.typeIcon, { backgroundColor: '#00B89420' }]}>
                <FontAwesome5 name="wine-bottle" size={20} color="#00B894" />
              </View>
              <Text style={[styles.typeName, { color: colors.text }]}>Пластик</Text>
            </View>
            
            <View style={styles.typeItem}>
              <View style={[styles.typeIcon, { backgroundColor: '#0984E320' }]}>
                <FontAwesome5 name="newspaper" size={20} color="#0984E3" />
              </View>
              <Text style={[styles.typeName, { color: colors.text }]}>Қағаз</Text>
            </View>
            
            <View style={styles.typeItem}>
              <View style={[styles.typeIcon, { backgroundColor: '#6C5CE720' }]}>
                <FontAwesome5 name="glass-whiskey" size={20} color="#6C5CE7" />
              </View>
              <Text style={[styles.typeName, { color: colors.text }]}>Шыны</Text>
            </View>
            
            <View style={styles.typeItem}>
              <View style={[styles.typeIcon, { backgroundColor: '#FDCB6E20' }]}>
                <FontAwesome5 name="cogs" size={20} color="#FDCB6E" />
              </View>
              <Text style={[styles.typeName, { color: colors.text }]}>Металл</Text>
            </View>
          </View>
          
          <Text style={[styles.supportedTypesNote, { color: colors.textSecondary }]}>
            * AI үнемді жаңартылып, жаңа түрлерді тану үшін дамытылады
          </Text>
        </Animated.View>
      </ScrollView>

      {/* Модальное окно камеры */}
      {cameraModalVisible && (
        <CameraModal 
          onClose={() => setCameraModalVisible(false)}
          onPhotoTaken={handleCameraPhoto}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
    paddingTop: 10,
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
  placeholder: {
    width: 40,
  },
  instructionCard: {
    borderRadius: 20,
    padding: 24,
    marginHorizontal: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  instructionIcon: {
    alignItems: 'center',
    marginBottom: 16,
  },
  instructionTitle: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 20,
  },
  instructionSteps: {
    gap: 12,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepNumber: {
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepNumberText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '700',
  },
  stepText: {
    fontSize: 14,
    flex: 1,
  },
  buttonsContainer: {
    flexDirection: 'row',
    gap: 16,
    marginHorizontal: 20,
    marginBottom: 20,
  },
  optionButton: {
    flex: 1,
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  optionIcon: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
    textAlign: 'center',
  },
  optionDescription: {
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 10,
  },
  optionBadge: {
    backgroundColor: '#00B894',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 4,
  },
  optionBadgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '700',
  },
  tipsCard: {
    borderRadius: 20,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  tipsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  tipsTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  tipsContent: {
    gap: 10,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  tipText: {
    fontSize: 14,
    flex: 1,
  },
  examplesCard: {
    borderRadius: 20,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  examplesTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },
  examplesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  example: {
    width: '47%',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
  },
  exampleIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  exampleText: {
    fontSize: 12,
    textAlign: 'center',
    fontWeight: '500',
  },
  aiInfoCard: {
    borderRadius: 20,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  aiInfoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  aiInfoTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  aiInfoContent: {
    gap: 16,
    marginBottom: 20,
  },
  aiStep: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  aiStepNumber: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  aiStepNumberText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
  },
  aiStepContent: {
    flex: 1,
  },
  aiStepTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  aiStepDesc: {
    fontSize: 13,
    lineHeight: 18,
  },
  aiAccuracy: {
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  aiAccuracyText: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  aiAccuracySubtext: {
    fontSize: 12,
    textAlign: 'center',
  },
  supportedTypesCard: {
    borderRadius: 20,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  supportedTypesTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 20,
  },
  typesGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  typeItem: {
    alignItems: 'center',
    gap: 8,
  },
  typeIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  typeName: {
    fontSize: 14,
    fontWeight: '600',
  },
  supportedTypesNote: {
    fontSize: 12,
    fontStyle: 'italic',
    textAlign: 'center',
  },
});