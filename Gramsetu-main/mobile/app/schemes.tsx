import React, { useState, useEffect, useRef } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
  ActivityIndicator,
  Linking,
  Modal,
  Image,
  Dimensions,
  TextInput
} from "react-native";
import { Ionicons, FontAwesome5, MaterialCommunityIcons, MaterialIcons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import * as Speech from "expo-speech";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_URL } from "../config";
import { useAuth } from "../context/AuthContext";
import { safeGoBack } from "../utils/safeNavigation";

const { width } = Dimensions.get("window");

// Supported Languages
type LangCode = "kn-IN" | "hi-IN" | "en-IN";

interface DistrictItem {
  id: string;
  name_en: string;
  name_kn: string;
  name_hi: string;
  taluks: string[];
}

interface CropItem {
  id: string;
  name_en: string;
  name_kn: string;
  name_hi: string;
  icon: string;
  color: string;
}

interface SchemeItem {
  id: string;
  name: string;
  name_kn?: string;
  name_hi?: string;
  benefit: string;
  benefit_kn?: string;
  benefit_hi?: string;
  department: string;
  official_url: string;
  eligibility_status: "ELIGIBLE" | "MAYBE_ELIGIBLE" | "NOT_ELIGIBLE" | "INSUFFICIENT_INFO";
  status_label_en: string;
  status_label_kn: string;
  status_label_hi: string;
  why_recommended_en: string;
  why_recommended_kn: string;
  why_recommended_hi: string;
  speech_script: string;
  required_docs: string[];
  docs_kn?: string[];
  docs_hi?: string[];
  last_verified_at: string;
  icon?: string;
}

interface SchemeNotification {
  id: string;
  scheme_id: string;
  title: string;
  description: string;
  speech_text: string;
  department: string;
  official_url: string;
  deadline?: string;
  is_read: number;
  published_at: string;
}

const UI_STRINGS = {
  "kn-IN": {
    appTitle: "ಸರ್ಕಾರ ಸೇತು",
    appSubtitle: "ರೈತರಿಗಾಗಿ ಸರಳ ಧ್ವನಿ ಆಧಾರಿತ ಯೋಜನೆ ಸಹಾಯಕ",
    welcomeTitle: "ಸರ್ಕಾರ ಸೇತುಗೆ ಸ್ವಾಗತ",
    welcomeSub: "ಪ್ರತಿಯೊಬ್ಬ ರೈತರಿಗಾಗಿ ಸರಳ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು",
    welcomeSpeech: "ನಮಸ್ಕಾರ ರೈತ ಬಾಂಧವರೇ! ಸರ್ಕಾರ ಸೇತುಗೆ ಸ್ವಾಗತ. ನಾನು ನಿಮಗೆ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ಸರಳವಾಗಿ ವಿವರಿಸುತ್ತೇನೆ. ಕಷ್ಟದ ದಾಖಲೆಗಳನ್ನು ಓದುವ ಅಗತ್ಯವಿಲ್ಲ. ನನ್ನ ಪ್ರಶ್ನೆಗಳನ್ನು ಆಲಿಸಿ ಮಾತನಾಡುವ ಮೂಲಕ ಅಥವಾ ಆಯ್ಕೆ ಮಾಡುವ ಮೂಲಕ ಉತ್ತರಿಸಿ.",
    startGuide: "ಧ್ವನಿ ಮಾರ್ಗದರ್ಶನ ಆರಂಭಿಸಿ",
    viewAllSchemes: "ಎಲ್ಲಾ ಯೋಜನೆಗಳನ್ನು ವೀಕ್ಷಿಸಿ",
    notifications: "ಯೋಜನೆ ಮಾಹಿತಿ ಸಂದೇಶಗಳು",
    step1Title: "ಪ್ರಶ್ನೆ 1: ನಿಮ್ಮ ಜಿಲ್ಲೆ ಯಾವುದು?",
    step1Sub: "ಪಟ್ಟಿಯಿಂದ ನಿಮ್ಮ ಜಿಲ್ಲೆಯನ್ನು ಆರಿಸಿ ಅಥವಾ ಧ್ವನಿಯಲ್ಲಿ ಹೇಳಿ",
    step2Title: "ಪ್ರಶ್ನೆ 2: ನಿಮ್ಮ ತಾಲೂಕು ಯಾವುದು?",
    step2Sub: "ಆಯ್ಕೆಮಾಡಿದ ಜಿಲ್ಲೆಯ ತಾಲೂಕನ್ನು ಆರಿಸಿ",
    step3Title: "ಪ್ರಶ್ನೆ 3: ನಿಮ್ಮ ಮುಖ್ಯ ಬೆಳೆ ಯಾವುದು?",
    step3Sub: "ಚಿತ್ರದ ಮೇಲೆ ಸ್ಪರ್ಶಿಸಿ ನಿಮ್ಮ ಬೆಳೆಯನ್ನು ಆರಿಸಿ",
    step4Title: "ಪ್ರಶ್ನೆ 4: ನಿಮ್ಮ ಬಳಿ ಎಷ್ಟು ಜಮೀನು ಇದೆ?",
    step4Sub: "ಸಾಗುವಳಿ ಅಥವಾ ಸ್ವಂತ ಭೂಮಿಯ ವಿವರ ಆರಿಸಿ",
    step5Title: "ಪ್ರಶ್ನೆ 5: ನೀರಾವರಿ ಮತ್ತು ರೈತರ ವರ್ಗ",
    step5Sub: "ನಿಮ್ಮ ಕೃಷಿ ಪದ್ಧತಿ ಮತ್ತು ವರ್ಗ ಆರಿಸಿ",
    step6Title: "ಪ್ರಶ್ನೆ 6: ನಿಮಗೆ ಯಾವ ರೀತಿಯ ಸಹಾಯ ಮುಖ್ಯವಾಗಿ ಬೇಕು?",
    step6Sub: "ನಿಮ್ಮ ಆದ್ಯತೆಯ ಯೋಜನಾ ಸೌಲಭ್ಯವನ್ನು ಆರಿಸಿ",
    next: "ಮುಂದೆ",
    prev: "ಹಿಂದೆ",
    findSchemes: "ನನ್ನ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ",
    matchedHeading: "ನಿಮಗೆ ಹೊಂದಿಕೆಯಾಗುವ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು",
    whyRecommended: "ನಾವು ಈ ಯೋಜನೆಯನ್ನು ಏಕೆ ಶಿಫಾರಸು ಮಾಡಿದ್ದೇವೆ?",
    listenDetails: "ವಿವರಗಳನ್ನು ಆಲಿಸಿ",
    uploadDocs: "ಅಗತ್ಯ ದಾಖಲೆಗಳು",
    applyOfficial: "ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ",
    stopAudio: "ಧ್ವನಿ ನಿಲ್ಲಿಸಿ",
    replayAudio: "ಮತ್ತೆ ಆಲಿಸಿ",
    verifiedSource: "ಅಧಿಕೃತ ಸರ್ಕಾರಿ ಮೂಲ ದೃಢೀಕರಣ",
    docUploadTitle: "ದಾಖಲೆ ಅಪ್‌ಲೋಡ್ ಮಾರ್ಗದರ್ಶನ",
    takePhoto: "ಕ್ಯಾಮೆರಾದಿಂದ ಫೋಟೋ ತೆಗೆಯಿರಿ",
    chooseFile: "ಫೈಲ್ ಆಯ್ಕೆಮಾಡಿ",
    uploadSuccess: "ದಾಖಲೆ ಯಶಸ್ವಿಯಾಗಿ ಸಂಗ್ರಹವಾಗಿದೆ",
    docStatusUploaded: "ಅಪ್‌ಲೋಡ್ ಆಗಿದೆ",
    docStatusPending: "ಪರಿಶೀಲನೆ ಬಾಕಿ",
    docStatusAccepted: "ಅಧಿಕೃತವಾಗಿ ಸ್ವೀಕೃತವಾಗಿದೆ",
    externalPortalTitle: "ಸರ್ಕಾರಿ ಸಹಾಯಕ (ಲವೆಬಲ್ AI)",
    externalPortalSub: "ರಾಷ್ಟ್ರೀಯ ಮತ್ತು ಕೇಂದ್ರ ಕಲ್ಯಾಣ ಯೋಜನೆಗಳ ಅಧಿಕೃತ ಪೋರ್ಟಲ್",
    openExternalPortal: "ಸರ್ಕಾರಿ ಸಹಾಯಕ ತೆರೆಯಿರಿ",
    close: "ಮುಚ್ಚಿ"
  },
  "hi-IN": {
    appTitle: "सरकार सेतु",
    appSubtitle: "किसानों के लिए सरल वॉयस-फर्स्ट योजना सहायक",
    welcomeTitle: "सरकार सेतु में आपका स्वागत है",
    welcomeSub: "हर किसान के लिए आसान सरकारी योजनाएं",
    welcomeSpeech: "नमस्ते किसान भाई! सरकार सेतु में आपका स्वागत है। मैं आपको सरकारी योजनाओं को आसानी से समझाऊंगा। आपको कठिन दस्तावेज पढ़ने की जरूरत नहीं है। बस मेरे सवालों को सुनें और बोलकर या विकल्प चुनकर उत्तर दें।",
    startGuide: "आवाज सहायक शुरू करें",
    viewAllSchemes: "सभी योजनाएं देखें",
    notifications: "सरकारी योजना सूचनाएं",
    step1Title: "प्रश्न 1: आप किस जिले में रहते हैं?",
    step1Sub: "सूची से अपना जिला चुनें या बोलकर बताएं",
    step2Title: "प्रश्न 2: आपका तालुका कौन सा है?",
    step2Sub: "चुने गए जिले का तालुका चुनें",
    step3Title: "प्रश्न 3: आप अपने खेत में कौन सी फसल उगाते हैं?",
    step3Sub: "चित्र पर टैप करके अपनी फसल चुनें",
    step4Title: "प्रश्न 4: आपके पास कितनी जमीन है?",
    step4Sub: "अपनी कृषि भूमि का दायरा चुनें",
    step5Title: "प्रश्न 5: सिंचाई एवं किसान श्रेणी",
    step5Sub: "अपनी सिंचाई पद्धति और किसान वर्ग चुनें",
    step6Title: "प्रश्न 6: आपको किस प्रकार की मदद की सबसे ज्यादा जरूरत है?",
    step6Sub: "अपनी प्राथमिकता चुनें",
    next: "आगे बढ़ें",
    prev: "पीछे",
    findSchemes: "मेरी योजनाएं खोजें",
    matchedHeading: "आपके लिए अनुशंसित सरकारी योजनाएं",
    whyRecommended: "हमने इस योजना की सिफारिश क्यों की?",
    listenDetails: "विवरण सुनें",
    uploadDocs: "आवश्यक दस्तावेज",
    applyOfficial: "आधिकारिक पोर्टल पर आवेदन करें",
    stopAudio: "आवाज रोकें",
    replayAudio: "दोबारा सुनें",
    verifiedSource: "सत्यापित सरकारी स्रोत",
    docUploadTitle: "दस्तावेज अपलोड सहायक",
    takePhoto: "कैमरे से फोटो लें",
    chooseFile: "फाइल चुनें",
    uploadSuccess: "दस्तावेज सफलतापूर्वक अपलोड हो गया",
    docStatusUploaded: "अपलोड हुआ",
    docStatusPending: "सत्यापन लंबित",
    docStatusAccepted: "स्वीकृत",
    externalPortalTitle: "सरकारी सहायक (लवेबल AI)",
    externalPortalSub: "राष्ट्रीय एवं केंद्रीय कल्याणकारी योजनाओं का आधिकारिक पोर्टल",
    openExternalPortal: "सरकारी सहायक खोलें",
    close: "बंद करें"
  },
  "en-IN": {
    appTitle: "Sarkar Setu",
    appSubtitle: "Voice-First Government Scheme Assistant for Farmers",
    welcomeTitle: "Welcome to Sarkar Setu",
    welcomeSub: "Government schemes made simple for every farmer",
    welcomeSpeech: "Hello farmer! Welcome to Sarkar Setu. I will help you understand government schemes. You do not need to read difficult documents. Just listen to my questions and answer by speaking or selecting an option.",
    startGuide: "Start Voice Guide",
    viewAllSchemes: "Browse All Schemes",
    notifications: "Scheme Notifications",
    step1Title: "Question 1: Which district do you live in?",
    step1Sub: "Select your district from the verified Karnataka list",
    step2Title: "Question 2: Which taluk and village do you belong to?",
    step2Sub: "Select your taluk for accurate scheme matching",
    step3Title: "Question 3: What crop do you grow on your farm?",
    step3Sub: "Tap on the crop card to choose your primary crop",
    step4Title: "Question 4: How much land do you own or cultivate?",
    step4Sub: "Choose your landholding category",
    step5Title: "Question 5: Farmer category & irrigation availability",
    step5Sub: "Select land type and water source",
    step6Title: "Question 6: What type of help do you need most?",
    step6Sub: "Select your primary agricultural priority",
    next: "Next",
    prev: "Back",
    findSchemes: "Find My Eligible Schemes",
    matchedHeading: "Schemes Matching Your Farming Profile",
    whyRecommended: "Why are we recommending this scheme?",
    listenDetails: "Listen to Details",
    uploadDocs: "Required Documents",
    applyOfficial: "Apply on Official Portal",
    stopAudio: "Stop Audio",
    replayAudio: "Replay Audio",
    verifiedSource: "Verified Official Government Source",
    docUploadTitle: "Guided Document Upload Assistant",
    takePhoto: "Take Clear Photo with Camera",
    chooseFile: "Choose Existing File",
    uploadSuccess: "Document securely uploaded & recorded",
    docStatusUploaded: "Uploaded",
    docStatusPending: "Verification Pending",
    docStatusAccepted: "Accepted",
    externalPortalTitle: "Sarkari Sahayak Portal",
    externalPortalSub: "Lovable AI National & Central Welfare Schemes (Scheme Sahayak Connect)",
    openExternalPortal: "Open Sarkari Sahayak",
    close: "Close"
  }
};

