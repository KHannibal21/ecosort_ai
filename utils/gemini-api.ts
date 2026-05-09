import { GoogleGenerativeAI } from '@google/generative-ai';

// Список всех поддерживаемых моделей Gemini с поддержкой изображений
export const GEMINI_MODELS = [
    'gemini-2.5-flash-preview-09-2025',
    'gemini-2.5-flash-lite-preview-09-2025',
    'gemini-3-flash-preview',
    'gemini-2.5-flash',
    'gemini-2.5-flash-image',
    'gemini-2.5-flash-lite',
    'gemini-2.5-pro',
    'gemini-2.0-flash',
    'gemini-2.0-flash-lite',
    'gemini-1.5-flash',
    'gemini-1.5-pro',
    'gemini-1.0-pro',
    'gemini-1.0-pro-vision',
] as const;

export type GeminiModel = typeof GEMINI_MODELS[number];

// Инициализация Gemini API с ключом из .env
const API_KEY = process.env.GEMINI_API_KEY || process.env.EXPO_PUBLIC_GEMINI_API_KEY;

if (!API_KEY) {
  console.error('⚠️ GEMINI API KEY не настроен! Пожалуйста, добавьте ваш ключ в .env файл как GEMINI_API_KEY или EXPO_PUBLIC_GEMINI_API_KEY');
}

const genAI = new GoogleGenerativeAI(API_KEY || '');

// Интерфейс для результата анализа
export interface WasteAnalysisResult {
  wasteType: 'plastic' | 'paper' | 'glass' | 'metal' | 'organic' | 'electronics' | 'other';
  confidence: number;
  wasteName: string;
  description: string;
  container: string;
  recyclingInfo: string;
  alternatives: string[];
  environmentalImpact: string;
  properDisposal: string;
}

// Основная функция для анализа изображения с перебором моделей
export async function analyzeWasteImage(imageUri: string): Promise<WasteAnalysisResult> {
  let lastError: Error | null = null;
  
  // Пробуем каждую модель по очереди
  for (const modelName of GEMINI_MODELS) {
    try {
      console.log(`🎯 Пробуем модель: ${modelName}`);
      const result = await analyzeWithModel(modelName, imageUri);
      console.log(`✅ Успех с моделью: ${modelName}`);
      return result;
    } catch (error: any) {
      console.error(`❌ Модель ${modelName} не сработала:`, error.message);
      lastError = error;
      // Продолжаем пробовать следующую модель
      continue;
    }
  }
  
  // Если все модели не сработали
  console.error('❌ Все модели не сработали:', lastError);
  return getDefaultResult();
}

// Функция анализа с конкретной моделью
async function analyzeWithModel(modelName: GeminiModel, imageUri: string): Promise<WasteAnalysisResult> {
  try {
    const model = genAI.getGenerativeModel({ 
      model: modelName,
      generationConfig: {
        temperature: 0.2,
        topP: 0.8,
        topK: 40,
        maxOutputTokens: 2048,
      },
    });

    // Конвертируем изображение в base64
    const base64Image = await convertImageToBase64(imageUri);
    console.log('✅ Изображение конвертировано в base64');

    // Промпт на казахском языке с четкой структурой
    const prompt = `
Ты - эксперт по сортировке и переработке отходов в Казахстане. 
Проанализируй изображение мусора и определи точно:

Верни ответ ТОЛЬКО в формате JSON без каких-либо дополнительных текстов или markdown:

{
  "wasteType": "plastic" | "paper" | "glass" | "metal" | "organic" | "electronics" | "other",
  "confidence": число от 0 до 100,
  "wasteName": "Название на казахском (например: ПЭТ бөтелке)",
  "description": "Краткое описание на казахском (1-2 предложения)",
  "container": "Цвет контейнера на казахском (Сары, Көк, Жасыл, Қызыл, Қоңыр, Қара)",
  "recyclingInfo": "Информация о переработке на казахском (2-3 предложения)",
  "alternatives": ["Вариант 1", "Вариант 2"],
  "environmentalImpact": "Воздействие на экологию на казахском (1-2 предложения)",
  "properDisposal": "Правила утилизации на казахском (1-2 предложения)"
}

ВАЖНЫЕ ПРАВИЛА:
1. Все тексты ТОЛЬКО на казахском языке
2. Confidence - это твоя уверенность в процентах
3. Если не уверен в типе, используй "other"
4. Если изображение нечеткое или не видно объекта, верни confidence < 50
5. Будь максимально точным и информативным
`;

    // Создаем содержимое для Gemini
    const imagePart = {
      inlineData: {
        data: base64Image,
        mimeType: 'image/jpeg',
      },
    };

    const result = await model.generateContent([prompt, imagePart]);
    const response = result.response;
    const text = response.text();
    
    console.log('🤖 Ответ от Gemini:', text.substring(0, 200) + '...');

    // Очистка текста от возможных markdown или лишних символов
    const cleanedText = text
      .replace(/```json/g, '')
      .replace(/```/g, '')
      .trim();

    // Пытаемся извлечь JSON из ответа
    let jsonStart = cleanedText.indexOf('{');
    let jsonEnd = cleanedText.lastIndexOf('}') + 1;
    
    if (jsonStart === -1 || jsonEnd === 0) {
      throw new Error('Не удалось найти JSON в ответе AI');
    }

    const jsonString = cleanedText.substring(jsonStart, jsonEnd);
    console.log('📋 Извлеченный JSON:', jsonString);

    const parsedResult = JSON.parse(jsonString);
    
    // Валидация и нормализация результата
    return {
      wasteType: validateWasteType(parsedResult.wasteType),
      confidence: Math.min(100, Math.max(0, parseInt(parsedResult.confidence) || 0)),
      wasteName: parsedResult.wasteName?.trim() || 'Анықталмады',
      description: parsedResult.description?.trim() || 'Сурет анық емес немесе танылмады',
      container: parsedResult.container?.trim() || 'Қара',
      recyclingInfo: parsedResult.recyclingInfo?.trim() || 'Қайта өңдеу туралы ақпарат жоқ',
      alternatives: Array.isArray(parsedResult.alternatives) ? parsedResult.alternatives : ['Ақпарат жоқ'],
      environmentalImpact: parsedResult.environmentalImpact?.trim() || 'Экологиялық әсері анықталмады',
      properDisposal: parsedResult.properDisposal?.trim() || 'Жалпы қоқыс контейнеріне тастау',
    };
    
  } catch (error: any) {
    console.error(`❌ Ошибка с моделью ${modelName}:`, error);
    throw error; // Пробрасываем ошибку для перебора моделей
  }
}

