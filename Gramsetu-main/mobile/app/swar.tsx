import React, { useState, useRef, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Platform,
    Dimensions,
    ActivityIndicator,
    Alert,
    Modal,
    TextInput
} from "react-native";
import { Ionicons, MaterialIcons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Audio } from "expo-av";
import * as Speech from "expo-speech";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_URL } from "../config";
import { safeGoBack } from "../utils/safeNavigation";

const { width } = Dimensions.get("window");

interface ChatMessage {
    id: string;
    sender: "user" | "assistant";
    text: string;
    lang?: string;
    source?: string;
    action?: string;
    actionTitle?: string;
    timestamp: string;
}

const SUGGESTIONS: Record<string, { label: string; query: string }[]> = {
    "kn-IN": [
        { label: "🌾 ಕೊಯ್ಲು ರಕ್ಷಣೆ & ಪೂಲಿಂಗ್", query: "ಕೊಯ್ಲು ರಕ್ಷಣೆ ಮತ್ತು ಹಳ್ಳಿ ಮಟ್ಟದ ವಾಹನ ಪೂಲಿಂಗ್ ವಿವರ ನೀಡಿ" },
        { label: "🍅 ಟೊಮ್ಯಾಟೊ ಬೆಲೆ ಎಷ್ಟು?", query: "ಇಂದು ಟೊಮ್ಯಾಟೊ ಮಾರುಕಟ್ಟೆ ಬೆಲೆ ಎಷ್ಟು?" },
        { label: "🥔 ಆಲೂಗಡ್ಡೆ ದರ", query: "ಇಂದು ಆಲೂಗಡ್ಡೆ ಬೆಲೆ ಎಷ್ಟು?" },
        { label: "🧅 ಈರುಳ್ಳಿ ಬೆಲೆ", query: "ಇಂದು ಈರುಳ್ಳಿ ಬೆಲೆ ಎಷ್ಟು?" },
        { label: "❄️ ಕೋಲ್ಡ್ ಸ್ಟೋರೇಜ್ ಲಭ್ಯತೆ", query: "ಕೋಲ್ಡ್ ಸ್ಟೋರೇಜ್ ವಿವರಗಳು ಬೇಕು" },
        { label: "🚛 ಬೆಳೆ ಸಾಗಣೆ ವಾಹನಗಳು", query: "ಬೆಳೆ ಸಾಗಣೆಗೆ ಟ್ರಕ್ ವಾಹನ ಬಾಡಿಗೆ ಎಷ್ಟು?" },
        { label: "📜 ರೈತ ಯೋಜನೆಗಳು", query: "ಕರ್ನಾಟಕದ ರೈತರಿಗೆ ಯಾವ ಯೋಜನೆಗಳು ಲಭ್ಯವಿವೆ?" },
        { label: "🛡️ ಸತ್ಯ ಲೆಡ್ಜರ್", query: "ವಂಚನೆ ಮುಕ್ತ ಸತ್ಯ ಲೆಡ್ಜರ್ ಒಪ್ಪಂದ ವಿವರ" }
    ],
    "hi-IN": [
        { label: "🌾 फसल पूलिंग / हार्वेस्ट रेस्क्यू", query: "हार्वेस्ट रेस्क्यू और वाहन पूलिंग की जानकारी दें" },
        { label: "🍅 टमाटर का भाव?", query: "आज टमाटर का मंडी भाव कितना है?" },
        { label: "🥔 आलू की कीमत", query: "आज आलू का भाव कितना है?" },
        { label: "🧅 प्याज का रेट", query: "आज प्याज का भाव क्या है?" },
        { label: "❄️ कोल्ड स्टोरेज किराया", query: "कोल्ड स्टोरेज भंडारण किराया कितना है?" },
        { label: "🚛 फसल परिवहन वाहन", query: "फसल परिवहन के लिए गाड़ी का किराया कितना है?" },
        { label: "📜 सरकारी योजनाएं", query: "किसानों के लिए कौन सी सरकारी योजनाएं हैं?" }
    ],
    "en-IN": [
        { label: "🌾 Harvest Rescue & Pooling", query: "Show harvest rescue pooling and smart selling options" },
        { label: "🍅 Tomato Mandi Price", query: "What is today's tomato price in Dharwad?" },
        { label: "🥔 Potato Price", query: "What is today's potato price?" },
        { label: "🧅 Onion Rate", query: "What is today's onion rate?" },
        { label: "❄️ Cold Storage Facilities", query: "What cold storage facilities are available?" },
        { label: "🚛 Transport Logistics", query: "What transport vehicles are available for crops?" },
        { label: "📜 Government Schemes", query: "What government schemes are available for farmers?" }
    ]
};

const WELCOME_MESSAGES: Record<string, string> = {
    "kn-IN": "ನಮಸ್ಕಾರ ರೈತ ಬಾಂಧವರೇ! ನಾನು ನಿಮ್ಮ ಗ್ರಾಮ-ಸೇತು ಧ್ವನಿ ಸಹಾಯಕ. ಬೆಳೆ ಬೆಲೆ, ಹವಾಮಾನ, ಕೋಲ್ಡ್ ಸ್ಟೋರೇಜ್ ಅಥವಾ ವಾಹನ ಸಾಗಣೆ ಬಗ್ಗೆ ಕೇಳಿ.",
    "hi-IN": "नमस्ते किसान भाई! मैं ग्राम-सेतु वॉयस और चैट सहायक हूँ। मंडी भाव, कोल्ड स्टोरेज, ट्रांसपोर्ट या योजनाओं के बारे में पूछें।",
    "en-IN": "Namaste Farmer! I am Gram-Setu AI Assistant. Ask about live APMC mandi prices, cold storages, transport bookings, or government schemes."
};

