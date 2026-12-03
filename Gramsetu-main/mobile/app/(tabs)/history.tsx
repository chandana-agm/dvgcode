import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, Platform, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { Audio } from "expo-av";
import { API_URL } from "../../config";
import { useLanguage } from '../../context/LanguageContext';

const CROP_NAME_MAP: Record<string, { kn: string; hi: string; en: string }> = {
    tomato: { kn: "ಟೊಮೇಟೊ", hi: "टमाटर", en: "Tomato" },
    potato: { kn: "ಆಲೂಗಡ್ಡೆ", hi: "आलू", en: "Potato" },
    onion: { kn: "ಈರುಳ್ಳಿ", hi: "प्याज", en: "Onion" },
    brinjal: { kn: "ಬದನೆಕಾಯಿ", hi: "बैंगन", en: "Brinjal" },
    chilli: { kn: "ಮೆಣಸಿನಕಾಯಿ", hi: "मिर्च", en: "Chilli" },
    capsicum: { kn: "ದಪ್ಪ ಮೆಣಸಿನಕಾಯಿ", hi: "शिमला मिर्च", en: "Capsicum" },
    cabbage: { kn: "ಎಲೆಕೋಸು", hi: "पत्तागोभी", en: "Cabbage" },
    ragi: { kn: "ರಾಗಿ", hi: "रागी", en: "Ragi" },
    maize: { kn: "ಮೆಕ್ಕೆಜೋಳ", hi: "मक्का", en: "Maize" },
    cotton: { kn: "ಹತ್ತಿ", hi: "कपास", en: "Cotton" },
    groundnut: { kn: "ಕಡಲೆಕಾಯಿ", hi: "मूंगफली", en: "Groundnut" },
};

const formatCommodity = (commStr: string, isKn: boolean, isHi: boolean) => {
    if (!commStr) return commStr;
    let text = commStr;
    for (const [key, trans] of Object.entries(CROP_NAME_MAP)) {
        const regex = new RegExp(key, 'gi');
        if (regex.test(text)) {
            const repl = isKn ? trans.kn : isHi ? trans.hi : trans.en;
            text = text.replace(regex, repl);
        }
    }
    return text;
};

const NAME_MAP: Record<string, { kn: string; hi: string; en: string }> = {
    "ramesh patil": { kn: "ರಮೇಶ್ ಪಾಟೀಲ್", hi: "रमेश पाटिल", en: "Ramesh Patil" },
    "ramesh hegde": { kn: "ರಮೇಶ್ ಹೆಗಡೆ", hi: "रमेश हेगड़े", en: "Ramesh Hegde" },
    "basavaraj patil": { kn: "ಬಸವರಾಜ್ ಪಾಟೀಲ್", hi: "बसवराज पाटिल", en: "Basavaraj Patil" },
    "deepa patil": { kn: "ದೀಪಾ ಪಾಟೀಲ್", hi: "दीपा पाटिल", en: "Deepa Patil" },
    "sumit": { kn: "ಸುಮಿತ್", hi: "सुमित", en: "Sumit" },
    "suresh": { kn: "ಸುರೇಶ್", hi: "सुरेश", en: "Suresh" },
    "ramesh": { kn: "ರಮೇಶ್", hi: "रमेश", en: "Ramesh" },
    "patil": { kn: "ಪಾಟೀಲ್", hi: "पाटिल", en: "Patil" },
    "hegde": { kn: "ಹೆಗಡೆ", hi: "हेगड़े", en: "Hegde" },
    "hubli agro traders": { kn: "ಹುಬ್ಬಳ್ಳಿ ಆಗ್ರೋ ಟ್ರೇಡರ್ಸ್", hi: "हुबली एग्रो ट्रेडर्स", en: "Hubli Agro Traders" },
};

