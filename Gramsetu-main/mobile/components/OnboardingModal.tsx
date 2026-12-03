import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ScrollView,
  Platform,
} from 'react-native';
import { MaterialIcons, Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');

interface OnboardingModalProps {
  visible: boolean;
  onClose: () => void;
  farmerPhone?: string;
}

type Lang = 'kn-IN' | 'hi-IN' | 'en-IN';

interface Scene {
  id: number;
  iconName: string;
  iconFamily: 'MaterialCommunityIcons' | 'MaterialIcons' | 'FontAwesome5';
  bgColor: string;
  accentColor: string;
  title: {
    'kn-IN': string;
    'hi-IN': string;
    'en-IN': string;
  };
  subtitle: {
    'kn-IN': string;
    'hi-IN': string;
    'en-IN': string;
  };
  description: {
    'kn-IN': string;
    'hi-IN': string;
    'en-IN': string;
  };
  narration: {
    'kn-IN': string;
    'hi-IN': string;
    'en-IN': string;
  };
  tips: {
    'kn-IN': string[];
    'hi-IN': string[];
    'en-IN': string[];
  };
}

const SCENES: Scene[] = [
  {
    id: 1,
    iconName: 'sprout',
    iconFamily: 'MaterialCommunityIcons',
    bgColor: '#ECFDF5',
    accentColor: '#059669',
    title: {
      'kn-IN': 'ಗ್ರಾಮ್-ಸೇತು AI ಗೆ ಸುಸ್ವಾಗತ',
      'hi-IN': 'ग्राम-सेतु AI में आपका स्वागत है',
      'en-IN': 'Welcome to GRAM-SETU AI',
    },
    subtitle: {
      'kn-IN': 'ರೈತರ ಬುದ್ಧಿವಂತ ಧ್ವನಿ ಡಿಜಿಟಲ್ ಸೇತು',
      'hi-IN': 'किसानों के लिए बोलकर चलने वाला स्मार्ट सहायक',
      'en-IN': 'Voice-First Agricultural Intelligence Bridge',
    },
    description: {
      'kn-IN': 'ಗ್ರಾಮ್-ಸೇತು ರೈತರಿಗೆ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು, ಬೆಲೆ ಮುನ್ಸೂಚನೆ, ಶೈತ್ಯಾಗಾರ, ಸಾರಿಗೆ ಮತ್ತು ನೇರ ವ್ಯಾಪಾರವನ್ನು ಸುಲಭವಾಗಿ ಸಂಪರ್ಕಿಸುವ ವೇದಿಕೆಯಾಗಿದೆ.',
      'hi-IN': 'ग्राम-सेतु एक ऐसा ऐप है जो किसानों को सरकारी योजनाओं, बाज़ार भाव, कोल्ड स्टोरेज, ट्रांसपोर्ट और सीधी बिक्री से जोड़ता है।',
      'en-IN': 'Gram-Setu AI empowers farmers with government schemes, price forecasting, cold storage, transport booking, and direct fair trade.',
    },
    narration: {
      'kn-IN': 'ಗ್ರಾಮ್-ಸೇತು AI ಗೆ ಸುಸ್ವಾಗತ. ಇದು ರೈತರಿಗಾಗಿ ರೂಪಿಸಲಾದ ಸರಳ ಧ್ವನಿ ಸಹಾಯಕ. ನೀವು ಓದಲು ಬರೆಯಲು ಕಷ್ಟಪಟ್ಟರೂ, ಧ್ವನಿ ಮೂಲಕ ಎಲ್ಲವನ್ನೂ ತಿಳಿಯಬಹುದು.',
      'hi-IN': 'ग्राम-सेतु AI में आपका स्वागत है। यह किसानों के लिए एक आसान और बोलकर काम करने वाला ऐप है, जहां आप हर जानकारी सुन सकते हैं।',
      'en-IN': 'Welcome to Gram-Setu AI, your voice-powered farming companion designed for effortless navigation in Kannada, Hindi, and English.',
    },
    tips: {
      'kn-IN': ['ಓದಲು ಅಗತ್ಯವಿಲ್ಲ — ಧ್ವನಿ ಬಟನ್ ಒತ್ತಿ', 'ಕನ್ನಡ, ಹಿಂದಿ ಮತ್ತು ಇಂಗ್ಲಿಷ್ ಬೆಂಬಲ', 'ಎಲ್ಲಾ ಸೇವೆಗಳು ರೈತರಿಗಾಗಿ ಸಂಪೂರ್ಣ ಉಚಿತ'],
      'hi-IN': ['पढ़ने की जरूरत नहीं — बोलकर सुनें', 'कन्नड़, हिंदी और अंग्रेज़ी में उपलब्ध', 'किसानों के लिए सभी सुविधाएं सुलभ'],
      'en-IN': ['No reading needed — tap to listen', 'Available in Kannada, Hindi & English', 'All services built for smallholder farmers'],
    },
  },
  {
    id: 2,
    iconName: 'gesture-tap',
    iconFamily: 'MaterialCommunityIcons',
    bgColor: '#EFF6FF',
    accentColor: '#2563EB',
    title: {
      'kn-IN': 'ಸರಳ ಬಳಕೆ ಮತ್ತು ಭಾಷೆ ಆಯ್ಕೆ',
      'hi-IN': 'सरल उपयोग और भाषा चयन',
      'en-IN': 'Easy Visual & Voice Controls',
    },
    subtitle: {
      'kn-IN': 'ದೊಡ್ಡ ಬಟನ್‌ಗಳು ಮತ್ತು ಧ್ವನಿ ವಿವರಣೆ',
      'hi-IN': 'बड़े चित्र और बोलकर समझाने वाले बटन',
      'en-IN': 'Large visual cards with instant audio previews',
    },
    description: {
      'kn-IN': 'ಪ್ರತಿ ಮಾಡ್ಯೂಲ್‌ನಲ್ಲೂ ಸ್ಪೀಕರ್ ಬಟನ್ ಇರುತ್ತದೆ. ನೀವು ಅದರ ಮೇಲೆ ಕ್ಲಿಕ್ ಮಾಡಿದಾಗ, ಆ ವೈಶಿಷ್ಟ್ಯದ ಬಗ್ಗೆ ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲೇ ಧ್ವನಿ ವಿವರಣೆ ಕೇಳಿಬರುತ್ತದೆ.',
      'hi-IN': 'हर कार्ड पर स्पीकर बटन दिया गया है। उसे दबाकर आप अपनी चुनी हुई भाषा में पूरी जानकारी साफ़-साफ़ सुन सकते हैं।',
      'en-IN': 'Tap the speaker button on any card to hear instructions read aloud in your preferred language. No complicated menus.',
    },
    narration: {
      'kn-IN': 'ನೀವು ಪರದೆಯ ಮೇಲಿನ ಯಾವುದೇ ಸ್ಪೀಕರ್ ಬಟನ್ ಒತ್ತಿದಾಗ, ಆ ವಿಷಯವನ್ನು ನಮ್ಮ ಧ್ವನಿ ಸಹಾಯಕ ಸ್ಪಷ್ಟವಾಗಿ ಓದಿ ಹೇಳುತ್ತದೆ.',
      'hi-IN': 'आप स्क्रीन पर किसी भी स्पीकर बटन को दबाएं, हमारा सहायक आपको साफ़ आवाज़ में सब कुछ समझा देगा।',
      'en-IN': 'Tap any speaker icon to hear details read aloud. Switch between Kannada, Hindi, and English anytime.',
    },
    tips: {
      'kn-IN': ['ಮೇಲಿರುವ ಭಾಷೆ ಬಟನ್ ಮೂಲಕ ಭಾಷೆ ಬದಲಿಸಿ', 'ಧ್ವನಿ ನಿಲ್ಲಿಸಲು ಮತ್ತೆ ಸ್ಪೀಕರ್ ಮೇಲೆ ಒತ್ತಿ'],
      'hi-IN': ['ऊपर दिए बटन से कभी भी भाषा बदलें', 'आवाज़ रोकने के लिए दोबारा स्पीकर दबाएं'],
      'en-IN': ['Switch language anytime at the top', 'Tap speaker again to stop playback'],
    },
  },
  {
    id: 3,
    iconName: 'microphone',
    iconFamily: 'MaterialCommunityIcons',
    bgColor: '#EEF2FF',
    accentColor: '#4F46E5',
    title: {
      'kn-IN': 'ಸ್ವರ ಸೇತು: AI ಧ್ವನಿ ಸಹಾಯಕ',
      'hi-IN': 'स्वर सेतु: AI बोलकर पूछें',
      'en-IN': 'Swar Setu: AI Voice Assistant',
    },
    subtitle: {
      'kn-IN': 'ನಿಮ್ಮದೇ ಮಾತಿನಲ್ಲಿ ಕೃಷಿ ಪ್ರಶ್ನೆ ಕೇಳಿ',
      'hi-IN': 'अपनी भाषा में खेती से जुड़ा सवाल पूछें',
      'en-IN': 'Natural speech assistant for crop advice',
    },
    description: {
      'kn-IN': 'ಬೆಳೆ ರೋಗ, ಕೀಟನಾಶಕ, ಗೊಬ್ಬರ ಪ್ರಮಾಣ ಮತ್ತು ಹವಾಮಾನ ಮುನ್ಸೂಚನೆ ಬಗ್ಗೆ ಹಸಿರು ಮೈಕ್ ಒತ್ತಿ ನೇರವಾಗಿ ಮಾತನಾಡಿ ಕೇಳಿ.',
      'hi-IN': 'फसल की बीमारी, खाद, कीटनाशक या मौसम के बारे में हरा माइक दबाकर सीधे अपनी भाषा में बोलकर पूछें।',
      'en-IN': 'Ask questions about pests, fertilizers, sowing seasons, or mandi rates naturally. Swar Setu answers instantly by voice.',
    },
    narration: {
      'kn-IN': 'ಸ್ವರ ಸೇತು ಮೂಲಕ ಹಸಿರು ಮೈಕ್ ಒತ್ತಿ ನಿಮ್ಮ ಧ್ವನಿಯಲ್ಲೇ ಪ್ರಶ್ನೆ ಕೇಳಿ. ಬೆಳೆ ರೋಗ ಮತ್ತು ಔಷಧಿಯ ವಿವರವನ್ನು ತಕ್ಷಣ ಧ್ವನಿಯಲ್ಲೇ ಪಡೆಯಿರಿ.',
      'hi-IN': 'स्वर सेतु में हरा माइक दबाएं और बोलें। यह ऐप आपकी आवाज़ समझकर तुरंत बोलकर ही सही समाधान बताता है।',
      'en-IN': 'With Swar Setu, just tap the green mic and ask any farming query. It replies with practical voice advice.',
    },
    tips: {
      'kn-IN': ['ಹಸಿರು ಮೈಕ್ ಬಟನ್ ಒತ್ತಿ ಮಾತನಾಡಿ', 'ಸ್ಥಳೀಯ ಕನ್ನಡ ಉಪಭಾಷೆಗಳನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳುತ್ತದೆ'],
      'hi-IN': ['माइक दबाकर आराम से बोलें', 'देसी बोलचाल की भाषा समझता है'],
      'en-IN': ['Tap microphone and speak freely', 'Understands regional dialects & colloquial terms'],
    },
  },
  {
    id: 4,
    iconName: 'landmark',
    iconFamily: 'FontAwesome5',
    bgColor: '#EFF6FF',
    accentColor: '#1D4ED8',
    title: {
      'kn-IN': 'ಸರ್ಕಾರ ಸೇತು: ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು',
      'hi-IN': 'सरकार सेतु: सरकारी योजनाएं',
      'en-IN': 'Sarkar Setu: Scheme Assistant',
    },
    subtitle: {
      'kn-IN': 'ಅರ್ಹ ಸಬ್ಸಿಡಿಗಳು & ಧ್ವನಿ ದಾಖಲೆ ಅಪ್‌ಲೋಡ್',
      'hi-IN': 'हक़ की सब्सिडी और बोलकर फॉर्म भरने की मदद',
      'en-IN': 'Scheme eligibility, why matched & guided upload',
    },
    description: {
      'kn-IN': 'ಕೇವಲ 6 ಸರಳ ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿ. ನಿಮ್ಮ ಜಿಲ್ಲೆ, ಬೆಳೆ ಮತ್ತು ಜಮೀನಿಗೆ ಸಿಗುವ ಪಿಎಂ-ಕಿಸಾನ್, ಬೆಳೆ ವಿಮೆ ಮತ್ತು ಕೃಷಿ ಯಂತ್ರೋಪಕರಣ ಯೋಜನೆಗಳನ್ನು ತಿಳಿಯಿರಿ.',
      'hi-IN': 'सिर्फ 6 आसान सवालों के जवाब दें। अपनी ज़मीन, जिले और फसल के आधार पर पीएम-किसान, बीमा और सब्सिडी योजनाओं की पूरी सूची पाएं।',
      'en-IN': 'Answer 6 quick questions to discover schemes you qualify for. Understand why each scheme matches you and upload docs with voice help.',
    },
    narration: {
      'kn-IN': 'ಸರ್ಕಾರ ಸೇತು ನಿಮಗೆ ಅರ್ಹವಿರುವ ಎಲ್ಲಾ ರಾಜ್ಯ ಮತ್ತು ಕೇಂದ್ರ ಯೋಜನೆಗಳನ್ನು ಗುರುತಿಸುತ್ತದೆ ಮತ್ತು ಅರ್ಜಿ ಸಲ್ಲಿಸಲು ಧ್ವನಿ ಮಾರ್ಗದರ್ಶನ ನೀಡುತ್ತದೆ.',
      'hi-IN': 'सरकार सेतु आपको मिलने वाली सभी सरकारी योजनाओं की पहचान करता है और फॉर्म जमा करने में बोलकर मदद करता है।',
      'en-IN': 'Sarkar Setu checks your eligibility for government schemes and walks you through document uploads step by step.',
    },
    tips: {
      'kn-IN': ['ಯೋಜನೆ ಸಿಗುವ ಕಾರಣವನ್ನು ಆಲಿಸಿ', 'ಕ್ಯಾಮೆರಾ ಮೂಲಕ ಆಧಾರ್, ಪಹಣಿ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ'],
      'hi-IN': ['योजना मिलने का कारण सुनें', 'कैमरे से सीधे आधार और ज़मीन के कागज़ अपलोड करें'],
      'en-IN': ['Listen to why each scheme is recommended', 'Upload Aadhaar & RTC using phone camera'],
    },
  },
  {
    id: 5,
    iconName: 'trending-up',
    iconFamily: 'MaterialIcons',
    bgColor: '#FEF9C3',
    accentColor: '#B45309',
    title: {
      'kn-IN': 'ಭವಿಷ್ಯ ಸೇತು & ಹಾರ್ವೆಸ್ಟ್ ರೆಸ್ಕ್ಯೂ',
      'hi-IN': 'भविष्य सेतु & हार्वेस्ट रेस्क्यू',
      'en-IN': 'Bhavishya Setu & Price Forecast',
    },
    subtitle: {
      'kn-IN': '15 ದಿನಗಳ ಮಂಡಿ ಬೆಲೆ ಮುನ್ಸೂಚನೆ',
      'hi-IN': '15 दिनों का बाज़ार भाव अनुमान',
      'en-IN': '15-day AI price prediction & distress mitigation',
    },
    description: {
      'kn-IN': 'ಟೊಮೆಟೊ ಮತ್ತು ಇತರ ತರಕಾರಿ ಬೆಳೆಗಳ ಮುಂದಿನ 15 ದಿನಗಳ ಎಪಿಎಂಸಿ ಮಂಡಿ ಬೆಲೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ. ಬೆಲೆ ಏರುತ್ತದೆಯೇ ಅಥವಾ ಇಳಿಯುತ್ತದೆಯೇ ಎಂಬುದನ್ನು ಮುಂಚಿತವಾಗಿಯೇ ತಿಳಿಯಿರಿ.',
      'hi-IN': 'टमाटर और अन्य सब्जियों के अगले 15 दिनों के मंडी भाव देखें। सही समय पर बेचें ताकि अधिक से अधिक मुनाफा मिले।',
      'en-IN': 'Check verified AGMARKNET prices and 15-day machine learning forecasts for Dharwad, Kolar, and Bengaluru mandis to sell at peak rates.',
    },
    narration: {
      'kn-IN': 'ಭವಿಷ್ಯ ಸೇತು ಮುಂದಿನ 15 ದಿನಗಳಲ್ಲಿ ಮಂಡಿ ಬೆಲೆ ಹೇಗಿರುತ್ತದೆ ಎಂದು ಊಹಿಸುತ್ತದೆ. ಬೆಲೆ ಹೆಚ್ಚಾಗುವ ತನಕ ಶೇಖರಿಸಿ ಲಾಭ ಪಡೆಯಲು ಇದು ಸಹಕಾರಿ.',
      'hi-IN': 'भविष्य सेतु से जानें कि आने वाले 15 दिनों में मंडी भाव बढ़ेंगे या घटेंगे, ताकि आप सही दिन अपनी उपज बेच सकें।',
      'en-IN': 'Bhavishya Setu predicts mandi rates up to 15 days ahead, helping you decide whether to sell today or store for tomorrow.',
    },
    tips: {
      'kn-IN': ['ಧಾರವಾಡ, ಕೋಲಾರ ಮಂಡಿಗಳ ನೈಜ ಬೆಲೆ ಹೋಲಿಕೆ', 'ಸ್ಥಿರ, ಏರಿಕೆ ಅಥವಾ ಇಳಿಕೆಯ ಮುನ್ಸೂಚನೆ ನೋಡಿ'],
      'hi-IN': ['धारवाड़, कोलार मंडियों के असली भाव की तुलना', 'मंडी भाव बढ़ने या घटने का अलर्ट देखें'],
      'en-IN': ['Compare verified APMC rates across mandis', 'Clear Bullish, Bearish, or Steady trend indicators'],
    },
  },
  {
    id: 6,
    iconName: 'snowflake',
    iconFamily: 'MaterialCommunityIcons',
    bgColor: '#E0F2FE',
    accentColor: '#0284C7',
    title: {
      'kn-IN': 'ಸ್ಟೋರೇಜ್ ಕನೆಕ್ಟ್: ಶೈತ್ಯಾಗಾರ & ಗೋದಾಮು',
      'hi-IN': 'स्टोरेज कनेक्ट: कोल्ड स्टोरेज और गोदाम',
      'en-IN': 'Storage Connect: Real-Time Warehouses',
    },
    subtitle: {
      'kn-IN': 'ಖಾಲಿ ಜಾಗ ಪರಿಶೀಲಿಸಿ, ನೇರವಾಗಿ ಬುಕ್ ಮಾಡಿ',
      'hi-IN': 'खाली जगह देखें और मोबाइल से बुक करें',
      'en-IN': 'Real-time capacity, cold rooms, and bag tracking',
    },
    description: {
      'kn-IN': 'ಬೆಲೆ ಕಡಿಮೆಯಿದ್ದಾಗ ಬೆಳೆಯನ್ನು ಹಾಳುಮಾಡಿಕೊಳ್ಳಬೇಡಿ. ಹತ್ತಿರದ ಪ್ರಮಾಣೀಕೃತ ಶೈತ್ಯಾಗಾರಗಳಲ್ಲಿ ಚೀಲಗಳನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ಇರಿಸಿ, ರಶೀದಿ ಪಡೆಯಿರಿ.',
      'hi-IN': 'दाम कम होने पर फसल को खराब न होने दें। नज़दीकी कोल्ड स्टोरेज में बोरी सुरक्षित रखें और भाव बढ़ने पर निकालें।',
      'en-IN': 'Never dump produce due to price drops. Reserve verified cold storage and warehouse space in real-time and monitor stored bags.',
    },
    narration: {
      'kn-IN': 'ಮಾರುಕಟ್ಟೆ ದರ ಕುಸಿದಾಗ ಬೆಳೆಯನ್ನು ಶೈತ್ಯಾಗಾರದಲ್ಲಿ ಇರಿಸಿ. ಮೊಬೈಲ್‌ನಿಂದಲೇ ಚೀಲಗಳ ಜಾಗ ಕಾಯ್ದಿರಿಸಿ, ಬೆಲೆ ಹೆಚ್ಚಾದಾಗ ಬಿಡುಗಡೆ ಮಾಡಿ.',
      'hi-IN': 'भाव कम होने पर फसल को कोल्ड स्टोरेज में रखें। मोबाइल से ही जगह बुक करें और भाव बढ़ते ही माल निकालें।',
      'en-IN': 'Store crops when mandi prices crash. Reserve certified cold storage from your phone and release when market recovers.',
    },
    tips: {
      'kn-IN': ['ಲೈವ್ ಖಾಲಿ ಜಾಗ (ಬ್ಯಾಗ್‌ಗಳ ಸಂಖ್ಯೆ) ನೋಡಿ', 'ಆನ್‌ಲೈನ್ ಇನ್‌ವಾಯ್ಸ್ ಮತ್ತು ಗೋದಾಮು ರಶೀದಿ'],
      'hi-IN': ['रियल-टाइम खाली जगह देखें', 'डिजिटल रसीद और सुरक्षा गारंटी'],
      'en-IN': ['View verified available capacity in bags', 'Tamper-proof storage receipts and release tokens'],
    },
  },
  {
    id: 7,
    iconName: 'truck-fast',
    iconFamily: 'MaterialCommunityIcons',
    bgColor: '#DCFCE7',
    accentColor: '#16A34A',
    title: {
      'kn-IN': 'ಟ್ರಾನ್ಸ್‌ಪೋರ್ಟ್ ಕನೆಕ್ಟ್: ಹೊಲದಿಂದ ಸಾರಿಗೆ',
      'hi-IN': 'ट्रांसपोर्ट कनेक्ट: खेत से बाज़ार तक वाहन',
      'en-IN': 'Transport Connect: Farm Logistics',
    },
    subtitle: {
      'kn-IN': 'ಟ್ರಾಕ್ಟರ್ ಮತ್ತು ಗೂಡ್ಸ್ ವಾಹನಗಳ ಬುಕಿಂಗ್',
      'hi-IN': 'ट्रैक्टर, छोटा हाथी और ट्रक की बुकिंग',
      'en-IN': 'Book farm transit with live route & fair fares',
    },
    description: {
      'kn-IN': 'ನಿಮ್ಮ ಹೊಲದ ಬಾಗಿಲಿಗೇ ಟ್ರಾಕ್ಟರ್, ಪಿಕಪ್ ಅಥವಾ ಲಾರಿ ಕರೆಯಿಸಿ. ಕಿಲೋಮೀಟರ್ ಲೆಕ್ಕದಲ್ಲಿ ಪಾರದರ್ಶಕ ಬಾಡಿಗೆ ಮತ್ತು ಲೈವ್ ವಾಹನ ಟ್ರ್ಯಾಕಿಂಗ್ ಲಭ್ಯ.',
      'hi-IN': 'अपने खेत के पास सीधे ट्रैक्टर या मालवाहक वाहन बुलाएं। तय भाड़ा और गाड़ी की लाइव लोकेशन अपने मोबाइल पर देखें।',
      'en-IN': 'Book verified farm vehicles with distance-based pricing, OTP delivery handoffs, and live route tracking from farm to mandi.',
    },
    narration: {
      'kn-IN': 'ಟ್ರಾನ್ಸ್‌ಪೋರ್ಟ್ ಕನೆಕ್ಟ್ ನಿಮ್ಮ ಹೊಲಕ್ಕೆ ನಂಬಿಕಾರ್ಹ ವಾಹನಗಳನ್ನು ಕಳುಹಿಸುತ್ತದೆ. ಕಿಲೋಮೀಟರ್ ಪ್ರಕಾರ ಸರಿಯಾದ ಬಾಡಿಗೆ ದರ ತಿಳಿಯಿರಿ.',
      'hi-IN': 'ट्रांसपोर्ट कनेक्ट से अपने खेत तक गाड़ी बुलाएं। सही भाड़े पर फसल को मंडी या गोदाम तक पहुंचाएं।',
      'en-IN': 'Transport Connect dispatches trusted carriers directly to your farm gate with transparent per-kilometer pricing.',
    },
    tips: {
      'kn-IN': ['ನ್ಯಾಯಯುತ ಕಿಲೋಮೀಟರ್ ಬಾಡಿಗೆ ಲೆಕ್ಕಾಚಾರ', 'ಓಟಿಪಿ ಆಧಾರಿತ ಸುರಕ್ಷಿತ ಸರಕು ಹಸ್ತಾಂತರ'],
      'hi-IN': ['पारदर्शी प्रति किलोमीटर भाड़ा', 'ओटीपी से सुरक्षित माल डिलीवरी'],
      'en-IN': ['Distance-based automatic fare calculation', 'OTP delivery verification and tracking'],
    },
  },
  {
    id: 8,
    iconName: 'storefront-outline',
    iconFamily: 'MaterialCommunityIcons',
    bgColor: '#BBF7D0',
    accentColor: '#15803D',
    title: {
      'kn-IN': 'ಗ್ರೀನ್ ಮಂಡಿ: 0% ಕಮಿಷನ್ ನೇರ ವ್ಯಾಪಾರ',
      'hi-IN': 'ग्रीन मंडी: बिना दलाली सीधी बिक्री',
      'en-IN': 'Green Mandi: 0% Commission Direct Trade',
    },
    subtitle: {
      'kn-IN': 'ವ್ಯಾಪಾರಿಗಳು ಮತ್ತು ಕಂಪನಿಗಳಿಗೆ ನೇರ ಮಾರಾಟ',
      'hi-IN': 'सीधे खुदरा विक्रेताओं और कंपनियों को बेचें',
      'en-IN': 'Direct farmer-to-buyer transparent marketplace',
    },
    description: {
      'kn-IN': 'ಮಧ್ಯವರ್ತಿಗಳಿಲ್ಲದೆ ಅಧಿಕೃತ ಖರೀದಿದಾರರಿಗೆ ನೇರವಾಗಿ ಬೆಳೆ ಮಾರಿ. ಉತ್ತಮ ಬೆಲೆಯ ಬಿಡ್‌ಗಳನ್ನು ಸ್ವೀಕರಿಸಿ ಮತ್ತು ತ್ವರಿತ ಪಾವತಿ ಪಡೆಯಿರಿ.',
      'hi-IN': 'बिचौलियों और दलालों के बिना सीधे प्रमाणित व्यापारियों को बेचें। सबसे अच्छे दाम स्वीकार करें और तुरंत भुगतान पाएं।',
      'en-IN': 'List your harvest directly to verified buyers and retailers with 0% brokerage cuts and instant contract agreements.',
    },
    narration: {
      'kn-IN': 'ಗ್ರೀನ್ ಮಂಡಿಯಲ್ಲಿ ಯಾವುದೇ ದಲ್ಲಾಳಿಗಳಿಲ್ಲದೆ ನೇರವಾಗಿ ವ್ಯಾಪಾರಿಗಳೊಂದಿಗೆ ವ್ಯವಹರಿಸಿ. ನಿಮ್ಮ ಶ್ರಮದ ಸಂಪೂರ್ಣ ಹಣ ನಿಮ್ಮ ಕೈಸೇರುತ್ತದೆ.',
      'hi-IN': 'ग्रीन मंडी में सीधे खरीदारों से जुड़ें। बिना किसी दलाल के अपनी फसल का पूरा सही दाम पाएं।',
      'en-IN': 'Trade directly with verified buyers on Green Mandi with zero middleman deductions and guaranteed pricing.',
    },
    tips: {
      'kn-IN': ['0% ದಲ್ಲಾಳಿ ಕಮಿಷನ್', 'ಮೊಬೈಲ್‌ನಲ್ಲೇ ನೇರ ಬಿಡ್ ಪರಿಶೀಲನೆ'],
      'hi-IN': ['शून्य दलाली — पूरा मुनाफा आपका', 'मोबाइल पर सीधे बोली स्वीकार करें'],
      'en-IN': ['Zero intermediary commissions', 'Review bids and confirm trades instantly'],
    },
  },
  {
    id: 9,
    iconName: 'receipt-long',
    iconFamily: 'MaterialIcons',
    bgColor: '#FCE7F3',
    accentColor: '#DB2777',
    title: {
      'kn-IN': 'ಸತ್ಯ ಲೆಡ್ಜರ್: ಡಿಜಿಟಲ್ ಕೃಷಿ ಒಪ್ಪಂದ',
      'hi-IN': 'सत्य लेजर: डिजिटल पक्का समझौता',
      'en-IN': 'Satya Ledger: Verifiable Agreements',
    },
    subtitle: {
      'kn-IN': 'ಧ್ವನಿ ರೆಕಾರ್ಡಿಂಗ್ & SHA-256 ಡಿಜಿಟಲ್ ಮೊಹರು',
      'hi-IN': 'आवाज रिकॉर्डिंग और डिजिटल मुहर के साथ समझौता',
      'en-IN': 'Voice-recorded contracts with cryptographic verification',
    },
    description: {
      'kn-IN': 'ಕೇವಲ ಮಾತಿನ ಒಪ್ಪಂದ ಬೇಡ! ಸತ್ಯ ಲೆಡ್ಜರ್‌ನಲ್ಲಿ ಧ್ವನಿ ರೆಕಾರ್ಡಿಂಗ್ ಮಾಡಿ, ಎರಡೂ ಕಡೆಯ ಸಮ್ಮತಿಯೊಂದಿಗೆ 3-ಪುಟಗಳ ಅಧಿಕೃತ ಡಿಜಿಟಲ್ ಒಪ್ಪಂದ ಸೃಷ್ಟಿಸಿ.',
      'hi-IN': 'सिर्फ जुबानी वादे पर भरोसा न करें! दोनों पक्षों की आवाज़ रिकॉर्ड करें और डिजिटल मुहर वाला 3 पेज का कानूनी समझौता बनाएं।',
      'en-IN': 'Protect verbal crop sales with voice agreements sealed by SHA-256 cryptographic hashes and dual-party digital consent.',
    },
    narration: {
      'kn-IN': 'ಸತ್ಯ ಲೆಡ್ಜರ್ ಧ್ವನಿ ರೆಕಾರ್ಡಿಂಗ್ ಮತ್ತು ಡಿಜಿಟಲ್ ಮೊಹರಿನೊಂದಿಗೆ ಅಧಿಕೃತ ಒಪ್ಪಂದ ಸೃಷ್ಟಿಸುತ್ತದೆ. ವಂಚನೆಗಳಿಂದ ರೈತರನ್ನು ಸಂಪೂರ್ಣವಾಗಿ ರಕ್ಷಿಸುತ್ತದೆ.',
      'hi-IN': 'सत्य लेजर बोलकर पक्का समझौता बनाता है। यह धोखाधड़ी से बचाता है और दोनों पक्षों की सहमति सुरक्षित रखता है।',
      'en-IN': 'Satya Ledger turns verbal deals into legally verifiable digital contracts backed by recorded voice consent and SHA-256 hashes.',
    },
    tips: {
      'kn-IN': ['ಧ್ವನಿ ರೆಕಾರ್ಡಿಂಗ್ ಅಥವಾ ಸ್ಪೀಕರ್‌ನಲ್ಲಿ ಕೇಳಿ', 'SHA-256 ಕೋಡ್‌ನೊಂದಿಗೆ ನಕಲು ಮಾಡಲು ಅಸಾಧ್ಯವಾದ ಭದ್ರತೆ'],
      'hi-IN': ['समझौते की आवाज कभी भी दोबारा सुनें', 'डिजिटल कोड के साथ धोखाधड़ी से सुरक्षा'],
      'en-IN': ['Dual-mode voice playback in Kannada, Hindi, English', 'Tamper-evident SHA-256 cryptographic stamp'],
    },
  },
];

export default function OnboardingModal({ visible, onClose, farmerPhone = '9876543210' }: OnboardingModalProps) {
  const [currentSceneIdx, setCurrentSceneIdx] = useState<number>(0);
  const [lang, setLang] = useState<Lang>('kn-IN');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [captionsEnabled, setCaptionsEnabled] = useState<boolean>(true);
  const currentScene = SCENES[currentSceneIdx];

  useEffect(() => {
    if (visible) {
      setCurrentSceneIdx(0);
      playNarration(0, lang);
    } else {
      stopNarration();
    }
    return () => {
      stopNarration();
    };
  }, [visible]);

  const stopNarration = () => {
    try {
      Speech.stop();
      setIsPlaying(false);
    } catch (e) {
      // ignore
    }
  };

  const playNarration = (sceneIdx: number, targetLang: Lang) => {
    try {
      Speech.stop();
      const scene = SCENES[sceneIdx];
      const textToSpeak = scene.narration[targetLang];
      setIsPlaying(true);
      Speech.speak(textToSpeak, {
        language: targetLang,
        pitch: 1.0,
        rate: 0.9,
        onDone: () => {
          setIsPlaying(false);
        },
        onError: () => {
          setIsPlaying(false);
        },
      });
    } catch (e) {
      setIsPlaying(false);
    }
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      stopNarration();
    } else {
      playNarration(currentSceneIdx, lang);
    }
  };

  const handleNext = () => {
    if (currentSceneIdx < SCENES.length - 1) {
      const nextIdx = currentSceneIdx + 1;
      setCurrentSceneIdx(nextIdx);
      playNarration(nextIdx, lang);
    } else {
      handleComplete();
    }
  };

  const handlePrev = () => {
    if (currentSceneIdx > 0) {
      const prevIdx = currentSceneIdx - 1;
      setCurrentSceneIdx(prevIdx);
      playNarration(prevIdx, lang);
    }
  };

  const handleLanguageChange = (newLang: Lang) => {
    setLang(newLang);
    playNarration(currentSceneIdx, newLang);
  };

  const handleComplete = async () => {
    stopNarration();
    try {
      await AsyncStorage.setItem('onboarding_completed', 'true');
      // Notify backend if online
      const BACKEND_URL = Platform.OS === 'android' ? 'http://10.0.2.2:8000' : 'http://localhost:8000';
      fetch(`${BACKEND_URL}/sarkar/onboarding/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: farmerPhone }),
      }).catch(() => {});
    } catch (e) {
      // ignore
    }
    onClose();
  };

  const renderIcon = (scene: Scene) => {
    const size = 52;
    if (scene.iconFamily === 'MaterialCommunityIcons') {
      return <MaterialCommunityIcons name={scene.iconName as any} size={size} color={scene.accentColor} />;
    } else if (scene.iconFamily === 'FontAwesome5') {
      return <FontAwesome5 name={scene.iconName as any} size={size} color={scene.accentColor} />;
    }
    return <MaterialIcons name={scene.iconName as any} size={size} color={scene.accentColor} />;
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={handleComplete}>
      <View style={styles.container}>
        {/* Top Header with Progress and Language Switcher */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View style={styles.brandRow}>
              <View style={styles.brandIconCircle}>
                <MaterialCommunityIcons name="leaf" size={18} color="#FFFFFF" />
              </View>
              <Text style={styles.brandTitle}>GRAM-SETU AI</Text>
            </View>

            <TouchableOpacity style={styles.skipButton} onPress={handleComplete}>
              <Text style={styles.skipButtonText}>
                {lang === 'kn-IN' ? 'ಮುಕ್ತಾಯ / ಬಿಡಿ' : lang === 'hi-IN' ? 'समाप्त / छोड़ें' : 'Skip / Done'}
              </Text>
              <Ionicons name="close" size={18} color="#64748B" />
            </TouchableOpacity>
          </View>

          {/* 3-Language Toggle */}
          <View style={styles.langSelectorRow}>
            {(['kn-IN', 'hi-IN', 'en-IN'] as Lang[]).map((l) => (
              <TouchableOpacity
                key={l}
                style={[styles.langChip, lang === l && styles.langChipActive]}
                onPress={() => handleLanguageChange(l)}
              >
                <Text style={[styles.langChipText, lang === l && styles.langChipTextActive]}>
                  {l === 'kn-IN' ? 'ಕನ್ನಡ' : l === 'hi-IN' ? 'हिंदी' : 'English'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Segmented Timeline Progress Bar */}
          <View style={styles.progressContainer}>
            <View style={styles.progressBarTrack}>
              {SCENES.map((s, idx) => (
                <TouchableOpacity
                  key={s.id}
                  style={[
                    styles.progressSegment,
                    idx === currentSceneIdx
                      ? styles.progressSegmentActive
                      : idx < currentSceneIdx
                      ? styles.progressSegmentDone
                      : styles.progressSegmentPending,
                  ]}
                  onPress={() => {
                    setCurrentSceneIdx(idx);
                    playNarration(idx, lang);
                  }}
                />
              ))}
            </View>
            <View style={styles.progressLabelRow}>
              <Text style={styles.progressLabel}>
                {lang === 'kn-IN' ? `ಹಂತ ${currentSceneIdx + 1} / ${SCENES.length}` : lang === 'hi-IN' ? `कदम ${currentSceneIdx + 1} / ${SCENES.length}` : `Step ${currentSceneIdx + 1} of ${SCENES.length}`}
              </Text>
              <TouchableOpacity
                style={styles.captionToggle}
                onPress={() => setCaptionsEnabled(!captionsEnabled)}
              >
                <MaterialIcons
                  name={captionsEnabled ? 'closed-caption' : 'closed-caption-disabled'}
                  size={18}
                  color={captionsEnabled ? '#059669' : '#94A3B8'}
                />
                <Text style={[styles.captionToggleText, captionsEnabled && { color: '#059669', fontWeight: 'bold' }]}>
                  {captionsEnabled ? 'CC On' : 'CC Off'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Main Content Area */}
        <ScrollView style={styles.contentScroll} contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>
          {/* Visual Presentation Card */}
          <View style={[styles.visualCard, { backgroundColor: currentScene.bgColor, borderColor: currentScene.accentColor }]}>
            <View style={[styles.iconLargeCircle, { backgroundColor: '#FFFFFF', borderColor: currentScene.accentColor }]}>
              {renderIcon(currentScene)}
            </View>

            <View style={[styles.sceneBadge, { backgroundColor: currentScene.accentColor }]}>
              <Text style={styles.sceneBadgeText}>
                {lang === 'kn-IN' ? `ಭಾಗ ${currentScene.id}` : lang === 'hi-IN' ? `भाग ${currentScene.id}` : `Part ${currentScene.id}`}
              </Text>
            </View>

            <Text style={styles.sceneTitle}>{currentScene.title[lang]}</Text>
            <Text style={[styles.sceneSubtitle, { color: currentScene.accentColor }]}>
              {currentScene.subtitle[lang]}
            </Text>
          </View>

          {/* Spoken Narration Box / Captions */}
          {captionsEnabled && (
            <View style={styles.narrationBox}>
              <View style={styles.narrationHeaderRow}>
                <View style={styles.voiceIndicatorRow}>
                  <Ionicons name="volume-high" size={20} color="#059669" />
                  <Text style={styles.narrationHeaderTitle}>
                    {lang === 'kn-IN' ? 'ಧ್ವನಿ ವಿವರಣೆ (ಆಲಿಸಿ)' : lang === 'hi-IN' ? 'आवाज़ में सुनें' : 'Audio Narration'}
                  </Text>
                </View>
                {isPlaying && (
                  <View style={styles.liveSpeakingBadge}>
                    <View style={styles.pulsingDot} />
                    <Text style={styles.liveSpeakingText}>
                      {lang === 'kn-IN' ? 'ಮಾತನಾಡುತ್ತಿದೆ...' : lang === 'hi-IN' ? 'बोल रहा है...' : 'Speaking...'}
                    </Text>
                  </View>
                )}
              </View>
              <Text style={styles.narrationText}>&ldquo;{currentScene.narration[lang]}&rdquo;</Text>
            </View>
          )}

          {/* Key Feature Highlights / Tips */}
          <View style={styles.tipsSection}>
            <Text style={styles.tipsTitle}>
              {lang === 'kn-IN' ? 'ಪ್ರಮುಖ ಮುಖ್ಯಾಂಶಗಳು' : lang === 'hi-IN' ? 'खास बातें' : 'Key Highlights'}
            </Text>
            {currentScene.tips[lang].map((tip, index) => (
              <View key={index} style={styles.tipItemRow}>
                <Ionicons name="checkmark-circle" size={18} color="#059669" style={{ marginTop: 2 }} />
                <Text style={styles.tipItemText}>{tip}</Text>
              </View>
            ))}
          </View>
        </ScrollView>

        {/* Media Player Controls Bar */}
        <View style={styles.playerControlsBar}>
          <TouchableOpacity
            style={[styles.navArrowBtn, currentSceneIdx === 0 && styles.navArrowBtnDisabled]}
            onPress={handlePrev}
            disabled={currentSceneIdx === 0}
          >
            <Ionicons name="chevron-back" size={26} color={currentSceneIdx === 0 ? '#CBD5E1' : '#1E293B'} />
          </TouchableOpacity>

          {/* Large Replay / Speak Button */}
          <TouchableOpacity style={styles.replayBtn} onPress={() => playNarration(currentSceneIdx, lang)}>
            <Ionicons name="refresh" size={20} color="#475569" />
            <Text style={styles.replayBtnText}>
              {lang === 'kn-IN' ? 'ಮತ್ತೆ ಕೇಳಿ' : lang === 'hi-IN' ? 'दोबारा सुनें' : 'Replay'}
            </Text>
          </TouchableOpacity>

          {/* Central Play/Pause Button */}
          <TouchableOpacity
            style={[styles.playPauseBtn, isPlaying && styles.playPauseBtnActive]}
            onPress={handleTogglePlay}
          >
            <Ionicons name={isPlaying ? 'pause' : 'play'} size={28} color="#FFFFFF" />
          </TouchableOpacity>

          {/* Next / Finish Button */}
          <TouchableOpacity style={styles.nextSceneBtn} onPress={handleNext}>
            <Text style={styles.nextSceneBtnText}>
              {currentSceneIdx === SCENES.length - 1
                ? lang === 'kn-IN'
                  ? 'ಪ್ರಾರಂಭಿಸಿ'
                  : lang === 'hi-IN'
                  ? 'शुरू करें'
                  : 'Get Started'
                : lang === 'kn-IN'
                ? 'ಮುಂದೆ'
                : lang === 'hi-IN'
                ? 'आगे'
                : 'Next'}
            </Text>
            <Ionicons
              name={currentSceneIdx === SCENES.length - 1 ? 'checkmark-circle' : 'chevron-forward'}
              size={20}
              color="#FFFFFF"
            />
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingTop: Platform.OS === 'ios' ? 48 : 36,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#059669',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  brandTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: 0.5,
  },
  skipButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
  },
  skipButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
    marginRight: 4,
  },
  langSelectorRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 12,
  },
  langChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  langChipActive: {
    backgroundColor: '#059669',
    borderColor: '#059669',
  },
  langChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
  },
  langChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  progressContainer: {
    marginTop: 4,
  },
  progressBarTrack: {
    flexDirection: 'row',
    gap: 4,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E2E8F0',
    overflow: 'hidden',
  },
  progressSegment: {
    flex: 1,
    height: '100%',
    borderRadius: 3,
  },
  progressSegmentActive: {
    backgroundColor: '#059669',
  },
  progressSegmentDone: {
    backgroundColor: '#10B981',
  },
  progressSegmentPending: {
    backgroundColor: '#CBD5E1',
  },
  progressLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  progressLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  captionToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  captionToggleText: {
    fontSize: 12,
    color: '#64748B',
  },
  contentScroll: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 24,
  },
  visualCard: {
    borderRadius: 20,
    borderWidth: 2,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
  },
  iconLargeCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 3,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  sceneBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 10,
  },
  sceneBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  sceneTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
    marginBottom: 6,
  },
  sceneSubtitle: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  narrationBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#BBF7D0',
    padding: 16,
    marginBottom: 16,
  },
  narrationHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  voiceIndicatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  narrationHeaderTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#059669',
  },
  liveSpeakingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    gap: 5,
  },
  pulsingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#16A34A',
  },
  liveSpeakingText: {
    fontSize: 11,
    color: '#15803D',
    fontWeight: '600',
  },
  narrationText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#1E293B',
    fontStyle: 'italic',
  },
  tipsSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  tipsTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 10,
  },
  tipItemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 8,
  },
  tipItemText: {
    flex: 1,
    fontSize: 13,
    color: '#475569',
    lineHeight: 18,
  },
  playerControlsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: -2 },
  },
  navArrowBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  navArrowBtnDisabled: {
    opacity: 0.4,
  },
  replayBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 4,
  },
  replayBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  playPauseBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#059669',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#059669',
    shadowOpacity: 0.3,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  playPauseBtnActive: {
    backgroundColor: '#E11D48',
  },
  nextSceneBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#059669',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 22,
    gap: 4,
  },
  nextSceneBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
