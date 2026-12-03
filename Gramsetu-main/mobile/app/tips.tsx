import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, Platform, Dimensions, Modal, TextInput } from "react-native";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { safeGoBack } from "../utils/safeNavigation";

const { width } = Dimensions.get('window');

export default function FarmingTipsScreen() {
    const router = useRouter();
    const [selectedTip, setSelectedTip] = useState<any>(null);
    const [modalVisible, setModalVisible] = useState(false);
    const [isSearching, setIsSearching] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const categories = ['All', 'Crops', 'Soil', 'Pest Control', 'Irrigation'];
    const [selectedCategory, setSelectedCategory] = useState('All');

    const tips = [
        { 
            id: 1,
            title: 'How to Control Tomato Leaf Curl Virus', 
            time: '2 min read', 
            image: require('../assets/images/tips_virus.png'),
            category: 'Pest Control',
            description: 'Learn how to protect your tomato crops from whitefly-transmitted viruses.',
            content: `Tomato Leaf Curl Virus (TLCV) is a devastating disease in Karnataka. Here is how to manage it:

1. Identification: Yellowing of leaf margins, upward curling of leaves, and stunted plant growth.
2. Vector Control: The virus is spread by Whiteflies. Install yellow sticky traps (10 per acre) to monitor and catch them.
3. Organic Spray: Mix 5ml of Neem Oil in 1L of water with a few drops of liquid soap. Spray every 10 days.
4. Rogueing: Immediately remove and burn infected plants to stop the spread to healthy ones.
5. Resistant Varieties: For next season, consider 'Arka Rakshak' or 'Arka Samrat' varieties from IIHR.`
        },
        { 
            id: 2,
            title: 'Organic Fertilizer: Jeevamrutha Guide', 
            time: '3 min read', 
            image: require('../assets/images/tips_fertilizer.png'),
            category: 'Soil',
            description: 'The complete recipe for Karnataka\'s most popular organic liquid fertilizer.',
            content: `Jeevamrutha is an excellent source of microbial culture for the soil.

Preparation (for 200L):
1. 10kg Cow Dung + 10L Cow Urine (Local breeds preferred).
2. 2kg Jaggery (Old/Black jaggery).
3. 2kg Pulse Flour (Besan/Green gram).
4. A handful of soil from a healthy farm or forest.
5. 200L Water.

Method:
- Mix all ingredients in a plastic drum. 
- Stir clockwise twice a day.
- Keep in shade.
- Ferment for 5-7 days.

Application: 
Apply through irrigation water or as a soil drench every 15-21 days.`
        },
        { 
            id: 3,
            title: 'Drip Irrigation: Complete Guide', 
            time: '4 min read', 
            image: require('../assets/images/tips_irrigation.png'),
            category: 'Irrigation',
            description: 'Maximize water efficiency and crop yield using modern drip technology.',
            content: `Drip irrigation is essential for water-scarce regions like North Karnataka.

Best Practices:
1. Filter Maintenance: Clean the Screen/Disc filters every morning to prevent clogging.
2. Lateral Flushing: Open the end-caps of lateral lines once a week to flush out silt.
3. Pressure Monitoring: Maintain 1.0 to 1.5 kg/cm² pressure for uniform water distribution.
4. Fertigation: Use water-soluble fertilizers through the venturi system for 30% better nutrient uptake.
5. Subsidy Info: Farmers in Karnataka can avail up to 90% subsidy through the Kaveri/PMKSY portals.`
        },
        {
            id: 4,
            title: 'Maize: Fall Armyworm Management',
            time: '3 min read',
            image: { uri: 'https://images.unsplash.com/photo-1594665335118-20297058863a?q=80&w=400&auto=format&fit=crop' },
            category: 'Crops',
            description: 'Protect your Maize crop from the invasive Fall Armyworm (FAW).',
            content: `Fall Armyworm (FAW) can destroy 50% of the Maize crop if not checked early.

Management Steps:
1. Early Scouting: Check the central whorl of the plant for 'window-pane' damage or fresh frass.
2. Intercropping: Plant Tur (Red Gram) or Cowpea as a border crop to distract pests.
3. Biological Control: Apply Metarhizium anisopliae or Beauveria bassiana during early stages.
4. Sand/Lime Treatment: Drop a mixture of dry sand and lime into the plant whorls to physically kill larvae.
5. Chemical: Use only if infestation exceeds 10%. Consult your local KRS expert for approved pesticides.`
        }
    ];

    const heroTip = {
        title: '5 Best Practices for Tomato Farming in Karnataka',
        subtitle: 'Improve yield by 30% with Arka Rakshak variety and proper staking.',
        image: require('../assets/images/tips_hero.png'),
        content: `Tomato is a high-value crop for Karnataka farmers. Follow these 5 rules for success:

1. Selection: Choose 'Arka Rakshak' for high resistance to Leaf Curl and Wilt.
2. Soil Prep: Apply 10 tons of FYM (Farm Yard Manure) per acre during last ploughing.
3. Staking: Use bamboo poles and G.I. wire to support plants. This prevents fruit rot and improves size.
4. Mulching: Use 25-micron plastic mulch to conserve moisture and control weeds.
5. Harvesting: Harvest at 'Breaker Stage' (first pink blush) for long-distance transport to Mandis like Bangalore or Kolar.`
    };

    // Robust filtering logic
    const filteredTips = tips.filter(tip => {
        const matchesCategory = selectedCategory === 'All' || tip.category === selectedCategory;
        const matchesSearch = tip.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                             tip.description.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    const openTip = (tip: any) => {
        setSelectedTip(tip);
        setModalVisible(true);
    };

    return (
        <View style={styles.webContainer}>
            <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => {
                        if (isSearching) {
                            setIsSearching(false);
                            setSearchQuery('');
                        } else {
                            safeGoBack(router);
                        }
                    }} style={styles.iconButton}>
                        <Ionicons name={isSearching ? "close" : "arrow-back"} size={26} color="#1E293B" />
                    </TouchableOpacity>
                    
                    {isSearching ? (
                        <View style={styles.searchBarContainer}>
                            <TextInput 
                                style={styles.searchInput}
                                placeholder="Search e.g. Tomato, Leaf..."
                                placeholderTextColor="#94A3B8"
                                value={searchQuery}
                                onChangeText={(val) => {
                                    console.log('Searching for:', val);
                                    setSearchQuery(val);
                                }}
                                autoFocus
                                returnKeyType="search"
                            />
                        </View>
                    ) : (
                        <View style={styles.headerTitleContainer}>
                            <Text style={styles.headerTitle}>Farming Tips</Text>
                        </View>
                    )}

                    <TouchableOpacity 
                        style={styles.iconButton} 
                        onPress={() => {
                            if (isSearching) {
                                setSearchQuery('');
                            } else {
                                setIsSearching(true);
                            }
                        }}
                    >
                        <Ionicons name={isSearching ? "refresh-outline" : "search-outline"} size={26} color="#1E293B" />
                    </TouchableOpacity>
                </View>

                {/* Categories */}
                <View style={styles.categoryContainer}>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryScroll}>
                        {categories.map((cat) => (
                            <TouchableOpacity 
                                key={cat} 
                                style={[styles.catTab, selectedCategory === cat && styles.catTabActive]}
                                onPress={() => setSelectedCategory(cat)}
                            >
                                <Text style={[styles.catTabText, selectedCategory === cat && styles.catTabTextActive]}>{cat}</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                {/* Hero Tip Card - Only show if not searching or if search matches hero */}
                {Boolean(!isSearching || heroTip.title.toLowerCase().includes(searchQuery.toLowerCase())) ? (
                    <TouchableOpacity 
                        style={styles.heroCard} 
                        activeOpacity={0.9}
                        onPress={() => openTip(heroTip)}
                    >
                        <Image source={heroTip.image} style={styles.heroImage} />
                        <View style={styles.heroOverlay}>
                            <Text style={styles.heroTitle}>{heroTip.title}</Text>
                            <Text style={styles.heroSubtitle}>{heroTip.subtitle}</Text>
                            <View style={styles.readMoreRow}>
                                <Text style={styles.readMoreText}>Read More</Text>
                                <Ionicons name="arrow-forward" size={16} color="#4ADE80" />
                            </View>
                        </View>
                    </TouchableOpacity>
                ) : null}

                {/* Recommended Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                        {isSearching ? `Results for "${searchQuery}"` : "Recommended for You"}
                    </Text>
                    
                    {filteredTips.map((tip) => (
                        <TouchableOpacity 
                            key={tip.id} 
                            style={styles.tipCard} 
                            activeOpacity={0.7}
                            onPress={() => openTip(tip)}
                        >
                            <Image source={tip.image} style={styles.tipIcon} />
                            <View style={styles.tipInfo}>
                                <Text style={styles.tipTitle}>{tip.title}</Text>
                                <View style={styles.tipMeta}>
                                    <Text style={styles.tipTime}>{tip.time}</Text>
                                    <View style={styles.dot} />
                                    <Text style={styles.tipCat}>{tip.category}</Text>
                                </View>
                            </View>
                        </TouchableOpacity>
                    ))}
                    
                    {filteredTips.length === 0 && (
                        <View style={styles.emptyState}>
                            <MaterialIcons name="search-off" size={60} color="#E2E8F0" />
                            <Text style={styles.emptyText}>No results found for &quot;{searchQuery}&quot;</Text>
                            <TouchableOpacity onPress={() => setSearchQuery('')}>
                                <Text style={styles.resetText}>Clear Search</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>

                <View style={{ height: 100 }} />
            </ScrollView>

            {/* Tip Detail Modal */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Farming Guide</Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)}>
                                <Ionicons name="close" size={28} color="#1E293B" />
                            </TouchableOpacity>
                        </View>
                        <ScrollView showsVerticalScrollIndicator={false}>
                            {selectedTip?.image ? (
                                <Image source={selectedTip.image} style={styles.modalImage} />
                            ) : null}
                            <Text style={styles.detailTitle}>{selectedTip?.title}</Text>
                            <View style={styles.badgeRow}>
                                <View style={styles.timeBadge}>
                                    <Ionicons name="time-outline" size={14} color="#64748B" />
                                    <Text style={styles.badgeText}>{selectedTip?.time}</Text>
                                </View>
                                <View style={styles.catBadge}>
                                    <Text style={styles.catBadgeText}>{selectedTip?.category || 'General'}</Text>
                                </View>
                            </View>
                            <Text style={styles.detailText}>{selectedTip?.content}</Text>
                            
                            <TouchableOpacity 
                                style={styles.closeBtn}
                                onPress={() => setModalVisible(false)}
                            >
                                <Text style={styles.closeBtnText}>Done Reading</Text>
                            </TouchableOpacity>
                            <View style={{ height: 40 }} />
                        </ScrollView>
                    </View>
                </View>
            </Modal>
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
        flexGrow: 1,
        backgroundColor: '#FDFDFC',
        width: '100%',
        maxWidth: 1100,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        paddingBottom: 15,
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
    searchBarContainer: {
        flex: 1,
        marginHorizontal: 10,
    },
    searchInput: {
        backgroundColor: '#F1F5F9',
        paddingHorizontal: 15,
        paddingVertical: 10,
        borderRadius: 14,
        fontSize: 15,
        color: '#1E293B',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    categoryContainer: {
        height: 50,
        marginBottom: 20,
    },
    categoryScroll: {
        paddingHorizontal: 20,
        gap: 10,
        alignItems: 'center',
    },
    catTab: {
        paddingHorizontal: 18,
        height: 38,
        borderRadius: 12,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#F1F5F9',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
    },
    catTabActive: {
        backgroundColor: '#16A34A',
        borderColor: '#16A34A',
    },
    catTabText: {
        fontSize: 13,
        color: '#64748B',
        fontWeight: 'bold',
    },
    catTabTextActive: {
        color: '#FFF',
    },
    heroCard: {
        marginHorizontal: 20,
        height: 220,
        borderRadius: 24,
        overflow: 'hidden',
        position: 'relative',
        marginBottom: 30,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 10,
        elevation: 6,
    },
    heroImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    heroOverlay: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
        padding: 20,
    },
    heroTitle: {
        color: '#FFF',
        fontSize: 19,
        fontWeight: 'bold',
        marginBottom: 6,
    },
    heroSubtitle: {
        color: 'rgba(255, 255, 255, 0.85)',
        fontSize: 12,
        marginBottom: 12,
        lineHeight: 18,
    },
    readMoreRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    readMoreText: {
        color: '#4ADE80',
        fontSize: 14,
        fontWeight: 'bold',
    },
    section: {
        paddingHorizontal: 20,
    },
    sectionTitle: {
        fontSize: 17,
        fontWeight: 'bold',
        color: '#1E293B',
        marginBottom: 18,
    },
    tipCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 22,
        padding: 12,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 3,
    },
    tipIcon: {
        width: 68,
        height: 68,
        borderRadius: 18,
        marginRight: 16,
    },
    tipInfo: {
        flex: 1,
    },
    tipTitle: {
        fontSize: 15,
        fontWeight: 'bold',
        color: '#1E293B',
        marginBottom: 6,
    },
    tipMeta: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    tipTime: {
        fontSize: 12,
        color: '#64748B',
    },
    dot: {
        width: 4,
        height: 4,
        borderRadius: 2,
        backgroundColor: '#CBD5E1',
        marginHorizontal: 10,
    },
    tipCat: {
        fontSize: 12,
        color: '#16A34A',
        fontWeight: 'bold',
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: 60,
        gap: 12,
    },
    emptyText: {
        color: '#64748B',
        fontSize: 15,
        textAlign: 'center',
    },
    resetText: {
        color: '#16A34A',
        fontWeight: 'bold',
        marginTop: 5,
        textDecorationLine: 'underline',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.7)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#FFF',
        borderTopLeftRadius: 36,
        borderTopRightRadius: 36,
        height: '88%',
        padding: 24,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 19,
        fontWeight: 'bold',
        color: '#1E293B',
    },
    modalImage: {
        width: '100%',
        height: 220,
        borderRadius: 28,
        marginBottom: 22,
    },
    detailTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1E293B',
        marginBottom: 16,
    },
    badgeRow: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 22,
    },
    timeBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 12,
        gap: 8,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    catBadge: {
        backgroundColor: '#DCFCE7',
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 12,
    },
    badgeText: {
        fontSize: 13,
        color: '#64748B',
        fontWeight: '600',
    },
    catBadgeText: {
        fontSize: 13,
        color: '#16A34A',
        fontWeight: 'bold',
    },
    detailText: {
        fontSize: 16,
        color: '#334155',
        lineHeight: 26,
        marginBottom: 40,
    },
    closeBtn: {
        backgroundColor: '#16A34A',
        paddingVertical: 18,
        borderRadius: 20,
        alignItems: 'center',
        shadowColor: '#16A34A',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 8,
    },
    closeBtnText: {
        color: '#FFF',
        fontSize: 17,
        fontWeight: 'bold',
    }
});