const formatPersonName = (nameStr: string, isKn: boolean, isHi: boolean) => {
    if (!nameStr) return nameStr;
    const cleanKey = nameStr.toLowerCase().trim();
    if (NAME_MAP[cleanKey]) {
        return isKn ? NAME_MAP[cleanKey].kn : isHi ? NAME_MAP[cleanKey].hi : NAME_MAP[cleanKey].en;
    }
    let out = nameStr;
    if (isKn) {
        out = out
            .replace(/\bramesh\b/gi, 'ರಮೇಶ್')
            .replace(/\bpatil\b/gi, 'ಪಾಟೀಲ್')
            .replace(/\bhegde\b/gi, 'ಹೆಗಡೆ')
            .replace(/\bbasavaraj\b/gi, 'ಬಸವರಾಜ್')
            .replace(/\bdeepa\b/gi, 'ದೀಪಾ')
            .replace(/\bsumit\b/gi, 'ಸುಮಿತ್')
            .replace(/\bkumar\b/gi, 'ಕುಮಾರ್');
    } else if (isHi) {
        out = out
            .replace(/\bramesh\b/gi, 'रमेश')
            .replace(/\bpatil\b/gi, 'पाटिल')
            .replace(/\bhegde\b/gi, 'हेगड़े')
            .replace(/\bbasavaraj\b/gi, 'बसवराज')
            .replace(/\bdeepa\b/gi, 'दीपा')
            .replace(/\bsumit\b/gi, 'सुमित')
            .replace(/\bkumar\b/gi, 'कुमार');
    }
    return out;
};

const formatBuyer = (buyerStr: string, isKn: boolean, isHi: boolean) => {
    if (!buyerStr) return buyerStr;
    if (buyerStr.toLowerCase().startsWith('buyer')) {
        const suffix = buyerStr.replace(/buyer/i, '').trim();
        return isKn ? `ಖರೀದಿದಾರರು ${suffix}` : isHi ? `खरीदार ${suffix}` : buyerStr;
    }
    return formatPersonName(buyerStr, isKn, isHi);
};

