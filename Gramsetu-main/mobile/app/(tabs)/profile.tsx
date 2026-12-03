import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView, Platform, Alert, Modal, TextInput } from 'react-native';
import { useState, useEffect } from 'react';
import { Ionicons, MaterialIcons, FontAwesome5 } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../../context/AuthContext';
import { useLanguage, LANGUAGE_OPTIONS, AppLanguage } from '../../context/LanguageContext';

const AVAILABLE_CROPS = [
    { id: "Tomato", name: "Tomato (ಟೊಮೇಟೊ)", icon: "🍅" },
    { id: "Potato", name: "Potato (ಆಲೂಗಡ್ಡೆ)", icon: "🥔" },
    { id: "Onion", name: "Onion (ಈರುಳ್ಳಿ)", icon: "🧅" },
    { id: "Brinjal", name: "Brinjal (ಬದನೆಕಾಯಿ)", icon: "🍆" },
    { id: "Chilli", name: "Chilli (ಹಸಿಮೆಣಸಿನಕಾಯಿ)", icon: "🌶️" },
    { id: "Capsicum", name: "Capsicum (ದಪ್ಪ ಮೆಣಸಿನಕಾಯಿ)", icon: "🫑" },
    { id: "Cabbage", name: "Cabbage (ಎಲೆಕೋಸು)", icon: "🥬" },
    { id: "Cauliflower", name: "Cauliflower (ಹೂಕೋಸು)", icon: "🥦" },
    { id: "Carrot", name: "Carrot (ಕ್ಯಾರೆಟ್)", icon: "🥕" },
    { id: "Cucumber", name: "Cucumber (ಸೌತೆಕಾಯಿ)", icon: "🥒" },
    { id: "Ragi", name: "Ragi (ರಾಗಿ)", icon: "🌾" },
    { id: "Maize", name: "Maize (ಮೆಕ್ಕೆಜೋಳ)", icon: "🌽" },
    { id: "Cotton", name: "Cotton (ಹತ್ತಿ)", icon: "☁️" },
    { id: "Groundnut", name: "Groundnut (ಕಡಲೆಕಾಯಿ)", icon: "🥜" },
    { id: "Sugarcane", name: "Sugarcane (ಕಬ್ಬು)", icon: "🎋" },
];

const CROP_TRANSLATIONS: Record<string, { kn: string; hi: string; en: string }> = {
    "Tomato": { kn: "ಟೊಮೇಟೊ", hi: "टमाटर", en: "Tomato" },
    "Potato": { kn: "ಆಲೂಗಡ್ಡೆ", hi: "आलू", en: "Potato" },
    "Onion": { kn: "ಈರುಳ್ಳಿ", hi: "प्याज", en: "Onion" },
    "Brinjal": { kn: "ಬದನೆಕಾಯಿ", hi: "बैंगन", en: "Brinjal" },
    "Chilli": { kn: "ಹಸಿಮೆಣಸಿನಕಾಯಿ", hi: "हरी मिर्च", en: "Chilli" },
    "Capsicum": { kn: "ದಪ್ಪ ಮೆಣಸಿನಕಾಯಿ", hi: "शिमला मिर्च", en: "Capsicum" },
    "Cabbage": { kn: "ಎಲೆಕೋಸು", hi: "पत्तागोभी", en: "Cabbage" },
    "Cauliflower": { kn: "ಹೂಕೋಸು", hi: "फूलगोभी", en: "Cauliflower" },
    "Carrot": { kn: "ಕ್ಯಾರೆಟ್", hi: "गाजर", en: "Carrot" },
    "Cucumber": { kn: "ಸೌತೆಕಾಯಿ", hi: "खीरा", en: "Cucumber" },
    "Ragi": { kn: "ರಾಗಿ", hi: "रागी", en: "Ragi" },
    "Maize": { kn: "ಮೆಕ್ಕೆಜೋಳ", hi: "मक्का", en: "Maize" },
    "Cotton": { kn: "ಹತ್ತಿ", hi: "कपास", en: "Cotton" },
    "Groundnut": { kn: "ಕಡಲೆಕಾಯಿ", hi: "मूंगफली", en: "Groundnut" },
    "Sugarcane": { kn: "ಕಬ್ಬು", hi: "गन्ना", en: "Sugarcane" },
};

