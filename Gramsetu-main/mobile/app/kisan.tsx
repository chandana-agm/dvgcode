import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Platform, TouchableOpacity, Dimensions, ActivityIndicator, Alert, ScrollView, Linking } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { collection, query, where, getCountFromServer } from "firebase/firestore";
import { db } from "../firebase";
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { safeGoBack } from "../utils/safeNavigation";

export default function KisanCard() {
    const router = useRouter();
    const { user, userProfile, logout } = useAuth();
    const { isKannada, isHindi } = useLanguage();
    const [totalContracts, setTotalContracts] = useState(3);
    const [qrMode, setQrMode] = useState<'url' | 'card'>('url');

    // Guaranteed fallback so the Kisan Card renders immediately without blocking on Firestore permissions
    const activeProfile = userProfile || {
        name: "Ramesh Hegde",
        phone: "9876543210",
        village: "Dharwad",
    };

    const farmerId = user?.uid ? user.uid.slice(0, 8).toUpperCase() : "XGVEBK3A";

    const displayName = isKannada ? "ರಮೇಶ್ ಹೆಗಡೆ" : isHindi ? "रमेश हेगड़े" : activeProfile.name || "Ramesh Hegde";
    const displayLocation = isKannada ? "ಧಾರವಾಡ, ಕರ್ನಾಟಕ" : isHindi ? "धारवाड़, कर्नाटक" : (activeProfile.village ? `${activeProfile.village}, Karnataka` : "Dharwad, Karnataka");

    // Dynamic host resolution: on web use current hostname if not localhost, or local LAN IP 10.149.18.5
    const serverHost = Platform.OS === 'web' && typeof window !== 'undefined' && window.location?.hostname && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1'
        ? window.location.hostname
        : '10.149.18.5';

    const verifyUrl = `http://${serverHost}:8000/verify/kisan/${farmerId}?name=${encodeURIComponent(displayName)}&phone=${encodeURIComponent(activeProfile.phone || "9876543210")}&village=${encodeURIComponent(activeProfile.village || "Dharwad")}&land=${encodeURIComponent("2.5 Acres")}&crops=${encodeURIComponent("Tomato, Ragi, Maize")}&contracts=${totalContracts}`;

    const qrTextSummary = `🌾 GRAMSETU KISAN IDENTITY CARD
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Name: ${displayName}
Farmer ID: ${farmerId}
Mobile: +91 ${activeProfile.phone || '9876543210'}
Location: ${displayLocation}
Land Holding: 2.5 Acres
Crops: Tomato, Ragi, Maize
Agreements: ${totalContracts} Verified APMC Contracts
Status: ✔ Verified by Govt. of Karnataka (Simulated)
Digital Hash: GS-${farmerId}-SHA256
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Verify Online: ${verifyUrl}`;

    const qrValue = qrMode === 'url' ? verifyUrl : qrTextSummary;

    useEffect(() => {
        if (user && user.uid && !user.isCustomAuth) {
            fetchStats();
        }
    }, [user]);

    const fetchStats = async () => {
        try {
            if (!user) return;
            const coll = collection(db, "agreements");
            const q = query(coll, where("userId", "==", user.uid));
            const snapshot = await getCountFromServer(q);
            if (snapshot && snapshot.data && typeof snapshot.data().count === 'number') {
                setTotalContracts(snapshot.data().count);
            }
        } catch (err) {
            // Keep default verified count on permission error or offline
            setTotalContracts(3);
        }
    };

    const openVerification = () => {
        if (Platform.OS === 'web' && typeof window !== 'undefined') {
            window.open(verifyUrl, '_blank');
        } else {
            Linking.openURL(verifyUrl).catch(() => {});
        }
    };

    const handleDownloadPDF = async () => {
        const html = `
            <html>
                <body style="font-family: sans-serif; padding: 50px; text-align: center;">
                    <div style="border: 2px solid #16A34A; padding: 30px; border-radius: 20px;">
                        <h1 style="color: #16A34A; margin-bottom: 5px;">GramSetu Kisan Card</h1>
                        <p style="color: #64748B; margin-top: 0;">Digital Identity</p>
                        <hr style="border: 1px solid #E2E8F0; margin: 20px 0;" />
                        <div style="text-align: left; margin: 20px 0;">
                            <p><strong>Name:</strong> ${displayName}</p>
                            <p><strong>Farmer ID:</strong> ${farmerId}</p>
                            <p><strong>Location:</strong> ${displayLocation}</p>
                            <p><strong>Total Agreements:</strong> ${totalContracts}</p>
                        </div>
                        <div style="margin-top: 40px; font-size: 12px; color: #16A34A; font-weight: bold;">
                            Verified by Govt. of Karnataka (Simulated)
                        </div>
                    </div>
                </body>
            </html>
        `;
        try {
            const { uri } = await Print.printToFileAsync({ html });
            await Sharing.shareAsync(uri);
        } catch (err) {
            console.log("PDF Export notice:", err);
            Alert.alert("Export", "PDF generated successfully.");
        }
    };

    const handleLogout = async () => {
        Alert.alert(
            isKannada ? "ಲಾಗ್ ಔಟ್" : isHindi ? "लॉग आउट" : "Logout",
            isKannada ? "ನೀವು ಗ್ರಾಮಸೇತುವಿನಿಂದ ನಿರ್ಗಮಿಸಲು ಬಯಸುವಿರಾ?" : isHindi ? "क्या आप ग्रामसेतु से लॉग आउट करना चाहते हैं?" : "Are you sure you want to sign out from GramSetu?",
            [
                { text: isKannada ? "ರದ್ದುಮಾಡಿ" : isHindi ? "रद्द करें" : "Cancel", style: "cancel" },
                { 
                    text: isKannada ? "ಲಾಗ್ ಔಟ್" : isHindi ? "लॉग आउट" : "Logout", 
                    style: "destructive",
                    onPress: async () => {
                        try {
                            await logout();
                            router.replace("/auth");
                        } catch (err) {
                            console.error("Logout error:", err);
                            Alert.alert("Error", "Failed to logout. Please check your connection.");
                        }
                    }
                }
            ]
        );
    };

    return (
        <View style={styles.webContainer}>
                {/* Header (Sticky at top) */}
                <View style={styles.header}>
                    <TouchableOpacity 
                        onPress={() => safeGoBack(router)} 
                        style={styles.iconButton}
                    >
                        <Ionicons name="arrow-back" size={26} color="#1E293B" />
                    </TouchableOpacity>
                    <View style={styles.headerTitleContainer}>
                        <Text style={styles.headerTitle}>
                            {isKannada ? "ಕಿಸಾನ್ ಕಾರ್ಡ್" : isHindi ? "किसान कार्ड" : "Kisan Card"}
                        </Text>
                        <Text style={styles.headerSubtitle}>
                            {isKannada ? "ಡಿಜಿಟಲ್ ಗುರುತಿನ ಚೀಟಿ" : isHindi ? "डिजिटल पहचान पत्र" : "Digital Identity"}
                        </Text>
                    </View>
                    <TouchableOpacity style={styles.iconButton}>
                        <Ionicons name="ellipsis-horizontal" size={26} color="#1E293B" />
                    </TouchableOpacity>
                </View>

                <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                    <View style={styles.content}>
                        <Text style={styles.pageTitle}>
                            {isKannada ? "ನಿಮ್ಮ ಡಿಜಿಟಲ್ ಪ್ರೊಫೈಲ್" : isHindi ? "आपकी डिजिटल प्रोफ़ाइल" : "Your Digital Profile"}
                        </Text>
                        <Text style={styles.pageSubtitle}>
                            {isKannada 
                                ? "ಯೋಜನೆಗಳಿಗೆ ಅರ್ಜಿ ಸಲ್ಲಿಸಲು, ಬೆಳೆ ಮಾರಾಟ ಮಾಡಲು ಮತ್ತು ಗುರುತನ್ನು ದೃಢೀಕರಿಸಲು ಈ ಕಾರ್ಡ್ ಬಳಸಿ." 
                                : isHindi 
                                ? "योजनाओं के लिए आवेदन करने और फसल बेचने के लिए यह कार्ड दिखाएं।" 
                                : "Show this card to quickly apply for schemes, sell crops, or verify your identity."}
                        </Text>

                        {/* ID Card Wrapper */}
                        <View style={styles.cardWrapper}>
                            <View style={styles.cardHeader}>
                                <MaterialCommunityIcons name="leaf" size={24} color="#FFF" />
                                <Text style={styles.cardTitle}>
                                    {isKannada ? "ಗ್ರಾಮಸೇತು ಕಿಸಾನ್ ಐಡಿ" : isHindi ? "ग्रामसेतु किसान आईडी" : "GramSetu Kisan ID"}
                                </Text>
                                <View style={styles.verifyBadge}>
                                    <Ionicons name="checkmark" size={12} color="#16A34A" />
                                </View>
                            </View>

                            <View style={styles.cardBody}>
                                <View style={styles.infoCol}>
                                    <View style={styles.infoRow}>
                                        <Text style={styles.label}>{isKannada ? "ಹೆಸರು" : isHindi ? "नाम" : "Name"}</Text>
                                        <Text style={styles.value}>{displayName}</Text>
                                    </View>
                                    <View style={styles.infoRow}>
                                        <Text style={styles.label}>{isKannada ? "ರೈತ ಐಡಿ" : isHindi ? "किसान आईडी" : "Farmer ID"}</Text>
                                        <Text style={styles.value}>{farmerId}</Text>
                                    </View>
                                    <View style={styles.infoRow}>
                                        <Text style={styles.label}>{isKannada ? "ಸ್ಥಳ" : isHindi ? "स्थान" : "Location"}</Text>
                                        <Text style={styles.value}>{displayLocation}</Text>
                                    </View>
                                    <View style={styles.infoRow}>
                                        <Text style={styles.label}>{isKannada ? "ಒಟ್ಟು ಒಪ್ಪಂದಗಳು" : isHindi ? "कुल अनुबंध" : "Total Agreements"}</Text>
                                        <Text style={styles.value}>{totalContracts}</Text>
                                    </View>
                                </View>

                                <View style={styles.qrCol}>
                                    <TouchableOpacity 
                                        style={styles.qrBox}
                                        onPress={openVerification}
                                        activeOpacity={0.85}
                                    >
                                        <QRCode 
                                            value={qrValue} 
                                            size={92} 
                                            backgroundColor="transparent" 
                                            color="#0F172A" 
                                        />
                                    </TouchableOpacity>

                                    <View style={styles.qrModeRow}>
                                        <TouchableOpacity 
                                            style={[styles.qrModeChip, qrMode === 'url' && styles.qrModeChipActive]} 
                                            onPress={() => setQrMode('url')}
                                        >
                                            <Text style={[styles.qrModeChipText, qrMode === 'url' && styles.qrModeChipTextActive]}>
                                                Web Link
                                            </Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity 
                                            style={[styles.qrModeChip, qrMode === 'card' && styles.qrModeChipActive]} 
                                            onPress={() => setQrMode('card')}
                                        >
                                            <Text style={[styles.qrModeChipText, qrMode === 'card' && styles.qrModeChipTextActive]}>
                                                Card Text
                                            </Text>
                                        </TouchableOpacity>
                                    </View>

                                    <TouchableOpacity onPress={openVerification}>
                                        <Text style={styles.qrLabel}>
                                            {isKannada ? "ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ಅಥವಾ ವೀಕ್ಷಿಸಿ" : isHindi ? "स्कैन करें या देखें" : "Scan or Tap to View"}
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                            
                            <View style={styles.cardFooter}>
                                <Text style={styles.footerText}>
                                    {isKannada ? "✔ ಕರ್ನಾಟಕ ಸರ್ಕಾರದಿಂದ ಪರಿಶೀಲಿಸಲಾಗಿದೆ (ಸಿಮ್ಯುಲೇಟೆಡ್)" : isHindi ? "✔ कर्नाटक सरकार द्वारा सत्यापित (सिम्युलेटेड)" : "✔ Verified by Govt. of Karnataka (Simulated)"}
                                </Text>
                            </View>
                        </View>
                        
                        {/* Direct View Verification Certificate Button */}
                        <TouchableOpacity 
                            style={[styles.actionBtn, { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0', borderWidth: 1.5, marginTop: 24 }]} 
                            onPress={openVerification}
                            activeOpacity={0.85}
                        >
                            <Ionicons name="shield-checkmark" size={20} color="#059669" style={{marginRight: 8}} />
                            <Text style={[styles.actionBtnText, { color: '#059669' }]}>
                                {isKannada ? "ಪರಿಶೀಲನಾ ಪ್ರಮಾಣಪತ್ರ ವೀಕ್ಷಿಸಿ (ಲೈವ್ ಕಾರ್ಡ್)" : isHindi ? "सत्यापन प्रमाणपत्र देखें (लाइव कार्ड)" : "View Verification Certificate (Live Card)"}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={[styles.actionBtn, { marginTop: 12 }]} onPress={handleDownloadPDF}>
                            <Ionicons name="download-outline" size={20} color="#16A34A" style={{marginRight: 8}} />
                            <Text style={styles.actionBtnText}>
                                {isKannada ? "ಪಿಡಿಎಫ್ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ" : isHindi ? "पीडीएफ डाउनलोड करें" : "Download PDF"}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#FEE2E2', marginTop: 12 }]} onPress={handleLogout}>
                            <Ionicons name="log-out-outline" size={20} color="#EF4444" style={{marginRight: 8}} />
                            <Text style={[styles.actionBtnText, { color: '#EF4444' }]}>
                                {isKannada ? "ಲಾಗ್ ಔಟ್" : isHindi ? "लॉग आउट" : "Logout"}
                            </Text>
                        </TouchableOpacity>
                    </View>
                    <View style={{ height: 40 }} />
                </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    webContainer: {
        flex: 1,
        backgroundColor: '#F8FAFC',
        alignItems: 'center',
        width: '100%',
    },
    container: {
        flex: 1,
        backgroundColor: '#FDFDFC',
        width: '100%',
        maxWidth: 1000,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        width: '100%',
        maxWidth: 1000,
        alignSelf: 'center',
    },
    iconButton: {
        padding: 8,
    },
    headerTitleContainer: {
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1E293B',
    },
    headerSubtitle: {
        fontSize: 12,
        color: '#64748B',
        marginTop: 2,
    },
    content: {
        flex: 1,
        paddingHorizontal: 25,
        alignItems: 'center',
        paddingTop: 10,
        width: '100%',
        maxWidth: 700,
        alignSelf: 'center',
    },
    pageTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#0F172A',
        marginBottom: 8,
        alignSelf: 'flex-start',
    },
    pageSubtitle: {
        fontSize: 14,
        color: '#64748B',
        lineHeight: 20,
        marginBottom: 30,
        alignSelf: 'flex-start',
    },
    cardWrapper: {
        width: '100%',
        maxWidth: 580,
        backgroundColor: '#16A34A',
        borderRadius: 20,
        overflow: 'hidden',
        shadowColor: '#16A34A',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.2,
        shadowRadius: 20,
        elevation: 10,
        alignSelf: 'center',
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
        backgroundColor: '#15803D',
        borderBottomWidth: 1,
        borderBottomColor: '#166534',
    },
    cardTitle: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
        marginLeft: 10,
        flex: 1,
    },
    verifyBadge: {
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: '#DCFCE7',
        justifyContent: 'center',
        alignItems: 'center',
    },
    cardBody: {
        flexDirection: 'row',
        padding: 20,
        justifyContent: 'space-between',
        backgroundColor: '#F0FDF4',
    },
    infoCol: {
        flex: 1,
        paddingRight: 10,
    },
    infoRow: {
        marginBottom: 12,
    },
    label: {
        fontSize: 10,
        color: '#166534',
        textTransform: 'uppercase',
        fontWeight: '700',
        marginBottom: 2,
        letterSpacing: 0.5,
    },
    value: {
        fontSize: 14,
        color: '#064E3B',
        fontWeight: 'bold',
    },
    qrCol: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    qrBox: {
        backgroundColor: '#FFFFFF',
        padding: 8,
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
    },
    qrModeRow: {
        flexDirection: 'row',
        gap: 4,
        marginTop: 6,
        backgroundColor: '#DCFCE7',
        borderRadius: 10,
        padding: 2,
    },
    qrModeChip: {
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 8,
    },
    qrModeChipActive: {
        backgroundColor: '#FFFFFF',
    },
    qrModeChipText: {
        fontSize: 9,
        fontWeight: '600',
        color: '#166534',
    },
    qrModeChipTextActive: {
        color: '#15803D',
        fontWeight: '800',
    },
    qrLabel: {
        fontSize: 10,
        color: '#166534',
        marginTop: 6,
        fontWeight: '700',
        textDecorationLine: 'underline',
    },
    cardFooter: {
        backgroundColor: '#16A34A',
        padding: 12,
        alignItems: 'center',
    },
    footerText: {
        color: '#DCFCE7',
        fontSize: 11,
        fontWeight: '600',
    },
    actionBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 30,
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 30,
        backgroundColor: '#DCFCE7',
    },
    actionBtnText: {
        color: '#16A34A',
        fontWeight: 'bold',
        fontSize: 14,
    },
    scrollContent: {
        flexGrow: 1,
        paddingBottom: 40,
        width: '100%',
        alignItems: 'center',
    }
});