export default function HistoryScreen() {
    const { isKannada, isHindi } = useLanguage();
    const [contracts, setContracts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [playingUrl, setPlayingUrl] = useState<string | null>(null);
    const soundRef = useRef<Audio.Sound | null>(null);
    const htmlAudioRef = useRef<any>(null);

    useEffect(() => {
        fetchContracts();
        return () => {
            if (soundRef.current) {
                soundRef.current.unloadAsync().catch(() => {});
            }
            if (htmlAudioRef.current) {
                try {
                    htmlAudioRef.current.pause();
                } catch (e) {}
                htmlAudioRef.current = null;
            }
        };
    }, []);

    const fetchContracts = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${API_URL}/ledger/list`);
            const data = await response.json();
            if (data.status === "success") {
                setContracts(data.contracts || []);
            }
        } catch (err) {
            console.error("Fetch error:", err);
        } finally {
            setLoading(false);
        }
    };

    const playAudio = async (contractId: string) => {
        const url = `${API_URL}/ledger/audio/${contractId}`;
        try {
            if (soundRef.current) {
                try {
                    await soundRef.current.stopAsync();
                    await soundRef.current.unloadAsync();
                } catch (e) {}
                soundRef.current = null;
            }
            if (htmlAudioRef.current) {
                try {
                    htmlAudioRef.current.pause();
                    htmlAudioRef.current.currentTime = 0;
                } catch (e) {}
                htmlAudioRef.current = null;
            }

            if (playingUrl === url) {
                setPlayingUrl(null);
                return;
            }

            setPlayingUrl(url);

            // Web native audio playback
            if (Platform.OS === 'web') {
                const audio = new (window as any).Audio(url);
                htmlAudioRef.current = audio;
                audio.onended = () => {
                    setPlayingUrl(null);
                    htmlAudioRef.current = null;
                };
                audio.onerror = (e: any) => {
                    console.error("HTML5 Audio playback error:", e);
                    setPlayingUrl(null);
                    htmlAudioRef.current = null;
                    Alert.alert(
                        isKannada ? "ಪ್ಲೇಬ್ಯಾಕ್ ದೋಷ" : isHindi ? "प्लेबैक त्रुटि" : "Playback Error", 
                        isKannada ? "ಆಡಿಯೋ ರೆಕಾರ್ಡ್ ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ." : isHindi ? "ऑडियो रिकॉर्ड लोड करने में विफल।" : "Failed to load audio record."
                    );
                };
                await audio.play();
                return;
            }

            // Mobile native audio playback
            const { sound } = await Audio.Sound.createAsync(
                { uri: url },
                { shouldPlay: true }
            );
            soundRef.current = sound;
            
            sound.setOnPlaybackStatusUpdate((status: any) => {
                if (status.isLoaded && status.didJustFinish) {
                    setPlayingUrl(null);
                }
            });
        } catch (err) {
            console.error("Playback error:", err);
            setPlayingUrl(null);
            Alert.alert(
                isKannada ? "ಪ್ಲೇಬ್ಯಾಕ್ ದೋಷ" : isHindi ? "प्लेबैक त्रुटि" : "Playback Error", 
                isKannada ? "ಆಡಿಯೋ ರೆಕಾರ್ಡ್ ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ." : isHindi ? "ऑडियो रिकॉर्ड लोड करने में विफल।" : "Failed to load audio record."
            );
        }
    };

    const pageTitle = isKannada ? 'ಚಟುವಟಿಕೆ ಇತಿಹಾಸ' : isHindi ? 'गतिविधि इतिहास' : 'Activity History';
    const sectionTitle = isKannada ? 'ಸತ್ಯ ಲೆಡ್ಜರ್ ದಾಖಲೆಗಳು' : isHindi ? 'सत्य लेजर रिकॉर्ड्स' : 'Satya Ledger Records';
    const loadingText = isKannada ? 'ಲೆಡ್ಜರ್ ಸಿಂಕ್ ಮಾಡಲಾಗುತ್ತಿದೆ...' : isHindi ? 'लेजर सिंक हो रहा है...' : 'Syncing Ledger...';
    const emptyTitle = isKannada ? 'ಯಾವುದೇ ಚಟುವಟಿಕೆ ದಾಖಲಾಗಿಲ್ಲ' : isHindi ? 'अभी तक कोई गतिविधि नहीं' : 'No Activity Yet';
    const emptyText = isKannada ? 'ನೀವು ರಚಿಸಿದ ಧ್ವನಿ ಒಪ್ಪಂದಗಳು ಮತ್ತು ದಾಖಲೆಗಳು ಇಲ್ಲಿ ಕಾಣಿಸಿಕೊಳ್ಳುತ್ತವೆ.' : isHindi ? 'आपके वॉयस अनुबंध और समझौते यहां दिखाई देंगे।' : 'Your voice contracts and agreements will appear here after you create them.';

    return (
        <View style={styles.outerContainer}>
            <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>{pageTitle}</Text>
                    <TouchableOpacity onPress={fetchContracts} style={styles.refreshBtn}>
                        <Ionicons name="refresh" size={20} color="#16A34A" />
                    </TouchableOpacity>
                </View>

                {loading ? (
                    <View style={styles.center}>
                        <ActivityIndicator size="large" color="#16A34A" />
                        <Text style={styles.loadingText}>{loadingText}</Text>
                    </View>
                ) : contracts.length === 0 ? (
                    <View style={styles.emptyState}>
                        <MaterialCommunityIcons name="history" size={80} color="#CBD5E1" />
                        <Text style={styles.emptyTitle}>{emptyTitle}</Text>
                        <Text style={styles.emptyText}>{emptyText}</Text>
                    </View>
                ) : (
                    <View style={styles.list}>
                        <Text style={styles.sectionTitle}>{sectionTitle}</Text>
                        {contracts.map((item, index) => {
                            const isAuth = (item.customer_verified === 1 || item.anti_fraud_status === "CUSTOMER_AUTHENTICATED");
                            const isPlaying = playingUrl === `${API_URL}/ledger/audio/${item.id}`;
                            const playLabel = isPlaying 
                                ? (isKannada ? "ಆಲಿಸಲಾಗುತ್ತಿದೆ..." : isHindi ? "चल रहा है..." : "Playing...")
                                : (isKannada ? "ರೆಕಾರ್ಡ್ ಆಲಿಸಿ" : isHindi ? "रिकॉर्डिंग सुनें" : "Listen Record");
                            const badgeLabel = isAuth 
                                ? (isKannada ? "ಗ್ರಾಹಕ ದೃಢೀಕರಿಸಲಾಗಿದೆ ✅" : isHindi ? "ग्राहक सत्यापित ✅" : "CUSTOMER AUTHENTICATED")
                                : (isKannada ? "ದೃಢೀಕರಣ ಬಾಕಿ ⏳" : isHindi ? "हस्ताक्षर प्रतीक्षित ⏳" : "AWAITING SIGN");
                            const farmerLabel = isKannada ? "ರೈತ" : isHindi ? "किसान" : "Farmer";

                            return (
                                <View key={index} style={styles.historyCard}>
                                    <View style={styles.cardHeader}>
                                        <View style={styles.iconBox}>
                                            <MaterialCommunityIcons name="file-lock" size={24} color="#16A34A" />
                                        </View>
                                        <View style={styles.info}>
                                            <Text style={styles.buyerName}>{formatBuyer(item.buyer, isKannada, isHindi)}</Text>
                                            <Text style={styles.date}>{item.timestamp}</Text>
                                        </View>
                                        <View style={styles.priceTag}>
                                            <Text style={styles.price}>₹{item.agreed_price}</Text>
                                        </View>
                                    </View>
                                    
                                    <View style={styles.details}>
                                        <Text style={styles.commodityText}>{formatCommodity(item.commodity, isKannada, isHindi)}</Text>
                                        {Boolean(item.farmer) ? <Text style={styles.farmerText}>{farmerLabel}: {formatPersonName(item.farmer, isKannada, isHindi)}</Text> : null}
                                    </View>

                                    <View style={styles.actions}>
                                        <TouchableOpacity 
                                            style={[styles.playBtn, isPlaying && styles.playingBtn]} 
                                            onPress={() => playAudio(item.id)}
                                        >
                                            <Ionicons 
                                                name={isPlaying ? "pause" : "play"} 
                                                size={18} 
                                                color={isPlaying ? "#FFF" : "#16A34A"} 
                                            />
                                            <Text style={[styles.playText, isPlaying && styles.playingText]}>
                                                {playLabel}
                                            </Text>
                                        </TouchableOpacity>
                                        
                                        <View style={[styles.verifiedBadge, isAuth ? styles.authVerifiedBadge : styles.pendingBadge]}>
                                            <Ionicons 
                                                name={isAuth ? "shield-checkmark" : "time-outline"} 
                                                size={13} 
                                                color={isAuth ? "#059669" : "#D97706"} 
                                            />
                                            <Text style={[isAuth ? styles.verifiedText : styles.pendingText]}>
                                                {badgeLabel}
                                            </Text>
                                        </View>
                                    </View>
                                </View>
                            );
                        })}
                    </View>
                )}
                <View style={{ height: 40 }} />
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    outerContainer: { flex: 1, backgroundColor: '#F8FAFC' },
    container: { flex: 1 },
    content: { 
        padding: 20, 
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        width: '100%',
        maxWidth: 1000,
        alignSelf: 'center',
    },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 },
    headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#0F172A' },
    refreshBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#DCFCE7', justifyContent: 'center', alignItems: 'center' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 100 },
    loadingText: { marginTop: 15, fontSize: 16, color: '#64748B', fontWeight: '500' },
    emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 80, paddingHorizontal: 30 },
    emptyTitle: { fontSize: 20, fontWeight: 'bold', color: '#1E293B', marginTop: 15 },
    emptyText: { fontSize: 14, color: '#64748B', textAlign: 'center', marginTop: 8, lineHeight: 20 },
    list: { marginTop: 5 },
    sectionTitle: { fontSize: 12, fontWeight: 'bold', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 15 },
    historyCard: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 18, marginBottom: 15, elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, borderWidth: 1, borderColor: '#F1F5F9' },
    cardHeader: { flexDirection: 'row', alignItems: 'center' },
    iconBox: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#DCFCE7', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
    info: { flex: 1 },
    buyerName: { fontSize: 16, fontWeight: 'bold', color: '#0F172A' },
    date: { fontSize: 12, color: '#94A3B8', marginTop: 2 },
    priceTag: { backgroundColor: '#F0FDF4', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, borderWidth: 1, borderColor: '#DCFCE7' },
    price: { fontSize: 15, fontWeight: 'bold', color: '#16A34A' },
    details: { marginTop: 14, paddingVertical: 8, borderTopWidth: 1, borderTopColor: '#F8FAFC' },
    commodityText: { fontSize: 14, fontWeight: '600', color: '#334155' },
    farmerText: { fontSize: 12, color: '#64748B', marginTop: 2 },
    actions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#F1F5F9' },
    playBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F0FDF4', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12, borderWidth: 1, borderColor: '#BBF7D0' },
    playingBtn: { backgroundColor: '#16A34A', borderColor: '#16A34A' },
    playText: { fontSize: 13, fontWeight: '600', color: '#16A34A', marginLeft: 6 },
    playingText: { color: '#FFFFFF' },
    verifiedBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
    authVerifiedBadge: { backgroundColor: '#ECFDF5' },
    pendingBadge: { backgroundColor: '#FEF3C7' },
    verifiedText: { fontSize: 10, fontWeight: 'bold', color: '#059669', marginLeft: 4, letterSpacing: 0.5 },
    pendingText: { fontSize: 10, fontWeight: 'bold', color: '#D97706', marginLeft: 4, letterSpacing: 0.5 },
});