const CITY_TRANSLATIONS: Record<string, { kn: string; hi: string; en: string }> = {
    hassan: { kn: 'ಹಾಸನ', hi: 'हासन', en: 'Hassan' },
    varur: { kn: 'ವರೂರು', hi: 'वरूर', en: 'Varur' },
    hubli: { kn: 'ಹುಬ್ಬಳ್ಳಿ', hi: 'हुबली', en: 'Hubballi' },
    hubballi: { kn: 'ಹುಬ್ಬಳ್ಳಿ', hi: 'हुबली', en: 'Hubballi' },
    dharwad: { kn: 'ಧಾರವಾಡ', hi: 'धारवाड़', en: 'Dharwad' },
    tumakuru: { kn: 'ತುಮಕೂರು', hi: 'तुमकुरु', en: 'Tumakuru' },
    tumkur: { kn: 'ತುಮಕೂರು', hi: 'तुमकुरु', en: 'Tumkur' },
    bengaluru: { kn: 'ಬೆಂಗಳೂರು', hi: 'बेंगलुरु', en: 'Bengaluru' },
    bangalore: { kn: 'ಬೆಂಗಳೂರು', hi: 'बेंगलुरु', en: 'Bangalore' },
    belagavi: { kn: 'ಬೆಳಗಾವಿ', hi: 'बेलगावी', en: 'Belagavi' },
    belgaum: { kn: 'ಬೆಳಗಾವಿ', hi: 'बेलगावी', en: 'Belgaum' },
    mysuru: { kn: 'ಮೈಸೂರು', hi: 'मैसूर', en: 'Mysuru' },
    mysore: { kn: 'ಮೈಸೂರು', hi: 'मैसूर', en: 'Mysore' },
    haveri: { kn: 'ಹಾವೇರಿ', hi: 'हावेरी', en: 'Haveri' },
    gadag: { kn: 'ಗದಗ', hi: 'गदग', en: 'Gadag' },
    kolar: { kn: 'ಕೋಲಾರ', hi: 'कोलार', en: 'Kolar' },
    mandya: { kn: 'ಮಂಡ್ಯ', hi: 'मांड्या', en: 'Mandya' },
    shimoga: { kn: 'ಶಿವಮೊಗ್ಗ', hi: 'शिमोगा', en: 'Shivamogga' },
    shivamogga: { kn: 'ಶಿವಮೊಗ್ಗ', hi: 'शिमोगा', en: 'Shivamogga' },
    davanagere: { kn: 'ದಾವಣಗೆರೆ', hi: 'दावणगेरे', en: 'Davanagere' },
};

const formatLocalizedLand = (val: string, isKn: boolean, isHi: boolean) => {
    if (!val) return val;
    const parts = val.split(' ');
    const num = parts[0] || '';
    const unit = parts[1] || 'Acres';
    if (isKn) {
        const uKn = unit.toLowerCase().startsWith('acre') ? 'ಎಕರೆ' : unit.toLowerCase().startsWith('gunta') ? 'ಗುಂಟೆ' : 'ಹೆಕ್ಟೇರ್';
        return `${num} ${uKn}`;
    }
    if (isHi) {
        const uHi = unit.toLowerCase().startsWith('acre') ? 'एकड़' : unit.toLowerCase().startsWith('gunta') ? 'गुंठा' : 'हेक्टेयर';
        return `${num} ${uHi}`;
    }
    return val;
};

const formatLocalizedCrops = (cropsStr: string, isKn: boolean, isHi: boolean) => {
    if (!cropsStr) return cropsStr;
    const items = cropsStr.split(',').map(c => c.trim()).filter(Boolean);
    return items.map(c => {
        const match = Object.keys(CROP_TRANSLATIONS).find(k => k.toLowerCase() === c.toLowerCase());
        if (match) {
            return isKn ? CROP_TRANSLATIONS[match].kn : isHi ? CROP_TRANSLATIONS[match].hi : CROP_TRANSLATIONS[match].en;
        }
        return c;
    }).join(', ');
};

const formatLocalizedLocation = (locStr: string, isKn: boolean, isHi: boolean) => {
    if (!locStr) return isKn ? 'ಹಾಸನ, ಕರ್ನಾಟಕ' : isHi ? 'हासन, कर्नाटक' : 'Hassan, Karnataka';
    const parts = locStr.split(',').map(p => p.trim());
    const city = parts[0] || 'Hassan';
    const state = parts[1] || 'Karnataka';

    const cleanCity = city.toLowerCase().replace(/[^a-z]/g, '');
    const trans = CITY_TRANSLATIONS[cleanCity];
    const locCity = trans ? (isKn ? trans.kn : isHi ? trans.hi : trans.en) : city;
    const locState = isKn ? 'ಕರ್ನಾಟಕ' : isHi ? 'कर्नाटक' : state;

    return `${locCity}, ${locState}`;
};

const NAME_TRANSLATIONS: Record<string, { kn: string; hi: string; en: string }> = {
    "ramesh hegde": { kn: "ರಮೇಶ್ ಹೆಗಡೆ", hi: "रमेश हेगड़े", en: "Ramesh Hegde" },
    "ramesh hegde (demo)": { kn: "ರಮೇಶ್ ಹೆಗಡೆ (ಡೆಮೊ)", hi: "रमेश हेगड़े (डेमो)", en: "Ramesh Hegde (Demo)" },
    "ramesh patil": { kn: "ರಮೇಶ್ ಪಾಟೀಲ್", hi: "रमेश पाटिल", en: "Ramesh Patil" },
    "sumit": { kn: "ಸುಮಿತ್", hi: "सुमित", en: "Sumit" },
    "deepa patil": { kn: "ದೀಪಾ ಪಾಟೀಲ್", hi: "दीपा पाटिल", en: "Deepa Patil" },
    "basavaraj patil": { kn: "ಬಸವರಾಜ್ ಪಾಟೀಲ್", hi: "बसवराज पाटिल", en: "Basavaraj Patil" },
    "suresh": { kn: "ಸುರೇಶ್", hi: "सुरेश", en: "Suresh" },
    "ramesh": { kn: "ರಮೇಶ್", hi: "रमेश", en: "Ramesh" },
};

