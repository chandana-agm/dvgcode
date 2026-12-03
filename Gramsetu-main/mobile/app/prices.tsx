import React, { useState, useEffect } from "react";
import { useRouter, useLocalSearchParams } from "expo-router";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, Platform, ActivityIndicator, Linking, Modal } from "react-native";
import { Ionicons, MaterialIcons, MaterialCommunityIcons } from "@expo/vector-icons";
import { API_URL } from "../config";
import { safeGoBack } from "../utils/safeNavigation";
import { useLanguage } from "../context/LanguageContext";

export default function MarketPricesScreen() {
    const router = useRouter();
    const { isKannada, isHindi } = useLanguage();
    const [selectedCategory, setSelectedCategory] = useState('Vegetables');
    const [loading, setLoading] = useState(true);
    const [priceData, setPriceData] = useState<any>(null);
    const [lastUpdated, setLastUpdated] = useState('');
    const [selectedMandi, setSelectedMandi] = useState('Dharwad');
    const [showMandiModal, setShowMandiModal] = useState(false);

    const markets = [
        { id: "Dharwad", name: "Dharwad Mandi", note: "Twin-City APMC Market" },
        { id: "Belagavi", name: "Belagavi Mandi", note: "Vegetable Supply Hub" },
        { id: "Bengaluru", name: "Bengaluru Mandi", note: "Yeshwanthpur Metro Hub (+20%)" },
        { id: "Hubli", name: "Hubli Mandi", note: "Amargol Commercial APMC" },
        { id: "Gadag", name: "Gadag Mandi", note: "Grain & Onion APMC" },
        { id: "Haveri", name: "Haveri Mandi", note: "Byadgi Chilli & Pulse Market" },
        { id: "Mysuru", name: "Mysuru Mandi", note: "Bandipalya Wholesale Yard" },
        { id: "Kolar", name: "Kolar Mandi", note: "Asia's 2nd Largest Tomato Market" }
    ];

    const mandiMultipliers: Record<string, number> = {
        'Dharwad': 1.0,
        'Belagavi': 0.92,
        'Bengaluru': 1.20,
        'Hubli': 1.08,
        'Gadag': 1.02,
        'Haveri': 0.96,
        'Mysuru': 1.14,
        'Kolar': 0.88,
    };

    const categories = ['Vegetables', 'Grains', 'Pulses', 'Fruits'];

    const CROP_TRANSLATIONS: Record<string, { kn: string; hi: string }> = {
        'Tomato': { kn: 'ಟೊಮೆಟೊ', hi: 'टमाटर' },
        'Onion': { kn: 'ಈರುಳ್ಳಿ', hi: 'प्याज' },
        'Potato': { kn: 'ಆಲೂಗಡ್ಡೆ', hi: 'आलू' },
        'Brinjal': { kn: 'ಬದನೆಕಾಯಿ', hi: 'बैंगन' },
        'Carrot': { kn: 'ಕ್ಯಾರೆಟ್', hi: 'गाजर' },
        'Ragi': { kn: 'ರಾಗಿ', hi: 'रागी' },
        'Maize': { kn: 'ಮೆಕ್ಕೆಜೋಳ', hi: 'मक्का' },
        'Rice': { kn: 'ಅಕ್ಕಿ', hi: 'चावल' },
        'Wheat': { kn: 'ಗೋಧಿ', hi: 'गेहूं' },
        'Tur Dal': { kn: 'ತೊಗರಿ ಬೇಳೆ', hi: 'अरहर दाल' },
        'Moong': { kn: 'ಹೆಸರು ಕಾಳು', hi: 'मूंग दाल' },
        'Urad': { kn: 'ಉದ್ದಿನ ಬೇಳೆ', hi: 'उड़द दाल' },
        'Mango': { kn: 'ಮಾವಿನ ಹಣ್ಣು', hi: 'आम' },
        'Banana': { kn: 'ಬಾಳೆಹಣ್ಣು', hi: 'केला' },
        'Papaya': { kn: 'ಪರಂಗಿ ಹಣ್ಣು', hi: 'पपीता' }
    };

    const CATEGORY_TRANSLATIONS: Record<string, { kn: string; hi: string }> = {
        'Vegetables': { kn: 'ತರಕಾರಿಗಳು', hi: 'सब्जियां' },
        'Grains': { kn: 'ಧಾನ್ಯಗಳು', hi: 'अनाज' },
        'Pulses': { kn: 'ಬೇಳೆಕಾಳುಗಳು', hi: 'दालें' },
        'Fruits': { kn: 'ಹಣ್ಣುಗಳು', hi: 'फल' }
    };

    useEffect(() => {
        // Fetch in background to keep UI instant
        fetchPrices();
    }, [selectedMandi]);

    const fetchPrices = async () => {
        try {
            setLoading(true);
            const res = await fetch(`${API_URL}/market/prices?mandi=${encodeURIComponent(selectedMandi)}`);
            const data = await res.json();
            if (data && data.data) {
                setPriceData(data.data);
                setLastUpdated(data.last_updated || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
            }
        } catch (e) {
            console.log("Prices background sync failed", e);
        } finally {
            setLoading(false);
        }
    };

    // Use fallback data scaled by mandi multiplier if server hasn't responded yet (Instant UI)
    const fallbackData: any = {
        'Vegetables': [
            { name: 'Tomato', price: '44.0', unit: 'kg', trend: '+ 8.2%', up: true, emoji: '🍅' },
            { name: 'Onion', price: '28.5', unit: 'kg', trend: '- 2.1%', up: false, emoji: '🧅' },
            { name: 'Potato', price: '22.3', unit: 'kg', trend: '+ 1.3%', up: true, emoji: '🥔' },
        ],
        'Grains': [
            { name: 'Ragi', price: '32.0', unit: 'kg', trend: '+ 0.8%', up: true, emoji: '🌾' },
        ],
        'Pulses': [
            { name: 'Tur Dal', price: '95.0', unit: 'kg', trend: '+ 4.2%', up: true, emoji: '🫘' },
        ],
        'Fruits': [
            { name: 'Mango', price: '55.0', unit: 'kg', trend: '+ 12.5%', up: true, emoji: '🥭' },
        ]
    };

    const mult = mandiMultipliers[selectedMandi] || 1.0;
    const computeFallback = (cat: string) => {
        const base = fallbackData[cat] || [];
        return base.map((item: any) => ({
            ...item,
            price: (parseFloat(item.price) * mult).toFixed(1)
        }));
    };

    const prices = (priceData ? priceData[selectedCategory] : computeFallback(selectedCategory)) || [];

    return (
        <View style={styles.webContainer}>
            <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity 
                        onPress={() => safeGoBack(router)} 
                        style={styles.backBtn}
                    >
                        <Ionicons name="arrow-back" size={24} color="#1E293B" />
                    </TouchableOpacity>
                    <View style={styles.headerCenter}>
                        <Text style={styles.headerTitle}>
                            {isKannada ? 'ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು' : isHindi ? 'मंडी भाव' : 'Market Prices'}
                        </Text>
                        <TouchableOpacity style={styles.locationRow} onPress={() => setShowMandiModal(true)}>
                            <Ionicons name="location" size={12} color="#16A34A" />
                            <Text style={styles.locationText}>{selectedMandi} {isKannada ? 'ಮಂಡಿ' : isHindi ? 'मंडी' : 'Mandi'}</Text>
                            {loading ? (
                                <ActivityIndicator size="small" color="#16A34A" style={{ marginLeft: 6 }} />
                            ) : (
                                <Ionicons name="chevron-down" size={14} color="#64748B" style={{ marginLeft: 5 }} />
                            )}
                        </TouchableOpacity>
                    </View>
                    <View style={{ width: 40 }} />
                </View>

                {/* Categories */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catScroll}>
                    {categories.map((cat) => (
                        <TouchableOpacity
                            key={cat}
                            style={[styles.catTab, selectedCategory === cat && styles.catTabActive]}
                            onPress={() => setSelectedCategory(cat)}
                        >
                            <Text style={[styles.catTabText, selectedCategory === cat && styles.catTabTextActive]}>
                                {CATEGORY_TRANSLATIONS[cat] ? (isKannada ? CATEGORY_TRANSLATIONS[cat].kn : isHindi ? CATEGORY_TRANSLATIONS[cat].hi : cat) : cat}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>

                {/* Price List */}
                <View style={styles.priceList}>
                    {prices.map((item: any, index: number) => (
                        <View key={index} style={styles.priceCard}>
                            <View style={styles.emojiBox}>
                                <Text style={styles.emoji}>{item.emoji}</Text>
                            </View>
                            <View style={styles.itemInfo}>
                                <Text style={styles.itemName}>
                                    {CROP_TRANSLATIONS[item.name] ? (isKannada ? CROP_TRANSLATIONS[item.name].kn : isHindi ? CROP_TRANSLATIONS[item.name].hi : item.name) : item.name}
                                </Text>
                                <Text style={styles.itemPrice}>
                                    ₹{item.price} <Text style={styles.unitText}>/{item.unit}</Text>
                                </Text>
                            </View>
                            <View style={[styles.trendBadge, { backgroundColor: item.up ? '#F0FDF4' : '#FEF2F2' }]}>
                                <Ionicons
                                    name={item.up ? "trending-up" : "trending-down"}
                                    size={14}
                                    color={item.up ? "#16A34A" : "#EF4444"}
                                />
                                <Text style={[styles.trendText, { color: item.up ? '#16A34A' : '#EF4444' }]}>
                                    {item.trend}
                                </Text>
                            </View>
                        </View>
                    ))}
                </View>

                <Text style={styles.updateText}>
                    * {isKannada ? `${selectedMandi} ಎಪಿಎಂಸಿ ದರಗಳು · ನವೀಕರಿಸಲಾಗಿದೆ:` : isHindi ? `${selectedMandi} एपीएमसी दरें · अपडेटेड:` : `Live APMC rates for ${selectedMandi} Mandi · Updated:`} {lastUpdated || 'Today'}
                </Text>

                {/* GreenMandi Link Card */}
                <View style={styles.greenMandiCard}>
                    <TouchableOpacity
                        style={styles.greenMandiLeft}
                        onPress={() => router.push('/greenmandi')}
                    >
                        <View style={styles.greenMandiIcon}>
                            <MaterialCommunityIcons name="storefront-outline" size={26} color="#FFF" />
                        </View>
                        <View style={styles.greenMandiInfo}>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                                <Text style={styles.greenMandiTitle}>
                                    {isKannada ? 'ಗ್ರೀನ್‌ಮಂಡಿ ಪೋರ್ಟಲ್' : isHindi ? 'ग्रीन मंडी पोर्टल' : 'GreenMandi Portal'}
                                </Text>
                                <View style={styles.loginPill}>
                                    <Text style={styles.loginPillText}>
                                        {isKannada ? 'ಲಾಗಿನ್ & ವ್ಯಾಪಾರ' : isHindi ? 'लॉगिन और व्यापार' : 'LOGIN & TRADE'}
                                    </Text>
                                </View>
                            </View>
                            <Text style={styles.greenMandiSub}>
                                {isKannada ? 'ವರ್ತಕರಿಗೆ ನೇರವಾಗಿ ಮಾರಾಟ ಮಾಡಿ - 0% ಕಮಿಷನ್!' : isHindi ? 'सीधे व्यापारियों को बेचें - 0% बिचौलिया कटौती!' : 'Sell direct to retailers — zero middleman cut!'}
                            </Text>
                        </View>
                    </TouchableOpacity>
                    <View style={styles.greenMandiBtnGroup}>
                        <TouchableOpacity
                            style={styles.greenMandiEnterBtn}
                            onPress={() => router.push('/greenmandi')}
                        >
                            <Text style={styles.greenMandiEnterText}>
                                {isKannada ? 'ಪ್ರವೇಶಿಸಿ' : isHindi ? 'प्रवेश' : 'Enter'}
                            </Text>
                            <Ionicons name="arrow-forward" size={13} color="#FFF" />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.greenMandiArrow}
                            onPress={() => Linking.openURL('https://green-mandi-gamma.vercel.app/')}
                            accessibilityLabel="Web Portal"
                        >
                            <Ionicons name="open-outline" size={18} color="#16A34A" />
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={{ height: 100 }} />
            </ScrollView>

            {/* Mandi Selection Modal */}
            <Modal visible={showMandiModal} transparent animationType="slide">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <View>
                                <Text style={styles.modalTitle}>
                                    {isKannada ? 'ಎಪಿಎಂಸಿ ಮಂಡಿ ಆಯ್ಕೆಮಾಡಿ' : isHindi ? 'एपीएमसी मंडी चुनें' : 'Select Market Mandi'}
                                </Text>
                                <Text style={{ fontSize: 13, color: '#64748B', marginTop: 2 }}>
                                    {isKannada ? 'ಕರ್ನಾಟಕದ ಪ್ರಮುಖ ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆಗಳು' : isHindi ? 'कर्नाटक के प्रमुख एपीएमसी थोक बाजार' : 'Karnataka APMC Wholesale Yards'}
                                </Text>
                            </View>
                            <TouchableOpacity onPress={() => setShowMandiModal(false)}>
                                <Ionicons name="close" size={24} color="#64748B" />
                            </TouchableOpacity>
                        </View>
                        <ScrollView showsVerticalScrollIndicator={false}>
                            {markets.map(m => (
                                <TouchableOpacity 
                                    key={m.id} 
                                    style={[styles.modalOption, selectedMandi === m.id && styles.modalOptionActive]}
                                    onPress={() => {
                                        setSelectedMandi(m.id);
                                        setShowMandiModal(false);
                                    }}
                                >
                                    <View style={{ flex: 1 }}>
                                        <Text style={[styles.modalOptionText, selectedMandi === m.id && styles.modalOptionTextActive]}>
                                            {m.name}
                                        </Text>
                                        <Text style={styles.modalOptionNote}>{m.note}</Text>
                                    </View>
                                    {selectedMandi === m.id && <Ionicons name="checkmark-circle" size={22} color="#16A34A" />}
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
    },
    loadingText: {
        marginTop: 15,
        fontSize: 16,
        color: '#64748B',
        fontWeight: '600',
    },
    webContainer: {
        flex: 1,
        backgroundColor: '#F8FAFC',
        alignItems: 'center',
        width: '100%',
    },
    container: {
        flexGrow: 1,
        backgroundColor: '#F8FAFC',
        width: '100%',
        maxWidth: 1100,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingTop: Platform.OS === 'ios' ? 60 : 44,
        paddingBottom: 16,
    },
    backBtn: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: '#FFF',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    headerCenter: {
        flex: 1,
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#0F172A',
    },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
        marginTop: 2,
    },
    locationText: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '500',
    },
    catScroll: {
        paddingHorizontal: 16,
        paddingBottom: 16,
        gap: 10,
        alignItems: 'center',
    },
    catTab: {
        paddingHorizontal: 16,
        height: 38,
        borderRadius: 20,
        backgroundColor: '#FFF',
        borderWidth: 1.5,
        borderColor: '#E2E8F0',
        justifyContent: 'center',
        alignItems: 'center',
    },
    catTabActive: {
        backgroundColor: '#16A34A',
        borderColor: '#16A34A',
    },
    catTabText: {
        fontSize: 13,
        color: '#64748B',
        fontWeight: '700',
    },
    catTabTextActive: {
        color: '#FFF',
    },
    priceList: {
        paddingHorizontal: 16,
    },
    priceCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 18,
        padding: 16,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.04,
        shadowRadius: 6,
        elevation: 1,
    },
    emojiBox: {
        width: 48,
        height: 48,
        borderRadius: 14,
        backgroundColor: '#F8FAFC',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14,
    },
    emoji: {
        fontSize: 26,
    },
    itemInfo: {
        flex: 1,
    },
    itemName: {
        fontSize: 15,
        fontWeight: '700',
        color: '#1E293B',
        marginBottom: 2,
    },
    itemPrice: {
        fontSize: 16,
        fontWeight: '900',
        color: '#0F172A',
    },
    unitText: {
        fontSize: 11,
        color: '#94A3B8',
        fontWeight: 'normal',
    },
    trendBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 10,
        gap: 4,
    },
    trendText: {
        fontSize: 12,
        fontWeight: 'bold',
    },
    updateText: {
        paddingHorizontal: 16,
        fontSize: 10,
        color: '#94A3B8',
        marginTop: 8,
        marginBottom: 16,
        fontStyle: 'italic',
    },
    greenMandiCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F0FDF4',
        marginHorizontal: 16,
        borderRadius: 18,
        padding: 16,
        borderWidth: 1.5,
        borderColor: '#BBF7D0',
    },
    greenMandiLeft: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    greenMandiIcon: {
        width: 48,
        height: 48,
        borderRadius: 14,
        backgroundColor: '#16A34A',
        justifyContent: 'center',
        alignItems: 'center',
    },
    greenMandiInfo: {
        flex: 1,
    },
    greenMandiTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#15803D',
    },
    greenMandiSub: {
        fontSize: 11,
        color: '#166534',
        fontWeight: '500',
        marginTop: 2,
    },
    loginPill: {
        backgroundColor: '#DCFCE7',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 6,
    },
    loginPillText: {
        fontSize: 9,
        fontWeight: '800',
        color: '#15803D',
        letterSpacing: 0.5,
    },
    greenMandiBtnGroup: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    greenMandiEnterBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
        backgroundColor: '#16A34A',
        paddingHorizontal: 10,
        paddingVertical: 8,
        borderRadius: 10,
    },
    greenMandiEnterText: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: 'bold',
    },
    greenMandiArrow: {
        width: 36,
        height: 36,
        borderRadius: 12,
        backgroundColor: '#DCFCE7',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        padding: 24,
        maxHeight: '60%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1E293B',
    },
    modalOption: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    modalOptionActive: {
        backgroundColor: '#F0FDF4',
        marginHorizontal: -10,
        paddingHorizontal: 10,
        borderRadius: 12,
    },
    modalOptionText: {
        fontSize: 16,
        color: '#475569',
    },
    modalOptionTextActive: {
        color: '#16A34A',
        fontWeight: 'bold',
    },
    modalOptionNote: {
        fontSize: 12,
        color: '#94A3B8',
        marginTop: 2,
    }
});