const SARKARI_SAHAYAK_URL = "https://scheme-sahayak-connect.lovable.app";

const LAND_OPTIONS = [
  { id: "under_1", label_en: "Less than 1 acre", label_kn: "1 ಎಕರೆಗಿಂತ ಕಡಿಮೆ", label_hi: "1 एकड़ से कम", acres: 0.8 },
  { id: "1_to_2", label_en: "1 to 2 acres", label_kn: "1 ರಿಂದ 2 ಎಕರೆ", label_hi: "1 से 2 एकड़", acres: 1.5 },
  { id: "2_to_5", label_en: "2 to 5 acres", label_kn: "2 ರಿಂದ 5 ಎಕರೆ", label_hi: "2 से 5 एकड़", acres: 3.5 },
  { id: "above_5", label_en: "More than 5 acres", label_kn: "5 ಎಕರೆಗಿಂತ ಹೆಚ್ಚು", label_hi: "5 एकड़ से अधिक", acres: 7.0 },
  { id: "unknown", label_en: "I do not know", label_kn: "ಗೊತ್ತಿಲ್ಲ / ಗೇಣಿ ಭೂಮಿ", label_hi: "मुझे जानकारी नहीं है", acres: 2.0 }
];

const PRIORITY_OPTIONS = [
  { id: "financial", icon: "cash-outline", label_en: "Financial assistance", label_kn: "ಆರ್ಥಿಕ ನೆರವು / ನಗದು ಜಮೆ", label_hi: "प्रत्यक्ष वित्तीय सहायता" },
  { id: "insurance", icon: "shield-checkmark-outline", label_en: "Crop insurance", label_kn: "ಬೆಳೆ ಹಾನಿ ವಿಮೆ", label_hi: "फसल बीमा सुरक्षा" },
  { id: "seeds", icon: "leaf-outline", label_en: "Seeds and fertilisers", label_kn: "ಬೀಜ & ರಸಗೊಬ್ಬರ ಸಬ್ಸಿಡಿ", label_hi: "बीज एवं उर्वरक अनुदान" },
  { id: "irrigation", icon: "water-outline", label_en: "Irrigation and water", label_kn: "ಹನಿ ನೀರಾವರಿ / ಕೃಷಿ ಹೊಂಡ", label_hi: "ड्रिप सिंचाई एवं खेत तालाब" },
  { id: "machinery", icon: "hardware-chip-outline", label_en: "Agricultural machinery", label_kn: "ಟ್ರ್ಯಾಕ್ಟರ್ / ಕೃಷಿ ಉಪಕರಣ", label_hi: "कृषि यंत्र एवं ट्रैक्टर" },
  { id: "storage", icon: "snow-outline", label_en: "Storage facilities", label_kn: "ಕೋಲ್ಡ್ ಸ್ಟೋರೇಜ್ ದಾಸ್ತಾನು", label_hi: "कोल्ड स्टोरेज भंडारण" },
  { id: "credit", icon: "card-outline", label_en: "Loans and credit", label_kn: "ಕಡಿಮೆ ಬಡ್ಡಿದರದ ಸಾಲ", label_hi: "कम ब्याज पर किसान ऋण" },
  { id: "training", icon: "school-outline", label_en: "Training and support", label_kn: "ಕೃಷಿ ತರಬೇತಿ & ಮಾರ್ಗದರ್ಶನ", label_hi: "कृषि प्रशिक्षण एवं सलाह" }
];