export default function SwarScreen() {
    const router = useRouter();
    const [selectedLang, setSelectedLang] = useState<"kn-IN" | "hi-IN" | "en-IN">("kn-IN");
    const [viewMode, setViewMode] = useState<"chat" | "voice">("chat");

    // Chat History State
    const [messages, setMessages] = useState<ChatMessage[]>([
        {
            id: "msg-welcome",
            sender: "assistant",
            text: WELCOME_MESSAGES["kn-IN"],
            lang: "kn-IN",
            source: "Database Verified Registry",
            timestamp: "ಇಂದು"
        }
    ]);

    // Text & Query State
    const [inputText, setInputText] = useState("");
    const [loading, setLoading] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [activeSpeakingId, setActiveSpeakingId] = useState<string | null>(null);

    // Voice Recording & Duration State
    const recordingRef = useRef<Audio.Recording | null>(null);
    const soundRef = useRef<Audio.Sound | null>(null);
    const timerRef = useRef<any>(null);
    const chatScrollRef = useRef<ScrollView | null>(null);
    const [isRecording, setIsRecording] = useState(false);
    const [recordingDuration, setRecordingDuration] = useState(0);
    const [voiceStatusText, setVoiceStatusText] = useState("ಕೇಳಲು ಮೈಕ್ ಒತ್ತಿ...");

    // Confirmation Modal State (Farmer Safety Guard)
    const [confirmModalVisible, setConfirmModalVisible] = useState(false);
    const [pendingAction, setPendingAction] = useState<any | null>(null);

    useEffect(() => {
        AsyncStorage.getItem("preferred_language").then((saved) => {
            if (saved === "kn-IN" || saved === "hi-IN" || saved === "en-IN") {
                setSelectedLang(saved as any);
                setMessages([
                    {
                        id: "msg-welcome",
                        sender: "assistant",
                        text: WELCOME_MESSAGES[saved],
                        lang: saved as any,
                        source: "Database Verified Registry",
                        timestamp: saved === "kn-IN" ? "ಇಂದು" : saved === "hi-IN" ? "आज" : "Today"
                    }
                ]);
            }
        });
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
            if (soundRef.current) soundRef.current.unloadAsync().catch(() => {});
            if (recordingRef.current) recordingRef.current.stopAndUnloadAsync().catch(() => {});
            Speech.stop();
        };
    }, []);

    // Scroll to bottom when message arrives
    useEffect(() => {
        setTimeout(() => {
            chatScrollRef.current?.scrollToEnd({ animated: true });
        }, 150);
    }, [messages]);

    // Switch Language
    const handleSwitchLanguage = (lang: "kn-IN" | "hi-IN" | "en-IN") => {
        setSelectedLang(lang);
        AsyncStorage.setItem("preferred_language", lang);
        const welcomeText = WELCOME_MESSAGES[lang];
        setMessages(prev => [
            ...prev,
            {
                id: `lang-switch-${Date.now()}`,
                sender: "assistant",
                text: welcomeText,
                lang: lang,
                source: "Language Updated",
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }
        ]);
        speakText(welcomeText, lang);
    };

    // Format Seconds into MM:SS
    const formatDuration = (secs: number) => {
        const m = Math.floor(secs / 60);
        const s = secs % 60;
        return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
    };

    // Native & Web Audio Recording
    async function startRecording() {
        if (Platform.OS === "web") {
            const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
            if (SpeechRec) {
                const recognition = new SpeechRec();
                recognition.lang = selectedLang;
                recognition.continuous = false;
                recognition.interimResults = false;

                recognition.onstart = () => {
                    setIsRecording(true);
                    setRecordingDuration(0);
                    setVoiceStatusText(
                        selectedLang === "hi-IN" ? "सुन रहा हूँ..." : selectedLang === "en-IN" ? "Listening..." : "ಕೇಳಿಸಿಕೊಳ್ಳುತ್ತಿದ್ದೇನೆ..."
                    );
                    timerRef.current = setInterval(() => {
                        setRecordingDuration(prev => prev + 1);
                    }, 1000);
                };

                recognition.onresult = (event: any) => {
                    if (timerRef.current) clearInterval(timerRef.current);
                    setIsRecording(false);
                    const transcript = event.results[0][0].transcript;
                    setInputText(transcript);
                    processTextQuery(transcript);
                };

                recognition.onerror = (event: any) => {
                    if (timerRef.current) clearInterval(timerRef.current);
                    setIsRecording(false);
                    setVoiceStatusText("ಧ್ವನಿ ಗುರುತಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಟೈಪ್ ಮಾಡಿ.");
                };

                recognition.onend = () => {
                    if (timerRef.current) clearInterval(timerRef.current);
                    setIsRecording(false);
                };

                try {
                    recognition.start();
                } catch (e) {
                    if (timerRef.current) clearInterval(timerRef.current);
                    setIsRecording(false);
                    setVoiceStatusText("ಮೈಕ್ರೊಫೋನ್ ಸಕ್ರಿಯಗೊಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.");
                }
                return;
            }
        }

        try {
            if (soundRef.current) {
                await soundRef.current.stopAsync();
                await soundRef.current.unloadAsync();
                soundRef.current = null;
            }

            await Audio.requestPermissionsAsync();
            await Audio.setAudioModeAsync({
                allowsRecordingIOS: true,
                playsInSilentModeIOS: true,
            });

            const { recording } = await Audio.Recording.createAsync(
                Audio.RecordingOptionsPresets.HIGH_QUALITY
            );

            recordingRef.current = recording;
            setIsRecording(true);
            setRecordingDuration(0);
            setVoiceStatusText(
                selectedLang === "hi-IN" ? "सुन रहा हूँ..." : selectedLang === "en-IN" ? "Listening..." : "ಕೇಳಿಸಿಕೊಳ್ಳುತ್ತಿದ್ದೇನೆ..."
            );

            timerRef.current = setInterval(() => {
                setRecordingDuration(prev => prev + 1);
            }, 1000);
        } catch (err) {
            console.log("Start error:", err);
            setVoiceStatusText("ಮೈಕ್ರೊಫೋನ್ ಆರಂಭಿಸಲು ದೋಷ ಕಂಡುಬಂದಿದೆ.");
        }
    }

    async function stopRecording() {
        if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
        }

        if (!recordingRef.current) {
            setIsRecording(false);
            return;
        }

        try {
            setLoading(true);
            setVoiceStatusText("ಧ್ವನಿ ಸಂಸ್ಕರಿಸಲಾಗುತ್ತಿದೆ...");

            await recordingRef.current.stopAndUnloadAsync();
            const uri = recordingRef.current.getURI();
            recordingRef.current = null;
            setIsRecording(false);

            if (!uri) {
                setLoading(false);
                return;
            }

            const formData = new FormData();
            if (Platform.OS === "web") {
                const res = await fetch(uri);
                const blob = await res.blob();
                formData.append("file", blob, `voice_${Date.now()}.m4a`);
            } else {
                formData.append("file", {
                    uri: uri,
                    name: `voice_${Date.now()}.m4a`,
                    type: "audio/m4a"
                } as any);
            }
            formData.append("language", selectedLang);

            const res = await fetch(`${API_URL}/swar/transcribe`, {
                method: "POST",
                body: formData,
                mode: "cors"
            });

            if (!res.ok) throw new Error("Server communication failed");
            const data = await res.json();

            const queryText = data.transcript || (selectedLang === "kn-IN" ? "ಧ್ವನಿ ಪ್ರಶ್ನೆ" : "Voice Query");
            setInputText(queryText);
            
            // Add to messages and process response
            const userMsg: ChatMessage = {
                id: `msg-user-${Date.now()}`,
                sender: "user",
                text: queryText,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            };
            setMessages(prev => [...prev, userMsg]);

            const detectedLangCode = data.detected_language || selectedLang.split("-")[0];
            const voiceLang = detectedLangCode === "hi" ? "hi-IN" : detectedLangCode === "en" ? "en-IN" : "kn-IN";

            const assistantMsg: ChatMessage = {
                id: `msg-ast-${Date.now()}`,
                sender: "assistant",
                text: data.response,
                lang: voiceLang,
                source: data.source || "Database Verified",
                action: data.action,
                actionTitle: data.action_title,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            };
            setMessages(prev => [...prev, assistantMsg]);

            speakText(data.response, voiceLang);

            if (data.action && data.action !== "none") {
                setPendingAction({
                    ...data,
                    transcript: queryText
                });
                setConfirmModalVisible(true);
            }
        } catch (err) {
            console.log("Stop error:", err);
            setVoiceStatusText("ಧ್ವನಿ ಸಂಸ್ಕರಣೆ ವಿಫಲವಾಗಿದೆ. ದಯವಿಟ್ಟು ಪಠ್ಯದಲ್ಲಿ ಬರೆಯಿರಿ.");
        } finally {
            setLoading(false);
            recordingRef.current = null;
        }
    }

    // Process Text or Chip Query
    async function processTextQuery(queryText: string) {
        if (!queryText.trim()) return;

        const cleanQ = queryText.trim();
        setInputText("");

        const userMsg: ChatMessage = {
            id: `msg-user-${Date.now()}`,
            sender: "user",
            text: cleanQ,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages(prev => [...prev, userMsg]);
        setLoading(true);

        try {
            const res = await fetch(`${API_URL}/swar/chat`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    query: cleanQ,
                    language_hint: selectedLang.split("-")[0]
                })
            });

            if (!res.ok) throw new Error("Server communication failed");
            const data = await res.json();

            const detectedLangCode = data.detected_language || selectedLang.split("-")[0];
            const voiceLang = detectedLangCode === "hi" ? "hi-IN" : detectedLangCode === "en" ? "en-IN" : "kn-IN";

            const assistantMsg: ChatMessage = {
                id: `msg-ast-${Date.now()}`,
                sender: "assistant",
                text: data.response,
                lang: voiceLang,
                source: data.source || "Database Verified",
                action: data.action,
                actionTitle: data.action_title,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            };
            setMessages(prev => [...prev, assistantMsg]);

            speakText(data.response, voiceLang);

            if (data.action && data.action !== "none") {
                setPendingAction({
                    ...data,
                    transcript: cleanQ
                });
                setConfirmModalVisible(true);
            }
        } catch (err) {
            console.error("Process error:", err);
            const fallbackMsg: ChatMessage = {
                id: `msg-err-${Date.now()}`,
                sender: "assistant",
                text: selectedLang === "hi-IN"
                    ? "सर्वर से कनेक्ट करने में असमर्थ। कृपया नेटवर्क जांचें।"
                    : selectedLang === "en-IN"
                    ? "Unable to reach server. Please check your connection."
                    : "ಸರ್ವರ್ ಸಂಪರ್ಕ ಸಾಧ್ಯವಾಗುತ್ತಿಲ್ಲ. ದಯವಿಟ್ಟು ನೆಟ್‌ವರ್ಕ್ ಪರಿಶೀಲಿಸಿ.",
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            };
            setMessages(prev => [...prev, fallbackMsg]);
        } finally {
            setLoading(false);
        }
    }

    // Speak Text with expo-speech
    const speakText = (textToSpeak: string, langToUse?: string, msgId?: string) => {
        try {
            Speech.stop();
            setIsSpeaking(true);
            if (msgId) setActiveSpeakingId(msgId);
            const targetLang = langToUse || selectedLang;
            Speech.speak(textToSpeak, {
                language: targetLang,
                pitch: 1.0,
                rate: 0.92,
                onDone: () => {
                    setIsSpeaking(false);
                    setActiveSpeakingId(null);
                },
                onError: () => {
                    setIsSpeaking(false);
                    setActiveSpeakingId(null);
                }
            });
        } catch (e) {
            setIsSpeaking(false);
            setActiveSpeakingId(null);
        }
    };

    // Execute Confirmed Farmer Action
    const executeConfirmedAction = () => {
        if (!pendingAction) return;
        setConfirmModalVisible(false);

        const act = pendingAction.action;
        if (act === "open_weather") router.push("/weather");
        else if (act === "open_prices") router.push("/prices");
        else if (act === "open_tips") router.push("/tips");
        else if (act === "open_schemes") router.push("/schemes");
        else if (act === "open_ledger") router.push("/ledger");
        else if (act === "open_scanner" || act === "open_harvest_rescue") router.push("/harvest-rescue" as any);
        else if (act === "open_mandi") router.push("/greenmandi");
        else if (act === "open_storage") router.push("/storage" as any);
        else if (act === "open_transport") router.push("/transport" as any);
    };

    return (
        <View style={styles.webContainer}>
            <View style={styles.container}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity 
                        onPress={() => safeGoBack(router)} 
                        style={styles.iconButton}
                    >
                        <Ionicons name="arrow-back" size={24} color="#1E293B" />
                    </TouchableOpacity>
                    <View style={styles.headerTitleContainer}>
                        <Text style={styles.headerTitle}>Swar Setu (ಧ್ವನಿ ಸೇತು)</Text>
                        <Text style={styles.headerSubtitle}>AI Multilingual Farmer Assistant</Text>
                    </View>
                    <TouchableOpacity
                        style={styles.clearChatBtn}
                        onPress={() => setMessages([{
                            id: "msg-welcome-new",
                            sender: "assistant",
                            text: WELCOME_MESSAGES[selectedLang],
                            lang: selectedLang,
                            source: "Database Verified",
                            timestamp: "Just now"
                        }])}
                    >
                        <MaterialCommunityIcons name="broom" size={20} color="#64748B" />
                    </TouchableOpacity>
                </View>

                {/* Multilingual Selector Chips */}
                <View style={styles.languageRow}>
                    <TouchableOpacity
                        style={[styles.langBtn, selectedLang === "kn-IN" && styles.langBtnActive]}
                        onPress={() => handleSwitchLanguage("kn-IN")}
                    >
                        <Text style={[styles.langText, selectedLang === "kn-IN" && styles.langTextActive]}>
                            🌾 ಕನ್ನಡ
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.langBtn, selectedLang === "hi-IN" && styles.langBtnActive]}
                        onPress={() => handleSwitchLanguage("hi-IN")}
                    >
                        <Text style={[styles.langText, selectedLang === "hi-IN" && styles.langTextActive]}>
                            🇮🇳 हिन्दी
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.langBtn, selectedLang === "en-IN" && styles.langBtnActive]}
                        onPress={() => handleSwitchLanguage("en-IN")}
                    >
                        <Text style={[styles.langText, selectedLang === "en-IN" && styles.langTextActive]}>
                            🌐 English
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* View Mode Toggle: Chat Thread vs Big Mic Visualizer */}
                <View style={styles.modeToggleRow}>
                    <TouchableOpacity
                        style={[styles.modeTab, viewMode === "chat" && styles.modeTabActive]}
                        onPress={() => setViewMode("chat")}
                    >
                        <Ionicons name="chatbubbles-outline" size={16} color={viewMode === "chat" ? "#16A34A" : "#64748B"} />
                        <Text style={[styles.modeTabText, viewMode === "chat" && styles.modeTabTextActive]}>Chat Assistant</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.modeTab, viewMode === "voice" && styles.modeTabActive]}
                        onPress={() => setViewMode("voice")}
                    >
                        <Ionicons name="mic-outline" size={16} color={viewMode === "voice" ? "#16A34A" : "#64748B"} />
                        <Text style={[styles.modeTabText, viewMode === "voice" && styles.modeTabTextActive]}>Voice Visualizer</Text>
                    </TouchableOpacity>
                </View>

                {/* MAIN CONTENT AREA */}
                {viewMode === "voice" ? (
                    /* VOICE VISUALIZER VIEW */
                    <ScrollView contentContainerStyle={styles.voiceScrollContent} showsVerticalScrollIndicator={false}>
                        <View style={styles.visualizerContainer}>
                            <View style={[styles.durationBadge, isRecording && styles.durationBadgeActive]}>
                                <View style={[styles.recordDot, isRecording && styles.recordDotActive]} />
                                <Text style={[styles.durationText, isRecording && styles.durationTextActive]}>
                                    {isRecording ? `RECORDING: ${formatDuration(recordingDuration)}` : "TAP MIC TO SPEAK"}
                                </Text>
                            </View>

                            <View style={styles.wavesRow}>
                                {[...Array(6)].map((_, i) => (
                                    <View
                                        key={`l-${i}`}
                                        style={[
                                            styles.waveLine,
                                            {
                                                height: isRecording ? 14 + ((i * 8 + (recordingDuration * 12)) % 48) : 6,
                                                opacity: 0.3 + (i / 6) * 0.7
                                            }
                                        ]}
                                    />
                                ))}

                                <View style={[styles.micOuterRing, isRecording && styles.micOuterRingActive]}>
                                    <TouchableOpacity
                                        style={[styles.micButton, isRecording && styles.micButtonActive]}
                                        onPress={isRecording ? stopRecording : startRecording}
                                        disabled={loading}
                                    >
                                        {loading ? (
                                            <ActivityIndicator size="large" color="#FFFFFF" />
                                        ) : (
                                            <Ionicons name={isRecording ? "stop" : "mic"} size={44} color="#FFFFFF" />
                                        )}
                                    </TouchableOpacity>
                                </View>

                                {[...Array(6)].map((_, i) => (
                                    <View
                                        key={`r-${i}`}
                                        style={[
                                            styles.waveLine,
                                            {
                                                height: isRecording ? 14 + (((5 - i) * 8 + (recordingDuration * 12)) % 48) : 6,
                                                opacity: 1 - (i / 6) * 0.7
                                            }
                                        ]}
                                    />
                                ))}
                            </View>

                            <Text style={styles.micSubInstruction}>{voiceStatusText}</Text>
                        </View>

                        {/* Quick Prompts */}
                        <Text style={styles.suggestionsTitle}>
                            {selectedLang === "hi-IN" ? "पूछने के सुझाव:" : selectedLang === "en-IN" ? "Suggested Questions:" : "ಪರಿಕ್ಷಿಸಲು ಪ್ರಯತ್ನಿಸಿ:"}
                        </Text>
                        <View style={styles.suggestionsList}>
                            {(SUGGESTIONS[selectedLang] || SUGGESTIONS["kn-IN"]).map((item, idx) => (
                                <TouchableOpacity
                                    key={idx}
                                    style={styles.suggestChip}
                                    onPress={() => {
                                        setViewMode("chat");
                                        processTextQuery(item.query);
                                    }}
                                >
                                    <Text style={styles.chipText}>{item.label}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </ScrollView>
                ) : (
                    /* CHAT THREAD VIEW */
                    <View style={{ flex: 1 }}>
                        <ScrollView
                            ref={chatScrollRef}
                            contentContainerStyle={styles.chatScrollContent}
                            showsVerticalScrollIndicator={false}
                        >
                            {/* Suggested Prompts Horizon Bar */}
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll}>
                                {(SUGGESTIONS[selectedLang] || SUGGESTIONS["kn-IN"]).map((item, idx) => (
                                    <TouchableOpacity
                                        key={idx}
                                        style={styles.suggestChip}
                                        onPress={() => processTextQuery(item.query)}
                                    >
                                        <Text style={styles.chipText}>{item.label}</Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>

                            {/* Message Bubbles */}
                            {messages.map((msg) => (
                                <View
                                    key={msg.id}
                                    style={[
                                        styles.messageRow,
                                        msg.sender === "user" ? styles.messageRowUser : styles.messageRowAssistant
                                    ]}
                                >
                                    {msg.sender === "assistant" && (
                                        <View style={styles.botAvatar}>
                                            <MaterialCommunityIcons name="robot" size={18} color="#16A34A" />
                                        </View>
                                    )}

                                    <View
                                        style={[
                                            styles.bubble,
                                            msg.sender === "user" ? styles.bubbleUser : styles.bubbleAssistant
                                        ]}
                                    >
                                        {msg.sender === "assistant" && (
                                            <View style={styles.bubbleMetaHeader}>
                                                <View style={styles.verifiedBadge}>
                                                    <MaterialCommunityIcons name="database-check" size={12} color="#16A34A" />
                                                    <Text style={styles.verifiedBadgeText}>
                                                        {msg.source || "Database Verified"}
                                                    </Text>
                                                </View>
                                                <TouchableOpacity
                                                    style={styles.bubbleSpeakBtn}
                                                    onPress={() => speakText(msg.text, msg.lang, msg.id)}
                                                >
                                                    <Ionicons
                                                        name={activeSpeakingId === msg.id && isSpeaking ? "volume-high" : "volume-medium-outline"}
                                                        size={16}
                                                        color={activeSpeakingId === msg.id && isSpeaking ? "#16A34A" : "#64748B"}
                                                    />
                                                </TouchableOpacity>
                                            </View>
                                        )}

                                        <Text
                                            style={[
                                                styles.bubbleText,
                                                msg.sender === "user" ? styles.bubbleTextUser : styles.bubbleTextAssistant
                                            ]}
                                        >
                                            {msg.text}
                                        </Text>

                                        {/* Action Button inside Assistant Bubble */}
                                        {msg.action && msg.action !== "none" && (
                                            <TouchableOpacity
                                                style={styles.bubbleActionBtn}
                                                onPress={() => {
                                                    setPendingAction({
                                                        action: msg.action,
                                                        action_title: msg.actionTitle,
                                                        confirmation_prompt: "Open this feature?"
                                                    });
                                                    setConfirmModalVisible(true);
                                                }}
                                            >
                                                <Ionicons name="arrow-forward-circle" size={16} color="#FFFFFF" />
                                                <Text style={styles.bubbleActionBtnText}>
                                                    {msg.actionTitle || "Open Action"}
                                                </Text>
                                            </TouchableOpacity>
                                        )}

                                        <Text
                                            style={[
                                                styles.bubbleTime,
                                                msg.sender === "user" ? styles.bubbleTimeUser : styles.bubbleTimeAssistant
                                            ]}
                                        >
                                            {msg.timestamp}
                                        </Text>
                                    </View>
                                </View>
                            ))}

                            {loading ? (
                                <View style={styles.loadingBubbleRow}>
                                    <View style={styles.botAvatar}>
                                        <MaterialCommunityIcons name="robot" size={18} color="#16A34A" />
                                    </View>
                                    <View style={styles.loadingBubble}>
                                        <ActivityIndicator size="small" color="#16A34A" />
                                        <Text style={styles.loadingBubbleText}>
                                            {selectedLang === "hi-IN" ? "डेटाबेस में खोज रहा हूँ..." : selectedLang === "en-IN" ? "Querying database..." : "ಡೇಟಾಬೇಸ್‌ನಲ್ಲಿ ಹುಡುಕಲಾಗುತ್ತಿದೆ..."}
                                        </Text>
                                    </View>
                                </View>
                            ) : null}
                        </ScrollView>

                        {/* Bottom Chat Input Bar */}
                        <View style={styles.inputContainer}>
                            <TouchableOpacity
                                style={[styles.inlineMicBtn, isRecording && styles.inlineMicBtnActive]}
                                onPress={isRecording ? stopRecording : startRecording}
                            >
                                <Ionicons name={isRecording ? "stop" : "mic"} size={22} color={isRecording ? "#FFFFFF" : "#16A34A"} />
                            </TouchableOpacity>

                            <TextInput
                                style={styles.chatInput}
                                placeholder={
                                    selectedLang === "hi-IN"
                                        ? "सवाल पूछें (उदा. आज आलू का भाव)..."
                                        : selectedLang === "en-IN"
                                        ? "Type query (e.g. Tomato price)..."
                                        : "ಪ್ರಶ್ನೆ ಕೇಳಿ (ಉದಾ. ಟೊಮ್ಯಾಟೊ ಬೆಲೆ ಎಷ್ಟು)..."
                                }
                                value={inputText}
                                onChangeText={setInputText}
                                placeholderTextColor="#94A3B8"
                                onSubmitEditing={() => processTextQuery(inputText)}
                            />

                            <TouchableOpacity
                                style={[styles.sendBtn, !inputText.trim() && styles.sendBtnDisabled]}
                                onPress={() => processTextQuery(inputText)}
                                disabled={!inputText.trim() || loading}
                            >
                                <Ionicons name="send" size={18} color="#FFFFFF" />
                            </TouchableOpacity>
                        </View>
                    </View>
                )}

                {/* Confirmation Modal */}
                <Modal visible={confirmModalVisible} animationType="fade" transparent={true}>
                    <View style={styles.modalOverlay}>
                        <View style={styles.confirmModalContent}>
                            <View style={styles.confirmHeader}>
                                <View style={styles.confirmIconBox}>
                                    <Ionicons name="help-buoy" size={28} color="#16A34A" />
                                </View>
                                <View style={{ flex: 1, marginLeft: 12 }}>
                                    <Text style={styles.confirmTitle}>
                                        {pendingAction?.action_title || "Confirm Action"}
                                    </Text>
                                    <Text style={styles.confirmSubtitle}>
                                        Voice Intent Confirmation (ಖಚಿತಪಡಿಸಿ)
                                    </Text>
                                </View>
                            </View>

                            <View style={styles.confirmDetailsBox}>
                                <Text style={styles.confirmQueryLabel}>RECOGNIZED QUERY / INTENT:</Text>
                                <Text style={styles.confirmQueryText}>
                                    "{pendingAction?.transcript || inputText}"
                                </Text>

                                <View style={styles.confirmPromptBox}>
                                    <Ionicons name="alert-circle" size={18} color="#059669" />
                                    <Text style={styles.confirmPromptText}>
                                        {pendingAction?.confirmation_prompt || "Do you wish to proceed to this section?"}
                                    </Text>
                                </View>
                            </View>

                            <View style={styles.confirmBtnRow}>
                                <TouchableOpacity
                                    style={styles.cancelBtn}
                                    onPress={() => setConfirmModalVisible(false)}
                                >
                                    <Text style={styles.cancelBtnText}>ರದ್ದುಮಾಡಿ (Cancel)</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={styles.proceedBtn}
                                    onPress={executeConfirmedAction}
                                >
                                    <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
                                    <Text style={styles.proceedBtnText}>ಮುಂದುವರಿಯಿರಿ (Confirm & Open)</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                </Modal>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    webContainer: {
        flex: 1,
        backgroundColor: "#F8FAFC",
        alignItems: "center",
        width: "100%",
    },
    container: {
        flex: 1,
        backgroundColor: "#F8FAFC",
        width: "100%",
        maxWidth: 1000,
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingTop: Platform.OS === "ios" ? 56 : 40,
        paddingBottom: 12,
        backgroundColor: "#FFFFFF",
        borderBottomWidth: 1,
        borderBottomColor: "#E2E8F0",
    },
    iconButton: {
        padding: 6,
    },
    clearChatBtn: {
        padding: 6,
    },
    headerTitleContainer: {
        alignItems: "center",
    },
    headerTitle: {
        fontSize: 17,
        fontWeight: "bold",
        color: "#1E293B",
    },
    headerSubtitle: {
        fontSize: 11,
        color: "#16A34A",
        fontWeight: "500",
    },
    languageRow: {
        flexDirection: "row",
        paddingHorizontal: 16,
        paddingVertical: 10,
        backgroundColor: "#FFFFFF",
        gap: 8,
        borderBottomWidth: 1,
        borderBottomColor: "#F1F5F9",
    },
    langBtn: {
        flex: 1,
        paddingVertical: 8,
        backgroundColor: "#F1F5F9",
        borderRadius: 10,
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#E2E8F0",
    },
    langBtnActive: {
        backgroundColor: "#ECFDF5",
        borderColor: "#16A34A",
    },
    langText: {
        fontSize: 12,
        fontWeight: "600",
        color: "#64748B",
    },
    langTextActive: {
        color: "#16A34A",
        fontWeight: "bold",
    },
    modeToggleRow: {
        flexDirection: "row",
        backgroundColor: "#FFFFFF",
        paddingHorizontal: 16,
        paddingBottom: 8,
        gap: 12,
    },
    modeTab: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 8,
        backgroundColor: "#F8FAFC",
        gap: 6,
    },
    modeTabActive: {
        backgroundColor: "#DCFCE7",
    },
    modeTabText: {
        fontSize: 12,
        fontWeight: "600",
        color: "#64748B",
    },
    modeTabTextActive: {
        color: "#16A34A",
        fontWeight: "bold",
    },
    voiceScrollContent: {
        padding: 16,
        alignItems: "center",
    },
    visualizerContainer: {
        backgroundColor: "#FFFFFF",
        borderRadius: 20,
        padding: 24,
        alignItems: "center",
        width: "100%",
        borderWidth: 1,
        borderColor: "#E2E8F0",
        marginBottom: 20,
    },
    durationBadge: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F1F5F9",
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 20,
        marginBottom: 20,
        gap: 6,
    },
    durationBadgeActive: {
        backgroundColor: "#FEE2E2",
    },
    recordDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: "#94A3B8",
    },
    recordDotActive: {
        backgroundColor: "#EF4444",
    },
    durationText: {
        fontSize: 11,
        fontWeight: "bold",
        color: "#475569",
        letterSpacing: 0.5,
    },
    durationTextActive: {
        color: "#DC2626",
    },
    wavesRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 4,
        marginBottom: 16,
    },
    waveLine: {
        width: 4,
        backgroundColor: "#16A34A",
        borderRadius: 2,
    },
    micOuterRing: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: "#DCFCE7",
        justifyContent: "center",
        alignItems: "center",
        marginHorizontal: 12,
    },
    micOuterRingActive: {
        backgroundColor: "#FEE2E2",
    },
    micButton: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: "#16A34A",
        justifyContent: "center",
        alignItems: "center",
        elevation: 4,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
    },
    micButtonActive: {
        backgroundColor: "#EF4444",
    },
    micSubInstruction: {
        fontSize: 12,
        color: "#64748B",
        textAlign: "center",
        fontWeight: "500",
    },
    chipsScroll: {
        paddingVertical: 8,
        marginBottom: 10,
    },
    suggestionsTitle: {
        fontSize: 12,
        fontWeight: "bold",
        color: "#64748B",
        marginBottom: 10,
        textTransform: "uppercase",
        letterSpacing: 0.5,
        alignSelf: "flex-start",
    },
    suggestionsList: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
    },
    suggestChip: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderWidth: 1,
        borderColor: "#E2E8F0",
        marginRight: 8,
    },
    chipText: {
        fontSize: 12,
        fontWeight: "600",
        color: "#334155",
    },
    chatScrollContent: {
        padding: 16,
        paddingBottom: 20,
    },
    messageRow: {
        flexDirection: "row",
        marginBottom: 14,
        alignItems: "flex-start",
    },
    messageRowUser: {
        justifyContent: "flex-end",
    },
    messageRowAssistant: {
        justifyContent: "flex-start",
    },
    botAvatar: {
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: "#DCFCE7",
        justifyContent: "center",
        alignItems: "center",
        marginRight: 8,
        marginTop: 2,
    },
    bubble: {
        maxWidth: "82%",
        padding: 12,
        borderRadius: 16,
    },
    bubbleUser: {
        backgroundColor: "#16A34A",
        borderBottomRightRadius: 2,
    },
    bubbleAssistant: {
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E2E8F0",
        borderBottomLeftRadius: 2,
    },
    bubbleMetaHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 6,
        gap: 12,
    },
    verifiedBadge: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        backgroundColor: "#F0FDF4",
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 6,
    },
    verifiedBadgeText: {
        fontSize: 10,
        fontWeight: "bold",
        color: "#16A34A",
    },
    bubbleSpeakBtn: {
        padding: 2,
    },
    bubbleText: {
        fontSize: 13,
        lineHeight: 19,
    },
    bubbleTextUser: {
        color: "#FFFFFF",
        fontWeight: "500",
    },
    bubbleTextAssistant: {
        color: "#1E293B",
        fontWeight: "400",
    },
    bubbleActionBtn: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#16A34A",
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
        marginTop: 8,
        alignSelf: "flex-start",
        gap: 6,
    },
    bubbleActionBtnText: {
        color: "#FFFFFF",
        fontSize: 11,
        fontWeight: "bold",
    },
    bubbleTime: {
        fontSize: 9,
        marginTop: 4,
        alignSelf: "flex-end",
    },
    bubbleTimeUser: {
        color: "rgba(255,255,255,0.7)",
    },
    bubbleTimeAssistant: {
        color: "#94A3B8",
    },
    loadingBubbleRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 12,
    },
    loadingBubble: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: "#E2E8F0",
        gap: 8,
    },
    loadingBubbleText: {
        fontSize: 12,
        color: "#64748B",
        fontStyle: "italic",
    },
    inputContainer: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderTopWidth: 1,
        borderTopColor: "#E2E8F0",
        gap: 8,
    },
    inlineMicBtn: {
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: "#DCFCE7",
        justifyContent: "center",
        alignItems: "center",
    },
    inlineMicBtnActive: {
        backgroundColor: "#EF4444",
    },
    chatInput: {
        flex: 1,
        backgroundColor: "#F1F5F9",
        borderRadius: 20,
        paddingHorizontal: 14,
        paddingVertical: 8,
        fontSize: 13,
        color: "#1E293B",
        maxHeight: 80,
    },
    sendBtn: {
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: "#16A34A",
        justifyContent: "center",
        alignItems: "center",
    },
    sendBtnDisabled: {
        backgroundColor: "#CBD5E1",
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.5)",
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },
    confirmModalContent: {
        backgroundColor: "#FFFFFF",
        borderRadius: 20,
        padding: 20,
        width: "92%",
        maxWidth: 420,
    },
    confirmHeader: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 14,
    },
    confirmIconBox: {
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: "#DCFCE7",
        justifyContent: "center",
        alignItems: "center",
    },
    confirmTitle: {
        fontSize: 15,
        fontWeight: "bold",
        color: "#1E293B",
    },
    confirmSubtitle: {
        fontSize: 11,
        color: "#059669",
    },
    confirmDetailsBox: {
        backgroundColor: "#F8FAFC",
        borderRadius: 12,
        padding: 12,
        borderWidth: 1,
        borderColor: "#E2E8F0",
        marginBottom: 16,
    },
    confirmQueryLabel: {
        fontSize: 9,
        fontWeight: "bold",
        color: "#94A3B8",
        marginBottom: 4,
    },
    confirmQueryText: {
        fontSize: 13,
        fontWeight: "600",
        color: "#1E293B",
        marginBottom: 10,
        fontStyle: "italic",
    },
    confirmPromptBox: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F0FDF4",
        padding: 8,
        borderRadius: 8,
        gap: 8,
        marginTop: 4,
    },
    confirmPromptText: {
        fontSize: 12,
        fontWeight: "bold",
        color: "#065F46",
        flex: 1,
    },
    confirmBtnRow: {
        flexDirection: "row",
        gap: 10,
    },
    cancelBtn: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 12,
        backgroundColor: "#F1F5F9",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#CBD5E1",
    },
    cancelBtnText: {
        fontSize: 12,
        fontWeight: "bold",
        color: "#475569",
    },
    proceedBtn: {
        flex: 1.5,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 12,
        borderRadius: 12,
        backgroundColor: "#16A34A",
        gap: 6,
    },
    proceedBtnText: {
        fontSize: 12,
        fontWeight: "bold",
        color: "#FFFFFF",
    },
});
