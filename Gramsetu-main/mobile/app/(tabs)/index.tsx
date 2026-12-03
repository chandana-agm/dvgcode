import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
  Dimensions,
  Modal,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons, Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import AsyncStorage from '@react-native-async-storage/async-storage';
import OnboardingModal from '../../components/OnboardingModal';
import { useLanguage } from '../../context/LanguageContext';

const { width } = Dimensions.get('window');
const BACKEND_URL = Platform.OS === 'android' ? 'http://10.0.2.2:8000' : 'http://localhost:8000';

type Lang = 'kn-IN' | 'hi-IN' | 'en-IN';

interface SchemeNotification {
  id: string;
  scheme_id: string;
  title: string;
  description: string;
  speech_text: string;
  department: string;
  official_portal: string;
  published_at: string;
  is_read: number;
}

// Shared cache for home screen weather
let homeWeatherCache: { data: any; timestamp: number } | null = null;

const KARNATAKA_CITY_TRANSLATIONS: Record<string, { kn: string; hi: string }> = {
  tumakuru: { kn: 'ತುಮಕೂರು', hi: 'तुमकुरु' },
  tumkur: { kn: 'ತುಮಕೂರು', hi: 'तुमकुरु' },
  dharwad: { kn: 'ಧಾರವಾಡ', hi: 'धारवाड़' },
  hubli: { kn: 'ಹುಬ್ಬಳ್ಳಿ', hi: 'हुबली' },
  hubballi: { kn: 'ಹುಬ್ಬಳ್ಳಿ', hi: 'हुबली' },
  bengaluru: { kn: 'ಬೆಂಗಳೂರು', hi: 'बेंगलुरु' },
  bangalore: { kn: 'ಬೆಂಗಳೂರು', hi: 'बेंगलुरु' },
  belagavi: { kn: 'ಬೆಳಗಾವಿ', hi: 'बेलगावी' },
  belgaum: { kn: 'ಬೆಳಗಾವಿ', hi: 'बेलगावी' },
  mysuru: { kn: 'ಮೈಸೂರು', hi: 'मैसूर' },
  mysore: { kn: 'ಮೈಸೂರು', hi: 'मैसूर' },
  haveri: { kn: 'ಹಾವೇರಿ', hi: 'हावेरी' },
  gadag: { kn: 'ಗದಗ', hi: 'गदग' },
  kolar: { kn: 'ಕೋಲಾರ', hi: 'कोलार' },
  shivamogga: { kn: 'ಶಿವಮೊಗ್ಗ', hi: 'शिमोगा' },
  shimoga: { kn: 'ಶಿವಮೊಗ್ಗ', hi: 'शिमोगा' },
  hassan: { kn: 'ಹಾಸನ', hi: 'हासन' },
  mandya: { kn: 'ಮಂಡ್ಯ', hi: 'मांड्या' },
  davanagere: { kn: 'ದಾವಣಗೆರೆ', hi: 'दावणगेरे' },
  ballari: { kn: 'ಬಳ್ಳಾರಿ', hi: 'बल्लारी' },
  bellary: { kn: 'ಬಳ್ಳಾರಿ', hi: 'बल्लारी' },
  vijayapura: { kn: 'ವಿಜಯಪುರ', hi: 'विजयपुरा' },
  bijapur: { kn: 'ವಿಜಯಪುರ', hi: 'विजयपुरा' },
  kalaburagi: { kn: 'ಕಲಬುರಗಿ', hi: 'कलबुर्गी' },
  gulbarga: { kn: 'ಕಲಬುರಗಿ', hi: 'कलबुर्गी' },
  udupi: { kn: 'ಉಡುಪಿ', hi: 'उडुपी' },
  mangaluru: { kn: 'ಮಂಗಳೂರು', hi: 'मंगलुरु' },
  mangalore: { kn: 'ಮಂಗಳೂರು', hi: 'मंगलुरु' },
  raichur: { kn: 'ರಾಯಚೂರು', hi: 'रायचूर' },
  bidar: { kn: 'ಬೀದರ್', hi: 'बीदर' },
  koppal: { kn: 'ಕೊಪ್ಪಳ', hi: 'कोप्पल' },
  bagalkot: { kn: 'ಬಾಗಲಕೋಟೆ', hi: 'बागलकोट' },
  chitradurga: { kn: 'ಚಿತ್ರದುರ್ಗ', hi: 'चित्रदुर्ग' },
  chikkamagaluru: { kn: 'ಚಿಕ್ಕಮಗಳೂರು', hi: 'चिकमगलूर' },
  chikkaballapur: { kn: 'ಚಿಕ್ಕಬಳ್ಳಾಪುರ', hi: 'चिकबल्लापुर' },
  ramanagara: { kn: 'ರಾಮನಗರ', hi: 'रामनगर' },
  yadgir: { kn: 'ಯಾದಗಿರಿ', hi: 'यादगीर' },
  chamarajanagar: { kn: 'ಚಾಮರಾಜನಗರ', hi: 'चामराजनगर' },
  kodagu: { kn: 'ಕೊಡಗು', hi: 'कोडगु' },
};

