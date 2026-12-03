import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    ActivityIndicator,
    Modal,
    Platform,
    Dimensions
} from 'react-native';
import { MaterialIcons, Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { API_URL } from '../config';
import { safeGoBack } from '../utils/safeNavigation';

const { width } = Dimensions.get('window');

interface ScanHistoryItem {
    id: string;
    vegetable: string;
    grade: string;
    confidence: number;
    notes?: string;
    created_at?: string;
}

export default function ScanScreen() {
    const router = useRouter();
    const [showHistory, setShowHistory] = useState(false);
    const [historyScans, setHistoryScans] = useState<ScanHistoryItem[]>([]);
    const [historyLoading, setHistoryLoading] = useState(false);

    const fetchHistory = async () => {
        setHistoryLoading(true);
        try {
            const res = await fetch(`${API_URL}/drishti/history?limit=25`);
            const data = await res.json();
            if (data.status === "success") {
                setHistoryScans(data.scans || []);
            }
        } catch (e) {
            console.error("Failed to load historical scans", e);
        } finally {
            setHistoryLoading(false);
        }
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
                        <MaterialIcons name="arrow-back" size={24} color="#0F172A" />
                    </TouchableOpacity>
                    <View style={styles.headerTitleContainer}>
                        <Text style={styles.headerTitle}>ಕೊಯ್ಲು ನಿರ್ವಹಣೆ (Harvest Rescue)</Text>
                        <Text style={styles.headerSubtitle}>Upgraded Agricultural Ecosystem</Text>
                    </View>
                    <TouchableOpacity
                        style={styles.iconButton}
                        onPress={() => {
                            fetchHistory();
                            setShowHistory(true);
                        }}
                    >
                        <Ionicons name="time-outline" size={24} color="#0F172A" />
                    </TouchableOpacity>
                </View>

                <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                    {/* Announcement Banner */}
                    <View style={styles.upgradeHeroCard}>
                        <View style={styles.badgeRow}>
                            <View style={styles.badgePill}>
                                <Text style={styles.badgePillText}>SYSTEM EVOLUTION</Text>
                            </View>
                            <Text style={styles.badgeVersion}>v2.0 Verified</Text>
                        </View>

                        <View style={styles.heroIconBox}>
                            <MaterialCommunityIcons name="sprout" size={48} color="#15803D" />
                        </View>

                        <Text style={styles.heroTitle}>Drishti Setu is now Harvest Rescue AI</Text>
                        <Text style={styles.heroDescription}>
                            In response to farmer needs across Karnataka, the standalone image scanner has been upgraded to a 
                            complete, reliable harvest management and logistics platform.
                        </Text>

                        <TouchableOpacity
                            style={styles.primaryLaunchBtn}
                            onPress={() => router.push('/harvest-rescue' as any)}
                        >
                            <Text style={styles.primaryLaunchBtnText}>Launch Harvest Rescue AI</Text>
                            <MaterialIcons name="arrow-forward" size={20} color="#FFFFFF" />
                        </TouchableOpacity>
                    </View>

                    {/* What's New & Upgraded */}
                    <Text style={styles.sectionHeader}>Why This Upgrade Matters to Farmers</Text>

                    <View style={styles.pillarCard}>
                        <View style={[styles.pillarIconBox, { backgroundColor: '#DCFCE7' }]}>
                            <MaterialCommunityIcons name="form-select" size={24} color="#15803D" />
                        </View>
                        <View style={styles.pillarContent}>
                            <Text style={styles.pillarTitle}>Accurate Produce Registration</Text>
                            <Text style={styles.pillarText}>
                                Register Tomatoes, Potatoes, Onions, Brinjal with verified condition, village location, and expected price — without image classification guesswork.
                            </Text>
                        </View>
                    </View>

                    <View style={styles.pillarCard}>
                        <View style={[styles.pillarIconBox, { backgroundColor: '#FEF9C3' }]}>
                            <MaterialIcons name="insights" size={24} color="#CA8A04" />
                        </View>
                        <View style={styles.pillarContent}>
                            <Text style={styles.pillarTitle}>Smart Selling Decision Engine</Text>
                            <Text style={styles.pillarText}>
                                AI compares 4 verified choices: Immediate Mandi sale, Cold Storage preservation, Village Transport Pooling, or Green Mandi direct buyer.
                            </Text>
                        </View>
                    </View>

                    <View style={styles.pillarCard}>
                        <View style={[styles.pillarIconBox, { backgroundColor: '#E0E7FF' }]}>
                            <MaterialCommunityIcons name="truck-fast" size={24} color="#4338CA" />
                        </View>
                        <View style={styles.pillarContent}>
                            <Text style={styles.pillarTitle}>Village Transport Pooling</Text>
                            <Text style={styles.pillarText}>
                                Share Tata Ace or Pickup loads with neighboring farmers, slash logistics costs by up to 60%, and track with anti-theft verification OTPs.
                            </Text>
                        </View>
                    </View>

                    <View style={styles.pillarCard}>
                        <View style={[styles.pillarIconBox, { backgroundColor: '#FCE7F3' }]}>
                            <MaterialCommunityIcons name="qrcode-scan" size={24} color="#BE185D" />
                        </View>
                        <View style={styles.pillarContent}>
                            <Text style={styles.pillarTitle}>Cryptographic QR Lot Passport</Text>
                            <Text style={styles.pillarText}>
                                Every registered batch receives a digital SHA-256 seal and custody tracking log for buyer trust and verified grading.
                            </Text>
                        </View>
                    </View>

                    {/* Historical Archives Button */}
                    <View style={styles.historySection}>
                        <Text style={styles.historySectionTitle}>Looking for Old Records?</Text>
                        <Text style={styles.historySectionSub}>
                            Your previous Drishti crop scans are preserved safely in the database.
                        </Text>
                        <TouchableOpacity
                            style={styles.historyBtn}
                            onPress={() => {
                                fetchHistory();
                                setShowHistory(true);
                            }}
                        >
                            <Ionicons name="archive-outline" size={18} color="#0F766E" />
                            <Text style={styles.historyBtnText}>View Historical Scans Archive</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={{ height: 40 }} />
                </ScrollView>

                {/* History Archive Modal */}
                <Modal visible={showHistory} animationType="slide" transparent={true}>
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContent}>
                            <View style={styles.modalHeader}>
                                <View>
                                    <Text style={styles.modalTitle}>Historical Drishti Scans</Text>
                                    <Text style={styles.modalSubtitle}>Preserved audit records from database</Text>
                                </View>
                                <TouchableOpacity onPress={() => setShowHistory(false)}>
                                    <Ionicons name="close" size={24} color="#64748B" />
                                </TouchableOpacity>
                            </View>

                            {historyLoading ? (
                                <View style={{ padding: 40, alignItems: 'center' }}>
                                    <ActivityIndicator size="large" color="#16A34A" />
                                    <Text style={{ marginTop: 12, color: '#64748B' }}>Loading archived records...</Text>
                                </View>
                            ) : historyScans.length === 0 ? (
                                <View style={{ padding: 30, alignItems: 'center' }}>
                                    <Ionicons name="folder-open-outline" size={48} color="#CBD5E1" />
                                    <Text style={{ marginTop: 10, color: '#64748B', fontWeight: 'bold' }}>No historical scans recorded</Text>
                                    <Text style={{ fontSize: 12, color: '#94A3B8', textAlign: 'center', marginTop: 4 }}>
                                        New harvests should be registered using Harvest Rescue AI.
                                    </Text>
                                </View>
                            ) : (
                                <ScrollView style={{ maxHeight: 420 }}>
                                    {historyScans.map((item, idx) => (
                                        <View key={item.id || idx} style={styles.historyRow}>
                                            <View style={{ flex: 1 }}>
                                                <Text style={styles.historyItemName}>{item.vegetable || "Harvest Lot"}</Text>
                                                <Text style={styles.historyItemDate}>{item.created_at || "Historical Scan"}</Text>
                                                {item.notes ? (
                                                    <Text style={styles.historyItemNotes}>{item.notes}</Text>
                                                ) : null}
                                            </View>
                                            <View style={styles.historyBadge}>
                                                <Text style={styles.historyBadgeText}>{item.grade || "Recorded"}</Text>
                                            </View>
                                        </View>
                                    ))}
                                </ScrollView>
                            )}

                            <TouchableOpacity
                                style={styles.closeModalBtn}
                                onPress={() => setShowHistory(false)}
                            >
                                <Text style={styles.closeModalText}>Back to Dashboard</Text>
                            </TouchableOpacity>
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
        backgroundColor: '#F8FAFC',
        alignItems: 'center',
        width: '100%',
    },
    container: {
        flex: 1,
        width: '100%',
        maxWidth: 1000,
        backgroundColor: '#F8FAFC',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingTop: Platform.OS === 'ios' ? 50 : 20,
        paddingBottom: 12,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#E2E8F0',
    },
    iconButton: {
        padding: 8,
        borderRadius: 8,
        backgroundColor: '#F1F5F9',
    },
    headerTitleContainer: {
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#0F172A',
    },
    headerSubtitle: {
        fontSize: 11,
        color: '#64748B',
    },
    scrollContent: {
        padding: 16,
    },
    upgradeHeroCard: {
        backgroundColor: '#ECFDF5',
        borderRadius: 16,
        padding: 20,
        borderWidth: 1.5,
        borderColor: '#86EFAC',
        marginBottom: 20,
        alignItems: 'center',
    },
    badgeRow: {
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    badgePill: {
        backgroundColor: '#15803D',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
    },
    badgePillText: {
        color: '#FFFFFF',
        fontSize: 10,
        fontWeight: 'bold',
    },
    badgeVersion: {
        fontSize: 11,
        color: '#166534',
        fontWeight: '600',
    },
    heroIconBox: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#DCFCE7',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
        borderWidth: 2,
        borderColor: '#86EFAC',
    },
    heroTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#14532D',
        textAlign: 'center',
        marginBottom: 8,
    },
    heroDescription: {
        fontSize: 13,
        color: '#166534',
        textAlign: 'center',
        lineHeight: 18,
        marginBottom: 16,
    },
    primaryLaunchBtn: {
        backgroundColor: '#16A34A',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 14,
        paddingHorizontal: 24,
        borderRadius: 12,
        gap: 8,
        width: '100%',
        elevation: 3,
        shadowColor: '#16A34A',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
    },
    primaryLaunchBtnText: {
        color: '#FFFFFF',
        fontSize: 15,
        fontWeight: 'bold',
    },
    sectionHeader: {
        fontSize: 15,
        fontWeight: 'bold',
        color: '#0F172A',
        marginBottom: 12,
    },
    pillarCard: {
        flexDirection: 'row',
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 14,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        alignItems: 'flex-start',
    },
    pillarIconBox: {
        width: 44,
        height: 44,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    pillarContent: {
        flex: 1,
    },
    pillarTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#1E293B',
        marginBottom: 4,
    },
    pillarText: {
        fontSize: 12,
        color: '#64748B',
        lineHeight: 17,
    },
    historySection: {
        marginTop: 14,
        padding: 16,
        backgroundColor: '#F0FDFA',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#99F6E4',
    },
    historySectionTitle: {
        fontSize: 13,
        fontWeight: 'bold',
        color: '#115E59',
        marginBottom: 2,
    },
    historySectionSub: {
        fontSize: 11,
        color: '#0F766E',
        marginBottom: 10,
    },
    historyBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 10,
        backgroundColor: '#FFFFFF',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#5EEAD4',
        gap: 6,
    },
    historyBtnText: {
        fontSize: 13,
        color: '#0F766E',
        fontWeight: '600',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 20,
        maxHeight: '80%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#E2E8F0',
        paddingBottom: 10,
    },
    modalTitle: {
        fontSize: 17,
        fontWeight: 'bold',
        color: '#0F172A',
    },
    modalSubtitle: {
        fontSize: 11,
        color: '#64748B',
    },
    historyRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    historyItemName: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#1E293B',
    },
    historyItemDate: {
        fontSize: 11,
        color: '#64748B',
    },
    historyItemNotes: {
        fontSize: 11,
        color: '#059669',
        marginTop: 2,
    },
    historyBadge: {
        backgroundColor: '#DCFCE7',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    historyBadgeText: {
        fontSize: 11,
        fontWeight: 'bold',
        color: '#15803D',
    },
    closeModalBtn: {
        marginTop: 16,
        backgroundColor: '#F1F5F9',
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: 'center',
    },
    closeModalText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#475569',
    },
});