// Валидация типа отходов
function validateWasteType(type: string): WasteAnalysisResult['wasteType'] {
  const validTypes: WasteAnalysisResult['wasteType'][] = ['plastic', 'paper', 'glass', 'metal', 'organic', 'electronics', 'other'];
  return validTypes.includes(type as any) ? type as WasteAnalysisResult['wasteType'] : 'other';
}

// Результат по умолчанию при ошибках
function getDefaultResult(): WasteAnalysisResult {
  return {
    wasteType: 'other',
    confidence: 0,
    wasteName: 'Анықталмады',
    description: 'Суретті талдау кезінде қате пайда болды. Қайта сынап көріңіз.',
    container: 'Қара',
    recyclingInfo: 'Қателік себебінен ақпарат алу мүмкін болмады.',
    alternatives: ['Қайта сынап көріңіз', 'Баска суретті таңдаңыз'],
    environmentalImpact: 'Қателік болды, экологиялық әсерді есептеу мүмкін болмады.',
    properDisposal: 'Жалпы қоқыс контейнеріне тастаңыз.',
  };
}

// Функция для конвертации изображения в base64
async function convertImageToBase64(uri: string): Promise<string> {
  return new Promise(async (resolve, reject) => {
    try {
      const response = await fetch(uri);
      const blob = await response.blob();
      
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64data = reader.result as string;
        // Убираем префикс "data:image/jpeg;base64,"
        const base64 = base64data.split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    } catch (error) {
      reject(error);
    }
  });
}

// Цвета контейнеров для разных типов отходов
export const CONTAINER_COLORS: Record<WasteAnalysisResult['wasteType'], string> = {
  plastic: '#FFD700', // Сары
  paper: '#1E90FF',   // Көк
  glass: '#32CD32',   // Жасыл
  metal: '#FF4500',   // Қызыл
  organic: '#8B4513', // Қоңыр
  electronics: '#2F4F4F', // Қара
  other: '#696969',
};

// Иконки для разных типов отходов
export const WASTE_ICONS: Record<WasteAnalysisResult['wasteType'], string> = {
  plastic: '🧴',
  paper: '📄',
  glass: '🥃',
  metal: '🥫',
  organic: '🍂',
  electronics: '💻',
  other: '🗑️',
};

// Описания цветов контейнеров на казахском
export const CONTAINER_DESCRIPTIONS: Record<WasteAnalysisResult['wasteType'], string> = {
  plastic: 'Сары контейнер - пластик үшін',
  paper: 'Көк контейнер - қағаз үшін',
  glass: 'Жасыл контейнер - шыны үшін',
  metal: 'Қызыл контейнер - металл үшін',
  organic: 'Қоңыр контейнер - органикалық қалдықтар үшін',
  electronics: 'Қара контейнер - электрондық қалдықтар үшін',
  other: 'Жалпы қоқыс контейнері',
};

// Рекомендации по утилизации для каждого типа
export const DISPOSAL_TIPS: Record<WasteAnalysisResult['wasteType'], string[]> = {
  plastic: [
    'Бөтелкелерді сығымдаңыз',
    'Қақпақтарды алып тастаңыз',
    'Этикеткаларды алып тастаңыз',
    'Тазалап жуыңыз'
  ],
  paper: [
    'Картонды тегістеңіз',
    'Қағазды құрғақ сақтаңыз',
    'Пластик бөліктерді алып тастаңыз',
    'Ылғалды қағазды бөлек жинаңыз'
  ],
  glass: [
    'Шыныны жуыңыз',
    'Қақпақтарды алып тастаңыз',
    'Сынық шыныды жыныстық қапта сақтаңыз',
    'Түрлі түсті шыныларды араластырмаңыз'
  ],
  metal: [
    'Консерві банкаларын жуыңыз',
    'Қақпақтарды алып тастаңыз',
    'Кішкене металл бөлшектерді бірге сақтаңыз',
    'Магнитпен тексеріңіз'
  ],
  organic: [
    'Тағам қалдықтарын қағаз қаптамада сақтаңыз',
    'Майлы заттарды қоспаңыз',
    'Ылғалдылықты бақылаңыз',
    'Компосттау үшін ұсақтаңыз'
  ],
  electronics: [
    'Батареяларды бөлек жинаңыз',
    'Деректерді өшіріңіз',
    'Зарядтағыштарды бөлек сақтаңыз',
    'Арнайы жинау пункттеріне табыстаңыз'
  ],
  other: [
    'Құрамын тексеріңіз',
    'Мүмкін болса бөлектеңіз',
    'Түсініксіз болса жалпы контейнерге тастаңыз',
    'Қауіпті заттарды арнайы пункттерге табыстаңыз'
  ],
};