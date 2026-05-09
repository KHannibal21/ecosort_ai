import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const SCAN_AREA_SIZE = Math.min(SCREEN_WIDTH, SCREEN_HEIGHT) * 0.7;

interface CameraModalProps {
  onClose: () => void;
  onPhotoTaken: (imageUri: string) => void;
}

export default function CameraModal({ onClose, onPhotoTaken }: CameraModalProps) {
  const [facing, setFacing] = useState<'front' | 'back'>('back');
  const [flash, setFlash] = useState<'off' | 'on' | 'auto'>('auto');
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [isTakingPhoto, setIsTakingPhoto] = useState(false);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  // Запрос разрешений
  useEffect(() => {
    (async () => {
      if (!permission?.granted) {
        const { status } = await requestPermission();
        setHasPermission(status === 'granted');
      } else {
        setHasPermission(true);
      }
    })();
  }, []);

  // Переключение камеры
  const toggleCameraFacing = () => {
    setFacing(current => (current === 'back' ? 'front' : 'back'));
  };

  // Переключение вспышки
  const toggleFlash = () => {
    setFlash(current => {
      if (current === 'off') return 'on';
      if (current === 'on') return 'auto';
      return 'off';
    });
  };

  // Получить иконку вспышки
  const getFlashIcon = () => {
    switch (flash) {
      case 'on': return 'flash';
      case 'off': return 'flash-off';
      case 'auto': return 'flash-auto';
      default: return 'flash-auto';
    }
  };

  // Получить текст вспышки
  const getFlashText = () => {
    switch (flash) {
      case 'on': return 'Қосулы';
      case 'off': return 'Өшірулі';
      case 'auto': return 'Авто';
      default: return 'Авто';
    }
  };

  // Сделать фото
  const takePicture = async () => {
    if (!cameraRef.current || isTakingPhoto) return;
    
    try {
      setIsTakingPhoto(true);
      
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.85,
        base64: false,
        skipProcessing: false,
        exif: true,
      });

      if (photo.uri) {
        // Определяем область кадрирования
        const minSize = Math.min(photo.width, photo.height);
        const offsetX = (photo.width - minSize) / 2;
        const offsetY = (photo.height - minSize) / 2;

        // Кадрируем по квадрату и оптимизируем
        const croppedPhoto = await manipulateAsync(
          photo.uri,
          [
            {
              crop: {
                originX: offsetX,
                originY: offsetY,
                width: minSize,
                height: minSize,
              },
            },
            { resize: { width: 800 } }, // Оптимальный размер для AI
          ],
          { 
            compress: 0.85, 
            format: SaveFormat.JPEG,
            base64: false 
          }
        );

        // Задержка для плавности
        setTimeout(() => {
          onPhotoTaken(croppedPhoto.uri);
        }, 300);
        
      }
    } catch (error) {
      console.error('Суретке түсіру қатесі:', error);
      Alert.alert('Қате', 'Суретке түсіру кезінде қате пайда болды');
      setIsTakingPhoto(false);
    }
  };

  if (hasPermission === null) {
    return (
      <Modal transparent={true} animationType="fade" visible={true}>
        <View style={styles.modalContainer}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#00B894" />
            <Text style={styles.loadingText}>Камераны дайындау...</Text>
          </View>
        </View>
      </Modal>
    );
  }

  if (hasPermission === false) {
    return (
      <Modal transparent={true} animationType="fade" visible={true}>
        <View style={styles.modalContainer}>
          <View style={styles.permissionContainer}>
            <Ionicons name="camera-off" size={80} color="#FF7675" />
            <Text style={styles.permissionTitle}>Камераға рұқсат қажет</Text>
            <Text style={styles.permissionText}>
              Қоқысты сканерлеу үшін камераны қолдануға рұқсат беріңіз
            </Text>
            <TouchableOpacity 
              style={styles.permissionButton} 
              onPress={() => requestPermission()}
            >
              <Text style={styles.permissionButtonText}>Рұқсат беру</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.cancelButton} 
              onPress={onClose}
            >
              <Text style={styles.cancelButtonText}>Бас тарту</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  }

  return (
    <Modal transparent={true} animationType="fade" visible={true}>
      <View style={styles.container}>
        <CameraView
          ref={cameraRef}
          style={styles.camera}
          facing={facing}
          flash={flash}
          zoom={0}
          mode="picture"
          videoQuality="480p"
        >
          {/* Верхняя панель */}
          <Animated.View 
            entering={FadeIn.duration(300)}
            style={styles.topPanel}
          >
            <TouchableOpacity 
              style={styles.closeButton} 
              onPress={onClose}
              disabled={isTakingPhoto}
            >
              <Ionicons name="close" size={28} color="white" />
            </TouchableOpacity>
            
            <View style={styles.instructionContainer}>
              <Text style={styles.instructionText}>
                Нысанды төмендегі аймаққа орналастырыңыз
              </Text>
            </View>
            
            <TouchableOpacity 
              style={styles.flashButton} 
              onPress={toggleFlash}
              disabled={isTakingPhoto}
            >
              <Ionicons 
                name={getFlashIcon()} 
                size={24} 
                color={flash === 'off' ? '#CCCCCC' : '#FFD700'} 
              />
              <Text style={styles.flashText}>{getFlashText()}</Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Область сканирования */}
          <View style={styles.scanAreaContainer}>
            {/* Верхняя рамка */}
            <View style={styles.scanFrameTop}>
              <View style={styles.cornerTopLeft} />
              <View style={styles.cornerTopRight} />
            </View>
            
            {/* Центральная область */}
            <View style={styles.scanArea}>
              <View style={styles.scanAreaInner}>
                {/* Сетка для фокусировки */}
                <View style={styles.scanGrid}>
                  {/* Горизонтальные линии */}
                  <View style={[styles.gridLine, styles.gridLineHorizontal]} />
                  <View style={[styles.gridLine, styles.gridLineHorizontal, { top: '33%' }]} />
                  <View style={[styles.gridLine, styles.gridLineHorizontal, { top: '66%' }]} />
                  
                  {/* Вертикальные линии */}
                  <View style={[styles.gridLine, styles.gridLineVertical]} />
                  <View style={[styles.gridLine, styles.gridLineVertical, { left: '33%' }]} />
                  <View style={[styles.gridLine, styles.gridLineVertical, { left: '66%' }]} />
                </View>
                
                {/* Центральная точка */}
                <View style={styles.scanAreaCenter}>
                  <View style={styles.centerDot} />
                </View>
              </View>
              
              <Animated.View 
                entering={FadeIn.delay(1000)}
                style={styles.scanAreaTextContainer}
              >
                <Text style={styles.scanAreaText}>
                  Нысанды осы шаршы ішіне орналастырыңыз
                </Text>
              </Animated.View>
            </View>
            
            {/* Нижняя рамка */}
            <View style={styles.scanFrameBottom}>
              <View style={styles.cornerBottomLeft} />
              <View style={styles.cornerBottomRight} />
            </View>
          </View>

          {/* Нижняя панель */}
          <Animated.View 
            entering={FadeIn.duration(500).delay(200)}
            style={styles.bottomPanel}
          >
            <TouchableOpacity 
              style={[styles.cameraFlipButton, isTakingPhoto && styles.disabledButton]} 
              onPress={toggleCameraFacing}
              disabled={isTakingPhoto}
            >
              <Ionicons name="camera-reverse" size={28} color="white" />
              <Text style={styles.cameraFlipText}>Аудару</Text>
            </TouchableOpacity>
            
            <View style={styles.captureContainer}>
              <TouchableOpacity 
                style={[styles.captureButton, isTakingPhoto && styles.disabledButton]}
                onPress={takePicture}
                disabled={isTakingPhoto}
                activeOpacity={0.7}
              >
                <View style={styles.captureButtonOuter}>
                  <View style={styles.captureButtonInner}>
                    {isTakingPhoto ? (
                      <ActivityIndicator size="small" color="#00B894" />
                    ) : (
                      <View style={styles.captureIcon} />
                    )}
                  </View>
                </View>
              </TouchableOpacity>
              
              {isTakingPhoto && (
                <Animated.View 
                  entering={FadeIn}
                  exiting={FadeOut}
                  style={styles.processingContainer}
                >
                  <Text style={styles.processingText}>Өңдеу...</Text>
                </Animated.View>
              )}
            </View>
            
            <View style={styles.placeholder} />
          </Animated.View>

          {/* Советы */}
          <Animated.View 
            entering={FadeIn.delay(1500)}
            style={styles.tipsOverlay}
          >
            <View style={styles.tipItem}>
              <MaterialIcons name="lightbulb" size={14} color="#FFD700" />
              <Text style={styles.tipText}>Жарық жеткілікті болуы керек</Text>
            </View>
            <View style={styles.tipItem}>
              <MaterialIcons name="center-focus-strong" size={14} color="#FFD700" />
              <Text style={styles.tipText}>Нысан шаршы ішінде болуы керек</Text>
            </View>
            <View style={styles.tipItem}>
              <MaterialIcons name="image" size={14} color="#FFD700" />
              <Text style={styles.tipText}>Анық және таза сурет</Text>
            </View>
          </Animated.View>

          {/* Индикатор съемки */}
          {isTakingPhoto && (
            <Animated.View 
              entering={FadeIn}
              style={styles.shutterOverlay}
            >
              <View style={styles.shutterAnimation} />
            </Animated.View>
          )}
        </CameraView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    flex: 1,
    backgroundColor: 'black',
  },
  camera: {
    flex: 1,
    justifyContent: 'space-between',
  },
  topPanel: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 10,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  closeButton: {
    padding: 8,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  instructionContainer: {
    flex: 1,
    marginHorizontal: 12,
  },
  instructionText: {
    color: 'white',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  flashButton: {
    padding: 8,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
    width: 60,
    alignItems: 'center',
  },
  flashText: {
    color: 'white',
    fontSize: 10,
    marginTop: 2,
  },
  scanAreaContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanFrameTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: SCAN_AREA_SIZE + 60,
    paddingHorizontal: 30,
  },
  scanFrameBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: SCAN_AREA_SIZE + 60,
    paddingHorizontal: 30,
    marginTop: 20,
  },
  cornerTopLeft: {
    width: 30,
    height: 30,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderColor: '#00B894',
    borderTopLeftRadius: 10,
  },
  cornerTopRight: {
    width: 30,
    height: 30,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderColor: '#00B894',
    borderTopRightRadius: 10,
  },
  cornerBottomLeft: {
    width: 30,
    height: 30,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderColor: '#00B894',
    borderBottomLeftRadius: 10,
  },
  cornerBottomRight: {
    width: 30,
    height: 30,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderColor: '#00B894',
    borderBottomRightRadius: 10,
  },
  scanArea: {
    width: SCAN_AREA_SIZE,
    height: SCAN_AREA_SIZE,
    backgroundColor: 'rgba(0,184,148,0.08)',
    borderWidth: 1.5,
    borderColor: 'rgba(0,184,148,0.3)',
    borderRadius: 12,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanAreaInner: {
    width: '100%',
    height: '100%',
    position: 'relative',
  },
  scanGrid: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  gridLine: {
    position: 'absolute',
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  gridLineHorizontal: {
    width: '100%',
    height: 1,
    top: '50%',
  },
  gridLineVertical: {
    height: '100%',
    width: 1,
    left: '50%',
  },
  scanAreaCenter: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#00B894',
    borderWidth: 2,
    borderColor: 'white',
  },
  scanAreaTextContainer: {
    position: 'absolute',
    bottom: 16,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
  },
  scanAreaText: {
    color: 'white',
    fontSize: 11,
    fontWeight: '500',
    textAlign: 'center',
  },
  bottomPanel: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 30,
    paddingBottom: 40,
    paddingTop: 20,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  cameraFlipButton: {
    alignItems: 'center',
    padding: 8,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 25,
    width: 70,
  },
  cameraFlipText: {
    color: 'white',
    fontSize: 10,
    marginTop: 4,
  },
  captureContainer: {
    alignItems: 'center',
  },
  captureButton: {
    padding: 4,
  },
  captureButtonOuter: {
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  captureButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  captureIcon: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#00B894',
  },
  placeholder: {
    width: 70,
  },
  disabledButton: {
    opacity: 0.5,
  },
  processingContainer: {
    position: 'absolute',
    top: -30,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  processingText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  tipsOverlay: {
    position: 'absolute',
    bottom: 140,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: 12,
    padding: 10,
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
    justifyContent: 'center',
  },
  tipText: {
    color: 'white',
    fontSize: 10,
    flexShrink: 1,
  },
  shutterOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  shutterAnimation: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(0,184,148,0.2)',
    borderWidth: 5,
    borderColor: 'rgba(0,184,148,0.5)',
  },
  loadingContainer: {
    backgroundColor: 'rgba(0,0,0,0.9)',
    padding: 40,
    borderRadius: 20,
    alignItems: 'center',
  },
  loadingText: {
    color: 'white',
    fontSize: 16,
    marginTop: 20,
  },
  permissionContainer: {
    backgroundColor: 'rgba(30, 41, 59, 0.95)',
    padding: 30,
    borderRadius: 25,
    alignItems: 'center',
    margin: 20,
    maxWidth: 400,
  },
  permissionTitle: {
    color: 'white',
    fontSize: 22,
    fontWeight: '700',
    marginTop: 20,
    marginBottom: 12,
    textAlign: 'center',
  },
  permissionText: {
    color: '#CBD5E1',
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 30,
  },
  permissionButton: {
    backgroundColor: '#00B894',
    paddingHorizontal: 40,
    paddingVertical: 16,
    borderRadius: 25,
    width: '100%',
    marginBottom: 12,
  },
  permissionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  cancelButton: {
    paddingHorizontal: 40,
    paddingVertical: 16,
    borderRadius: 25,
    width: '100%',
    borderWidth: 2,
    borderColor: '#64748B',
  },
  cancelButtonText: {
    color: '#CBD5E1',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});