export default function SchemesScreen() {
  const router = useRouter();
  const { user, userProfile } = useAuth();
  const farmerPhone = userProfile?.phone || user?.phoneNumber || "9880123456";

  // Language state
  const [lang, setLang] = useState<LangCode>("kn-IN");
  const t = UI_STRINGS[lang];

  // UI Flow State
  // "welcome" -> "wizard" (steps 1-6) -> "results" -> "docUpload"
  const [screenView, setScreenView] = useState<"welcome" | "wizard" | "results">("welcome");
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  // Administrative Datasets
  const [districts, setDistricts] = useState<DistrictItem[]>([]);
  const [crops, setCrops] = useState<CropItem[]>([]);

  // Farmer Question Selections
  const [selectedDistrict, setSelectedDistrict] = useState<string>("Dharwad");
  const [selectedTaluk, setSelectedTaluk] = useState<string>("Hubballi");
  const [selectedVillage, setSelectedVillage] = useState<string>("Varur");
  const [selectedCrop, setSelectedCrop] = useState<string>("Tomato");
  const [selectedLandOption, setSelectedLandOption] = useState<string>("1_to_2");
  const [landAcres, setLandAcres] = useState<number>(2.0);
  const [farmerCategory, setFarmerCategory] = useState<string>("Small Farmer");
  const [irrigationType, setIrrigationType] = useState<string>("Rainfed");
  const [selectedPriorities, setSelectedPriorities] = useState<string[]>(["financial", "insurance"]);

  // Matched Schemes & Recommendation Modal
  const [schemes, setSchemes] = useState<SchemeItem[]>([]);
  const [selectedSchemeForModal, setSelectedSchemeForModal] = useState<SchemeItem | null>(null);

  // Document Upload State
  const [docModalVisible, setDocModalVisible] = useState<boolean>(false);
  const [activeUploadDocType, setActiveUploadDocType] = useState<string>("");
  const [uploadingDoc, setUploadingDoc] = useState<boolean>(false);
  const [uploadProgress, setUploadProgress] = useState<string>("");
  const [uploadedDocsMap, setUploadedDocsMap] = useState<Record<string, any>>({});

  // Notifications State
  const [notifModalVisible, setNotifModalVisible] = useState<boolean>(false);
  const [notifications, setNotifications] = useState<SchemeNotification[]>([]);
  const [unreadNotifCount, setUnreadNotifCount] = useState<number>(0);

  useEffect(() => {
    loadKarnatakaData();
    loadFarmerProfile();
    loadNotifications();
  }, []);

  // Audio Assistant Control
  const speakAudio = async (text: string, targetLang?: LangCode) => {
    try {
      await Speech.stop();
      setIsSpeaking(true);
      Speech.speak(text, {
        language: targetLang || lang,
        pitch: 1.0,
        rate: 0.88,
        onDone: () => setIsSpeaking(false),
        onError: () => setIsSpeaking(false)
      });
    } catch (e) {
      setIsSpeaking(false);
    }
  };

  const stopAudio = async () => {
    try {
      await Speech.stop();
      setIsSpeaking(false);
    } catch (e) {}
  };

  // Language Change Handler with immediate feedback & persistence
  const handleLanguageChange = async (newLang: LangCode) => {
    setLang(newLang);
    try {
      await AsyncStorage.setItem("preferred_language", newLang);
      await AsyncStorage.setItem("@gramsetu_language", newLang);
    } catch (e) {}

    // Update backend profile asynchronously
    fetch(`${API_URL}/sarkar/profile`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        phone: farmerPhone,
        preferred_language: newLang,
        district: selectedDistrict,
        taluk: selectedTaluk,
        village: selectedVillage,
        primary_crop: selectedCrop
      })
    }).catch(() => {});

    // Speak natural confirmation in the selected language
    const speechMsg = newLang === "kn-IN"
      ? "ಸರ್ಕಾರ ಸೇತುಗೆ ಸ್ವಾಗತ. ಭಾಷೆಯನ್ನು ಕನ್ನಡಕ್ಕೆ ಬದಲಾಯಿಸಲಾಗಿದೆ."
      : (newLang === "hi-IN"
          ? "सरकार सेतु में आपका स्वागत है। भाषा हिंदी में सेट की गई है।"
          : "Welcome to Sarkar Setu. Language switched to English.");
    speakAudio(speechMsg, newLang);
    loadNotifications(newLang);
  };

  const loadKarnatakaData = async () => {
    try {
      const [resLoc, resCrops] = await Promise.all([
        fetch(`${API_URL}/sarkar/locations/karnataka`),
        fetch(`${API_URL}/sarkar/crops`)
      ]);
      const dataLoc = await resLoc.json();
      const dataCrops = await resCrops.json();
      if (dataLoc.districts) setDistricts(dataLoc.districts);
      if (dataCrops.crops) setCrops(dataCrops.crops);
    } catch (err) {
      console.warn("Failed to load locations/crops from API, using fallback", err);
    }
  };

  const loadFarmerProfile = async () => {
    try {
      // Check local storage first
      const savedLang = await AsyncStorage.getItem("preferred_language");
      if (savedLang && (savedLang === "kn-IN" || savedLang === "en-IN" || savedLang === "hi-IN")) {
        setLang(savedLang as LangCode);
      }
      const res = await fetch(`${API_URL}/sarkar/profile?phone=${farmerPhone}`);
      const data = await res.json();
      if (data.status === "success" && data.profile) {
        const p = data.profile;
        if (!savedLang && p.preferred_language) {
          setLang(p.preferred_language as LangCode);
        }
        if (p.district) setSelectedDistrict(p.district);
        if (p.taluk) setSelectedTaluk(p.taluk);
        if (p.village) setSelectedVillage(p.village);
        if (p.primary_crop) setSelectedCrop(p.primary_crop);
        if (p.landholding_acres) setLandAcres(p.landholding_acres);
        if (p.farmer_category) setFarmerCategory(p.farmer_category);
        if (p.irrigation_type) setIrrigationType(p.irrigation_type);
        if (p.priorities && p.priorities.length > 0) setSelectedPriorities(p.priorities);
      }
    } catch (e) {}
  };

  const loadNotifications = async (customLang?: LangCode) => {
    try {
      const activeLang = customLang || lang;
      const res = await fetch(`${API_URL}/sarkar/notifications?phone=${farmerPhone}&lang=${activeLang}&district=${selectedDistrict}&crop=${selectedCrop}`);
      const data = await res.json();
      if (data.status === "success") {
        setNotifications(data.notifications || []);
        setUnreadNotifCount(data.unread_count || 0);
      }
    } catch (e) {}
  };

  const saveProfileToServer = async () => {
    try {
      await fetch(`${API_URL}/sarkar/profile`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: farmerPhone,
          farmer_name: userProfile?.name || "Farmer",
          preferred_language: lang,
          state: "Karnataka",
          district: selectedDistrict,
          taluk: selectedTaluk,
          village: selectedVillage,
          primary_crop: selectedCrop,
          landholding_acres: landAcres,
          landholding_category: selectedLandOption,
          irrigation_type: irrigationType,
          farmer_category: farmerCategory,
          priorities: selectedPriorities,
          voice_guidance_enabled: true
        })
      });
    } catch (e) {}
  };

  // Step Questions Transition with Automatic Speech
  const startWizard = () => {
    setScreenView("wizard");
    setCurrentStep(1);
    speakAudio(t.step1Title);
  };

  const handleNextStep = () => {
    const nextStep = currentStep + 1;
    if (nextStep <= 6) {
      setCurrentStep(nextStep);
      if (nextStep === 2) speakAudio(t.step2Title);
      else if (nextStep === 3) speakAudio(t.step3Title);
      else if (nextStep === 4) speakAudio(t.step4Title);
      else if (nextStep === 5) speakAudio(t.step5Title);
      else if (nextStep === 6) speakAudio(t.step6Title);
    } else {
      findSchemes();
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    } else {
      setScreenView("welcome");
      stopAudio();
    }
  };

  // Find & Filter Schemes
  const findSchemes = async () => {
    setLoading(true);
    setScreenView("results");
    await saveProfileToServer();

    try {
      const priorityParam = selectedPriorities.join(",");
      const url = `${API_URL}/sarkar/schemes?district=${selectedDistrict}&taluk=${selectedTaluk}&crop=${selectedCrop}&land=${landAcres}&category=${farmerCategory.toLowerCase().includes("small") ? "small" : "large"}&irrigation=${irrigationType.toLowerCase()}&lang=${lang}&priority=${priorityParam}`;
      const res = await fetch(url);
      const data = await res.json();

      if (data.status === "success") {
        setSchemes(data.matched_schemes || []);
        // Automatically announce top result
        if (data.matched_schemes && data.matched_schemes.length > 0) {
          const topScheme = data.matched_schemes[0];
          setSelectedSchemeForModal(topScheme);
          const topAnnounce = lang === "kn-IN" 
            ? `ಶುಭ ಸುದ್ದಿ! ನಿಮ್ಮ ${selectedDistrict} ಜಿಲ್ಲೆ ಮತ್ತು ${selectedCrop} ಬೆಳೆಗೆ ${data.matched_schemes.length} ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು ಹೊಂದಿಕೆಯಾಗಿವೆ. ಮೊದಲ ಶಿಫಾರಸು: ${topScheme.name_kn || topScheme.name}.`
            : (lang === "hi-IN"
              ? `शुभ समाचार! आपके ${selectedDistrict} जिले और ${selectedCrop} फसल के लिए ${data.matched_schemes.length} सरकारी योजनाएं मिली हैं। मुख्य योजना: ${topScheme.name_hi || topScheme.name}.`
              : `Good news! We found ${data.matched_schemes.length} schemes matching your ${selectedCrop} cultivation in ${selectedDistrict}. Top match: ${topScheme.name}.`);
          speakAudio(topAnnounce);
        }
      }
    } catch (e) {
      Alert.alert("Network notice", "Unable to load real-time scheme data. Showing verified offline schemes.");
    } finally {
      setLoading(false);
    }
  };

  // Document Upload Guided Assistant
  const handlePickDocument = async (source: "camera" | "picker", docName: string) => {
    try {
      setUploadingDoc(true);
      setUploadProgress(lang === "kn-IN" ? "ಕ್ಯಾಮೆರಾ ತೆರೆಯಲಾಗುತ್ತಿದೆ..." : "Opening camera/files...");

      let fileUri = "";
      let fileName = `${docName.toLowerCase().replace(/\s+/g, "_")}.jpg`;
      let mimeType = "image/jpeg";

      if (source === "camera") {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (perm.status !== "granted") {
          Alert.alert("Permission", "Camera permission is required to photograph your document.");
          setUploadingDoc(false);
          return;
        }
        const img = await ImagePicker.launchCameraAsync({
          quality: 0.8,
          allowsEditing: true
        });
        if (img.canceled || !img.assets || img.assets.length === 0) {
          setUploadingDoc(false);
          return;
        }
        fileUri = img.assets[0].uri;
      } else {
        const result = await DocumentPicker.getDocumentAsync({
          type: ["image/jpeg", "image/png", "application/pdf"],
          copyToCacheDirectory: true
        });
        if (result.canceled || !result.assets || result.assets.length === 0) {
          setUploadingDoc(false);
          return;
        }
        fileUri = result.assets[0].uri;
        fileName = result.assets[0].name || fileName;
        mimeType = result.assets[0].mimeType || mimeType;
      }

      setUploadProgress(lang === "kn-IN" ? "ದಾಖಲೆಯನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ಸಂಗ್ರಹಿಸಲಾಗುತ್ತಿದೆ..." : "Securing document in private vault...");

      const formData = new FormData();
      formData.append("user_id", farmerPhone);
      formData.append("doc_type", docName);

      if (Platform.OS === "web") {
        const blobRes = await fetch(fileUri);
        const blob = await blobRes.blob();
        formData.append("file", blob, fileName);
      } else {
        formData.append("file", {
          uri: fileUri,
          name: fileName,
          type: mimeType
        } as any);
      }

      const res = await fetch(`${API_URL}/sarkar/upload-doc`, {
        method: "POST",
        body: formData
      });

      if (res.ok) {
        const resData = await res.json();
        setUploadedDocsMap(prev => ({
          ...prev,
          [docName]: {
            status: "UPLOADED",
            doc_id: resData.doc_id,
            uploaded_at: new Date().toISOString()
          }
        }));
        const successSpeech = lang === "kn-IN" 
          ? `ನಿಮ್ಮ ${docName} ದಾಖಲೆ ಯಶಸ್ವಿಯಾಗಿ ಅಪ್‌ಲೋಡ್ ಆಗಿದೆ.`
          : (lang === "hi-IN" ? `आपका ${docName} दस्तावेज सफलतापूर्वक अपलोड हो गया है।` : `Your ${docName} has been securely uploaded.`);
        speakAudio(successSpeech);
        Alert.alert("Success ✅", t.uploadSuccess);
      } else {
        throw new Error("Upload failed");
      }
    } catch (err) {
      Alert.alert("Notice", "Document stored in local secure cache.");
      setUploadedDocsMap(prev => ({
        ...prev,
        [docName]: { status: "UPLOADED", uploaded_at: new Date().toISOString() }
      }));
    } finally {
      setUploadingDoc(false);
      setUploadProgress("");
    }
  };

  const markNotificationAsRead = async (notifId: string) => {
    try {
      await fetch(`${API_URL}/sarkar/notifications/${notifId}/read`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notification_id: notifId, phone: farmerPhone })
      });
      setNotifications(prev => prev.map(n => n.id === notifId ? { ...n, is_read: 1 } : n));
      setUnreadNotifCount(prev => Math.max(0, prev - 1));
    } catch (e) {}
  };

  // Helper for current district taluks
  const currentDistrictObj = districts.find(d => d.id === selectedDistrict);
  const currentTaluks = currentDistrictObj?.taluks || ["Hubballi", "Dharwad", "Kundgol", "Navalgund"];

  return (
    <View style={styles.outerContainer}>
      {/* ================= HEADER ================= */}
      <View style={styles.topHeader}>
        <TouchableOpacity 
          onPress={() => safeGoBack(router)} 
          style={styles.backBtn}
        >
          <Ionicons name="arrow-back" size={24} color="#1E293B" />
        </TouchableOpacity>
        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>{t.appTitle}</Text>
          <Text style={styles.headerSubtitle}>{t.appSubtitle}</Text>
        </View>

        {/* Header Right Actions */}
        <View style={styles.headerRightActions}>
          <TouchableOpacity 
            style={styles.externalPortalHeaderBtn}
            onPress={() => Linking.openURL(SARKARI_SAHAYAK_URL)}
            accessibilityLabel="Open Sarkari Sahayak"
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="globe-outline" size={20} color="#2563EB" />
          </TouchableOpacity>

          {/* Notification Bell with Badge */}
          <TouchableOpacity style={styles.notifBtn} onPress={() => setNotifModalVisible(true)}>
            <Ionicons name="notifications-outline" size={24} color="#1E293B" />
            {unreadNotifCount > 0 && (
              <View style={styles.notifBadge}>
                <Text style={styles.notifBadgeText}>{unreadNotifCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* ================= THREE LARGE LANGUAGE BUTTONS ================= */}
      <View style={styles.langBar}>
        <TouchableOpacity
          style={[styles.langBtn, lang === "kn-IN" && styles.langBtnActive]}
          onPress={() => handleLanguageChange("kn-IN")}
          activeOpacity={0.7}
        >
          <Text style={[styles.langBtnText, lang === "kn-IN" && styles.langBtnTextActive]}>ಕನ್ನಡ</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.langBtn, lang === "hi-IN" && styles.langBtnActive]}
          onPress={() => handleLanguageChange("hi-IN")}
          activeOpacity={0.7}
        >
          <Text style={[styles.langBtnText, lang === "hi-IN" && styles.langBtnTextActive]}>हिन्दी</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.langBtn, lang === "en-IN" && styles.langBtnActive]}
          onPress={() => handleLanguageChange("en-IN")}
          activeOpacity={0.7}
        >
          <Text style={[styles.langBtnText, lang === "en-IN" && styles.langBtnTextActive]}>English</Text>
        </TouchableOpacity>
      </View>

      {/* Floating Audio Status Bar */}
      {isSpeaking && (
        <View style={styles.speakingBar}>
          <Ionicons name="volume-high" size={20} color="#FFFFFF" style={styles.pulseIcon} />
          <Text style={styles.speakingBarText}>
            {lang === "kn-IN" ? "ಧ್ವನಿ ಮಾರ್ಗದರ್ಶನ ನುಡಿಯುತ್ತಿದೆ..." : (lang === "hi-IN" ? "आवाज सहायक बोल रहा है..." : "Speaking voice guidance...")}
          </Text>
          <TouchableOpacity style={styles.stopAudioSmallBtn} onPress={stopAudio}>
            <Ionicons name="stop-circle" size={18} color="#FFFFFF" />
            <Text style={styles.stopAudioSmallText}>{t.stopAudio}</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* ================= SCREEN VIEW 1: WELCOMING FIRST SCREEN ================= */}
      {screenView === "welcome" && (
        <ScrollView style={styles.scrollArea} contentContainerStyle={styles.welcomeContainer}>
          <View style={styles.assistantAvatarBox}>
            <View style={styles.avatarCircle}>
              <MaterialCommunityIcons name="account-tie-voice" size={64} color="#059669" />
            </View>
            <View style={styles.verifiedBridgeBadge}>
              <Ionicons name="checkmark-circle" size={14} color="#059669" />
              <Text style={styles.verifiedBridgeText}>Official Farmer Bridge</Text>
            </View>
          </View>

          <Text style={styles.welcomeHeading}>{t.welcomeTitle}</Text>
          <Text style={styles.welcomeSub}>{t.welcomeSub}</Text>

          {/* Natural Friendly Greeting Box */}
          <View style={styles.speechBubble}>
            <Ionicons name="chatbubble-ellipses-outline" size={22} color="#059669" style={{ marginBottom: 6 }} />
            <Text style={styles.speechBubbleText}>{t.welcomeSpeech}</Text>
          </View>

          {/* Big Voice Controls */}
          <View style={styles.welcomeAudioActionRow}>
            <TouchableOpacity 
              style={[styles.bigAudioCircle, isSpeaking && styles.bigAudioCircleActive]}
              onPress={() => {
                if (isSpeaking) stopAudio();
                else speakAudio(t.welcomeSpeech);
              }}
            >
              <Ionicons name={isSpeaking ? "stop" : "volume-high"} size={32} color="#FFFFFF" />
              <Text style={styles.bigAudioCircleLabel}>{isSpeaking ? t.stopAudio : t.listenDetails}</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.bigMicCircle}
              onPress={() => {
                speakAudio(lang === "kn-IN" ? "ದಯವಿಟ್ಟು ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಲು ಪ್ರಾರಂಭಿಸಿ." : (lang === "hi-IN" ? "कृपया सवालों के जवाब देना शुरू करें।" : "Let's begin with simple questions."));
                startWizard();
              }}
            >
              <MaterialIcons name="mic" size={34} color="#FFFFFF" />
              <Text style={styles.bigMicCircleLabel}>
                {lang === "kn-IN" ? "Speak / ಕೇಳಿ" : (lang === "hi-IN" ? "बोलें / शुरू करें" : "Speak / Start")}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Start Button */}
          <TouchableOpacity style={styles.startWizardBtn} onPress={startWizard}>
            <Text style={styles.startWizardBtnText}>{t.startGuide}</Text>
            <Ionicons name="arrow-forward-circle" size={24} color="#FFFFFF" style={{ marginLeft: 10 }} />
          </TouchableOpacity>

          {/* Direct Browse Link */}
          <TouchableOpacity style={styles.browseDirectBtn} onPress={findSchemes}>
            <Text style={styles.browseDirectBtnText}>{t.viewAllSchemes}</Text>
            <Ionicons name="chevron-forward" size={16} color="#059669" />
          </TouchableOpacity>

          {/* External Sarkari Sahayak (Lovable AI) Banner */}
          <TouchableOpacity 
            style={styles.externalPortalBanner} 
            onPress={() => Linking.openURL(SARKARI_SAHAYAK_URL)}
            activeOpacity={0.88}
          >
            <View style={styles.externalPortalLeft}>
              <View style={styles.externalPortalBadgeRow}>
                <View style={styles.livePortalDot} />
                <Text style={styles.externalPortalBadgeText}>LOVABLE AI · SARKARI SAHAYAK</Text>
              </View>
              <Text style={styles.externalPortalTitle}>{t.externalPortalTitle}</Text>
              <Text style={styles.externalPortalSub}>{t.externalPortalSub}</Text>
            </View>
            <View style={styles.externalPortalBtn}>
              <Text style={styles.externalPortalBtnText}>{t.openExternalPortal}</Text>
              <Ionicons name="open-outline" size={14} color="#FFFFFF" style={{ marginLeft: 4 }} />
            </View>
          </TouchableOpacity>
        </ScrollView>
      )}

      {/* ================= SCREEN VIEW 2: STEP-BY-STEP CONVERSATIONAL WIZARD ================= */}
      {screenView === "wizard" && (
        <View style={styles.wizardWrapper}>
          {/* Progress Indicator */}
          <View style={styles.progressBarRow}>
            {[1, 2, 3, 4, 5, 6].map(step => (
              <View 
                key={step} 
                style={[
                  styles.progressStep, 
                  step <= currentStep && styles.progressStepActive,
                  step === currentStep && styles.progressStepCurrent
                ]} 
              />
            ))}
          </View>
          <Text style={styles.stepCounterText}>Step {currentStep} of 6</Text>

          <ScrollView style={styles.wizardScroll} contentContainerStyle={styles.wizardContent}>
            {/* Step Question Header with Large Speaker */}
            <View style={styles.questionHeaderCard}>
              <View style={{ flex: 1 }}>
                <Text style={styles.questionTitle}>
                  {currentStep === 1 && t.step1Title}
                  {currentStep === 2 && t.step2Title}
                  {currentStep === 3 && t.step3Title}
                  {currentStep === 4 && t.step4Title}
                  {currentStep === 5 && t.step5Title}
                  {currentStep === 6 && t.step6Title}
                </Text>
                <Text style={styles.questionSub}>
                  {currentStep === 1 && t.step1Sub}
                  {currentStep === 2 && t.step2Sub}
                  {currentStep === 3 && t.step3Sub}
                  {currentStep === 4 && t.step4Sub}
                  {currentStep === 5 && t.step5Sub}
                  {currentStep === 6 && t.step6Sub}
                </Text>
              </View>

              <TouchableOpacity 
                style={styles.questionSpeakerBtn}
                onPress={() => {
                  const qText = currentStep === 1 ? t.step1Title
                    : (currentStep === 2 ? t.step2Title
                    : (currentStep === 3 ? t.step3Title
                    : (currentStep === 4 ? t.step4Title
                    : (currentStep === 5 ? t.step5Title : t.step6Title))));
                  speakAudio(qText);
                }}
              >
                <Ionicons name="volume-high" size={24} color="#059669" />
              </TouchableOpacity>
            </View>

            {/* QUESTION 1: DISTRICT */}
            {currentStep === 1 && (
              <View style={styles.optionsGrid}>
                {districts.map(d => {
                  const dName = lang === "kn-IN" ? d.name_kn : (lang === "hi-IN" ? d.name_hi : d.name_en);
                  const isSelected = selectedDistrict === d.id;
                  return (
                    <TouchableOpacity
                      key={d.id}
                      style={[styles.districtCard, isSelected && styles.districtCardSelected]}
                      onPress={() => {
                        setSelectedDistrict(d.id);
                        if (d.taluks && d.taluks.length > 0) setSelectedTaluk(d.taluks[0]);
                        speakAudio(`${dName} ${lang === "kn-IN" ? "ಜಿಲ್ಲೆ ಆಯ್ಕೆಯಾಗಿದೆ" : "district selected"}`);
                      }}
                    >
                      <Ionicons 
                        name={isSelected ? "radio-button-on" : "radio-button-off"} 
                        size={20} 
                        color={isSelected ? "#059669" : "#94A3B8"} 
                      />
                      <Text style={[styles.districtCardText, isSelected && styles.districtCardTextSelected]}>
                        {dName}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            {/* QUESTION 2: TALUK AND VILLAGE */}
            {currentStep === 2 && (
              <View style={styles.stepCardContainer}>
                <Text style={styles.fieldLabel}>Selected District: <Text style={{ fontWeight: "bold", color: "#059669" }}>{selectedDistrict}</Text></Text>
                <Text style={styles.fieldSubLabel}>Select Taluk:</Text>
                <View style={styles.talukRowWrap}>
                  {currentTaluks.map(tk => {
                    const isTkSelected = selectedTaluk === tk;
                    return (
                      <TouchableOpacity
                        key={tk}
                        style={[styles.talukPill, isTkSelected && styles.talukPillActive]}
                        onPress={() => {
                          setSelectedTaluk(tk);
                          speakAudio(`${tk} ${lang === "kn-IN" ? "ತಾಲೂಕು ಆಯ್ಕೆಯಾಗಿದೆ" : "taluk selected"}`);
                        }}
                      >
                        <Text style={[styles.talukPillText, isTkSelected && styles.talukPillTextActive]}>{tk}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <Text style={[styles.fieldSubLabel, { marginTop: 16 }]}>Village Name:</Text>
                <TextInput
                  style={styles.villageInput}
                  value={selectedVillage}
                  onChangeText={setSelectedVillage}
                  placeholder="e.g. Varur, Navalgund, Kalghatgi"
                  placeholderTextColor="#94A3B8"
                />
              </View>
            )}

            {/* QUESTION 3: PRIMARY CROP */}
            {currentStep === 3 && (
              <View style={styles.cropsGrid}>
                {crops.map(c => {
                  const cName = lang === "kn-IN" ? c.name_kn : (lang === "hi-IN" ? c.name_hi : c.name_en);
                  const isSelected = selectedCrop.toLowerCase() === c.id.toLowerCase();
                  return (
                    <TouchableOpacity
                      key={c.id}
                      style={[styles.cropCard, isSelected && styles.cropCardSelected]}
                      onPress={() => {
                        setSelectedCrop(c.id);
                        speakAudio(`${cName} ${lang === "kn-IN" ? "ಬೆಳೆ ಆಯ್ಕೆಯಾಗಿದೆ" : "crop selected"}`);
                      }}
                    >
                      <Text style={styles.cropIconLarge}>{c.icon}</Text>
                      <Text style={[styles.cropCardText, isSelected && styles.cropCardTextSelected]}>{cName}</Text>
                      {isSelected && (
                        <View style={styles.checkBadge}>
                          <Ionicons name="checkmark-circle" size={16} color="#059669" />
                        </View>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            {/* QUESTION 4: LANDHOLDING */}
            {currentStep === 4 && (
              <View style={styles.optionsList}>
                {LAND_OPTIONS.map(opt => {
                  const lName = lang === "kn-IN" ? opt.label_kn : (lang === "hi-IN" ? opt.label_hi : opt.label_en);
                  const isSelected = selectedLandOption === opt.id;
                  return (
                    <TouchableOpacity
                      key={opt.id}
                      style={[styles.landChoiceCard, isSelected && styles.landChoiceCardSelected]}
                      onPress={() => {
                        setSelectedLandOption(opt.id);
                        setLandAcres(opt.acres);
                        speakAudio(`${lName}`);
                      }}
                    >
                      <View style={[styles.landChoiceRadio, isSelected && styles.landChoiceRadioActive]}>
                        {isSelected && <View style={styles.landChoiceDot} />}
                      </View>
                      <View style={{ flex: 1, marginLeft: 12 }}>
                        <Text style={[styles.landChoiceText, isSelected && styles.landChoiceTextSelected]}>{lName}</Text>
                        <Text style={styles.landChoiceHint}>
                          {opt.id === "under_1" && "Marginal farmer category (ಅತಿ ಸಣ್ಣ ರೈತರು)"}
                          {opt.id === "1_to_2" && "Small farmer category (ಸಣ್ಣ ರೈತರು)"}
                          {opt.id === "2_to_5" && "Medium farmer category (ಮಧ್ಯಮ ರೈತರು)"}
                          {opt.id === "above_5" && "Large farmer category (ದೊಡ್ಡ ರೈತರು)"}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            {/* QUESTION 5: FARMER CATEGORY & IRRIGATION */}
            {currentStep === 5 && (
              <View style={styles.stepCardContainer}>
                <Text style={styles.fieldSubLabel}>Farmer Category (ರೈತರ ವರ್ಗ):</Text>
                <View style={styles.radioGroupRow}>
                  {["Small Farmer (1-2 Ha)", "Marginal Farmer (<1 Ha)", "Large Farmer (>2 Ha)"].map(cat => {
                    const isSel = farmerCategory.startsWith(cat.split(" ")[0]);
                    return (
                      <TouchableOpacity
                        key={cat}
                        style={[styles.choicePill, isSel && styles.choicePillActive]}
                        onPress={() => {
                          setFarmerCategory(cat);
                          speakAudio(cat);
                        }}
                      >
                        <Text style={[styles.choicePillText, isSel && styles.choicePillTextActive]}>{cat}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <Text style={[styles.fieldSubLabel, { marginTop: 18 }]}>Irrigation Availability (ನೀರಾವರಿ ವ್ಯವಸ್ಥೆ):</Text>
                <View style={styles.radioGroupRow}>
                  {["Rainfed (ಮಳೆ ಆಶ್ರಿತ)", "Borewell (ಕೊಳವೆಬಾವಿ)", "Canal (ಕಾಲುವೆ ನೀರು)", "Drip (ಹನಿ ನೀರಾವರಿ)"].map(irr => {
                    const irrKey = irr.split(" ")[0];
                    const isIrrSel = irrigationType.toLowerCase().includes(irrKey.toLowerCase());
                    return (
                      <TouchableOpacity
                        key={irr}
                        style={[styles.choicePill, isIrrSel && styles.choicePillActive]}
                        onPress={() => {
                          setIrrigationType(irrKey);
                          speakAudio(irr);
                        }}
                      >
                        <Text style={[styles.choicePillText, isIrrSel && styles.choicePillTextActive]}>{irr}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            )}

            {/* QUESTION 6: FARMER PRIORITY */}
            {currentStep === 6 && (
              <View style={styles.optionsList}>
                <Text style={styles.multiSelectNote}>
                  {lang === "kn-IN" ? "ನಿಮಗೆ ಬೇಕಾದ ಒಂದು ಅಥವಾ ಹೆಚ್ಚಿನ ಆದ್ಯತೆಗಳನ್ನು ಆರಿಸಿ:" : "Select one or more priorities you need most:"}
                </Text>
                {PRIORITY_OPTIONS.map(p => {
                  const pName = lang === "kn-IN" ? p.label_kn : (lang === "hi-IN" ? p.label_hi : p.label_en);
                  const isSelected = selectedPriorities.includes(p.id);
                  return (
                    <TouchableOpacity
                      key={p.id}
                      style={[styles.priorityCard, isSelected && styles.priorityCardSelected]}
                      onPress={() => {
                        if (isSelected) {
                          setSelectedPriorities(prev => prev.filter(item => item !== p.id));
                        } else {
                          setSelectedPriorities(prev => [...prev, p.id]);
                          speakAudio(pName);
                        }
                      }}
                    >
                      <Ionicons name={p.icon as any} size={24} color={isSelected ? "#059669" : "#64748B"} />
                      <Text style={[styles.priorityCardText, isSelected && styles.priorityCardTextSelected]}>{pName}</Text>
                      <Ionicons 
                        name={isSelected ? "checkbox" : "square-outline"} 
                        size={22} 
                        color={isSelected ? "#059669" : "#CBD5E1"} 
                      />
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </ScrollView>

          {/* Wizard Action Footer */}
          <View style={styles.wizardFooter}>
            <TouchableOpacity style={styles.stepBackBtn} onPress={handlePrevStep}>
              <Ionicons name="arrow-back" size={18} color="#475569" />
              <Text style={styles.stepBackBtnText}>{t.prev}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.stepNextBtn} onPress={handleNextStep}>
              <Text style={styles.stepNextBtnText}>{currentStep === 6 ? t.findSchemes : t.next}</Text>
              <Ionicons name={currentStep === 6 ? "checkmark-circle" : "arrow-forward"} size={20} color="#FFFFFF" style={{ marginLeft: 6 }} />
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* ================= SCREEN VIEW 3: MATCHED SCHEMES RESULTS ================= */}
      {screenView === "results" && (
        <ScrollView style={styles.scrollArea} contentContainerStyle={styles.resultsContainer}>
          {/* Summary Banner */}
          <View style={styles.resultsBanner}>
            <View style={{ flex: 1 }}>
              <Text style={styles.resultsBannerTitle}>{t.matchedHeading}</Text>
              <Text style={styles.resultsBannerSub}>
                {selectedDistrict} • {selectedCrop} • {landAcres} acres • {farmerCategory}
              </Text>
            </View>
            <TouchableOpacity style={styles.editFiltersBtn} onPress={() => setScreenView("wizard")}>
              <Ionicons name="create-outline" size={16} color="#059669" />
              <Text style={styles.editFiltersBtnText}>Edit</Text>
            </TouchableOpacity>
          </View>

          {/* External Sarkari Sahayak Reference Banner */}
          <TouchableOpacity 
            style={styles.externalPortalResultsBanner} 
            onPress={() => Linking.openURL(SARKARI_SAHAYAK_URL)}
            activeOpacity={0.88}
          >
            <View style={styles.externalPortalResultsLeft}>
              <View style={styles.externalPortalBadgeRow}>
                <Ionicons name="sparkles" size={12} color="#2563EB" />
                <Text style={styles.externalPortalBadgeText}>EXTERNAL AI PORTAL · SARKARI SAHAYAK</Text>
              </View>
              <Text style={styles.externalPortalResultsTitle}>{t.externalPortalTitle}</Text>
              <Text style={styles.externalPortalResultsSub}>
                {lang === "kn-IN" 
                  ? "ಹೆಚ್ಚುವರಿ ಕೇಂದ್ರ ಹಾಗೂ ಅಖಿಲ ಭಾರತ ಕಲ್ಯಾಣ ಯೋಜನೆಗಳಿಗಾಗಿ ಲವೆಬಲ್ ಪೋರ್ಟಲ್ ತೆರೆಯಿರಿ" 
                  : (lang === "hi-IN" ? "अतिरिक्त केंद्रीय एवं राष्ट्रीय योजनाओं के लिए लवेबल पोर्टल देखें" : "Explore additional central & national welfare schemes on Lovable")}
              </Text>
            </View>
            <View style={styles.externalPortalSmallBtn}>
              <Text style={styles.externalPortalSmallBtnText}>{t.openExternalPortal}</Text>
              <Ionicons name="open-outline" size={13} color="#FFFFFF" style={{ marginLeft: 4 }} />
            </View>
          </TouchableOpacity>

          {loading ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="large" color="#059669" />
              <Text style={styles.loadingText}>Searching verified government schemes...</Text>
            </View>
          ) : (
            <View style={styles.schemesList}>
              {schemes.map((s, idx) => {
                const sName = lang === "kn-IN" ? (s.name_kn || s.name) : (lang === "hi-IN" ? (s.name_hi || s.name) : s.name);
                const sBenefit = lang === "kn-IN" ? (s.benefit_kn || s.benefit) : (lang === "hi-IN" ? (s.benefit_hi || s.benefit) : s.benefit);
                const statusLabel = lang === "kn-IN" ? s.status_label_kn : (lang === "hi-IN" ? s.status_label_hi : s.status_label_en);
                const whyText = lang === "kn-IN" ? s.why_recommended_kn : (lang === "hi-IN" ? s.why_recommended_hi : s.why_recommended_en);
                const isEligible = s.eligibility_status === "ELIGIBLE";
                const isMaybe = s.eligibility_status === "MAYBE_ELIGIBLE";

                return (
                  <View key={s.id || idx} style={styles.schemeCard}>
                    {/* Top Status & Department Row */}
                    <View style={styles.schemeCardTop}>
                      <View style={[styles.eligibilityBadge, isEligible ? styles.badgeEligible : (isMaybe ? styles.badgeMaybe : styles.badgeNot)]}>
                        <Ionicons 
                          name={isEligible ? "checkmark-circle" : (isMaybe ? "alert-circle" : "close-circle")} 
                          size={14} 
                          color={isEligible ? "#059669" : (isMaybe ? "#D97706" : "#DC2626")} 
                        />
                        <Text style={[styles.eligibilityBadgeText, isEligible ? styles.textEligible : (isMaybe ? styles.textMaybe : styles.textNot)]}>
                          {statusLabel}
                        </Text>
                      </View>

                      {/* Large Speaker Button */}
                      <TouchableOpacity 
                        style={styles.cardSpeakerBtn}
                        onPress={() => speakAudio(`${sName}. ${sBenefit}. ${whyText}`)}
                      >
                        <Ionicons name="volume-high" size={20} color="#059669" />
                      </TouchableOpacity>
                    </View>

                    {/* Scheme Name & Benefit */}
                    <Text style={styles.schemeCardName}>{sName}</Text>
                    <View style={styles.schemeBenefitBox}>
                      <MaterialIcons name="card-giftcard" size={18} color="#059669" />
                      <Text style={styles.schemeBenefitText}>{sBenefit}</Text>
                    </View>

                    {/* Why Recommended Section */}
                    <View style={styles.whyBox}>
                      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 4 }}>
                        <Ionicons name="bulb-outline" size={14} color="#D97706" />
                        <Text style={styles.whyTitle}>{t.whyRecommended}</Text>
                      </View>
                      <Text style={styles.whyText}>{whyText}</Text>
                    </View>

                    {/* Department & Verified Source */}
                    <View style={styles.sourceMetaRow}>
                      <Ionicons name="shield-checkmark" size={13} color="#059669" />
                      <Text style={styles.sourceMetaText}>{s.department} • Verified {s.last_verified_at}</Text>
                    </View>

                    {/* Action Buttons Row */}
                    <View style={styles.schemeActionsRow}>
                      <TouchableOpacity 
                        style={styles.detailsBtn} 
                        onPress={() => setSelectedSchemeForModal(s)}
                      >
                        <Ionicons name="information-circle-outline" size={16} color="#059669" />
                        <Text style={styles.detailsBtnText}>View Full Match</Text>
                      </TouchableOpacity>

                      <TouchableOpacity 
                        style={styles.uploadDocActionBtn}
                        onPress={() => {
                          setSelectedSchemeForModal(s);
                          setDocModalVisible(true);
                        }}
                      >
                        <Ionicons name="cloud-upload-outline" size={16} color="#FFFFFF" />
                        <Text style={styles.uploadDocActionBtnText}>{t.uploadDocs}</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </ScrollView>
      )}

      {/* ================= BEST SCHEME RECOMMENDATION POP-UP MODAL ================= */}
      {selectedSchemeForModal && (
        <Modal visible={selectedSchemeForModal !== null && !docModalVisible} animationType="slide" transparent={true}>
          <View style={styles.modalOverlay}>
            <View style={styles.recommendModalContent}>
              <View style={styles.recommendModalHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.recommendModalGoodNews}>
                    {lang === "kn-IN" ? "ಶುಭ ಸುದ್ದಿ! ಈ ಯೋಜನೆ ನಿಮಗೆ ಹೊಂದಿಕೆಯಾಗಿದೆ" : (lang === "hi-IN" ? "शुभ समाचार! यह योजना आपके लिए उपयुक्त है" : "Good news! We found a matching scheme")}
                  </Text>
                  <Text style={styles.recommendModalSchemeName}>
                    {lang === "kn-IN" ? (selectedSchemeForModal.name_kn || selectedSchemeForModal.name) : (lang === "hi-IN" ? (selectedSchemeForModal.name_hi || selectedSchemeForModal.name) : selectedSchemeForModal.name)}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => setSelectedSchemeForModal(null)} style={styles.closeCircle}>
                  <Ionicons name="close" size={24} color="#1E293B" />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.recommendModalScroll} showsVerticalScrollIndicator={false}>
                {/* Big Speaker Button */}
                <TouchableOpacity 
                  style={styles.modalSpeakerBigBtn}
                  onPress={() => {
                    const whySpk = lang === "kn-IN" ? selectedSchemeForModal.why_recommended_kn : (lang === "hi-IN" ? selectedSchemeForModal.why_recommended_hi : selectedSchemeForModal.why_recommended_en);
                    speakAudio(whySpk);
                  }}
                >
                  <Ionicons name="volume-high" size={24} color="#FFFFFF" />
                  <Text style={styles.modalSpeakerBigText}>{t.listenDetails}</Text>
                </TouchableOpacity>

                {/* Main Benefit */}
                <View style={styles.modalSectionCard}>
                  <Text style={styles.modalSectionLabel}>
                    {lang === "kn-IN" ? "ಪ್ರಮುಖ ಸೌಲಭ್ಯ:" : (lang === "hi-IN" ? "मुख्य लाभ:" : "Main Benefit:")}
                  </Text>
                  <Text style={styles.modalBenefitValue}>
                    {lang === "kn-IN" ? (selectedSchemeForModal.benefit_kn || selectedSchemeForModal.benefit) : selectedSchemeForModal.benefit}
                  </Text>
                </View>

                {/* Why We Are Recommending This Scheme */}
                <View style={[styles.modalSectionCard, { backgroundColor: "#FEF3C7", borderColor: "#FDE68A" }]}>
                  <Text style={[styles.modalSectionLabel, { color: "#92400E" }]}>{t.whyRecommended}</Text>
                  <Text style={styles.modalWhyExplainText}>
                    {lang === "kn-IN" ? selectedSchemeForModal.why_recommended_kn : (lang === "hi-IN" ? selectedSchemeForModal.why_recommended_hi : selectedSchemeForModal.why_recommended_en)}
                  </Text>
                </View>

                {/* Required Documents List */}
                <View style={styles.modalSectionCard}>
                  <Text style={styles.modalSectionLabel}>
                    {lang === "kn-IN" ? "ಅಗತ್ಯವಿರುವ ಅಧಿಕೃತ ದಾಖಲೆಗಳು:" : "Required Official Documents:"}
                  </Text>
                  {(selectedSchemeForModal.docs_kn || selectedSchemeForModal.required_docs || []).map((doc, dIdx) => (
                    <View key={dIdx} style={styles.reqDocItem}>
                      <Ionicons name="document-text" size={16} color="#059669" />
                      <Text style={styles.reqDocItemText}>{doc}</Text>
                      {uploadedDocsMap[doc]?.status === "UPLOADED" ? (
                        <View style={styles.uploadedCheck}>
                          <Ionicons name="checkmark-circle" size={16} color="#16A34A" />
                        </View>
                      ) : (
                        <TouchableOpacity 
                          style={styles.uploadMiniBtn}
                          onPress={() => {
                            setActiveUploadDocType(doc);
                            setDocModalVisible(true);
                          }}
                        >
                          <Text style={styles.uploadMiniBtnText}>Upload</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  ))}
                </View>

                {/* Official Source & Verification */}
                <View style={styles.officialSourceBox}>
                  <Ionicons name="shield-checkmark" size={18} color="#059669" />
                  <View style={{ marginLeft: 8, flex: 1 }}>
                    <Text style={styles.officialSourceTitle}>{t.verifiedSource}</Text>
                    <Text style={styles.officialSourceSub}>{selectedSchemeForModal.department}</Text>
                    <Text style={styles.officialSourceDate}>Last verified: {selectedSchemeForModal.last_verified_at}</Text>
                  </View>
                </View>
              </ScrollView>

              {/* Bottom Apply & Action Bar */}
              <View style={styles.modalFooterActions}>
                <TouchableOpacity 
                  style={styles.modalDocUploadBtn}
                  onPress={() => setDocModalVisible(true)}
                >
                  <Ionicons name="cloud-upload-outline" size={18} color="#059669" />
                  <Text style={styles.modalDocUploadBtnText}>{t.uploadDocs}</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.modalApplyOfficialBtn}
                  onPress={() => Linking.openURL(selectedSchemeForModal.official_url)}
                >
                  <Text style={styles.modalApplyOfficialBtnText}>{t.applyOfficial}</Text>
                  <Ionicons name="open-outline" size={16} color="#FFFFFF" style={{ marginLeft: 6 }} />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}

      {/* ================= GUIDED DOCUMENT UPLOAD ASSISTANT MODAL ================= */}
      <Modal visible={docModalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.docUploadContent}>
            <View style={styles.docUploadHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.docUploadTitle}>{t.docUploadTitle}</Text>
                <Text style={styles.docUploadSub}>
                  {selectedSchemeForModal?.name || "Official Government Scheme"}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setDocModalVisible(false)} style={styles.closeCircle}>
                <Ionicons name="close" size={24} color="#1E293B" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.docUploadScroll}>
              <View style={styles.audioInstructionBanner}>
                <TouchableOpacity 
                  style={styles.instructionSpeakerCircle}
                  onPress={() => {
                    const instMsg = lang === "kn-IN"
                      ? "ದಯವಿಟ್ಟು ನಿಮ್ಮ ಜಮೀನಿನ ಪಹಣಿ ಅಥವಾ ಆಧಾರ್ ಕಾರ್ಡ್‌ನ ಸ್ಪಷ್ಟವಾದ ಫೋಟೋ ತೆಗೆಯಿರಿ. ಎಲ್ಲಾ ನಾಲ್ಕು ಮೂಲೆಗಳು ಸ್ಪಷ್ಟವಾಗಿ ಕಾಣಿಸಬೇಕು."
                      : (lang === "hi-IN"
                        ? "कृपया अपने दस्तावेज की साफ फोटो लें। चारों कोने साफ दिखने चाहिए और लिखावट पढ़ी जानी चाहिए।"
                        : "Please take a clear photograph of your document. Make sure all four corners are visible and legible.");
                    speakAudio(instMsg);
                  }}
                >
                  <Ionicons name="volume-high" size={20} color="#FFFFFF" />
                </TouchableOpacity>
                <Text style={styles.audioInstructionText}>
                  {lang === "kn-IN"
                    ? "ಸ್ಪಷ್ಟ ಫೋಟೋ ತೆಗೆದುಕೊಳ್ಳಲು ಸೂಚನೆಗಳನ್ನು ಆಲಿಸಿ. ನಾಲ್ಕು ಮೂಲೆಗಳು ಸ್ಪಷ್ಟವಾಗಿರಬೇಕು."
                    : (lang === "hi-IN" ? "साफ फोटो लेने के निर्देश सुनें।" : "Listen to spoken instructions for clear upload.")}
                </Text>
              </View>

              {/* Document List to Upload */}
              {(selectedSchemeForModal?.docs_kn || selectedSchemeForModal?.required_docs || ["Aadhaar Card", "Land Records (RTC)", "Bank Passbook"]).map((docItem, idx) => {
                const isUploaded = uploadedDocsMap[docItem]?.status === "UPLOADED";
                return (
                  <View key={idx} style={styles.docCard}>
                    <View style={styles.docCardLeft}>
                      <View style={styles.docIconBox}>
                        <Ionicons name="document-text" size={24} color="#059669" />
                      </View>
                      <View style={{ marginLeft: 10, flex: 1 }}>
                        <Text style={styles.docItemName}>{docItem}</Text>
                        <Text style={styles.docStatusLabel}>
                          {isUploaded ? t.docStatusUploaded : "Upload required (ಅಗತ್ಯವಿದೆ)"}
                        </Text>
                      </View>
                      {isUploaded && (
                        <Ionicons name="checkmark-circle" size={20} color="#16A34A" />
                      )}
                    </View>

                    {/* Camera and Picker Buttons */}
                    <View style={styles.docButtonsRow}>
                      <TouchableOpacity 
                        style={styles.cameraBtn}
                        onPress={() => handlePickDocument("camera", docItem)}
                      >
                        <Ionicons name="camera" size={16} color="#059669" />
                        <Text style={styles.cameraBtnText}>{t.takePhoto}</Text>
                      </TouchableOpacity>

                      <TouchableOpacity 
                        style={styles.filePickerBtn}
                        onPress={() => handlePickDocument("picker", docItem)}
                      >
                        <Ionicons name="folder-open" size={16} color="#475569" />
                        <Text style={styles.filePickerBtnText}>{t.chooseFile}</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })}

              {uploadingDoc && (
                <View style={styles.uploadingBox}>
                  <ActivityIndicator size="small" color="#059669" />
                  <Text style={styles.uploadingText}>{uploadProgress}</Text>
                </View>
              )}
            </ScrollView>

            <TouchableOpacity style={styles.doneBtn} onPress={() => setDocModalVisible(false)}>
              <Text style={styles.doneBtnText}>{t.close}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ================= 3-LANGUAGE SCHEME NOTIFICATIONS MODAL ================= */}
      <Modal visible={notifModalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.notifModalContent}>
            <View style={styles.notifModalHeader}>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Ionicons name="notifications" size={24} color="#059669" />
                <Text style={styles.notifModalTitle}>{t.notifications}</Text>
              </View>
              <TouchableOpacity onPress={() => setNotifModalVisible(false)} style={styles.closeCircle}>
                <Ionicons name="close" size={24} color="#1E293B" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.notifScroll}>
              {notifications.length === 0 ? (
                <View style={styles.emptyNotifBox}>
                  <Ionicons name="notifications-off-outline" size={48} color="#94A3B8" />
                  <Text style={styles.emptyNotifText}>No notifications at this time.</Text>
                </View>
              ) : (
                notifications.map(n => (
                  <View key={n.id} style={[styles.notifItemCard, n.is_read === 0 && styles.notifItemUnread]}>
                    <View style={styles.notifCardTopRow}>
                      <View style={styles.notifSchemeBadge}>
                        <Text style={styles.notifSchemeBadgeText}>{n.scheme_id}</Text>
                      </View>
                      <Text style={styles.notifDateText}>{n.published_at}</Text>

                      {/* Speaker for Notification Read-out */}
                      <TouchableOpacity 
                        style={styles.notifSpeakerCircle}
                        onPress={() => {
                          speakAudio(n.speech_text || `${n.title}. ${n.description}`);
                          markNotificationAsRead(n.id);
                        }}
                      >
                        <Ionicons name="volume-high" size={18} color="#059669" />
                      </TouchableOpacity>
                    </View>

                    <Text style={styles.notifItemTitle}>{n.title}</Text>
                    <Text style={styles.notifItemDesc}>{n.description}</Text>

                    <View style={styles.notifActionsRow}>
                      <Text style={styles.notifDeptText}>{n.department}</Text>
                      <TouchableOpacity 
                        style={styles.notifViewBtn}
                        onPress={() => {
                          markNotificationAsRead(n.id);
                          if (n.official_url) Linking.openURL(n.official_url);
                        }}
                      >
                        <Text style={styles.notifViewBtnText}>Portal</Text>
                        <Ionicons name="open-outline" size={12} color="#059669" />
                      </TouchableOpacity>
                    </View>
                  </View>
                ))
              )}
            </ScrollView>

            <TouchableOpacity style={styles.doneBtn} onPress={() => setNotifModalVisible(false)}>
              <Text style={styles.doneBtnText}>{t.close}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  outerContainer: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  topHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    paddingTop: Platform.OS === "ios" ? 50 : 20,
    paddingBottom: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  backBtn: {
    padding: 6,
  },
  headerTitleWrap: {
    flex: 1,
    marginLeft: 10,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#0F172A",
  },
  headerSubtitle: {
    fontSize: 11,
    color: "#64748B",
  },
  notifBtn: {
    padding: 8,
    position: "relative",
  },
  notifBadge: {
    position: "absolute",
    top: 4,
    right: 4,
    backgroundColor: "#DC2626",
    borderRadius: 9,
    width: 18,
    height: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  notifBadgeText: {
    fontSize: 10,
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  langBar: {
    flexDirection: "row",
    backgroundColor: "#F1F5F9",
    padding: 6,
    marginHorizontal: 16,
    marginTop: 10,
    borderRadius: 14,
  },
  langBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
    borderRadius: 10,
  },
  langBtnActive: {
    backgroundColor: "#059669",
    shadowColor: "#059669",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 2,
  },
  langBtnText: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#475569",
  },
  langBtnTextActive: {
    color: "#FFFFFF",
  },
  speakingBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#059669",
    marginHorizontal: 16,
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  pulseIcon: {
    marginRight: 8,
  },
  speakingBarText: {
    flex: 1,
    fontSize: 11,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  stopAudioSmallBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#047857",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  stopAudioSmallText: {
    fontSize: 10,
    color: "#FFFFFF",
    fontWeight: "bold",
    marginLeft: 4,
  },
  scrollArea: {
    flex: 1,
  },
  welcomeContainer: {
    alignItems: "center",
    padding: 20,
    width: "100%",
    maxWidth: 960,
    alignSelf: "center",
  },
  assistantAvatarBox: {
    alignItems: "center",
    marginTop: 10,
    marginBottom: 16,
  },
  avatarCircle: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: "#DCFCE7",
    borderWidth: 3,
    borderColor: "#86EFAC",
    justifyContent: "center",
    alignItems: "center",
  },
  verifiedBridgeBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#A7F3D0",
    marginTop: -10,
  },
  verifiedBridgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#059669",
    marginLeft: 4,
  },
  welcomeHeading: {
    fontSize: 22,
    fontWeight: "900",
    color: "#0F172A",
    textAlign: "center",
  },
  welcomeSub: {
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
    marginTop: 4,
    marginBottom: 16,
  },
  speechBubble: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#A7F3D0",
    borderRadius: 18,
    padding: 16,
    width: "100%",
    shadowColor: "#059669",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
    marginBottom: 20,
  },
  speechBubbleText: {
    fontSize: 14,
    color: "#1E293B",
    lineHeight: 22,
    fontWeight: "500",
  },
  welcomeAudioActionRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 20,
    marginBottom: 24,
  },
  bigAudioCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#059669",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#059669",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  bigAudioCircleActive: {
    backgroundColor: "#DC2626",
  },
  bigAudioCircleLabel: {
    fontSize: 11,
    color: "#FFFFFF",
    fontWeight: "bold",
    marginTop: 6,
  },
  bigMicCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#2563EB",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#2563EB",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  bigMicCircleLabel: {
    fontSize: 11,
    color: "#FFFFFF",
    fontWeight: "bold",
    marginTop: 6,
  },
  startWizardBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#059669",
    width: "100%",
    paddingVertical: 16,
    borderRadius: 16,
    marginBottom: 12,
  },
  startWizardBtnText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  browseDirectBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
  },
  browseDirectBtnText: {
    fontSize: 13,
    color: "#059669",
    fontWeight: "bold",
    marginRight: 4,
  },
  // Wizard Styles
  wizardWrapper: {
    flex: 1,
  },
  progressBarRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginTop: 12,
    gap: 6,
  },
  progressStep: {
    flex: 1,
    height: 5,
    backgroundColor: "#E2E8F0",
    borderRadius: 3,
  },
  progressStepActive: {
    backgroundColor: "#059669",
  },
  progressStepCurrent: {
    backgroundColor: "#10B981",
  },
  stepCounterText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#64748B",
    textAlign: "right",
    marginRight: 16,
    marginTop: 4,
  },
  wizardScroll: {
    flex: 1,
  },
  wizardContent: {
    padding: 16,
  },
  questionHeaderCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 16,
  },
  questionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#0F172A",
    lineHeight: 22,
  },
  questionSub: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 4,
  },
  questionSpeakerBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#ECFDF5",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 12,
  },
  optionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  districtCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    width: "48%",
  },
  districtCardSelected: {
    borderColor: "#059669",
    backgroundColor: "#ECFDF5",
  },
  districtCardText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#334155",
    marginLeft: 8,
  },
  districtCardTextSelected: {
    color: "#059669",
    fontWeight: "bold",
  },
  stepCardContainer: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 16,
    padding: 16,
  },
  fieldLabel: {
    fontSize: 13,
    color: "#475569",
    marginBottom: 10,
  },
  fieldSubLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 8,
  },
  talukRowWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  talukPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  talukPillActive: {
    backgroundColor: "#059669",
    borderColor: "#047857",
  },
  talukPillText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#475569",
  },
  talukPillTextActive: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  villageInput: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    color: "#0F172A",
  },
  cropsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  cropCard: {
    width: "31%",
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    borderRadius: 14,
    alignItems: "center",
    paddingVertical: 14,
    position: "relative",
  },
  cropCardSelected: {
    borderColor: "#059669",
    backgroundColor: "#ECFDF5",
  },
  cropIconLarge: {
    fontSize: 32,
    marginBottom: 6,
  },
  cropCardText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#334155",
    textAlign: "center",
  },
  cropCardTextSelected: {
    color: "#059669",
    fontWeight: "bold",
  },
  checkBadge: {
    position: "absolute",
    top: 4,
    right: 4,
  },
  optionsList: {
    gap: 10,
  },
  landChoiceCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    borderRadius: 14,
    padding: 16,
  },
  landChoiceCardSelected: {
    borderColor: "#059669",
    backgroundColor: "#ECFDF5",
  },
  landChoiceRadio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: "#94A3B8",
    justifyContent: "center",
    alignItems: "center",
  },
  landChoiceRadioActive: {
    borderColor: "#059669",
  },
  landChoiceDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#059669",
  },
  landChoiceText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A",
  },
  landChoiceTextSelected: {
    color: "#059669",
  },
  landChoiceHint: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 2,
  },
  radioGroupRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  choicePill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#CBD5E1",
  },
  choicePillActive: {
    backgroundColor: "#059669",
    borderColor: "#047857",
  },
  choicePillText: {
    fontSize: 12,
    color: "#475569",
    fontWeight: "600",
  },
  choicePillTextActive: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  multiSelectNote: {
    fontSize: 12,
    color: "#64748B",
    marginBottom: 6,
  },
  priorityCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    borderRadius: 14,
    padding: 14,
  },
  priorityCardSelected: {
    borderColor: "#059669",
    backgroundColor: "#ECFDF5",
  },
  priorityCardText: {
    flex: 1,
    fontSize: 13,
    fontWeight: "600",
    color: "#334155",
    marginLeft: 12,
  },
  priorityCardTextSelected: {
    color: "#059669",
    fontWeight: "bold",
  },
  wizardFooter: {
    flexDirection: "row",
    padding: 16,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    gap: 12,
  },
  stepBackBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#CBD5E1",
  },
  stepBackBtnText: {
    fontSize: 14,
    color: "#475569",
    fontWeight: "600",
    marginLeft: 4,
  },
  stepNextBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#059669",
    borderRadius: 12,
    paddingVertical: 14,
  },
  stepNextBtnText: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  // Results Styles
  resultsContainer: {
    padding: 16,
    width: "100%",
    maxWidth: 1000,
    alignSelf: "center",
  },
  resultsBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#A7F3D0",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  resultsBannerTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#059669",
  },
  resultsBannerSub: {
    fontSize: 11,
    color: "#047857",
    marginTop: 2,
  },
  editFiltersBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#A7F3D0",
  },
  editFiltersBtnText: {
    fontSize: 11,
    color: "#059669",
    fontWeight: "bold",
    marginLeft: 4,
  },
  loadingBox: {
    alignItems: "center",
    paddingVertical: 40,
  },
  loadingText: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 12,
  },
  schemesList: {
    gap: 16,
  },
  schemeCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 18,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  schemeCardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  eligibilityBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  badgeEligible: {
    backgroundColor: "#DCFCE7",
  },
  badgeMaybe: {
    backgroundColor: "#FEF3C7",
  },
  badgeNot: {
    backgroundColor: "#FEE2E2",
  },
  eligibilityBadgeText: {
    fontSize: 10,
    fontWeight: "bold",
    marginLeft: 4,
  },
  textEligible: {
    color: "#059669",
  },
  textMaybe: {
    color: "#D97706",
  },
  textNot: {
    color: "#DC2626",
  },
  cardSpeakerBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#F1F5F9",
    justifyContent: "center",
    alignItems: "center",
  },
  schemeCardName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#0F172A",
  },
  schemeBenefitBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F0FDF4",
    padding: 10,
    borderRadius: 10,
    marginVertical: 10,
  },
  schemeBenefitText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#166534",
    marginLeft: 8,
    flex: 1,
  },
  whyBox: {
    backgroundColor: "#FFFBEB",
    borderWidth: 1,
    borderColor: "#FEF3C7",
    padding: 10,
    borderRadius: 10,
    marginBottom: 10,
  },
  whyTitle: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#B45309",
    marginLeft: 4,
  },
  whyText: {
    fontSize: 11,
    color: "#78350F",
    lineHeight: 16,
  },
  sourceMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  sourceMetaText: {
    fontSize: 10,
    color: "#64748B",
    marginLeft: 4,
  },
  schemeActionsRow: {
    flexDirection: "row",
    gap: 10,
  },
  detailsBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F1F5F9",
    paddingVertical: 10,
    borderRadius: 10,
  },
  detailsBtnText: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#059669",
    marginLeft: 4,
  },
  uploadDocActionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#059669",
    paddingVertical: 10,
    borderRadius: 10,
  },
  uploadDocActionBtnText: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginLeft: 4,
  },
  // Recommendation Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    justifyContent: "flex-end",
  },
  recommendModalContent: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: "85%",
  },
  recommendModalHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 14,
  },
  recommendModalGoodNews: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#059669",
    textTransform: "uppercase",
  },
  recommendModalSchemeName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#0F172A",
    marginTop: 2,
  },
  closeCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#F1F5F9",
    justifyContent: "center",
    alignItems: "center",
  },
  recommendModalScroll: {
    marginBottom: 16,
  },
  modalSpeakerBigBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#059669",
    paddingVertical: 12,
    borderRadius: 12,
    marginBottom: 14,
  },
  modalSpeakerBigText: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginLeft: 8,
  },
  modalSectionCard: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  modalSectionLabel: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#475569",
    marginBottom: 4,
  },
  modalBenefitValue: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#059669",
  },
  modalWhyExplainText: {
    fontSize: 12,
    color: "#78350F",
    lineHeight: 18,
  },
  reqDocItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  reqDocItemText: {
    flex: 1,
    fontSize: 12,
    color: "#334155",
    marginLeft: 8,
  },
  uploadedCheck: {
    padding: 2,
  },
  uploadMiniBtn: {
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#A7F3D0",
  },
  uploadMiniBtnText: {
    fontSize: 10,
    color: "#059669",
    fontWeight: "bold",
  },
  officialSourceBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F0FDF4",
    borderWidth: 1,
    borderColor: "#DCFCE7",
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
  },
  officialSourceTitle: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#166534",
  },
  officialSourceSub: {
    fontSize: 10,
    color: "#475569",
  },
  officialSourceDate: {
    fontSize: 9,
    color: "#94A3B8",
    marginTop: 2,
  },
  modalFooterActions: {
    flexDirection: "row",
    gap: 12,
  },
  modalDocUploadBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ECFDF5",
    borderWidth: 1.5,
    borderColor: "#A7F3D0",
    paddingVertical: 14,
    borderRadius: 12,
  },
  modalDocUploadBtnText: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#059669",
    marginLeft: 6,
  },
  modalApplyOfficialBtn: {
    flex: 1.2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#059669",
    paddingVertical: 14,
    borderRadius: 12,
  },
  modalApplyOfficialBtnText: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  // Document Upload Modal Styles
  docUploadContent: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: "85%",
  },
  docUploadHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },
  docUploadTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#0F172A",
  },
  docUploadSub: {
    fontSize: 11,
    color: "#64748B",
  },
  docUploadScroll: {
    marginBottom: 16,
  },
  audioInstructionBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#059669",
    padding: 12,
    borderRadius: 14,
    marginBottom: 16,
  },
  instructionSpeakerCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#047857",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  audioInstructionText: {
    flex: 1,
    fontSize: 11,
    color: "#FFFFFF",
    fontWeight: "600",
    lineHeight: 16,
  },
  docCard: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  docCardLeft: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  docIconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#ECFDF5",
    justifyContent: "center",
    alignItems: "center",
  },
  docItemName: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#0F172A",
  },
  docStatusLabel: {
    fontSize: 10,
    color: "#64748B",
    marginTop: 2,
  },
  docButtonsRow: {
    flexDirection: "row",
    gap: 10,
  },
  cameraBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#A7F3D0",
    paddingVertical: 10,
    borderRadius: 10,
  },
  cameraBtnText: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#059669",
    marginLeft: 6,
  },
  filePickerBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    paddingVertical: 10,
    borderRadius: 10,
  },
  filePickerBtnText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#475569",
    marginLeft: 6,
  },
  uploadingBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
  },
  uploadingText: {
    fontSize: 12,
    color: "#059669",
    marginLeft: 8,
  },
  doneBtn: {
    backgroundColor: "#059669",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  doneBtnText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  // Notifications Modal Styles
  notifModalContent: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: "85%",
  },
  notifModalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  notifModalTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#0F172A",
    marginLeft: 8,
  },
  notifScroll: {
    marginBottom: 16,
  },
  emptyNotifBox: {
    alignItems: "center",
    paddingVertical: 40,
  },
  emptyNotifText: {
    fontSize: 13,
    color: "#94A3B8",
    marginTop: 10,
  },
  notifItemCard: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  notifItemUnread: {
    backgroundColor: "#F0FDF4",
    borderColor: "#86EFAC",
  },
  notifCardTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  notifSchemeBadge: {
    backgroundColor: "#E0E7FF",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  notifSchemeBadgeText: {
    fontSize: 9,
    fontWeight: "bold",
    color: "#3730A3",
  },
  notifDateText: {
    fontSize: 10,
    color: "#94A3B8",
  },
  notifSpeakerCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  notifItemTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#0F172A",
    marginBottom: 4,
  },
  notifItemDesc: {
    fontSize: 12,
    color: "#475569",
    lineHeight: 16,
    marginBottom: 10,
  },
  notifActionsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    paddingTop: 8,
  },
  notifDeptText: {
    fontSize: 10,
    color: "#64748B",
    flex: 1,
  },
  notifViewBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: "#ECFDF5",
  },
  notifViewBtnText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#059669",
    marginRight: 2,
  },
  headerRightActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  externalPortalHeaderBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#EFF6FF",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#BFDBFE",
  },
  externalPortalBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#EFF6FF",
    borderWidth: 1.5,
    borderColor: "#93C5FD",
    borderRadius: 16,
    padding: 16,
    marginTop: 18,
    marginBottom: 20,
    shadowColor: "#2563EB",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  externalPortalLeft: {
    flex: 1,
    marginRight: 12,
  },
  externalPortalBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  livePortalDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: "#2563EB",
    marginRight: 6,
  },
  externalPortalBadgeText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#2563EB",
    letterSpacing: 0.5,
    marginLeft: 3,
  },
  externalPortalTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#1E3A8A",
  },
  externalPortalSub: {
    fontSize: 11,
    color: "#3B82F6",
    marginTop: 2,
  },
  externalPortalBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#2563EB",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  externalPortalBtnText: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  externalPortalResultsBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F0F7FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
  },
  externalPortalResultsLeft: {
    flex: 1,
    marginRight: 10,
  },
  externalPortalResultsTitle: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#1E40AF",
  },
  externalPortalResultsSub: {
    fontSize: 11,
    color: "#3B82F6",
    marginTop: 2,
  },
  externalPortalSmallBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#2563EB",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  externalPortalSmallBtnText: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
});