const formatLocalizedName = (nameStr: string, isKn: boolean, isHi: boolean) => {
    if (!nameStr) return isKn ? "ರಮೇಶ್ ಹೆಗಡೆ" : isHi ? "रमेश हेगड़े" : "Ramesh Hegde";
    const cleanKey = nameStr.toLowerCase().trim();
    if (NAME_TRANSLATIONS[cleanKey]) {
        return isKn ? NAME_TRANSLATIONS[cleanKey].kn : isHi ? NAME_TRANSLATIONS[cleanKey].hi : NAME_TRANSLATIONS[cleanKey].en;
    }
    let out = nameStr;
    if (isKn) {
        out = out
            .replace(/\bramesh\b/gi, 'ರಮೇಶ್')
            .replace(/\bhegde\b/gi, 'ಹೆಗಡೆ')
            .replace(/\bpatil\b/gi, 'ಪಾಟೀಲ್')
            .replace(/\bsumit\b/gi, 'ಸುಮಿತ್')
            .replace(/\bkumar\b/gi, 'ಕುಮಾರ್');
    } else if (isHi) {
        out = out
            .replace(/\bramesh\b/gi, 'रमेश')
            .replace(/\bhegde\b/gi, 'हेगड़े')
            .replace(/\bpatil\b/gi, 'पाटिल')
            .replace(/\bsumit\b/gi, 'सुमित')
            .replace(/\bkumar\b/gi, 'कुमार');
    }
    return out;
};