export default function HomeScreen() {
  const router = useRouter();
  const { width: windowWidth } = useWindowDimensions();
  const isDesktop = windowWidth >= 1024;
  const isTablet = windowWidth >= 640 && windowWidth < 1024;
  const cardWrapperWidth = isDesktop ? '23.8%' : isTablet ? '31.8%' : '48.5%';
  const { language: contextLang, setLanguage: setContextLang } = useLanguage();
  const [lang, setLang] = useState<Lang>(contextLang || 'kn-IN');
  const [showOnboarding, setShowOnboarding] = useState<boolean>(false);
  const [showVideoModal, setShowVideoModal] = useState<boolean>(false);
  const [videoLang, setVideoLang] = useState<'en' | 'kn' | 'hi'>('kn');
  const [liveWeather, setLiveWeather] = useState({ temp: '--', condition: 'Loading...' });
  const [detectedCity, setDetectedCity] = useState<string>('Detecting...');
  const [detectedState, setDetectedState] = useState<string>('Karnataka');
  const [playingModuleId, setPlayingModuleId] = useState<string | null>(null);

  // Notification state
  const [notifications, setNotifications] = useState<SchemeNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [showNotifModal, setShowNotifModal] = useState<boolean>(false);
  const [playingNotifId, setPlayingNotifId] = useState<string | null>(null);
  const farmerPhone = '9876543210';

  useEffect(() => {
    if (contextLang && contextLang !== lang) {
      setLang(contextLang);
      fetchNotifications(contextLang);
      setVideoLang(contextLang === 'kn-IN' ? 'kn' : contextLang === 'hi-IN' ? 'hi' : 'en');
    }
  }, [contextLang]);

  const getLocalizedLocation = (cityName: string, stateName: string, targetLang: Lang) => {
    if (!cityName || cityName === 'Detecting...') {
      return targetLang === 'kn-IN'
        ? 'ಸ್ಥಳ ಪತ್ತೆಮಾಡಲಾಗುತ್ತಿದೆ...'
        : targetLang === 'hi-IN'
        ? 'स्थान खोज रहे हैं...'
        : 'Detecting location...';
    }
    const cleanKey = cityName.toLowerCase().replace(/[^a-z]/g, '');
    const stateStr =
      targetLang === 'kn-IN'
        ? 'ಕರ್ನಾಟಕ'
        : targetLang === 'hi-IN'
        ? 'कर्नाटक'
        : stateName || 'Karnataka';

    if (KARNATAKA_CITY_TRANSLATIONS[cleanKey]) {
      const locCity =
        targetLang === 'kn-IN'
          ? KARNATAKA_CITY_TRANSLATIONS[cleanKey].kn
          : targetLang === 'hi-IN'
          ? KARNATAKA_CITY_TRANSLATIONS[cleanKey].hi
          : cityName;
      return `${locCity}, ${stateStr}`;
    }
    return `${cityName}, ${stateStr}`;
  };

  useEffect(() => {
    // 1. Load preferred language
    AsyncStorage.getItem('preferred_language').then((saved) => {
      if (saved && (saved === 'kn-IN' || saved === 'hi-IN' || saved === 'en-IN')) {
        setLang(saved as Lang);
      }
    });

    // 2. Check onboarding status
    checkOnboarding();

    // 3. Fetch notifications
    fetchNotifications('kn-IN');

    // 4. Fetch live weather for Dharwad
    fetchHomeWeather();
  }, []);

  const checkOnboarding = async () => {
    try {
      const localDone = await AsyncStorage.getItem('onboarding_completed');
      if (localDone === 'true') {
        return;
      }
      // Check backend
      const res = await fetch(`${BACKEND_URL}/sarkar/onboarding?phone=${farmerPhone}`);
      const data = await res.json();
      if (!data.onboarding_completed) {
        setShowOnboarding(true);
      }
    } catch (e) {
      // If offline & local not completed, prompt walkthrough
      AsyncStorage.getItem('onboarding_completed').then((val) => {
        if (!val) setShowOnboarding(true);
      });
    }
  };

  const fetchNotifications = async (targetLang: Lang) => {
    try {
      const res = await fetch(
        `${BACKEND_URL}/sarkar/notifications?phone=${farmerPhone}&district=Dharwad&crop=Tomato&lang=${targetLang}`
      );
      const data = await res.json();
      if (data && data.notifications) {
        setNotifications(data.notifications);
        setUnreadCount(data.unread_count || 0);
      }
    } catch (e) {
      console.log('Notification fetch failed:', e);
    }
  };

  const fetchHomeWeather = async () => {
    // 1. Try reading cached location first for instant UI response
    let currentCity = detectedCity !== 'Detecting...' ? detectedCity : '';
    let currentState = detectedState || 'Karnataka';
    let currentLat = 13.34;
    let currentLon = 77.10;

    try {
      const savedLoc = await AsyncStorage.getItem('cached_device_location');
      if (savedLoc) {
        const parsed = JSON.parse(savedLoc);
        if (parsed.city) {
          currentCity = parsed.city;
          setDetectedCity(parsed.city);
        }
        if (parsed.state) {
          currentState = parsed.state;
          setDetectedState(parsed.state);
        }
        if (parsed.lat && parsed.lon) {
          currentLat = parsed.lat;
          currentLon = parsed.lon;
        }
      }
    } catch (e) {}

    // 2. Direct Device Geolocation
    const getDevicePosition = (): Promise<{ lat: number; lon: number } | null> => {
      return new Promise((resolve) => {
        if (typeof navigator !== 'undefined' && navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            (pos) => resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
            () => resolve(null),
            { enableHighAccuracy: true, timeout: 8000, maximumAge: 300000 }
          );
        } else {
          resolve(null);
        }
      });
    };

    try {
      const deviceCoords = await getDevicePosition();
      if (deviceCoords) {
        currentLat = deviceCoords.lat;
        currentLon = deviceCoords.lon;
        // Reverse geocode device GPS to get city & state
        try {
          const revRes = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${currentLat}&lon=${currentLon}&format=json`,
            { headers: { 'User-Agent': 'GramSetuApp/1.0' } }
          );
          const revData = await revRes.json();
          const addr = revData.address || {};
          currentCity =
            addr.city ||
            addr.town ||
            addr.village ||
            addr.county ||
            addr.state_district ||
            currentCity ||
            'Tumakuru';
          currentState = addr.state || 'Karnataka';
        } catch (err) {
          if (!currentCity || currentCity === 'Detecting...') currentCity = 'Tumakuru';
        }
      } else {
        // Fallback: IP-based direct device location if GPS is not granted/accessible
        try {
          const ipRes = await fetch('https://get.geojs.io/v1/ip/geo.json');
          const ipData = await ipRes.json();
          if (ipData && ipData.latitude && ipData.longitude) {
            currentLat = parseFloat(ipData.latitude);
            currentLon = parseFloat(ipData.longitude);
            currentCity = ipData.city || 'Tumakuru';
            currentState = ipData.region || 'Karnataka';
          }
        } catch (err) {
          if (!currentCity || currentCity === 'Detecting...') currentCity = 'Tumakuru';
        }
      }

      setDetectedCity(currentCity);
      setDetectedState(currentState);
      AsyncStorage.setItem(
        'cached_device_location',
        JSON.stringify({ lat: currentLat, lon: currentLon, city: currentCity, state: currentState })
      );

      // 3. Fetch live weather using the exact detected coordinates
      const res = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${currentLat.toFixed(4)}&longitude=${currentLon.toFixed(4)}&current=temperature_2m,weather_code&timezone=auto`
      );
      const data = await res.json();
      const temp = Math.round(data.current.temperature_2m) + '°C';
      const descMap: any = { 0: 'Sunny', 1: 'Clear', 2: 'Cloudy', 3: 'Cloudy' };
      let condition = descMap[data.current.weather_code] || 'Partly Cloudy';
      if (data.current.weather_code >= 95) condition = 'Stormy';
      else if (data.current.weather_code >= 61) condition = 'Rainy';

      const weatherInfo = { temp, condition };
      homeWeatherCache = { data: weatherInfo, timestamp: Date.now() };
      setLiveWeather(weatherInfo);
    } catch (e) {
      setLiveWeather({ temp: '29°C', condition: 'Clear' });
    }
  };

  const handleLanguageChange = (newLang: Lang) => {
    setLang(newLang);
    setContextLang(newLang);
    fetchNotifications(newLang);
    try {
      Speech.stop();
      setPlayingModuleId(null);
      setPlayingNotifId(null);
    } catch (e) {}
  };

  const speakText = (text: string, id: string, isNotif = false) => {
    try {
      if ((isNotif && playingNotifId === id) || (!isNotif && playingModuleId === id)) {
        Speech.stop();
        if (isNotif) setPlayingNotifId(null);
        else setPlayingModuleId(null);
        return;
      }

      Speech.stop();
      if (isNotif) {
        setPlayingNotifId(id);
        setPlayingModuleId(null);
      } else {
        setPlayingModuleId(id);
        setPlayingNotifId(null);
      }

      Speech.speak(text, {
        language: lang,
        pitch: 1.0,
        rate: 0.9,
        onDone: () => {
          if (isNotif) setPlayingNotifId(null);
          else setPlayingModuleId(null);
        },
        onError: () => {
          if (isNotif) setPlayingNotifId(null);
          else setPlayingModuleId(null);
        },
      });
    } catch (e) {
      setPlayingModuleId(null);
      setPlayingNotifId(null);
    }
  };

  const markNotificationAsRead = async (notifId: string) => {
    try {
      await fetch(`${BACKEND_URL}/sarkar/notifications/${notifId}/read`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notification_id: notifId, phone: farmerPhone }),
      });
      setNotifications((prev) =>
        prev.map((n) => (n.id === notifId ? { ...n, is_read: 1 } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (e) {
      console.log('Error marking notification as read', e);
    }
  };

  // Translations for Home UI
  const t = {
    greeting:
      lang === 'kn-IN'
        ? 'ನಮಸ್ಕಾರ, ರೈತ ಮಿತ್ರರೇ! 👋'
        : lang === 'hi-IN'
        ? 'नमस्ते, किसान भाई! 👋'
        : 'Namaste, Farmer Friend! 👋',
    subGreeting:
      lang === 'kn-IN'
        ? 'ಇಂದು ನಿಮ್ಮ ಕೃಷಿಗೆ ಅಗತ್ಯವಿರುವ ಎಲ್ಲಾ ಸೇವೆಗಳು ಇಲ್ಲಿವೆ.'
        : lang === 'hi-IN'
        ? 'आज आपकी खेती और उपज के लिए सभी सुविधाएं यहां हैं।'
        : "Here's what's happening on your farm today.",
    walkthroughTitle:
      lang === 'kn-IN'
        ? 'ಆ್ಯಪ್ ಬಳಸುವುದು ಹೇಗೆ? (1 ನಿಮಿಷ ಮಾರ್ಗದರ್ಶಿ)'
        : lang === 'hi-IN'
        ? 'ऐप कैसे चलाएं? (1 मिनट का ऑडियो गाइड)'
        : 'How to Use Gram-Setu? (1-Min Audio Guide)',
    walkthroughSub:
      lang === 'kn-IN'
        ? 'ದೊಡ್ಡ ಬಟನ್‌ಗಳು, ಧ್ವನಿ ಸೌಲಭ್ಯ ಮತ್ತು ಎಲ್ಲಾ 8 ವಿಭಾಗಗಳನ್ನು ಆಲಿಸಿ'
        : lang === 'hi-IN'
        ? 'सभी 8 सुविधाओं को बोलकर समझें और आसान गाइड देखें'
        : 'Watch the guided walkthrough and voice overview in your language',
    weatherTitle:
      lang === 'kn-IN'
        ? 'ಹವಾಮಾನ ಮುನ್ಸೂಚನೆ'
        : lang === 'hi-IN'
        ? 'मौसम का हाल'
        : 'Farm Weather',
    weatherLoc: getLocalizedLocation(detectedCity, detectedState, lang),
    modulesHeader:
      lang === 'kn-IN'
        ? 'ಮುಖ್ಯ ಕೃಷಿ ಸೇವೆಗಳು (ಕೇಳಲು ಸ್ಪೀಕರ್ ಒತ್ತಿ)'
        : lang === 'hi-IN'
        ? 'मुख्य कृषि सेवाएं (सुनने के लिए स्पीकर दबाएं)'
        : 'Core Farming Services (Tap speaker to listen)',
    notifModalTitle:
      lang === 'kn-IN'
        ? 'ಸರ್ಕಾರಿ ಯೋಜನೆ ಅಧಿಸೂಚನೆಗಳು'
        : lang === 'hi-IN'
        ? 'सरकारी योजना सूचनाएं'
        : 'Government Scheme Notifications',
    markRead: lang === 'kn-IN' ? 'ಓದಲಾಗಿದೆ' : lang === 'hi-IN' ? 'पढ़ा हुआ' : 'Mark as Read',
    close: lang === 'kn-IN' ? 'ಮುಚ್ಚಿ' : lang === 'hi-IN' ? 'बंद करें' : 'Close',
    noNotifs:
      lang === 'kn-IN'
        ? 'ಯಾವುದೇ ಹೊಸ ಅಧಿಸೂಚನೆಗಳಿಲ್ಲ.'
        : lang === 'hi-IN'
        ? 'कोई नई सूचना नहीं है।'
        : 'No new notifications right now.',
    viewSchemes:
      lang === 'kn-IN'
        ? 'ಯೋಜನೆ ವೀಕ್ಷಿಸಿ'
        : lang === 'hi-IN'
        ? 'योजना देखें'
        : 'View in Sarkar Setu',
  };

  // 8 Core Modules definition
  const CORE_MODULES = [
    {
      id: 'swar',
      route: '/swar',
      iconName: 'mic',
      iconFamily: 'MaterialIcons',
      bgColor: '#EEF2FF',
      accentColor: '#4F46E5',
      badge: lang === 'kn-IN' ? 'AI ಧ್ವನಿ' : lang === 'hi-IN' ? 'AI आवाज़' : 'AI Voice',
      title: lang === 'kn-IN' ? 'ಸ್ವರ ಸೇತು' : lang === 'hi-IN' ? 'स्वर सेतु' : 'Swar Setu',
      subtitle:
        lang === 'kn-IN'
          ? 'ಧ್ವನಿಯಲ್ಲಿ ಕೃಷಿ ಪ್ರಶ್ನೆ ಕೇಳಿ'
          : lang === 'hi-IN'
          ? 'बोलकर खेती की सलाह'
          : 'Natural Voice Assistant',
      spokenIntro:
        lang === 'kn-IN'
          ? 'ಸ್ವರ ಸೇತು. ಬೆಳೆ ರೋಗ, ಗೊಬ್ಬರ ಪ್ರಮಾಣ ಮತ್ತು ಕೃಷಿ ಸಲಹೆಗಳನ್ನು ಧ್ವನಿಯಲ್ಲೇ ಕೇಳಿ ತಕ್ಷಣ ಪರಿಹಾರ ಪಡೆಯಿರಿ.'
          : lang === 'hi-IN'
          ? 'स्वर सेतु। फसल की बीमारी, खाद और बाज़ार भाव की जानकारी सीधे बोलकर अपनी भाषा में पूछें।'
          : 'Swar Setu. Speak freely in Kannada, Hindi, or English to get instant agricultural guidance.',
    },
    {
      id: 'schemes',
      route: '/schemes',
      iconName: 'landmark',
      iconFamily: 'FontAwesome5',
      bgColor: '#EFF6FF',
      accentColor: '#1D4ED8',
      badge: lang === 'kn-IN' ? 'ಸಬ್ಸಿಡಿ' : lang === 'hi-IN' ? 'सब्सिडी' : 'Subsidies',
      title: lang === 'kn-IN' ? 'ಸರ್ಕಾರ ಸೇತು' : lang === 'hi-IN' ? 'सरकार सेतु' : 'Sarkar Setu',
      subtitle:
        lang === 'kn-IN'
          ? 'ಸರ್ಕಾರಿ ಯೋಜನೆ & ಸಬ್ಸಿಡಿ'
          : lang === 'hi-IN'
          ? 'सरकारी योजनाएं और सब्सिडी'
          : 'Govt Scheme Assistant',
      spokenIntro:
        lang === 'kn-IN'
          ? 'ಸರ್ಕಾರ ಸೇತು. ನಿಮ್ಮ ಜಮೀನು ಮತ್ತು ಬೆಳೆಗೆ ಸಿಗುವ ಎಲ್ಲಾ ಸರ್ಕಾರಿ ಸಬ್ಸಿಡಿಗಳನ್ನು ತಿಳಿಯಿರಿ ಮತ್ತು ಧ್ವನಿ ಸಹಾಯದಲ್ಲಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.'
          : lang === 'hi-IN'
          ? 'सरकार सेतु। अपनी ज़मीन और फसल के लिए मिलने वाली सभी सरकारी सब्सिडी जानें और फॉर्म भरें।'
          : 'Sarkar Setu. Discover eligible central and Karnataka state schemes with voice guidance and document upload.',
    },
    {
      id: 'harvest-rescue',
      route: '/harvest-rescue',
      iconName: 'sprout',
      iconFamily: 'MaterialCommunityIcons',
      bgColor: '#ECFDF5',
      accentColor: '#059669',
      badge: lang === 'kn-IN' ? 'ಗುಣಮಟ್ಟ' : lang === 'hi-IN' ? 'गुणवत्ता' : 'Quality',
      title:
        lang === 'kn-IN' ? 'ಹಾರ್ವೆಸ್ಟ್ ರೆಸ್ಕ್ಯೂ' : lang === 'hi-IN' ? 'हार्वेस्ट रेस्क्यू' : 'Harvest Rescue AI',
      subtitle:
        lang === 'kn-IN'
          ? 'ಗುಣಮಟ್ಟ ತಪಾಸಣೆ & ತ್ವರಿತ ಮಾರಾಟ'
          : lang === 'hi-IN'
          ? 'फसल जांच और त्वरित बिक्री'
          : 'Crop Quality & Relief',
      spokenIntro:
        lang === 'kn-IN'
          ? 'ಹಾರ್ವೆಸ್ಟ್ ರೆಸ್ಕ್ಯೂ. ಬೆಳೆಯ ಫೋಟೋ ತೆಗೆದು ಗುಣಮಟ್ಟ ಪರೀಕ್ಷಿಸಿ, ತುರ್ತು ಸಂದರ್ಭದಲ್ಲಿ ತ್ವರಿತ ಖರೀದಿದಾರರನ್ನು ಸಂಪರ್ಕಿಸಿ.'
          : lang === 'hi-IN'
          ? 'हार्वेस्ट रेस्क्यू। फसल की फोटो से तुरंत गुणवत्ता जांचें और सही खरीदार से अच्छी कीमत पाएं।'
          : 'Harvest Rescue AI. Instant computer vision quality grading and emergency distress sale mitigation.',
    },
    {
      id: 'bhavishya',
      route: '/bhavishya',
      iconName: 'trending-up',
      iconFamily: 'MaterialIcons',
      bgColor: '#FEF9C3',
      accentColor: '#B45309',
      badge: lang === 'kn-IN' ? 'ಬೆಲೆ ಮುನ್ಸೂಚನೆ' : lang === 'hi-IN' ? 'भाव अनुमान' : 'Forecast',
      title:
        lang === 'kn-IN' ? 'ಭವಿಷ್ಯ ಸೇತು' : lang === 'hi-IN' ? 'भविष्य सेतु' : 'Bhavishya Setu',
      subtitle:
        lang === 'kn-IN'
          ? '15 ದಿನಗಳ ಮಂಡಿ ಬೆಲೆ ಭವಿಷ್ಯ'
          : lang === 'hi-IN'
          ? '15 दिनों का मंडी भाव अनुमान'
          : '15-Day Mandi Price Prediction',
      spokenIntro:
        lang === 'kn-IN'
          ? 'ಭವಿಷ್ಯ ಸೇತು. ಧಾರವಾಡ ಮತ್ತು ಕೋಲಾರ ಮಂಡಿಗಳ ಮುಂದಿನ 15 ದಿನಗಳ ಬೆಲೆ ಮುನ್ಸೂಚನೆ ನೋಡಿ, ಗರಿಷ್ಠ ಬೆಲೆಗೆ ಮಾರಿ.'
          : lang === 'hi-IN'
          ? 'भविष्य सेतु। आने वाले 15 दिनों के मंडी भाव का सही अनुमान लगाएं और सही दिन अपनी फसल बेचें।'
          : 'Bhavishya Setu. Verified AGMARKNET rates and 15-day machine learning price projections to time your sales.',
    },
    {
      id: 'storage',
      route: '/storage',
      iconName: 'snowflake',
      iconFamily: 'MaterialCommunityIcons',
      bgColor: '#E0F2FE',
      accentColor: '#0284C7',
      badge: lang === 'kn-IN' ? 'ಶೈತ್ಯಾಗಾರ' : lang === 'hi-IN' ? 'गोदाम' : 'Cold Storage',
      title:
        lang === 'kn-IN' ? 'ಸ್ಟೋರೇಜ್ ಕನೆಕ್ಟ್' : lang === 'hi-IN' ? 'स्टोरेज कनेक्ट' : 'Storage Connect',
      subtitle:
        lang === 'kn-IN'
          ? 'ಶೈತ್ಯಾಗಾರ & ಗೋದಾಮು ಜಾಗ ಬುಕಿಂಗ್'
          : lang === 'hi-IN'
          ? 'कोल्ड स्टोरेज और गोदाम में जगह'
          : 'Warehouse & Cold Storage',
      spokenIntro:
        lang === 'kn-IN'
          ? 'ಸ್ಟೋರೇಜ್ ಕನೆಕ್ಟ್. ಹತ್ತಿರದ ಕೋಲ್ಡ್ ಸ್ಟೋರೇಜ್‌ನಲ್ಲಿ ಖಾಲಿ ಜಾಗ ಪರಿಶೀಲಿಸಿ, ನಿಮ್ಮ ಮೊಬೈಲ್‌ನಿಂದಲೇ ಚೀಲಗಳನ್ನು ಕಾಯ್ದಿರಿಸಿ.'
          : lang === 'hi-IN'
          ? 'स्टोरेज कनेक्ट। पास के कोल्ड स्टोरेज में खाली जगह देखें और मोबाइल से ही बोरी सुरक्षित रखें।'
          : 'Storage Connect. Check live warehouse and cold storage capacity, book bags, and track inventory.',
    },
    {
      id: 'transport',
      route: '/transport',
      iconName: 'truck-fast',
      iconFamily: 'MaterialCommunityIcons',
      bgColor: '#DCFCE7',
      accentColor: '#16A34A',
      badge: lang === 'kn-IN' ? 'ವಾಹನ' : lang === 'hi-IN' ? 'गाड़ी' : 'Logistics',
      title:
        lang === 'kn-IN' ? 'ಟ್ರಾನ್ಸ್‌ಪೋರ್ಟ್ ಕನೆಕ್ಟ್' : lang === 'hi-IN' ? 'ट्रांसपोर्ट कनेक्ट' : 'Transport Connect',
      subtitle:
        lang === 'kn-IN'
          ? 'ಹೊಲದಿಂದ ಮಂಡಿಗೆ ವಾಹನ ಬುಕಿಂಗ್'
          : lang === 'hi-IN'
          ? 'खेत से मंडी तक वाहन बुकिंग'
          : 'Farm Goods Logistics',
      spokenIntro:
        lang === 'kn-IN'
          ? 'ಟ್ರಾನ್ಸ್‌ಪೋರ್ಟ್ ಕನೆಕ್ಟ್. ನಿಮ್ಮ ಹೊಲದ ಬಾಗಿಲಿಗೇ ಟ್ರಾಕ್ಟರ್ ಅಥವಾ ಗೂಡ್ಸ್ ವಾಹನ ಬುಕ್ ಮಾಡಿ, ಪಾರದರ್ಶಕ ಬಾಡಿಗೆ ದರ ಪಡೆಯಿರಿ.'
          : lang === 'hi-IN'
          ? 'ट्रांसपोर्ट कनेक्ट। अपने खेत तक ट्रैक्टर या मालवाहक वाहन बुलाएं, पारदर्शी भाड़े और ट्रैकिंग के साथ।'
          : 'Transport Connect. Book verified agricultural transit directly to your farm gate with transparent rates.',
    },
    {
      id: 'greenmandi',
      route: '/greenmandi',
      iconName: 'storefront-outline',
      iconFamily: 'MaterialCommunityIcons',
      bgColor: '#BBF7D0',
      accentColor: '#15803D',
      badge: lang === 'kn-IN' ? '0% ದಲ್ಲಾಳಿ' : lang === 'hi-IN' ? '0% दलाली' : '0% Commission',
      title:
        lang === 'kn-IN' ? 'ಗ್ರೀನ್ ಮಂಡಿ' : lang === 'hi-IN' ? 'ग्रीन मंडी' : 'Green Mandi',
      subtitle:
        lang === 'kn-IN'
          ? 'ಖರೀದಿದಾರರಿಗೆ ನೇರ ವ್ಯಾಪಾರ'
          : lang === 'hi-IN'
          ? 'व्यापारियों को सीधी बिक्री'
          : 'Direct Buyer Trade',
      spokenIntro:
        lang === 'kn-IN'
          ? 'ಗ್ರೀನ್ ಮಂಡಿ. ಯಾವುದೇ ದಲ್ಲಾಳಿ ಕಮಿಷನ್ ಇಲ್ಲದೆ ನೇರವಾಗಿ ವ್ಯಾಪಾರಿಗಳಿಗೆ ನಿಮ್ಮ ಬೆಳೆಯನ್ನು ಮಾರಾಟ ಮಾಡಿ.'
          : lang === 'hi-IN'
          ? 'ग्रीन मंडी। बिचौलियों के बिना सीधे व्यापारियों को अच्छे दाम में बेचें और पूरा मुनाफा पाएं।'
          : 'Green Mandi. Trade directly with verified retailers and institutional buyers with zero intermediary cut.',
    },
    {
      id: 'ledger',
      route: '/ledger',
      iconName: 'receipt-long',
      iconFamily: 'MaterialIcons',
      bgColor: '#FCE7F3',
      accentColor: '#DB2777',
      badge: lang === 'kn-IN' ? 'ಡಿಜಿಟಲ್ ಒಪ್ಪಂದ' : lang === 'hi-IN' ? 'पक्का समझौता' : 'Contract',
      title:
        lang === 'kn-IN' ? 'ಸತ್ಯ ಲೆಡ್ಜರ್' : lang === 'hi-IN' ? 'सत्य लेजर' : 'Satya Ledger',
      subtitle:
        lang === 'kn-IN'
          ? 'ಧ್ವನಿ ದಾಖಲೆಯ ಕೃಷಿ ಒಪ್ಪಂದ'
          : lang === 'hi-IN'
          ? 'आवाज़ रिकॉर्डिंग वाला समझौता'
          : 'Verifiable Voice Agreement',
      spokenIntro:
        lang === 'kn-IN'
          ? 'ಸತ್ಯ ಲೆಡ್ಜರ್. ಧ್ವನಿ ರೆಕಾರ್ಡಿಂಗ್ ಮತ್ತು ಡಿಜಿಟಲ್ ಮೊಹರಿನೊಂದಿಗೆ ಅಧಿಕೃತ ಕೃಷಿ ಒಪ್ಪಂದ ಸೃಷ್ಟಿಸಿ, ವಂಚನೆ ತಪ್ಪಿಸಿ.'
          : lang === 'hi-IN'
          ? 'सत्य लेजर। दोनों पक्षों की आवाज़ रिकॉर्ड करें और डिजिटल मुहर वाला पक्का समझौता बनाकर सुरक्षित रहें।'
          : 'Satya Ledger. Generate legally verifiable digital agricultural agreements with voice recordings and SHA-256 seals.',
    },
  ];

  const renderModuleIcon = (mod: (typeof CORE_MODULES)[0]) => {
    const size = 32;
    if (mod.iconFamily === 'MaterialIcons') {
      return <MaterialIcons name={mod.iconName as any} size={size} color={mod.accentColor} />;
    } else if (mod.iconFamily === 'FontAwesome5') {
      return <FontAwesome5 name={mod.iconName as any} size={size} color={mod.accentColor} />;
    }
    return <MaterialCommunityIcons name={mod.iconName as any} size={size} color={mod.accentColor} />;
  };

  return (
    <View style={styles.outerContainer}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Header */}
        <View style={styles.header}>
          <View style={styles.logoRow}>
            <View style={styles.logoCircle}>
              <MaterialCommunityIcons name="leaf" size={24} color="#FFF" />
            </View>
            <View>
              <Text style={styles.logoText}>GramSetu AI</Text>
              <Text style={styles.logoSub}>ಕರ್ನಾಟಕ ರೈತರ ಧ್ವನಿ ಸೇತು</Text>
            </View>
          </View>

          {/* Scheme Notifications Bell */}
          <TouchableOpacity
            style={styles.bellBtn}
            onPress={() => setShowNotifModal(true)}
            activeOpacity={0.8}
          >
            <Ionicons name="notifications-outline" size={26} color="#1E293B" />
            {unreadCount > 0 && (
              <View style={styles.notifBadge}>
                <Text style={styles.notifBadgeText}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* 3-Language Switcher Toolbar */}
        <View style={styles.languageBar}>
          <View style={styles.languageBarLeft}>
            <Ionicons name="language" size={18} color="#059669" />
            <Text style={styles.languageBarLabel}>ಭಾಷೆ / भाषा / Lang:</Text>
          </View>
          <View style={styles.langChipsRow}>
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
        </View>

        {/* Greeting Banner */}
        <View style={styles.greetingCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.greeting}>{t.greeting}</Text>
            <Text style={styles.subGreeting}>{t.subGreeting}</Text>
          </View>
          <TouchableOpacity
            style={styles.globalSpeakerBtn}
            onPress={() =>
              speakText(`${t.greeting}. ${t.subGreeting}`, 'home-greeting')
            }
          >
            <Ionicons
              name={playingModuleId === 'home-greeting' ? 'volume-high' : 'volume-medium-outline'}
              size={24}
              color="#059669"
            />
          </TouchableOpacity>
        </View>

        {/* "How to Use Gram-Setu" Interactive Onboarding Video / Audio Guide Banner */}
        <TouchableOpacity
          style={styles.walkthroughBanner}
          onPress={() => setShowOnboarding(true)}
          activeOpacity={0.88}
        >
          <View style={styles.walkthroughPlayCircle}>
            <Ionicons name="play" size={26} color="#FFFFFF" style={{ marginLeft: 3 }} />
          </View>
          <View style={styles.walkthroughTextContainer}>
            <View style={styles.walkthroughBadgeRow}>
              <View style={styles.pulsingRedDot} />
              <Text style={styles.walkthroughBadgeText}>
                {lang === 'kn-IN' ? 'ಆಡಿಯೋ-ವೀಡಿಯೋ ಮಾರ್ಗದರ್ಶಿ' : lang === 'hi-IN' ? 'ऑडियो-वीडियो गाइड' : 'AUDIO-VISUAL WALKTHROUGH'}
              </Text>
            </View>
            <Text style={styles.walkthroughTitle}>{t.walkthroughTitle}</Text>
            <Text style={styles.walkthroughSub}>{t.walkthroughSub}</Text>
          </View>
          <Ionicons name="chevron-forward" size={22} color="#059669" />
        </TouchableOpacity>

        {/* Full Video Tutorial & Mentor Walkthrough Banner */}
        <TouchableOpacity
          style={styles.videoTutorialBanner}
          onPress={() => setShowVideoModal(true)}
          activeOpacity={0.88}
        >
          <View style={styles.videoPlayCircle}>
            <Ionicons name="videocam" size={24} color="#FFFFFF" />
          </View>
          <View style={styles.walkthroughTextContainer}>
            <View style={styles.videoBadgeRow}>
              <View style={styles.pulsingBlueDot} />
              <Text style={styles.videoBadgeText}>
                {lang === 'kn-IN' ? 'ವೀಡಿಯೋ ಟ್ಯುಟೋರಿಯಲ್ ಗೈಡ್' : lang === 'hi-IN' ? 'वीडियो ट्यूटोरियल गाइड' : 'VIDEO TUTORIAL GUIDE'}
              </Text>
            </View>
            <Text style={styles.videoTitle}>
              {lang === 'kn-IN' ? 'ಗ್ರಾಮಸೇತು AI ವೀಡಿಯೋ ಮಾರ್ಗದರ್ಶಿ' : lang === 'hi-IN' ? 'ग्रामसेतु AI वीडियो ट्यूटोरियल' : 'GramSetu AI Video Tutorial'}
            </Text>
            <Text style={styles.videoSub}>
              {lang === 'kn-IN' ? 'ಸಂಪೂರ್ಣ ವೀಡಿಯೋ ನೋಡಿ ಮತ್ತು ಮೆಂಟರ್ ಪ್ರಸ್ತುತಿ ವಿವರ' : lang === 'hi-IN' ? 'संपूर्ण वॉकथ्रू वीडियो और मेंटर गाइड देखें' : 'Watch full walkthrough video & mentor guide'}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={22} color="#2563EB" />
        </TouchableOpacity>

        {/* Weather Card */}
        <TouchableOpacity
          style={styles.weatherCard}
          onPress={() => router.push('/weather')}
          activeOpacity={0.88}
        >
          <View style={styles.weatherLeft}>
            <Text style={styles.weatherTitle}>{t.weatherTitle}</Text>
            <Text style={styles.weatherLocation}>{t.weatherLoc}</Text>
            <View style={styles.weatherLiveBadge}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>
                {lang === 'kn-IN' ? 'ಲೈವ್ ಹವಾಮಾನ' : lang === 'hi-IN' ? 'लाइव मौसम' : 'Live Forecast'}
              </Text>
            </View>
          </View>
          <View style={styles.weatherRight}>
            {liveWeather.temp !== '--' ? (
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={{ fontSize: 32, fontWeight: '800', color: '#1E293B' }}>
                  {liveWeather.temp}
                </Text>
                <Text style={{ fontSize: 13, color: '#64748B', fontWeight: '600' }}>
                  {liveWeather.condition}
                </Text>
              </View>
            ) : (
              <Ionicons name="sunny" size={50} color="#FBBF24" />
            )}
          </View>
        </TouchableOpacity>

        {/* 8 Core Agricultural Modules Section */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionHeading}>{t.modulesHeader}</Text>
        </View>

        <View style={styles.modulesGrid}>
          {CORE_MODULES.map((mod) => {
            const isSpeakingThis = playingModuleId === mod.id;
            return (
              <View key={mod.id} style={[styles.moduleCardWrapper, { width: cardWrapperWidth }]}>
                <TouchableOpacity
                  style={[
                    styles.moduleCard,
                    isSpeakingThis && { borderColor: mod.accentColor, borderWidth: 2 },
                  ]}
                  onPress={() => router.push(mod.route as any)}
                  activeOpacity={0.85}
                >
                  {/* Top Bar with Badge & Audio Button */}
                  <View style={styles.moduleCardTop}>
                    <View style={[styles.moduleBadge, { backgroundColor: mod.bgColor }]}>
                      <Text style={[styles.moduleBadgeText, { color: mod.accentColor }]}>
                        {mod.badge}
                      </Text>
                    </View>

                    {/* Speaker Read-Out Button for Illiterate Farmers */}
                    <TouchableOpacity
                      style={[
                        styles.moduleSpeakerBtn,
                        isSpeakingThis && { backgroundColor: mod.accentColor },
                      ]}
                      onPress={() => speakText(mod.spokenIntro, mod.id)}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <Ionicons
                        name={isSpeakingThis ? 'volume-high' : 'volume-medium-outline'}
                        size={18}
                        color={isSpeakingThis ? '#FFFFFF' : '#64748B'}
                      />
                    </TouchableOpacity>
                  </View>

                  {/* Large Icon Container */}
                  <View style={[styles.moduleIconContainer, { backgroundColor: mod.bgColor }]}>
                    {renderModuleIcon(mod)}
                  </View>

                  {/* Title & Subtitle */}
                  <Text style={styles.moduleTitle} numberOfLines={1}>
                    {mod.title}
                  </Text>
                  <Text style={styles.moduleSubtitle} numberOfLines={2}>
                    {mod.subtitle}
                  </Text>
                </TouchableOpacity>
              </View>
            );
          })}
        </View>

        {/* Secondary Quick Links */}
        <View style={styles.quickLinksRow}>
          <TouchableOpacity
            style={styles.quickLinkBtn}
            onPress={() => router.push('/prices')}
            activeOpacity={0.8}
          >
            <MaterialCommunityIcons name="store" size={20} color="#059669" />
            <Text style={styles.quickLinkText}>
              {lang === 'kn-IN' ? 'ಮಂಡಿ ಬೆಲೆಗಳು' : lang === 'hi-IN' ? 'मंडी भाव' : 'Mandi Rates'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickLinkBtn}
            onPress={() => router.push('/kisan')}
            activeOpacity={0.8}
          >
            <MaterialCommunityIcons name="card-account-details-outline" size={20} color="#9333EA" />
            <Text style={styles.quickLinkText}>
              {lang === 'kn-IN' ? 'ಕಿಸಾನ್ ಕಾರ್ಡ್' : lang === 'hi-IN' ? 'किसान कार्ड' : 'Kisan Card'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 90 }} />
      </ScrollView>

      {/* Persistent Floating AI Voice Assistant Shortcut */}
      <TouchableOpacity
        style={styles.floatingAssistantBtn}
        onPress={() => router.push('/swar')}
        activeOpacity={0.85}
      >
        <MaterialCommunityIcons name="microphone" size={28} color="#FFFFFF" />
        <View style={styles.floatingBadge}>
          <Text style={styles.floatingBadgeText}>
            {lang === 'kn-IN' ? 'AI ಧ್ವನಿ' : lang === 'hi-IN' ? 'AI आवाज़' : 'AI Voice'}
          </Text>
        </View>
      </TouchableOpacity>

      {/* Onboarding Interactive Audio-Visual Walkthrough Modal */}
      <OnboardingModal
        visible={showOnboarding}
        onClose={() => setShowOnboarding(false)}
        farmerPhone={farmerPhone}
      />

      {/* Video Tutorial Guide Modal */}
      <Modal
        visible={showVideoModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowVideoModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.videoModalContent, { maxWidth: isDesktop ? 800 : '95%' }]}>
            <View style={styles.videoModalHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={styles.videoHeaderIconWrap}>
                  <Ionicons name="videocam" size={22} color="#FFFFFF" />
                </View>
                <View>
                  <Text style={styles.videoModalTitle}>
                    {lang === 'kn-IN' ? 'ಗ್ರಾಮಸೇತು AI ವೀಡಿಯೋ ಟ್ಯುಟೋರಿಯಲ್' : lang === 'hi-IN' ? 'ग्रामसेतु AI वीडियो ट्यूटोरियल' : 'GramSetu AI Video Tutorial'}
                  </Text>
                  <Text style={styles.videoModalSubtitle}>
                    {lang === 'kn-IN' ? 'ಅಧಿಕೃತ ಮೆಂಟರ್ ಗೈಡ್ (1080p AI ಧ್ವನಿ)' : lang === 'hi-IN' ? 'आधिकारिक मेंटर वॉकथ्रू (1080p AI वॉइस)' : 'Official 1080p Mentor Walkthrough (AI Narrated)'}
                  </Text>
                </View>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                {/* Language Switcher Buttons inside Video Modal */}
                <View style={{ flexDirection: 'row', backgroundColor: '#F1F5F9', borderRadius: 8, padding: 2 }}>
                  <TouchableOpacity
                    onPress={() => setVideoLang('kn')}
                    style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, backgroundColor: videoLang === 'kn' ? '#059669' : 'transparent' }}
                  >
                    <Text style={{ fontSize: 11, fontWeight: '700', color: videoLang === 'kn' ? '#FFF' : '#475569' }}>ಕನ್ನಡ</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => setVideoLang('hi')}
                    style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, backgroundColor: videoLang === 'hi' ? '#059669' : 'transparent' }}
                  >
                    <Text style={{ fontSize: 11, fontWeight: '700', color: videoLang === 'hi' ? '#FFF' : '#475569' }}>हिंदी</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => setVideoLang('en')}
                    style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, backgroundColor: videoLang === 'en' ? '#059669' : 'transparent' }}
                  >
                    <Text style={{ fontSize: 11, fontWeight: '700', color: videoLang === 'en' ? '#FFF' : '#475569' }}>English</Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  onPress={() => setShowVideoModal(false)}
                  style={styles.videoModalCloseBtn}
                >
                  <Ionicons name="close" size={24} color="#64748B" />
                </TouchableOpacity>
              </View>
            </View>

            <ScrollView style={{ maxHeight: 520 }} contentContainerStyle={{ paddingBottom: 20 }}>
              {Platform.OS === 'web' ? (
                <View style={{ width: '100%', alignItems: 'center', marginVertical: 12 }}>
                  {React.createElement('video', {
                    key: videoLang,
                    src: `http://localhost:8000/tutorials/gramsetu_${videoLang === 'kn' ? 'kannada' : videoLang === 'hi' ? 'hindi' : 'english'}.mp4`,
                    controls: true,
                    autoPlay: true,
                    playsInline: true,
                    style: {
                      width: '100%',
                      maxWidth: 720,
                      height: 'auto',
                      borderRadius: 14,
                      backgroundColor: '#0F172A',
                      maxHeight: 380,
                    },
                  })}
                </View>
              ) : (
                <View style={{ padding: 20, alignItems: 'center', backgroundColor: '#F1F5F9', borderRadius: 12, marginVertical: 10 }}>
                  <Text style={{ fontSize: 14, color: '#334155', fontWeight: '600', textAlign: 'center' }}>
                    {lang === 'kn-IN' ? 'ವೀಡಿಯೋವನ್ನು ಬ್ರೌಸರ್‌ನಲ್ಲಿ ವೀಕ್ಷಿಸಲು ಕೆಳಗಿನ ಬಟನ್ ಒತ್ತಿ' : 'Tap below to watch or open the interactive guide'}
                  </Text>
                </View>
              )}

              {/* Action Buttons Row */}
              <View style={styles.videoActionRow}>
                <TouchableOpacity
                  style={[styles.videoActionBtn, { backgroundColor: '#15803D' }]}
                  onPress={() => {
                    if (Platform.OS === 'web' && typeof window !== 'undefined') {
                      const targetLangParam = videoLang || (lang === 'kn-IN' ? 'kn' : lang === 'hi-IN' ? 'hi' : 'en');
                      window.open(`/tutorial_player.html?lang=${targetLangParam}`, '_blank');
                    }
                  }}
                >
                  <Ionicons name="play-circle" size={18} color="#FFFFFF" />
                  <Text style={styles.videoActionBtnText}>
                    {lang === 'kn-IN' ? '1080p ಫುಲ್ ಪ್ಲೇಯರ್ ತೆರೆಯಿರಿ' : lang === 'hi-IN' ? '1080p फुल प्लेयर खोलें' : 'Open 1080p Full Player'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.videoActionBtn, { backgroundColor: '#2563EB' }]}
                  onPress={() => {
                    if (Platform.OS === 'web' && typeof window !== 'undefined') {
                      window.open(`http://localhost:8000/tutorials/gramsetu_${videoLang === 'kn' ? 'kannada' : videoLang === 'hi' ? 'hindi' : 'english'}.mp4`, '_blank');
                    }
                  }}
                >
                  <Ionicons name="download-outline" size={18} color="#FFFFFF" />
                  <Text style={styles.videoActionBtnText}>
                    {lang === 'kn-IN' ? 'ವೀಡಿಯೋ ಡೌನ್‌ಲೋಡ್ (MP4)' : lang === 'hi-IN' ? 'वीडियो डाउनलोड करें' : 'Download MP4 Video'}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Quick Chapter Timestamps (All 12 Chapters) */}
              <View style={styles.videoChapterBox}>
                <Text style={styles.videoChapterHeading}>
                  {lang === 'kn-IN' ? 'ವೀಡಿಯೋ ಅಧ್ಯಾಯಗಳು (12 ಮುಖ್ಯಾಂಶಗಳು):' : lang === 'hi-IN' ? 'वीडियो अध्याय (12 मुख्य भाग):' : 'Tutorial Chapters (12 Modules):'}
                </Text>

                <View style={styles.videoChapterItem}>
                  <Text style={styles.chapterBadge}>00:03</Text>
                  <Text style={styles.chapterText}>{lang === 'kn-IN' ? '1. ಗ್ರಾಮಸೇತು AI ಮುಖಪುಟ & ಹವಾಮಾನ' : '1. Welcome to GramSetu AI & Weather'}</Text>
                </View>
                <View style={styles.videoChapterItem}>
                  <Text style={styles.chapterBadge}>{videoLang === 'kn' ? '00:23' : videoLang === 'hi' ? '00:25' : '00:26'}</Text>
                  <Text style={styles.chapterText}>{lang === 'kn-IN' ? '2. ಆಡಿಯೋ-ವೀಡಿಯೋ ಮಾರ್ಗದರ್ಶಿ' : '2. Audio-Visual Walkthrough'}</Text>
                </View>
                <View style={styles.videoChapterItem}>
                  <Text style={styles.chapterBadge}>{videoLang === 'kn' ? '00:38' : videoLang === 'hi' ? '00:43' : '00:45'}</Text>
                  <Text style={styles.chapterText}>{lang === 'kn-IN' ? '3. ಸ್ವರ ಸೇತು - AI ಧ್ವನಿ ಸಹಾಯಕ' : '3. Swar Setu - Voice AI Assistant'}</Text>
                </View>
                <View style={styles.videoChapterItem}>
                  <Text style={styles.chapterBadge}>{videoLang === 'kn' ? '00:54' : videoLang === 'hi' ? '01:02' : '01:07'}</Text>
                  <Text style={styles.chapterText}>{lang === 'kn-IN' ? '4. ಸರ್ಕಾರ ಸೇತು - ಸಬ್ಸಿಡಿ & ಯೋಜನೆಗಳು' : '4. Sarkar Setu - Schemes & Subsidies'}</Text>
                </View>
                <View style={styles.videoChapterItem}>
                  <Text style={styles.chapterBadge}>{videoLang === 'kn' ? '01:12' : videoLang === 'hi' ? '01:22' : '01:30'}</Text>
                  <Text style={styles.chapterText}>{lang === 'kn-IN' ? '5. ದೃಷ್ಟಿ AI - ಬೆಳೆ ಗುಣಮಟ್ಟ ಗ್ರೇಡಿಂಗ್' : '5. Drishti AI - Crop Quality Grading'}</Text>
                </View>
                <View style={styles.videoChapterItem}>
                  <Text style={styles.chapterBadge}>{videoLang === 'kn' ? '01:28' : videoLang === 'hi' ? '01:42' : '01:53'}</Text>
                  <Text style={styles.chapterText}>{lang === 'kn-IN' ? '6. ಭವಿಷ್ಯ ಸೇತು - 15 ದಿನಗಳ ಮಂಡಿ ಮುನ್ಸೂಚನೆ' : '6. Bhavishya Setu - 15-Day Price Forecast'}</Text>
                </View>
                <View style={styles.videoChapterItem}>
                  <Text style={styles.chapterBadge}>{videoLang === 'kn' ? '01:44' : videoLang === 'hi' ? '02:00' : '02:15'}</Text>
                  <Text style={styles.chapterText}>{lang === 'kn-IN' ? '7. ಕೊಯ್ಲು ರಕ್ಷಣೆ AI - ನಿರ್ಧಾರ ಎಂಜಿನ್' : '7. Harvest Rescue AI - Decision Engine'}</Text>
                </View>
                <View style={styles.videoChapterItem}>
                  <Text style={styles.chapterBadge}>{videoLang === 'kn' ? '01:59' : videoLang === 'hi' ? '02:18' : '02:37'}</Text>
                  <Text style={styles.chapterText}>{lang === 'kn-IN' ? '8. ಸ್ಟೋರೇಜ್ ಕನೆಕ್ಟ್ - ಕೋಲ್ಡ್ ಸ್ಟೋರೇಜ್' : '8. Storage Connect - Cold Chain'}</Text>
                </View>
                <View style={styles.videoChapterItem}>
                  <Text style={styles.chapterBadge}>{videoLang === 'kn' ? '02:15' : videoLang === 'hi' ? '02:35' : '02:58'}</Text>
                  <Text style={styles.chapterText}>{lang === 'kn-IN' ? '9. ಟ್ರಾನ್ಸ್‌ಪೋರ್ಟ್ ಕನೆಕ್ಟ್ - ಸರಕು ಸಾರಿಗೆ & ಪೂಲಿಂಗ್' : '9. Transport Connect - Farm Freight'}</Text>
                </View>
                <View style={styles.videoChapterItem}>
                  <Text style={styles.chapterBadge}>{videoLang === 'kn' ? '02:31' : videoLang === 'hi' ? '02:53' : '03:20'}</Text>
                  <Text style={styles.chapterText}>{lang === 'kn-IN' ? '10. ಹಸಿರು ಮಂಡಿ - 0% ಕಮಿಷನ್ ನೇರ ಮಾರುಕಟ್ಟೆ' : '10. Green Mandi - Direct Fair Trade'}</Text>
                </View>
                <View style={styles.videoChapterItem}>
                  <Text style={styles.chapterBadge}>{videoLang === 'kn' ? '02:46' : videoLang === 'hi' ? '03:10' : '03:41'}</Text>
                  <Text style={styles.chapterText}>{lang === 'kn-IN' ? '11. ಸತ್ಯ ಲೆಡ್ಜರ್ & ಡಿಜಿಟಲ್ ಕಿಸಾನ್ ಕಾರ್ಡ್' : '11. Satya Ledger & Kisan Card (Sec 65B)'}</Text>
                </View>
                <View style={styles.videoChapterItem}>
                  <Text style={styles.chapterBadge}>{videoLang === 'kn' ? '03:04' : videoLang === 'hi' ? '03:31' : '04:06'}</Text>
                  <Text style={styles.chapterText}>{lang === 'kn-IN' ? '12. ಮುಕ್ತಾಯ & ರೈತ ಸಶಕ್ತೀಕರಣ' : '12. Conclusion & Farmer Empowerment'}</Text>
                </View>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Scheme Notifications Modal */}
      <Modal
        visible={showNotifModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => {
          Speech.stop();
          setShowNotifModal(false);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.notifModalContainer}>
            <View style={styles.notifModalHeader}>
              <View style={styles.notifHeaderTitleRow}>
                <Ionicons name="notifications" size={22} color="#059669" />
                <Text style={styles.notifModalTitle}>{t.notifModalTitle}</Text>
              </View>
              <TouchableOpacity
                onPress={() => {
                  Speech.stop();
                  setShowNotifModal(false);
                }}
                style={styles.modalCloseBtn}
              >
                <Ionicons name="close" size={22} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.notifList} showsVerticalScrollIndicator={false}>
              {notifications.length === 0 ? (
                <View style={styles.emptyNotifBox}>
                  <Ionicons name="notifications-off-outline" size={48} color="#CBD5E1" />
                  <Text style={styles.emptyNotifText}>{t.noNotifs}</Text>
                </View>
              ) : (
                notifications.map((n) => {
                  const isSpeakingThis = playingNotifId === n.id;
                  return (
                    <View
                      key={n.id}
                      style={[
                        styles.notifCard,
                        n.is_read === 0 && styles.notifCardUnread,
                      ]}
                    >
                      <View style={styles.notifCardTop}>
                        <View style={styles.notifDeptBadge}>
                          <Text style={styles.notifDeptText}>{n.department}</Text>
                        </View>
                        <Text style={styles.notifDateText}>{n.published_at.slice(0, 10)}</Text>
                      </View>

                      <Text style={styles.notifCardTitle}>{n.title}</Text>
                      <Text style={styles.notifCardDesc}>{n.description}</Text>

                      <View style={styles.notifActionRow}>
                        {/* Audio Read-out Button */}
                        <TouchableOpacity
                          style={[
                            styles.notifSpeakBtn,
                            isSpeakingThis && { backgroundColor: '#059669' },
                          ]}
                          onPress={() => speakText(n.speech_text, n.id, true)}
                        >
                          <Ionicons
                            name={isSpeakingThis ? 'volume-high' : 'volume-medium-outline'}
                            size={18}
                            color={isSpeakingThis ? '#FFFFFF' : '#059669'}
                          />
                          <Text
                            style={[
                              styles.notifSpeakBtnText,
                              isSpeakingThis && { color: '#FFFFFF' },
                            ]}
                          >
                            {lang === 'kn-IN' ? 'ಆಲಿಸಿ' : lang === 'hi-IN' ? 'सुनें' : 'Listen'}
                          </Text>
                        </TouchableOpacity>

                        {/* Mark Read or View in Sarkar Setu */}
                        <View style={styles.notifRightButtons}>
                          {n.is_read === 0 && (
                            <TouchableOpacity
                              style={styles.markReadBtn}
                              onPress={() => markNotificationAsRead(n.id)}
                            >
                              <Text style={styles.markReadBtnText}>{t.markRead}</Text>
                            </TouchableOpacity>
                          )}
                          <TouchableOpacity
                            style={styles.viewSchemeBtn}
                            onPress={() => {
                              Speech.stop();
                              setShowNotifModal(false);
                              router.push('/schemes');
                            }}
                          >
                            <Text style={styles.viewSchemeBtnText}>{t.viewSchemes}</Text>
                            <Ionicons name="arrow-forward" size={14} color="#FFFFFF" />
                          </TouchableOpacity>
                        </View>
                      </View>
                    </View>
                  );
                })
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  outerContainer: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    width: '100%',
  },
  container: {
    flex: 1,
    width: '100%',
    backgroundColor: '#F8FAFC',
  },
  content: {
    width: '100%',
    maxWidth: 1240,
    alignSelf: 'center',
    padding: 16,
    paddingTop: Platform.OS === 'ios' ? 54 : 38,
    paddingBottom: 30,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#059669',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#059669',
    shadowOpacity: 0.3,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
  logoText: {
    fontSize: 22,
    fontWeight: '900',
    color: '#059669',
    letterSpacing: 0.3,
  },
  logoSub: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
    marginTop: -2,
  },
  bellBtn: {
    position: 'relative',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  notifBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#EF4444',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  notifBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  languageBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  languageBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  languageBarLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
  },
  langChipsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  langChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  langChipActive: {
    backgroundColor: '#059669',
    borderColor: '#059669',
  },
  langChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  langChipTextActive: {
    color: '#FFFFFF',
  },
  greetingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  greeting: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 2,
  },
  subGreeting: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 18,
  },
  globalSpeakerBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#ECFDF5',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  walkthroughBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    borderRadius: 18,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: '#6EE7B7',
    elevation: 3,
    shadowColor: '#059669',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  walkthroughPlayCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#059669',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  walkthroughTextContainer: {
    flex: 1,
    paddingRight: 6,
  },
  walkthroughBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 2,
  },
  pulsingRedDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#EF4444',
  },
  walkthroughBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#047857',
    letterSpacing: 0.5,
  },
  walkthroughTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#064E3B',
    marginBottom: 1,
  },
  walkthroughSub: {
    fontSize: 11,
    color: '#047857',
    lineHeight: 15,
  },
  weatherCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    marginBottom: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  weatherLeft: {
    flex: 1,
  },
  weatherTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  weatherLocation: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  weatherLiveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#2563EB',
    marginRight: 5,
  },
  liveText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#1D4ED8',
    textTransform: 'uppercase',
  },
  weatherRight: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#FFFBEB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1E293B',
  },
  modulesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  moduleCardWrapper: {
    width: '48.5%',
    marginBottom: 12,
  },
  moduleCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  moduleCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  moduleBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  moduleBadgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  moduleSpeakerBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  moduleIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    alignSelf: 'flex-start',
  },
  moduleTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 3,
  },
  moduleSubtitle: {
    fontSize: 11,
    color: '#64748B',
    lineHeight: 15,
  },
  quickLinksRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 6,
  },
  quickLinkBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 8,
  },
  quickLinkText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
  },
  floatingAssistantBtn: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#059669',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#059669',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    zIndex: 999,
  },
  floatingBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#047857',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  floatingBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  notifModalContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '80%',
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
  notifModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: 12,
  },
  notifHeaderTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  notifModalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0F172A',
  },
  modalCloseBtn: {
    padding: 6,
  },
  notifList: {
    marginBottom: 16,
  },
  emptyNotifBox: {
    paddingVertical: 40,
    alignItems: 'center',
    gap: 12,
  },
  emptyNotifText: {
    fontSize: 14,
    color: '#94A3B8',
  },
  notifCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    marginBottom: 12,
  },
  notifCardUnread: {
    borderColor: '#86EFAC',
    backgroundColor: '#F0FDF4',
  },
  notifCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  notifDeptBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  notifDeptText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#1D4ED8',
  },
  notifDateText: {
    fontSize: 11,
    color: '#94A3B8',
  },
  notifCardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 4,
  },
  notifCardDesc: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 18,
    marginBottom: 12,
  },
  notifActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  notifSpeakBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: '#ECFDF5',
    gap: 4,
  },
  notifSpeakBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#059669',
  },
  notifRightButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  markReadBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
  },
  markReadBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
  },
  viewSchemeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#059669',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
  },
  viewSchemeBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  videoTutorialBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderRadius: 18,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: '#93C5FD',
    elevation: 3,
    shadowColor: '#2563EB',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  videoPlayCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#2563EB',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  videoBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 2,
  },
  pulsingBlueDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#3B82F6',
  },
  videoBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#1D4ED8',
    letterSpacing: 0.5,
  },
  videoTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1E3A8A',
    marginBottom: 1,
  },
  videoSub: {
    fontSize: 11,
    color: '#3B82F6',
    fontWeight: '600',
    lineHeight: 14,
  },
  videoModalContent: {
    width: '95%',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    alignSelf: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 6 },
    elevation: 10,
  },
  videoModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    marginBottom: 10,
  },
  videoHeaderIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#2563EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoModalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1E293B',
  },
  videoModalSubtitle: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  videoModalCloseBtn: {
    padding: 6,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
  },
  videoActionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'center',
    marginVertical: 12,
  },
  videoActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  videoActionBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  videoChapterBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginTop: 6,
  },
  videoChapterHeading: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 8,
  },
  videoChapterItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 4,
  },
  chapterBadge: {
    fontSize: 11,
    fontWeight: '700',
    fontFamily: 'monospace',
    color: '#2563EB',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  chapterText: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '600',
    flex: 1,
  },
});