export default function ProfileScreen() {
    const router = useRouter();
    const { logout, user, userProfile, setUserSession } = useAuth();
    const { language, setLanguage, isKannada, isEnglish, isHindi, languageLabel } = useLanguage();
    const [showAbout, setShowAbout] = useState(false);
    const [showLangModal, setShowLangModal] = useState(false);
    const [crops, setCrops] = useState<string>("Tomato, Ragi, Maize");
    const [showCropModal, setShowCropModal] = useState<boolean>(false);
    const [selectedCrops, setSelectedCrops] = useState<string[]>(["Tomato", "Ragi", "Maize"]);
    const [landHolding, setLandHolding] = useState<string>("2.5 Acres");
    const [showLandModal, setShowLandModal] = useState<boolean>(false);
    const [landInput, setLandInput] = useState<string>("2.5");
    const [landUnit, setLandUnit] = useState<string>("Acres");
    const [farmerName, setFarmerName] = useState<string>("Ramesh Hegde");
    const [showNameModal, setShowNameModal] = useState<boolean>(false);
    const [nameInput, setNameInput] = useState<string>("Ramesh Hegde");

    useEffect(() => {
        AsyncStorage.getItem("@gramsetu_farmer_name").then((saved) => {
            if (saved) {
                setFarmerName(saved);
                setNameInput(saved);
            } else if (userProfile?.name) {
                setFarmerName(userProfile.name);
                setNameInput(userProfile.name);
            }
        });

        AsyncStorage.getItem("@gramsetu_crops").then((saved) => {
            if (saved) {
                setCrops(saved);
                setSelectedCrops(saved.split(",").map(c => c.trim()).filter(Boolean));
            } else if ((userProfile as any)?.crops) {
                setCrops((userProfile as any).crops);
                setSelectedCrops((userProfile as any).crops.split(",").map((c: string) => c.trim()).filter(Boolean));
            }
        });

        AsyncStorage.getItem("@gramsetu_land_holding").then((saved) => {
            if (saved) {
                setLandHolding(saved);
                const parts = saved.split(" ");
                if (parts[0]) setLandInput(parts[0]);
                if (parts[1]) setLandUnit(parts[1]);
            } else if ((userProfile as any)?.landSize) {
                setLandHolding((userProfile as any).landSize);
                const parts = String((userProfile as any).landSize).split(" ");
                if (parts[0]) setLandInput(parts[0]);
                if (parts[1]) setLandUnit(parts[1]);
            }
        });
    }, [userProfile]);

    const saveFarmerName = async () => {
        const cleanName = nameInput.trim() || "Ramesh Hegde";
        setFarmerName(cleanName);
        await AsyncStorage.setItem("@gramsetu_farmer_name", cleanName);
        if (userProfile && setUserSession && user) {
            await setUserSession(user, { ...userProfile, name: cleanName } as any);
        }
        setShowNameModal(false);
    };

    const saveLandHolding = async () => {
        const cleanVal = landInput.trim() || "2.5";
        const formatted = `${cleanVal} ${landUnit}`;
        setLandHolding(formatted);
        await AsyncStorage.setItem("@gramsetu_land_holding", formatted);
        if (userProfile && setUserSession && user) {
            await setUserSession(user, { ...userProfile, landSize: formatted } as any);
        }
        setShowLandModal(false);
    };

    const toggleCrop = (cropId: string) => {
        setSelectedCrops(prev => {
            if (prev.includes(cropId)) {
                return prev.filter(c => c !== cropId);
            } else {
                return [...prev, cropId];
            }
        });
    };

    const saveCrops = async () => {
        const cropsString = selectedCrops.length > 0 ? selectedCrops.join(", ") : "Tomato";
        setCrops(cropsString);
        await AsyncStorage.setItem("@gramsetu_crops", cropsString);
        if (userProfile && setUserSession && user) {
            await setUserSession(user, { ...userProfile, crops: cropsString } as any);
        }
        setShowCropModal(false);
    };

    const menuItems = [
        { 
            id: 'harvest', 
            icon: 'tractor', 
            title: isKannada ? 'ಹಾರ್ವೆಸ್ಟ್ ರೆಸ್ಕ್ಯೂ & ಪೂಲಿಂಗ್' : isHindi ? 'हार्वेस्ट रेस्क्यू और पूलिंग' : 'Harvest Rescue & Pooling', 
            lib: 'FontAwesome5', 
            route: '/harvest-rescue' 
        },
        { 
            id: 'contracts', 
            icon: 'file-signature', 
            title: isKannada ? 'ನನ್ನ ಒಪ್ಪಂದಗಳು (ಸತ್ಯ ಲೆಡ್ಜರ್)' : isHindi ? 'मेरे अनुबंध (सत्य लेजर)' : 'My Contracts', 
            lib: 'FontAwesome5', 
            route: '/ledger' 
        },
        { 
            id: 'greenmandi', 
            icon: 'store', 
            title: isKannada ? 'ಗ್ರೀನ್ ಮಂಡಿ ವ್ಯಾಪಾರ ಖಾತೆ' : isHindi ? 'ग्रीन मंडी ट्रेडिंग खाता' : 'Green Mandi Trading Account', 
            lib: 'FontAwesome5', 
            route: '/greenmandi' 
        },
        { 
            id: 'schemes', 
            icon: 'clipboard-check', 
            title: isKannada ? 'ಉಳಿಸಿದ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು' : isHindi ? 'सहेजी गई सरकारी योजनाएं' : 'Saved Schemes', 
            lib: 'FontAwesome5', 
            route: '/schemes' 
        },
        { 
            id: 'language', 
            icon: 'language', 
            title: isKannada ? 'ಆ್ಯಪ್ ಭಾಷೆ' : isHindi ? 'ऐप भाषा' : 'App Language', 
            value: language === 'en-IN' ? 'English' : language === 'hi-IN' ? 'हिंदी (Hindi)' : 'ಕನ್ನಡ (Kannada)', 
            lib: 'Ionicons' 
        },
        { 
            id: 'support', 
            icon: 'help-circle-outline', 
            title: isKannada ? 'ಸಹಾಯ ಮತ್ತು ಬೆಂಬಲ' : isHindi ? 'सहायता और संपर्क' : 'Help & Support', 
            lib: 'Ionicons', 
            route: '/support' 
        },
        { 
            id: 'about', 
            icon: 'information-circle-outline', 
            title: isKannada ? 'ಗ್ರಾಮ-ಸೇತು ಬಗ್ಗೆ' : isHindi ? 'ग्राम-सेतु के बारे में' : 'About GramSetu', 
            lib: 'Ionicons' 
        },
    ];

    const handleMenuPress = (item: any) => {
        if (item.id === 'about') {
            setShowAbout(true);
        } else if (item.id === 'language') {
            setShowLangModal(true);
        } else if (item.route) {
            router.push(item.route as any);
        }
    };

    const handleLogout = () => {
        if (Platform.OS === 'web') {
            if (typeof window !== 'undefined' && window.confirm("Are you sure you want to sign out?")) {
                logout();
            }
            return;
        }
        Alert.alert(
            "Logout",
            "Are you sure you want to sign out?",
            [
                { text: "Cancel", style: "cancel" },
                { text: "Logout", style: "destructive", onPress: async () => await logout() }
            ]
        );
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>{isKannada ? 'ಪ್ರೊಫೈಲ್' : isHindi ? 'प्रोफ़ाइल' : 'Profile'}</Text>
            </View>

            {/* User Profile Card */}
            <View style={styles.profileCard}>
                <Image 
                    source={require('../../assets/images/ramesh_profile.png')} 
                    style={styles.profilePic} 
                />
                <View style={styles.userInfo}>
                    <TouchableOpacity 
                        style={{ flexDirection: 'row', alignItems: 'center' }}
                        onPress={() => setShowNameModal(true)}
                        activeOpacity={0.7}
                    >
                        <Text style={styles.userName}>
                            {formatLocalizedName(farmerName || userProfile?.name || "Ramesh Hegde", isKannada, isHindi)}
                        </Text>
                        <MaterialIcons name="edit" size={14} color="#16A34A" style={{ marginLeft: 6 }} />
                    </TouchableOpacity>
                    <Text style={styles.userPhone}>{userProfile?.phone || "+91 98765 43210"}</Text>
                    <Text style={styles.userEmail}>{user?.email || "9999988888@gramsetu.com"}</Text>
                </View>
            </View>

            {/* Farm Details Card */}
            <View style={styles.detailsCard}>
                <TouchableOpacity 
                    style={[styles.detailRow, { alignItems: 'center' }]}
                    onPress={() => setShowLandModal(true)}
                    activeOpacity={0.7}
                >
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text style={styles.detailLabel}>{isKannada ? 'ಜಮೀನು ವಿಸ್ತೀರ್ಣ' : isHindi ? 'भूमि रकबा' : 'Land Holding'}</Text>
                        <MaterialIcons name="edit" size={14} color="#16A34A" style={{ marginLeft: 6 }} />
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', flexShrink: 1 }}>
                        <Text style={[styles.detailValue, { color: '#16A34A', fontWeight: '700', marginRight: 4 }]}>
                            {formatLocalizedLand(landHolding, isKannada, isHindi)}
                        </Text>
                        <Ionicons name="chevron-forward" size={16} color="#16A34A" />
                    </View>
                </TouchableOpacity>
                <TouchableOpacity 
                    style={[styles.detailRow, { alignItems: 'center' }]}
                    onPress={() => setShowCropModal(true)}
                    activeOpacity={0.7}
                >
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text style={styles.detailLabel}>{isKannada ? 'ಬೆಳೆಗಳು' : isHindi ? 'फसलें' : 'Crops'}</Text>
                        <MaterialIcons name="edit" size={14} color="#16A34A" style={{ marginLeft: 6 }} />
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', flexShrink: 1 }}>
                        <Text style={[styles.detailValue, { color: '#16A34A', fontWeight: '700', marginRight: 4 }]} numberOfLines={1}>
                            {formatLocalizedCrops(crops, isKannada, isHindi)}
                        </Text>
                        <Ionicons name="chevron-forward" size={16} color="#16A34A" />
                    </View>
                </TouchableOpacity>
                <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>{isKannada ? 'ಸ್ಥಳ' : isHindi ? 'स्थान' : 'Location'}</Text>
                    <Text style={styles.detailValue}>{formatLocalizedLocation((userProfile as any)?.village ? `${(userProfile as any).village}, Karnataka` : (userProfile as any)?.location || "Hassan, Karnataka", isKannada, isHindi)}</Text>
                </View>
            </View>

            {/* Menu List */}
            <View style={styles.menuContainer}>
                {menuItems.map((item, index) => (
                    <TouchableOpacity 
                        key={item.id} 
                        style={[styles.menuItem, index === menuItems.length - 1 && { borderBottomWidth: 0 }]}
                        onPress={() => handleMenuPress(item)}
                    >
                        <View style={styles.menuIconContainer}>
                            {item.lib === 'FontAwesome5' ? (
                                <FontAwesome5 name={item.icon as any} size={18} color="#64748B" />
                            ) : (
                                <Ionicons name={item.icon as any} size={22} color="#64748B" />
                            )}
                        </View>
                        <Text style={styles.menuTitle}>{item.title}</Text>
                        {Boolean(item.value) ? <Text style={styles.menuValue}>{item.value}</Text> : null}
                        <Ionicons name="chevron-forward" size={20} color="#CBD5E1" />
                    </TouchableOpacity>
                ))}
            </View>

            {/* Logout Button */}
            <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                <Text style={styles.logoutText}>{isKannada ? 'ಲಾಗ್‌ಔಟ್ (ಖಾತೆಯಿಂದ ನಿರ್ಗಮಿಸಿ)' : isHindi ? 'लॉगआउट' : 'Logout'}</Text>
            </TouchableOpacity>

            <View style={{ height: 40 }} />

            {/* About Modal */}
            <Modal
                visible={showAbout}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setShowAbout(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>About GramSetu</Text>
                            <TouchableOpacity onPress={() => setShowAbout(false)}>
                                <Ionicons name="close" size={24} color="#64748B" />
                            </TouchableOpacity>
                        </View>
                        
                        <ScrollView showsVerticalScrollIndicator={false}>
                            <View style={styles.aboutHero}>
                                <Image 
                                    source={require('../../assets/images/icon.png')} 
                                    style={styles.aboutLogo}
                                />
                                <Text style={styles.versionText}>Version 1.0.0 (Production)</Text>
                            </View>

                            <View style={styles.aboutSection}>
                                <Text style={styles.sectionHeading}>Our Vision</Text>
                                <Text style={styles.aboutText}>
                                    GramSetu is an AI-powered ecosystem designed to empower the farmers of Karnataka. 
                                    By bridging the gap between traditional farming and modern technology, we bring 
                                    intelligence directly to the field.
                                </Text>
                            </View>

                            <View style={styles.aboutSection}>
                                <Text style={styles.sectionHeading}>Platform</Text>
                                <Text style={styles.teamName}>GramSetu AI</Text>
                                <Text style={styles.collegeName}>Karnataka Farmers' Intelligence Platform</Text>
                            </View>

                            <View style={styles.featureList}>
                                <Text style={styles.sectionHeading}>Core Features</Text>
                                <Text style={styles.featureItem}>• Harvest Rescue AI: Logistics & Selling</Text>
                                <Text style={styles.featureItem}>• Swar-Setu: Multilingual Voice Assistant</Text>
                                <Text style={styles.featureItem}>• Bhavishya-Vani: Price Prediction</Text>
                                <Text style={styles.featureItem}>• Satya-Ledger: Voice Contracts</Text>
                            </View>

                            <TouchableOpacity 
                                style={styles.closeModalBtn}
                                onPress={() => setShowAbout(false)}
                            >
                                <Text style={styles.closeModalText}>Close</Text>
                            </TouchableOpacity>
                        </ScrollView>
                    </View>
                </View>
            </Modal>

            {/* Crop Selector Modal */}
            <Modal
                visible={showCropModal}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setShowCropModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <View>
                                <Text style={styles.modalTitle}>Select Your Crops</Text>
                                <Text style={styles.cropModalSubtitle}>ಬೆಳೆಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ (Tap to select)</Text>
                            </View>
                            <TouchableOpacity onPress={() => setShowCropModal(false)}>
                                <Ionicons name="close" size={24} color="#64748B" />
                            </TouchableOpacity>
                        </View>

                        <ScrollView style={{ maxHeight: 380, marginTop: 12 }} showsVerticalScrollIndicator={false}>
                            <View style={styles.cropGrid}>
                                {AVAILABLE_CROPS.map((cropItem) => {
                                    const isSelected = selectedCrops.includes(cropItem.id);
                                    return (
                                        <TouchableOpacity
                                            key={cropItem.id}
                                            style={[styles.cropChip, isSelected && styles.cropChipSelected]}
                                            onPress={() => toggleCrop(cropItem.id)}
                                            activeOpacity={0.7}
                                        >
                                            <Text style={styles.cropChipIcon}>{cropItem.icon}</Text>
                                            <Text style={[styles.cropChipText, isSelected && styles.cropChipTextSelected]}>
                                                {cropItem.name}
                                            </Text>
                                            {isSelected && (
                                                <Ionicons name="checkmark-circle" size={18} color="#16A34A" style={{ marginLeft: 6 }} />
                                            )}
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                        </ScrollView>

                        <View style={styles.modalActions}>
                            <TouchableOpacity
                                style={styles.saveCropBtn}
                                onPress={saveCrops}
                            >
                                <Text style={styles.saveCropBtnText}>Save Crops ({selectedCrops.length} selected)</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Land Holding Modal */}
            <Modal
                visible={showLandModal}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setShowLandModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <View>
                                <Text style={styles.modalTitle}>Edit Land Holding</Text>
                                <Text style={styles.cropModalSubtitle}>ಜಮೀನಿನ ವಿಸ್ತೀರ್ಣ (Enter land size)</Text>
                            </View>
                            <TouchableOpacity onPress={() => setShowLandModal(false)}>
                                <Ionicons name="close" size={24} color="#64748B" />
                            </TouchableOpacity>
                        </View>

                        <View style={{ marginTop: 15 }}>
                            <Text style={styles.inputFieldLabel}>Land Size / ವಿಸ್ತೀರ್ಣ</Text>
                            <View style={styles.landInputWrapper}>
                                <TextInput
                                    style={styles.landTextInput}
                                    placeholder="e.g. 2.5"
                                    placeholderTextColor="#94A3B8"
                                    value={landInput}
                                    onChangeText={setLandInput}
                                    keyboardType="numeric"
                                />
                            </View>

                            <Text style={[styles.inputFieldLabel, { marginTop: 16 }]}>Unit / ಘಟಕ</Text>
                            <View style={{ flexDirection: 'row', gap: 10, marginTop: 6 }}>
                                {["Acres", "Guntas", "Hectares"].map((unit) => {
                                    const isSel = landUnit === unit;
                                    return (
                                        <TouchableOpacity
                                            key={unit}
                                            style={[styles.unitChip, isSel && styles.unitChipSelected]}
                                            onPress={() => setLandUnit(unit)}
                                            activeOpacity={0.7}
                                        >
                                            <Text style={[styles.unitChipText, isSel && styles.unitChipTextSelected]}>
                                                {unit === "Acres" ? "Acres (ಎಕರೆ)" : unit === "Guntas" ? "Guntas (ಗುಂಟೆ)" : "Hectares (ಹೆಕ್ಟೇರ್)"}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>

                            <Text style={[styles.inputFieldLabel, { marginTop: 16 }]}>Quick Presets</Text>
                            <View style={{ flexDirection: 'row', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
                                {["1", "2", "2.5", "5", "10"].map((preset) => (
                                    <TouchableOpacity
                                        key={preset}
                                        style={styles.presetChip}
                                        onPress={() => setLandInput(preset)}
                                        activeOpacity={0.7}
                                    >
                                        <Text style={styles.presetChipText}>{preset} {landUnit}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>

                        <View style={styles.modalActions}>
                            <TouchableOpacity
                                style={styles.saveCropBtn}
                                onPress={saveLandHolding}
                            >
                                <Text style={styles.saveCropBtnText}>Save Land Holding</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Farmer Name Modal */}
            <Modal
                visible={showNameModal}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setShowNameModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <View>
                                <Text style={styles.modalTitle}>
                                    {isKannada ? 'ರೈತರ ಹೆಸರು ಬದಲಾಯಿಸಿ' : isHindi ? 'किसान का नाम बदलें' : 'Edit Farmer Name'}
                                </Text>
                                <Text style={styles.cropModalSubtitle}>
                                    {isKannada ? 'ನಿಮ್ಮ ಹೆಸರನ್ನು ನಮೂದಿಸಿ' : isHindi ? 'अपना नाम दर्ज करें' : 'Enter your name'}
                                </Text>
                            </View>
                            <TouchableOpacity onPress={() => setShowNameModal(false)}>
                                <Ionicons name="close" size={24} color="#64748B" />
                            </TouchableOpacity>
                        </View>

                        <View style={{ marginTop: 15 }}>
                            <Text style={styles.inputFieldLabel}>
                                {isKannada ? 'ಪೂರ್ಣ ಹೆಸರು' : isHindi ? 'पूरा नाम' : 'Full Name'}
                            </Text>
                            <View style={styles.landInputWrapper}>
                                <TextInput
                                    style={styles.landTextInput}
                                    placeholder="e.g. Ramesh Hegde / Sumit"
                                    placeholderTextColor="#94A3B8"
                                    value={nameInput}
                                    onChangeText={setNameInput}
                                />
                            </View>
                        </View>

                        <View style={styles.modalActions}>
                            <TouchableOpacity
                                style={styles.saveCropBtn}
                                onPress={saveFarmerName}
                            >
                                <Text style={styles.saveCropBtnText}>
                                    {isKannada ? 'ಹೆಸರು ಉಳಿಸಿ' : isHindi ? 'नाम सहेजें' : 'Save Name'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* App Language Selector Modal */}
            <Modal
                visible={showLangModal}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setShowLangModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <View>
                                <Text style={styles.modalTitle}>
                                    {isKannada ? 'ಆ್ಯಪ್ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ' : isHindi ? 'ऐप की भाषा चुनें' : 'Select App Language'}
                                </Text>
                                <Text style={styles.cropModalSubtitle}>
                                    {isKannada 
                                        ? 'ಗ್ರಾಮ-ಸೇತು ಆ್ಯಪ್‌ಗಾಗಿ ಆದ್ಯತೆಯ ಭಾಷೆಯನ್ನು ಆರಿಸಿ' 
                                        : isHindi 
                                        ? 'ग्राम-सेतु ऐप के लिए अपनी भाषा चुनें' 
                                        : 'Choose preferred language for GramSetu'}
                                </Text>
                            </View>
                            <TouchableOpacity onPress={() => setShowLangModal(false)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                                <Ionicons name="close" size={24} color="#64748B" />
                            </TouchableOpacity>
                        </View>

                        <View style={{ marginTop: 12, marginBottom: 8 }}>
                            {LANGUAGE_OPTIONS.map((opt) => {
                                const isSelected = language === opt.code;
                                return (
                                    <TouchableOpacity
                                        key={opt.code}
                                        style={[
                                            styles.langOptionCard,
                                            isSelected && styles.langOptionCardActive
                                        ]}
                                        onPress={async () => {
                                            await setLanguage(opt.code);
                                            setShowLangModal(false);
                                        }}
                                        activeOpacity={0.7}
                                    >
                                        <View style={[styles.langFlagCircle, isSelected && { backgroundColor: '#DCFCE7', borderColor: '#16A34A' }]}>
                                            <Text style={{ fontSize: 24 }}>{opt.flag}</Text>
                                        </View>
                                        <View style={{ flex: 1, marginLeft: 12 }}>
                                            <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' }}>
                                                <Text style={[styles.langNativeName, isSelected && { color: '#065F46' }]}>
                                                    {opt.nativeName}
                                                </Text>
                                                <Text style={styles.langEnName}> ({opt.name})</Text>
                                                <View style={[styles.langBadge, isSelected && styles.langBadgeActive]}>
                                                    <Text style={[styles.langBadgeText, isSelected && styles.langBadgeTextActive]}>
                                                        {opt.badge}
                                                    </Text>
                                                </View>
                                            </View>
                                            <Text style={styles.langDesc} numberOfLines={2}>
                                                {opt.description}
                                            </Text>
                                        </View>
                                        <View style={[styles.langRadio, isSelected && styles.langRadioActive]}>
                                            {isSelected && <Ionicons name="checkmark" size={16} color="#FFFFFF" />}
                                        </View>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>

                        <View style={styles.modalActions}>
                            <TouchableOpacity 
                                style={styles.saveCropBtn}
                                onPress={() => setShowLangModal(false)}
                            >
                                <Text style={styles.saveCropBtnText}>
                                    {isKannada ? 'ಸರಿ / ಮುಕ್ತಾಯ' : isHindi ? 'पूर्ण' : 'Done'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    content: {
        padding: 20,
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        alignItems: 'center',
        width: '100%',
        maxWidth: 1000,
        alignSelf: 'center',
    },
    header: {
        width: '100%',
        maxWidth: 960,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 30,
        position: 'relative',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#0F172A',
    },
    settingsBtn: {
        position: 'absolute',
        right: 0,
        padding: 4,
    },
    profileCard: {
        width: '100%',
        maxWidth: 960,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 24,
        padding: 20,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 15,
        elevation: 2,
    },
    profilePic: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#F1F5F9',
    },
    userInfo: {
        marginLeft: 20,
        flex: 1,
    },
    userName: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#0F172A',
    },
    userPhone: {
        fontSize: 14,
        color: '#64748B',
        marginTop: 2,
    },
    userEmail: {
        fontSize: 12,
        color: '#94A3B8',
        marginTop: 1,
    },
    detailsCard: {
        width: '100%',
        maxWidth: 960,
        backgroundColor: '#FFFFFF',
        borderRadius: 24,
        padding: 20,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 15,
        elevation: 2,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 10,
    },
    detailLabel: {
        fontSize: 14,
        color: '#64748B',
    },
    detailValue: {
        fontSize: 14,
        fontWeight: '600',
        color: '#0F172A',
    },
    menuContainer: {
        width: '100%',
        maxWidth: 960,
        backgroundColor: '#FFFFFF',
        borderRadius: 24,
        padding: 10,
        marginBottom: 30,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 15,
        elevation: 2,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 15,
        paddingHorizontal: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    menuIconContainer: {
        width: 32,
        alignItems: 'center',
    },
    menuTitle: {
        flex: 1,
        fontSize: 15,
        color: '#475569',
        marginLeft: 12,
        fontWeight: '500',
    },
    menuValue: {
        fontSize: 14,
        color: '#94A3B8',
        marginRight: 8,
    },
    logoutBtn: {
        width: '100%',
        maxWidth: 960,
        backgroundColor: '#FFFFFF',
        paddingVertical: 16,
        borderRadius: 20,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#FEE2E2',
    },
    logoutText: {
        color: '#EF4444',
        fontSize: 16,
        fontWeight: 'bold',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalContent: {
        width: '100%',
        maxWidth: 550,
        backgroundColor: '#FFFFFF',
        borderRadius: 30,
        padding: 25,
        maxHeight: '80%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#0F172A',
    },
    aboutHero: {
        alignItems: 'center',
        marginBottom: 25,
    },
    aboutLogo: {
        width: 100,
        height: 100,
        borderRadius: 20,
        marginBottom: 10,
    },
    versionText: {
        fontSize: 14,
        color: '#94A3B8',
        fontWeight: '500',
    },
    aboutSection: {
        marginBottom: 20,
    },
    sectionHeading: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#0F172A',
        marginBottom: 8,
    },
    aboutText: {
        fontSize: 14,
        color: '#475569',
        lineHeight: 22,
    },
    teamName: {
        fontSize: 15,
        fontWeight: '700',
        color: '#16A34A',
    },
    collegeName: {
        fontSize: 14,
        color: '#64748B',
    },
    featureList: {
        marginBottom: 30,
    },
    featureItem: {
        fontSize: 14,
        color: '#475569',
        marginBottom: 5,
        fontWeight: '500',
    },
    closeModalBtn: {
        backgroundColor: '#16A34A',
        paddingVertical: 14,
        borderRadius: 16,
        alignItems: 'center',
        marginTop: 10,
    },
    closeModalText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 16,
    },
    cropModalSubtitle: {
        fontSize: 13,
        color: '#64748B',
        marginTop: 2,
    },
    cropGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        paddingVertical: 4,
    },
    cropChip: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
        borderWidth: 1.5,
        borderColor: '#E2E8F0',
        borderRadius: 20,
        paddingHorizontal: 12,
        paddingVertical: 9,
        marginBottom: 8,
    },
    cropChipSelected: {
        backgroundColor: '#DCFCE7',
        borderColor: '#16A34A',
    },
    cropChipIcon: {
        fontSize: 16,
        marginRight: 6,
    },
    cropChipText: {
        fontSize: 13,
        color: '#475569',
        fontWeight: '500',
    },
    cropChipTextSelected: {
        color: '#15803D',
        fontWeight: '700',
    },
    modalActions: {
        marginTop: 14,
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
    },
    saveCropBtn: {
        backgroundColor: '#16A34A',
        paddingVertical: 14,
        borderRadius: 16,
        alignItems: 'center',
    },
    saveCropBtnText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '700',
    },
    inputFieldLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#334155',
        marginBottom: 6,
    },
    landInputWrapper: {
        backgroundColor: '#F8FAFC',
        borderWidth: 1.5,
        borderColor: '#E2E8F0',
        borderRadius: 14,
        paddingHorizontal: 16,
        paddingVertical: 10,
    },
    landTextInput: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0F172A',
    },
    unitChip: {
        flex: 1,
        paddingVertical: 10,
        backgroundColor: '#F8FAFC',
        borderWidth: 1.5,
        borderColor: '#E2E8F0',
        borderRadius: 14,
        alignItems: 'center',
    },
    unitChipSelected: {
        backgroundColor: '#DCFCE7',
        borderColor: '#16A34A',
    },
    unitChipText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#475569',
    },
    unitChipTextSelected: {
        color: '#15803D',
        fontWeight: '700',
    },
    presetChip: {
        paddingHorizontal: 12,
        paddingVertical: 7,
        backgroundColor: '#F1F5F9',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#CBD5E1',
    },
    presetChipText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#475569',
    },
    langOptionCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 14,
        borderRadius: 16,
        borderWidth: 1.5,
        borderColor: '#E2E8F0',
        backgroundColor: '#FFFFFF',
        marginBottom: 10,
    },
    langOptionCardActive: {
        borderColor: '#16A34A',
        backgroundColor: '#F0FDF4',
    },
    langFlagCircle: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#F8FAFC',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    langNativeName: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0F172A',
    },
    langEnName: {
        fontSize: 13,
        color: '#64748B',
    },
    langBadge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 8,
        backgroundColor: '#F1F5F9',
        marginLeft: 8,
    },
    langBadgeActive: {
        backgroundColor: '#DCFCE7',
    },
    langBadgeText: {
        fontSize: 10,
        fontWeight: '600',
        color: '#475569',
    },
    langBadgeTextActive: {
        color: '#16A34A',
    },
    langDesc: {
        fontSize: 12,
        color: '#64748B',
        marginTop: 4,
        lineHeight: 16,
    },
    langRadio: {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#CBD5E1',
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: 8,
    },
    langRadioActive: {
        borderColor: '#16A34A',
        backgroundColor: '#16A34A',
    }
});
