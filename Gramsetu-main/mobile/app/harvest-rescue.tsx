import React, { useState, useEffect, useRef } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    TextInput,
    ActivityIndicator,
    Alert,
    Modal,
    Platform,
    Dimensions,
    RefreshControl
} from "react-native";
import { Ionicons, MaterialIcons, MaterialCommunityIcons, FontAwesome5 } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import QRCode from "react-native-qrcode-svg";
import { useAuth } from "../context/AuthContext";
import { API_URL } from "../config";
import { safeGoBack } from "../utils/safeNavigation";

const { width } = Dimensions.get("window");

const CROPS = [
    { name: "Tomato", kn: "ಟೊಮೆಟೊ", icon: "🍅", basePrice: 28 },
    { name: "Potato", kn: "ಆಲೂಗಡ್ಡೆ", icon: "🥔", basePrice: 20 },
    { name: "Onion", kn: "ಈರುಳ್ಳಿ", icon: "🧅", basePrice: 30 },
    { name: "Chilli", kn: "ಮೆಣಸಿನಕಾಯಿ", icon: "🌶️", basePrice: 60 },
    { name: "Brinjal", kn: "ಬದನೆಕಾಯಿ", icon: "🍆", basePrice: 24 },
    { name: "Capsicum", kn: "ದಪ್ಪ ಮೆಣಸಿನಕಾಯಿ", icon: "🫑", basePrice: 40 },
    { name: "Cabbage", kn: "ಎಲೆಕೋಸು", icon: "🥬", basePrice: 16 },
    { name: "Carrot", kn: "ಕ್ಯಾರೆಟ್", icon: "🥕", basePrice: 32 },
    { name: "Cucumber", kn: "ಸೌತೆಕಾಯಿ", icon: "🥒", basePrice: 18 }
];

const CONDITIONS = [
    { label: "Fresh Harvest", sub: "Peak Quality", color: "#16A34A" },
    { label: "Good Condition", sub: "Standard Grade", color: "#059669" },
    { label: "Moderate / Fast Sale", sub: "Needs Quick Dispatch", color: "#D97706" },
    { label: "Deteriorating / Urgent", sub: "Sell Today", color: "#DC2626" }
];

export default function HarvestRescueScreen() {
    const router = useRouter();
    const { userProfile } = useAuth();
    const [activeTab, setActiveTab] = useState<"register" | "lots" | "decision" | "pooling" | "buyers_storage">("lots");

    // Farmer Profile
    const farmerPhone = userProfile?.phone || "9880112233";
    const farmerName = userProfile?.name || "Basavaraj Patil";
    const farmerVillage = userProfile?.village || "Varur";

    // Register Form Fields
    const [crop, setCrop] = useState("Tomato");
    const [variety, setVariety] = useState("Arka Rakshak Hybrid");
    const [quantity, setQuantity] = useState("500");
    const [unit, setUnit] = useState("kg");
    const [condition, setCondition] = useState("Fresh Harvest");
    const [expectedPrice, setExpectedPrice] = useState("28");
    const [village, setVillage] = useState(farmerVillage);
    const [storageRequired, setStorageRequired] = useState(false);
    const [notes, setNotes] = useState("");
    const [registering, setRegistering] = useState(false);

    // Lots & Data State
    const [lots, setLots] = useState<any[]>([]);
    const [selectedLot, setSelectedLot] = useState<any | null>(null);
    const [loadingLots, setLoadingLots] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    // Decision State
    const [decisionData, setDecisionData] = useState<any | null>(null);
    const [loadingDecision, setLoadingDecision] = useState(false);

    // Pooling State
    const [pools, setPools] = useState<any[]>([]);
    const [loadingPools, setLoadingPools] = useState(false);
    const [createPoolModal, setCreatePoolModal] = useState(false);
    const [newPoolMandi, setNewPoolMandi] = useState("Hubli APMC Mega Yard");
    const [newPoolVehicle, setNewPoolVehicle] = useState("Tata Ace (1.5T)");
    const [newPoolDate, setNewPoolDate] = useState("2026-11-15");
    const [joiningPoolId, setJoiningPoolId] = useState<string | null>(null);

    // Buyers & Storage State
    const [buyerMatches, setBuyerMatches] = useState<any[]>([]);
    const [storageOptions, setStorageOptions] = useState<any[]>([]);
    const [loadingBuyersStorage, setLoadingBuyersStorage] = useState(false);

    // QR Passport Modal
    const [passportModal, setPassportModal] = useState(false);
    const [passportData, setPassportData] = useState<any | null>(null);
    const [loadingPassport, setLoadingPassport] = useState(false);

    useEffect(() => {
        fetchLots();
        fetchPools();
        fetchStorageOptions();
    }, []);

    const fetchLots = async () => {
        setLoadingLots(true);
        try {
            const res = await fetch(`${API_URL}/harvest-rescue/lots?farmer_phone=${farmerPhone}`);
            const data = await res.json();
            if (data.status === "success") {
                setLots(data.lots || []);
                if (data.lots && data.lots.length > 0 && !selectedLot) {
                    setSelectedLot(data.lots[0]);
                }
            }
        } catch (e) {
            console.log("Fetch lots error:", e);
        } finally {
            setLoadingLots(false);
            setRefreshing(false);
        }
    };

    const fetchPools = async () => {
        setLoadingPools(true);
        try {
            const res = await fetch(`${API_URL}/harvest-rescue/pools`);
            const data = await res.json();
            if (data.status === "success") {
                setPools(data.pools || []);
            }
        } catch (e) {
            console.log("Fetch pools error:", e);
        } finally {
            setLoadingPools(false);
        }
    };

    const fetchStorageOptions = async () => {
        setLoadingBuyersStorage(true);
        try {
            const res = await fetch(`${API_URL}/harvest-rescue/storage-options`);
            const data = await res.json();
            if (data.status === "success") {
                setStorageOptions(data.facilities || []);
            }
        } catch (e) {
            console.log("Fetch storage options error:", e);
        } finally {
            setLoadingBuyersStorage(false);
        }
    };

    const fetchDecisionForLot = async (lot: any) => {
        setSelectedLot(lot);
        setActiveTab("decision");
        setLoadingDecision(true);
        try {
            const res = await fetch(`${API_URL}/harvest-rescue/lots/${lot.id}/decision`);
            const data = await res.json();
            if (data.status === "success") {
                setDecisionData(data);
            } else {
                Alert.alert("Error", data.detail || "Could not calculate decision.");
            }
        } catch (e: any) {
            Alert.alert("Decision Engine", e.message || "Failed to query decision engine.");
        } finally {
            setLoadingDecision(false);
        }
    };

    const fetchBuyerMatchesForLot = async (lot: any) => {
        setSelectedLot(lot);
        setActiveTab("buyers_storage");
        setLoadingBuyersStorage(true);
        try {
            const res = await fetch(`${API_URL}/harvest-rescue/lots/${lot.id}/buyer-matches`);
            const data = await res.json();
            if (data.status === "success") {
                setBuyerMatches(data.available_buyer_matches || []);
            }
        } catch (e: any) {
            Alert.alert("Buyer Matches", e.message || "Could not retrieve buyer matches.");
        } finally {
            setLoadingBuyersStorage(false);
        }
    };

    const fetchPassport = async (lotId: string) => {
        setLoadingPassport(true);
        setPassportModal(true);
        try {
            const res = await fetch(`${API_URL}/harvest-rescue/lots/${lotId}/passport`);
            const data = await res.json();
            if (data.status === "success") {
                setPassportData(data);
            }
        } catch (e: any) {
            Alert.alert("Passport Error", "Unable to load verified crop passport.");
        } finally {
            setLoadingPassport(false);
        }
    };

    // Handle Register Harvest
    const handleRegisterHarvest = async () => {
        if (!quantity || parseFloat(quantity) <= 0) {
            Alert.alert("Invalid Quantity", "Please enter a valid harvested quantity.");
            return;
        }

        setRegistering(true);
        try {
            const res = await fetch(`${API_URL}/harvest-rescue/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    farmer_id: farmerPhone || "FARMER-01",
                    farmer_name: farmerName,
                    farmer_phone: farmerPhone,
                    crop: crop,
                    variety: variety,
                    quantity: parseFloat(quantity),
                    unit: unit,
                    harvest_date: new Date().toISOString().split("T")[0],
                    village: village,
                    location: "Farm Gate",
                    visible_condition: condition,
                    expected_price_per_unit: parseFloat(expectedPrice) || 25.0,
                    storage_required: storageRequired,
                    notes: notes
                })
            });

            const data = await res.json();
            if (data.status === "success") {
                Alert.alert(
                    "Harvest Registered! 🌾",
                    `Lot ${data.lot_id} recorded.\nSmart selling decision, village pooling, and storage options are now ready.`
                );
                fetchLots();
                setActiveTab("lots");
            } else {
                throw new Error(data.detail || data.message || "Registration failed");
            }
        } catch (err: any) {
            Alert.alert("Error", err.message || "Failed to register harvest lot.");
        } finally {
            setRegistering(false);
        }
    };

    // Handle Join Pool
    const handleJoinPool = async (poolId: string) => {
        if (!selectedLot) {
            Alert.alert("Select Lot", "Please select a registered harvest lot to join this pool.");
            return;
        }

        try {
            const res = await fetch(`${API_URL}/harvest-rescue/pools/${poolId}/join`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    lot_id: selectedLot.id,
                    farmer_phone: farmerPhone,
                    farmer_name: farmerName
                })
            });

            const data = await res.json();
            if (data.status === "success") {
                Alert.alert(
                    "Joined Pooled Load! 🚛",
                    `Your lot ${selectedLot.id} added to pool ${poolId}.\nYour proportional share: ₹${data.my_fare_share}.\nScheduled Departure: ${data.scheduled_date}`
                );
                fetchPools();
                fetchLots();
            } else {
                Alert.alert("Cannot Join Pool", data.detail || "Unable to join pooling load.");
            }
        } catch (e: any) {
            Alert.alert("Error", e.message || "Failed to join pool.");
        }
    };

    // Handle Book Transport for Pool
    const handleBookPoolTransport = async (poolId: string) => {
        try {
            const res = await fetch(`${API_URL}/harvest-rescue/pools/${poolId}/book-transport`, {
                method: "POST"
            });
            const data = await res.json();
            if (data.status === "success") {
                Alert.alert(
                    "Vehicle Booked! 🛡️",
                    `Booking ID: ${data.transport_booking_id}\n\nAnti-Theft Security:\nPickup OTP: ${data.pickup_otp}\nDelivery OTP: ${data.delivery_otp}\n\nDriver: ${data.driver_name} (${data.driver_phone})\n\nThis trip is now tracked in 'My Transit Trips'.`
                );
                fetchPools();
                fetchLots();
            } else {
                Alert.alert("Booking Failed", data.detail || "Unable to confirm transport booking.");
            }
        } catch (e: any) {
            Alert.alert("Error", e.message || "Transport booking failed.");
        }
    };

    // Handle Create Pool
    const handleCreatePool = async () => {
        try {
            const res = await fetch(`${API_URL}/harvest-rescue/pools/create`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    creator_phone: farmerPhone,
                    creator_name: farmerName,
                    village: village,
                    destination_mandi: newPoolMandi,
                    vehicle_type: newPoolVehicle,
                    scheduled_date: newPoolDate,
                    initial_lot_id: selectedLot?.id || null
                })
            });

            const data = await res.json();
            if (data.status === "success") {
                Alert.alert("Pool Created! 🚛", `Village pooling group ${data.pool_id} is open for nearby farmers.`);
                setCreatePoolModal(false);
                fetchPools();
                fetchLots();
            } else {
                Alert.alert("Failed", data.detail || "Could not create pool.");
            }
        } catch (e: any) {
            Alert.alert("Error", e.message || "Could not create pool.");
        }
    };

    // Handle Accept Buyer Offer
    const handleAcceptOffer = async (offerId: string, amount: number) => {
        try {
            const res = await fetch(`${API_URL}/harvest-rescue/offers/${offerId}/accept`, {
                method: "POST"
            });
            const data = await res.json();
            if (data.status === "success") {
                Alert.alert("Deal Locked! 🤝", `Offer accepted for ₹${Number(amount || 0).toLocaleString('en-IN')}.\nEscrow protected under Satya Ledger rules.`);
                if (selectedLot) fetchBuyerMatchesForLot(selectedLot);
                fetchLots();
            } else {
                Alert.alert("Failed", data.detail || "Unable to accept offer.");
            }
        } catch (e: any) {
            Alert.alert("Error", e.message || "Failed to process offer.");
        }
    };

    // Handle Reserve Storage
    const handleReserveStorage = async (facilityId: string, facilityName: string) => {
        if (!selectedLot) {
            Alert.alert("Select Lot", "Please select a registered harvest lot to reserve cold storage.");
            return;
        }

        try {
            const today = new Date().toISOString().split("T")[0];
            const nextMonth = new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0];

            const res = await fetch(`${API_URL}/harvest-rescue/lots/${selectedLot.id}/reserve-storage`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    facility_id: facilityId,
                    start_date: today,
                    end_date: nextMonth
                })
            });

            const data = await res.json();
            if (data.status === "success") {
                Alert.alert(
                    "Storage Confirmed! ❄️",
                    `Booking ID: ${data.booking_id}\nFacility: ${facilityName}\nDuration: ${data.days} Days\nEstimated Total: ₹${Number(data.estimated_cost || 0).toLocaleString('en-IN')}\nCapacity reserved in real-time.`
                );
                fetchStorageOptions();
                fetchLots();
            } else {
                Alert.alert("Storage Reservation Failed", data.detail || "Unable to reserve storage.");
            }
        } catch (e: any) {
            Alert.alert("Error", e.message || "Failed to reserve storage.");
        }
    };

    return (
        <View style={styles.outerContainer}>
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
                        <View style={styles.headerBadgeRow}>
                            <MaterialCommunityIcons name="shield-check" size={16} color="#16A34A" />
                            <Text style={styles.headerBadgeText}>HARVEST RESCUE AI</Text>
                        </View>
                        <Text style={styles.headerTitle}>ಸುಗ್ಗಿ ರಕ್ಷಕ (Harvest Rescue)</Text>
                    </View>
                    <TouchableOpacity
                        style={styles.notifBtn}
                        onPress={() => {
                            fetchLots();
                            fetchPools();
                        }}
                    >
                        <Ionicons name="refresh" size={22} color="#16A34A" />
                    </TouchableOpacity>
                </View>

                {/* Subtitle Banner */}
                <View style={styles.heroBanner}>
                    <View style={styles.heroIconBox}>
                        <MaterialCommunityIcons name="sprout" size={24} color="#FFFFFF" />
                    </View>
                    <View style={{ flex: 1, marginLeft: 12 }}>
                        <Text style={styles.heroTitle}>Smart Selling & Village Logistics</Text>
                        <Text style={styles.heroSub}>
                            Prevent post-harvest distress sales. Compare cold storage vs immediate APMC vs pooled transport.
                        </Text>
                    </View>
                </View>

                {/* Navigation Segmented Tabs */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabsScroll}>
                    <TouchableOpacity
                        style={[styles.navTab, activeTab === "lots" && styles.navTabActive]}
                        onPress={() => setActiveTab("lots")}
                    >
                        <MaterialCommunityIcons name="package-variant" size={16} color={activeTab === "lots" ? "#FFFFFF" : "#64748B"} />
                        <Text style={[styles.navTabText, activeTab === "lots" && styles.navTabTextActive]}>
                            My Lots ({lots.length})
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.navTab, activeTab === "register" && styles.navTabActive]}
                        onPress={() => setActiveTab("register")}
                    >
                        <Ionicons name="add-circle-outline" size={16} color={activeTab === "register" ? "#FFFFFF" : "#64748B"} />
                        <Text style={[styles.navTabText, activeTab === "register" && styles.navTabTextActive]}>
                            + Register Produce
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.navTab, activeTab === "decision" && styles.navTabActive]}
                        onPress={() => {
                            if (selectedLot) fetchDecisionForLot(selectedLot);
                            else setActiveTab("decision");
                        }}
                    >
                        <MaterialCommunityIcons name="lightbulb-on" size={16} color={activeTab === "decision" ? "#FFFFFF" : "#64748B"} />
                        <Text style={[styles.navTabText, activeTab === "decision" && styles.navTabTextActive]}>
                            Smart Advice
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.navTab, activeTab === "pooling" && styles.navTabActive]}
                        onPress={() => setActiveTab("pooling")}
                    >
                        <MaterialCommunityIcons name="truck-fast" size={16} color={activeTab === "pooling" ? "#FFFFFF" : "#64748B"} />
                        <Text style={[styles.navTabText, activeTab === "pooling" && styles.navTabTextActive]}>
                            Village Pooling ({pools.length})
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.navTab, activeTab === "buyers_storage" && styles.navTabActive]}
                        onPress={() => setActiveTab("buyers_storage")}
                    >
                        <MaterialCommunityIcons name="storefront" size={16} color={activeTab === "buyers_storage" ? "#FFFFFF" : "#64748B"} />
                        <Text style={[styles.navTabText, activeTab === "buyers_storage" && styles.navTabTextActive]}>
                            Buyers & Cold Hub
                        </Text>
                    </TouchableOpacity>
                </ScrollView>

                {/* TAB CONTENT */}
                <ScrollView
                    style={styles.mainScroll}
                    contentContainerStyle={styles.mainScrollContent}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchLots(); fetchPools(); }} />}
                    showsVerticalScrollIndicator={false}
                >
                    {/* ===================== TAB 1: REGISTER HARVEST ===================== */}
                    {activeTab === "register" && (
                        <View style={styles.formContainer}>
                            <Text style={styles.sectionHeaderTitle}>Register Newly Harvested Produce</Text>
                            <Text style={styles.sectionHeaderSub}>
                                Enter produce details to generate lot passport and calculate highest net earnings.
                            </Text>

                            {/* Crop Selector Chips */}
                            <Text style={styles.fieldLabel}>Select Vegetable / Crop:</Text>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.cropChipsScroll}>
                                {CROPS.map((c, idx) => (
                                    <TouchableOpacity
                                        key={idx}
                                        style={[styles.cropChip, crop === c.name && styles.cropChipActive]}
                                        onPress={() => {
                                            setCrop(c.name);
                                            setExpectedPrice(c.basePrice.toString());
                                        }}
                                    >
                                        <Text style={styles.cropIcon}>{c.icon}</Text>
                                        <Text style={[styles.cropChipText, crop === c.name && styles.cropChipTextActive]}>
                                            {c.name} ({c.kn})
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>

                            {/* Variety & Quantity Row */}
                            <View style={styles.formRow}>
                                <View style={{ flex: 1, marginRight: 8 }}>
                                    <Text style={styles.fieldLabel}>Variety:</Text>
                                    <TextInput
                                        style={styles.input}
                                        value={variety}
                                        onChangeText={setVariety}
                                        placeholder="e.g. Hybrid, Local"
                                        placeholderTextColor="#94A3B8"
                                    />
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.fieldLabel}>Quantity & Unit:</Text>
                                    <View style={styles.qtyUnitRow}>
                                        <TextInput
                                            style={[styles.input, { flex: 1, borderTopRightRadius: 0, borderBottomRightRadius: 0 }]}
                                            keyboardType="numeric"
                                            value={quantity}
                                            onChangeText={setQuantity}
                                            placeholder="500"
                                            placeholderTextColor="#94A3B8"
                                        />
                                        <TouchableOpacity
                                            style={styles.unitBtn}
                                            onPress={() => {
                                                const units = ["kg", "quintal", "ton", "bag"];
                                                const next = units[(units.indexOf(unit) + 1) % units.length];
                                                setUnit(next);
                                            }}
                                        >
                                            <Text style={styles.unitBtnText}>{unit.toUpperCase()}</Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </View>

                            {/* Visible Condition Chips */}
                            <Text style={styles.fieldLabel}>Visible Condition / Freshness Grade:</Text>
                            <View style={styles.conditionsGrid}>
                                {CONDITIONS.map((cond, idx) => (
                                    <TouchableOpacity
                                        key={idx}
                                        style={[
                                            styles.condCard,
                                            condition === cond.label && { borderColor: cond.color, backgroundColor: "#F0FDF4" }
                                        ]}
                                        onPress={() => setCondition(cond.label)}
                                    >
                                        <View style={{ flexDirection: "row", alignItems: "center" }}>
                                            <View style={[styles.condDot, { backgroundColor: cond.color }]} />
                                            <Text style={[styles.condLabel, condition === cond.label && { color: cond.color, fontWeight: "bold" }]}>
                                                {cond.label}
                                            </Text>
                                        </View>
                                        <Text style={styles.condSub}>{cond.sub}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>

                            {/* Expected Price & Village Row */}
                            <View style={styles.formRow}>
                                <View style={{ flex: 1, marginRight: 8 }}>
                                    <Text style={styles.fieldLabel}>Expected Price (₹/unit):</Text>
                                    <TextInput
                                        style={styles.input}
                                        keyboardType="numeric"
                                        value={expectedPrice}
                                        onChangeText={setExpectedPrice}
                                        placeholder="28.00"
                                        placeholderTextColor="#94A3B8"
                                    />
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.fieldLabel}>Village / Origin:</Text>
                                    <TextInput
                                        style={styles.input}
                                        value={village}
                                        onChangeText={setVillage}
                                        placeholder="Varur, Hubli"
                                        placeholderTextColor="#94A3B8"
                                    />
                                </View>
                            </View>

                            {/* Storage Toggle */}
                            <TouchableOpacity
                                style={[styles.toggleCard, storageRequired && styles.toggleCardActive]}
                                onPress={() => setStorageRequired(!storageRequired)}
                            >
                                <MaterialCommunityIcons
                                    name={storageRequired ? "checkbox-marked-circle" : "checkbox-blank-circle-outline"}
                                    size={22}
                                    color={storageRequired ? "#16A34A" : "#64748B"}
                                />
                                <View style={{ flex: 1, marginLeft: 10 }}>
                                    <Text style={[styles.toggleTitle, storageRequired && styles.toggleTitleActive]}>
                                        Require Cold Storage Facility
                                    </Text>
                                    <Text style={styles.toggleSub}>
                                        Match certified cold storage in Dharwad/Hubli to prevent spoilage
                                    </Text>
                                </View>
                            </TouchableOpacity>

                            {/* Submit Button */}
                            <TouchableOpacity
                                style={[styles.submitBtn, registering && { opacity: 0.7 }]}
                                onPress={handleRegisterHarvest}
                                disabled={registering}
                            >
                                {registering ? (
                                    <ActivityIndicator size="small" color="#FFFFFF" />
                                ) : (
                                    <>
                                        <MaterialCommunityIcons name="qrcode-scan" size={20} color="#FFFFFF" />
                                        <Text style={styles.submitBtnText}>Register Lot & Generate Passport</Text>
                                    </>
                                )}
                            </TouchableOpacity>
                        </View>
                    )}

                    {/* ===================== TAB 2: MY LOTS ===================== */}
                    {activeTab === "lots" && (
                        <View>
                            <View style={styles.sectionHeaderRow}>
                                <View>
                                    <Text style={styles.sectionHeaderTitle}>Registered Harvest Lots</Text>
                                    <Text style={styles.sectionHeaderSub}>
                                        Traceable farm produce registered with QR lot passports.
                                    </Text>
                                </View>
                                <TouchableOpacity
                                    style={styles.quickAddBtn}
                                    onPress={() => setActiveTab("register")}
                                >
                                    <Ionicons name="add" size={16} color="#FFFFFF" />
                                    <Text style={styles.quickAddBtnText}>Add Lot</Text>
                                </TouchableOpacity>
                            </View>

                            {loadingLots ? (
                                <ActivityIndicator size="large" color="#16A34A" style={{ marginTop: 30 }} />
                            ) : lots.length === 0 ? (
                                <View style={styles.emptyCard}>
                                    <MaterialCommunityIcons name="sprout-outline" size={48} color="#94A3B8" />
                                    <Text style={styles.emptyTitle}>No Harvest Lots Registered Yet</Text>
                                    <Text style={styles.emptySub}>
                                        Register newly harvested produce to unlock smart selling advice, cold storage reservation, and shared village transport.
                                    </Text>
                                    <TouchableOpacity
                                        style={styles.emptyActionBtn}
                                        onPress={() => setActiveTab("register")}
                                    >
                                        <Text style={styles.emptyActionBtnText}>+ Register First Harvest Lot</Text>
                                    </TouchableOpacity>
                                </View>
                            ) : (
                                lots.map((item) => (
                                    <View
                                        key={item.id}
                                        style={[
                                            styles.lotCard,
                                            selectedLot?.id === item.id && styles.lotCardSelected
                                        ]}
                                    >
                                        <View style={styles.lotTopRow}>
                                            <View style={styles.lotCropPill}>
                                                <Text style={styles.lotCropPillText}>
                                                    {CROPS.find(c => c.name.toLowerCase() === item.crop.toLowerCase())?.icon || "🥦"} {item.crop}
                                                </Text>
                                            </View>
                                            <View style={[styles.statusBadge, item.status === "POOLED" ? styles.statusPooled : item.status === "SOLD" ? styles.statusSold : item.status === "STORED" ? styles.statusStored : styles.statusRegistered]}>
                                                <Text style={styles.statusBadgeText}>{item.status}</Text>
                                            </View>
                                        </View>

                                        <View style={styles.lotDetailsRow}>
                                            <View>
                                                <Text style={styles.lotIdText}>{item.id}</Text>
                                                <Text style={styles.lotWeightText}>
                                                    {item.quantity} {item.unit} ({item.weight_kg} kg)
                                                </Text>
                                                <Text style={styles.lotOriginText}>
                                                    📍 {item.village} • {item.harvest_date}
                                                </Text>
                                            </View>
                                            <View style={{ alignItems: "flex-end" }}>
                                                <Text style={styles.lotExpectedLabel}>Expected Price</Text>
                                                <Text style={styles.lotExpectedVal}>₹{item.expected_price_per_unit}/{item.unit}</Text>
                                                <Text style={styles.lotConditionTag}>{item.visible_condition}</Text>
                                            </View>
                                        </View>

                                        {/* Actions Row */}
                                        <View style={styles.lotActionRow}>
                                            <TouchableOpacity
                                                style={styles.passportBtn}
                                                onPress={() => fetchPassport(item.id)}
                                            >
                                                <MaterialCommunityIcons name="qrcode" size={16} color="#16A34A" />
                                                <Text style={styles.passportBtnText}>QR Passport</Text>
                                            </TouchableOpacity>

                                            <TouchableOpacity
                                                style={styles.adviceBtn}
                                                onPress={() => fetchDecisionForLot(item)}
                                            >
                                                <MaterialCommunityIcons name="lightbulb-on" size={16} color="#FFFFFF" />
                                                <Text style={styles.adviceBtnText}>Smart Advice</Text>
                                            </TouchableOpacity>

                                            <TouchableOpacity
                                                style={styles.buyersBtn}
                                                onPress={() => fetchBuyerMatchesForLot(item)}
                                            >
                                                <MaterialCommunityIcons name="storefront" size={16} color="#059669" />
                                                <Text style={styles.buyersBtnText}>Buyers</Text>
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                ))
                            )}
                        </View>
                    )}

                    {/* ===================== TAB 3: SMART SELLING DECISION ENGINE ===================== */}
                    {activeTab === "decision" && (
                        <View>
                            <Text style={styles.sectionHeaderTitle}>Smart Selling Decision Engine</Text>
                            <Text style={styles.sectionHeaderSub}>
                                Compares 4 real selling options with disclosed tariffs and historical APMC datasets.
                            </Text>

                            {loadingDecision ? (
                                <View style={styles.loadingBox}>
                                    <ActivityIndicator size="large" color="#16A34A" />
                                    <Text style={styles.loadingText}>Analyzing market prices, cold storages & village pools...</Text>
                                </View>
                            ) : !decisionData ? (
                                <View style={styles.emptyCard}>
                                    <MaterialCommunityIcons name="lightbulb-outline" size={48} color="#94A3B8" />
                                    <Text style={styles.emptyTitle}>Select a Lot for Advice</Text>
                                    <Text style={styles.emptySub}>
                                        Select any of your registered harvest lots to compute the highest net returns.
                                    </Text>
                                </View>
                            ) : (
                                <View>
                                    {/* Recommended Hero Card */}
                                    <View style={styles.recommendedHeroCard}>
                                        <View style={styles.recBadge}>
                                            <Ionicons name="sparkles" size={14} color="#FFFFFF" />
                                            <Text style={styles.recBadgeText}>TOP RECOMMENDED STRATEGY</Text>
                                        </View>
                                        <Text style={styles.recTitle}>{decisionData.recommended_strategy}</Text>
                                        <Text style={styles.recGain}>
                                            Estimated Net Return: ₹{Number(decisionData.recommended_net_gain || 0).toLocaleString('en-IN')}
                                        </Text>
                                        <Text style={styles.recCropMeta}>
                                            For {decisionData.weight_kg} kg {decisionData.crop} ({decisionData.condition})
                                        </Text>
                                    </View>

                                    {/* Comparative Options */}
                                    {decisionData.options.map((opt: any) => (
                                        <View
                                            key={opt.id}
                                            style={[
                                                styles.decisionCard,
                                                opt.recommended && styles.decisionCardRecommended
                                            ]}
                                        >
                                            <View style={styles.decisionHeaderRow}>
                                                <View style={{ flex: 1 }}>
                                                    <Text style={styles.decisionOptTitle}>{opt.title}</Text>
                                                    <Text style={styles.decisionDestination}>📍 {opt.market_destination}</Text>
                                                </View>
                                                {Boolean(opt.recommended) ? (
                                                    <View style={styles.starBadge}>
                                                        <Text style={styles.starBadgeText}>HIGHEST NET</Text>
                                                    </View>
                                                ) : null}
                                            </View>

                                            <View style={styles.financialsRow}>
                                                <View>
                                                    <Text style={styles.finLabel}>Unit Price</Text>
                                                    <Text style={styles.finVal}>₹{opt.unit_price}/kg</Text>
                                                </View>
                                                <View>
                                                    <Text style={styles.finLabel}>Gross Revenue</Text>
                                                    <Text style={styles.finVal}>₹{Number(opt.gross_revenue || 0).toLocaleString('en-IN')}</Text>
                                                </View>
                                                <View>
                                                    <Text style={styles.finLabel}>Estimated Net Return</Text>
                                                    <Text style={[styles.finNetVal, opt.recommended && { color: "#16A34A" }]}>
                                                        ₹{Number(opt.estimated_net_return || 0).toLocaleString('en-IN')}
                                                    </Text>
                                                </View>
                                            </View>

                                            {/* Disclosed Deductions */}
                                            <View style={styles.deductionsBox}>
                                                <Text style={styles.deductHeader}>Disclosed Tariffs & Deductions:</Text>
                                                {Object.entries(opt.disclosed_costs).map(([k, v]: any) => (
                                                    <View key={k} style={styles.deductRow}>
                                                        <Text style={styles.deductKey}>{k.replace(/_/g, " ").toUpperCase()}</Text>
                                                        <Text style={styles.deductVal}>₹{v}</Text>
                                                    </View>
                                                ))}
                                            </View>

                                            <View style={styles.timelineRow}>
                                                <Ionicons name="time-outline" size={14} color="#64748B" />
                                                <Text style={styles.timelineText}>{opt.timeline}</Text>
                                            </View>
                                        </View>
                                    ))}

                                    <View style={styles.disclosureCard}>
                                        <Ionicons name="information-circle" size={18} color="#059669" />
                                        <Text style={styles.disclosureText}>{decisionData.disclosure_notice}</Text>
                                    </View>
                                </View>
                            )}
                        </View>
                    )}

                    {/* ===================== TAB 4: VILLAGE HARVEST POOLING ===================== */}
                    {activeTab === "pooling" && (
                        <View>
                            <View style={styles.sectionHeaderRow}>
                                <View>
                                    <Text style={styles.sectionHeaderTitle}>Village Shared Transport Pools</Text>
                                    <Text style={styles.sectionHeaderSub}>
                                        Join nearby farmers to fill a truck and save up to 60% on APMC logistics.
                                    </Text>
                                </View>
                                <TouchableOpacity
                                    style={styles.createPoolBtn}
                                    onPress={() => setCreatePoolModal(true)}
                                >
                                    <Ionicons name="add" size={16} color="#FFFFFF" />
                                    <Text style={styles.createPoolBtnText}>Create Pool</Text>
                                </TouchableOpacity>
                            </View>

                            {loadingPools ? (
                                <ActivityIndicator size="large" color="#16A34A" style={{ marginTop: 30 }} />
                            ) : pools.length === 0 ? (
                                <View style={styles.emptyCard}>
                                    <MaterialCommunityIcons name="truck-outline" size={48} color="#94A3B8" />
                                    <Text style={styles.emptyTitle}>No Active Pools Nearby</Text>
                                    <Text style={styles.emptySub}>
                                        Be the first to create a shared pooling load for your village to Hubli or Bengaluru APMC.
                                    </Text>
                                </View>
                            ) : (
                                pools.map((p) => (
                                    <View key={p.id} style={styles.poolCard}>
                                        <View style={styles.poolHeader}>
                                            <View style={styles.poolVehiclePill}>
                                                <FontAwesome5 name="truck" size={14} color="#16A34A" />
                                                <Text style={styles.poolVehicleText}>{p.vehicle_type}</Text>
                                            </View>
                                            <View style={[styles.poolStatusBadge, p.status === "BOOKED" ? styles.statusBooked : styles.statusOpen]}>
                                                <Text style={styles.poolStatusText}>{p.status}</Text>
                                            </View>
                                        </View>

                                        <Text style={styles.poolRouteText}>
                                            {p.village} ➔ {p.destination_mandi}
                                        </Text>
                                        <Text style={styles.poolDateText}>
                                            📅 {p.scheduled_date} • {p.delivery_window}
                                        </Text>

                                        {/* Capacity Progress Bar */}
                                        <View style={styles.capacityContainer}>
                                            <View style={styles.capacityLabelRow}>
                                                <Text style={styles.capText}>
                                                    Capacity: {p.current_weight_kg} / {p.max_capacity_kg} kg ({p.capacity_percentage}%)
                                                </Text>
                                                <Text style={styles.capRemText}>
                                                    Remaining: {p.remaining_capacity_kg} kg
                                                </Text>
                                            </View>
                                            <View style={styles.progressBarBg}>
                                                <View
                                                    style={[
                                                        styles.progressBarFill,
                                                        { width: `${Math.min(100, p.capacity_percentage)}%` },
                                                        p.capacity_percentage > 90 && { backgroundColor: "#DC2626" }
                                                    ]}
                                                />
                                            </View>
                                        </View>

                                        {/* Members in Pool */}
                                        <View style={styles.membersBox}>
                                            <Text style={styles.membersHeader}>
                                                Participating Farmers ({p.member_count}):
                                            </Text>
                                            {p.members && p.members.map((m: any, mIdx: number) => (
                                                <View key={mIdx} style={styles.memberRow}>
                                                    <Text style={styles.memberName}>• {m.farmer_name} ({m.crop})</Text>
                                                    <Text style={styles.memberWeight}>{m.weight_kg} kg — ₹{m.fare_share}</Text>
                                                </View>
                                            ))}
                                        </View>

                                        {/* Pool Actions */}
                                        <View style={styles.poolActionRow}>
                                            {p.status === "OPEN" && (
                                                <TouchableOpacity
                                                    style={styles.joinPoolBtn}
                                                    onPress={() => handleJoinPool(p.id)}
                                                >
                                                    <Ionicons name="enter" size={16} color="#FFFFFF" />
                                                    <Text style={styles.joinPoolBtnText}>Join with Selected Lot</Text>
                                                </TouchableOpacity>
                                            )}

                                            {p.status !== "BOOKED" && p.members && p.members.length > 0 && (
                                                <TouchableOpacity
                                                    style={styles.bookPoolBtn}
                                                    onPress={() => handleBookPoolTransport(p.id)}
                                                >
                                                    <MaterialCommunityIcons name="check-all" size={16} color="#FFFFFF" />
                                                    <Text style={styles.bookPoolBtnText}>Confirm & Book Vehicle</Text>
                                                </TouchableOpacity>
                                            )}

                                            {p.status === "BOOKED" && (
                                                <View style={styles.bookedOtpsBox}>
                                                    <View style={styles.otpBox}>
                                                        <Text style={styles.otpLabel}>PICKUP OTP</Text>
                                                        <Text style={styles.otpVal}>{p.pickup_otp || "------"}</Text>
                                                    </View>
                                                    <View style={styles.otpBox}>
                                                        <Text style={styles.otpLabel}>DELIVERY OTP</Text>
                                                        <Text style={styles.otpVal}>{p.delivery_otp || "------"}</Text>
                                                    </View>
                                                </View>
                                            )}
                                        </View>
                                    </View>
                                ))
                            )}
                        </View>
                    )}

                    {/* ===================== TAB 5: BUYERS & COLD STORAGE ===================== */}
                    {activeTab === "buyers_storage" && (
                        <View>
                            {/* Direct Green Mandi Buyers */}
                            <Text style={styles.sectionHeaderTitle}>Direct Verified Buyer Bids</Text>
                            <Text style={styles.sectionHeaderSub}>
                                Sell directly to KYC-verified APMC retailers with 0% middleman commission.
                            </Text>

                            {buyerMatches.length === 0 ? (
                                <Text style={styles.emptyInlineText}>Select a lot from 'My Lots' to view direct buyer matches.</Text>
                            ) : (
                                buyerMatches.map((bm, idx) => (
                                    <View key={idx} style={styles.buyerCard}>
                                        <View style={styles.buyerHeaderRow}>
                                            <View style={styles.buyerAvatar}>
                                                <Text style={styles.buyerAvatarText}>{bm.buyer_name[0]}</Text>
                                            </View>
                                            <View style={{ flex: 1, marginLeft: 10 }}>
                                                <Text style={styles.buyerName}>{bm.buyer_name}</Text>
                                                <Text style={styles.buyerOrg}>{bm.business_name} • ⭐ {bm.rating}</Text>
                                            </View>
                                            <View style={{ alignItems: "flex-end" }}>
                                                <Text style={styles.buyerPriceVal}>₹{bm.offered_price_per_kg}/kg</Text>
                                                <Text style={styles.buyerTotalVal}>Total ₹{Number(bm.total_amount || 0).toLocaleString('en-IN')}</Text>
                                            </View>
                                        </View>
                                        <Text style={styles.buyerTerms}>🚚 {bm.delivery_terms}</Text>

                                        <View style={styles.buyerBtnRow}>
                                            <TouchableOpacity
                                                style={styles.acceptOfferBtn}
                                                onPress={() => handleAcceptOffer(`OFFER-DIR-${idx}`, bm.total_amount)}
                                            >
                                                <Ionicons name="checkmark-circle" size={16} color="#FFFFFF" />
                                                <Text style={styles.acceptOfferBtnText}>Accept Direct Deal</Text>
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                ))
                            )}

                            {/* Certified Cold Storage Facilities */}
                            <Text style={[styles.sectionHeaderTitle, { marginTop: 24 }]}>Certified Cold Storage Warehouses</Text>
                            <Text style={styles.sectionHeaderSub}>
                                Real-time remaining storage capacity in Dharwad, Belagavi, and Haveri.
                            </Text>

                            {storageOptions.map((fac) => (
                                <View key={fac.id} style={styles.storageCard}>
                                    <View style={styles.storageTopRow}>
                                        <View style={{ flex: 1 }}>
                                            <Text style={styles.storageName}>{fac.facility_name}</Text>
                                            <Text style={styles.storageLocation}>📍 {fac.district} • {fac.address}</Text>
                                        </View>
                                        <View style={styles.storageRatePill}>
                                            <Text style={styles.storageRateText}>₹{fac.price_per_ton_day}/ton/day</Text>
                                        </View>
                                    </View>

                                    <View style={styles.storageSpecsRow}>
                                        <Text style={styles.storageSpecItem}>🌡️ {fac.temperature_range}</Text>
                                        <Text style={styles.storageSpecItem}>💧 {fac.humidity_range}</Text>
                                        <Text style={styles.storageAvailText}>
                                            Available: {fac.available_capacity_mt} MT
                                        </Text>
                                    </View>

                                    <TouchableOpacity
                                        style={styles.reserveStorageBtn}
                                        onPress={() => handleReserveStorage(fac.id, fac.facility_name)}
                                    >
                                        <MaterialCommunityIcons name="snowflake" size={16} color="#FFFFFF" />
                                        <Text style={styles.reserveStorageBtnText}>Reserve Capacity for Lot</Text>
                                    </TouchableOpacity>
                                </View>
                            ))}
                        </View>
                    )}
                </ScrollView>

                {/* QR Lot Passport Modal */}
                <Modal visible={passportModal} animationType="slide" transparent={true}>
                    <View style={styles.modalOverlay}>
                        <View style={styles.passportModalContent}>
                            <View style={styles.passportModalHeader}>
                                <MaterialCommunityIcons name="certificate" size={24} color="#16A34A" />
                                <View style={{ flex: 1, marginLeft: 10 }}>
                                    <Text style={styles.passportModalTitle}>Authorised Crop Lot Passport</Text>
                                    <Text style={styles.passportModalSub}>Verified Electronic Traceability Stamp</Text>
                                </View>
                                <TouchableOpacity onPress={() => setPassportModal(false)}>
                                    <Ionicons name="close-circle" size={24} color="#94A3B8" />
                                </TouchableOpacity>
                            </View>

                            {loadingPassport || !passportData ? (
                                <ActivityIndicator size="large" color="#16A34A" style={{ marginVertical: 30 }} />
                            ) : (
                                <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 420 }}>
                                    {/* QR Code Graphic */}
                                    <View style={styles.qrWrapper}>
                                        <QRCode
                                            value={JSON.stringify(passportData.crop_passport)}
                                            size={160}
                                            color="#0F172A"
                                            backgroundColor="#FFFFFF"
                                        />
                                        <Text style={styles.passportIdText}>{passportData.passport_id}</Text>
                                        <Text style={styles.digitalSealText}>
                                            Digital Seal: {passportData.digital_seal.substring(0, 24)}...
                                        </Text>
                                    </View>

                                    {/* Crop Specs */}
                                    <View style={styles.passportMetaBox}>
                                        <View style={styles.metaRow}>
                                            <Text style={styles.metaLabel}>CROP:</Text>
                                            <Text style={styles.metaVal}>{passportData.crop_passport.crop} ({passportData.crop_passport.variety})</Text>
                                        </View>
                                        <View style={styles.metaRow}>
                                            <Text style={styles.metaLabel}>REGISTERED WEIGHT:</Text>
                                            <Text style={styles.metaVal}>{passportData.crop_passport.weight_kg} kg</Text>
                                        </View>
                                        <View style={styles.metaRow}>
                                            <Text style={styles.metaLabel}>ORIGIN VILLAGE:</Text>
                                            <Text style={styles.metaVal}>{passportData.crop_passport.origin_village}, Karnataka</Text>
                                        </View>
                                        <View style={styles.metaRow}>
                                            <Text style={styles.metaLabel}>FRESHNESS GRADE:</Text>
                                            <Text style={styles.metaVal}>{passportData.crop_passport.visible_condition}</Text>
                                        </View>
                                        <View style={styles.metaRow}>
                                            <Text style={styles.metaLabel}>FARMER IDENTITY:</Text>
                                            <Text style={styles.metaVal}>{passportData.crop_passport.farmer.name} ({passportData.crop_passport.farmer.masked_phone})</Text>
                                        </View>
                                    </View>

                                    {/* Custody Checkpoints Timeline */}
                                    <Text style={styles.timelineHeaderTitle}>Custody & Verification Checkpoints:</Text>
                                    {passportData.crop_passport.custody_checkpoints.map((cp: any, idx: number) => (
                                        <View key={idx} style={styles.checkpointRow}>
                                            <View style={styles.checkpointDot} />
                                            <View style={{ flex: 1, marginLeft: 8 }}>
                                                <Text style={styles.checkpointAction}>{cp.action} by {cp.actor_name} ({cp.actor_role})</Text>
                                                <Text style={styles.checkpointDetails}>{cp.details}</Text>
                                                <Text style={styles.checkpointTime}>{cp.timestamp} • {cp.location || "Origin"}</Text>
                                            </View>
                                        </View>
                                    ))}

                                    <Text style={styles.legalNoticeText}>{passportData.legal_standing}</Text>
                                </ScrollView>
                            )}

                            <TouchableOpacity
                                style={styles.closePassportBtn}
                                onPress={() => setPassportModal(false)}
                            >
                                <Text style={styles.closePassportBtnText}>Close Passport</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </Modal>

                {/* Create Pool Modal */}
                <Modal visible={createPoolModal} animationType="slide" transparent={true}>
                    <View style={styles.modalOverlay}>
                        <View style={styles.createPoolModalContent}>
                            <View style={styles.passportModalHeader}>
                                <FontAwesome5 name="truck-loading" size={20} color="#16A34A" />
                                <View style={{ flex: 1, marginLeft: 10 }}>
                                    <Text style={styles.passportModalTitle}>Create Village Pooling Group</Text>
                                    <Text style={styles.passportModalSub}>Coordinate shared transport for your village</Text>
                                </View>
                                <TouchableOpacity onPress={() => setCreatePoolModal(false)}>
                                    <Ionicons name="close-circle" size={24} color="#94A3B8" />
                                </TouchableOpacity>
                            </View>

                            <Text style={styles.fieldLabel}>Destination Mandi Yard:</Text>
                            <TextInput
                                style={styles.input}
                                value={newPoolMandi}
                                onChangeText={setNewPoolMandi}
                                placeholder="e.g. Hubli APMC Mega Yard"
                            />

                            <Text style={styles.fieldLabel}>Vehicle Type:</Text>
                            <View style={{ flexDirection: "row", gap: 8, marginBottom: 12 }}>
                                {["Tata Ace (1.5T)", "Pickup 407 (3T)"].map((v) => (
                                    <TouchableOpacity
                                        key={v}
                                        style={[styles.vehSelectBtn, newPoolVehicle === v && styles.vehSelectBtnActive]}
                                        onPress={() => setNewPoolVehicle(v)}
                                    >
                                        <Text style={[styles.vehSelectBtnText, newPoolVehicle === v && styles.vehSelectBtnTextActive]}>{v}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>

                            <Text style={styles.fieldLabel}>Scheduled Departure Date:</Text>
                            <TextInput
                                style={styles.input}
                                value={newPoolDate}
                                onChangeText={setNewPoolDate}
                                placeholder="YYYY-MM-DD"
                            />

                            <TouchableOpacity
                                style={styles.submitBtn}
                                onPress={handleCreatePool}
                            >
                                <Text style={styles.submitBtnText}>Open Pool for Farmers</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </Modal>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    outerContainer: {
        flex: 1,
        backgroundColor: "#F8FAFC",
        alignItems: "center",
        width: "100%",
    },
    container: {
        flex: 1,
        backgroundColor: "#F8FAFC",
        width: "100%",
        maxWidth: 1100,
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
        borderBottomColor: "#E2E8F0"
    },
    iconButton: {
        padding: 6
    },
    headerTitleContainer: {
        alignItems: "center"
    },
    headerBadgeRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4
    },
    headerBadgeText: {
        fontSize: 10,
        fontWeight: "bold",
        color: "#16A34A",
        letterSpacing: 0.5
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#1E293B"
    },
    notifBtn: {
        padding: 6
    },
    heroBanner: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#16A34A",
        paddingHorizontal: 16,
        paddingVertical: 12
    },
    heroIconBox: {
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: "rgba(255,255,255,0.2)",
        justifyContent: "center",
        alignItems: "center"
    },
    heroTitle: {
        fontSize: 13,
        fontWeight: "bold",
        color: "#FFFFFF"
    },
    heroSub: {
        fontSize: 10,
        color: "rgba(255,255,255,0.9)",
        lineHeight: 14
    },
    tabsScroll: {
        backgroundColor: "#FFFFFF",
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderBottomWidth: 1,
        borderBottomColor: "#E2E8F0"
    },
    navTab: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        backgroundColor: "#F1F5F9",
        marginRight: 8,
        gap: 6
    },
    navTabActive: {
        backgroundColor: "#16A34A"
    },
    navTabText: {
        fontSize: 12,
        fontWeight: "600",
        color: "#64748B"
    },
    navTabTextActive: {
        color: "#FFFFFF"
    },
    mainScroll: {
        flex: 1
    },
    mainScrollContent: {
        padding: 16,
        paddingBottom: 40
    },
    sectionHeaderRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        marginBottom: 14
    },
    sectionHeaderTitle: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#1E293B"
    },
    sectionHeaderSub: {
        fontSize: 11,
        color: "#64748B",
        marginTop: 2
    },
    quickAddBtn: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#16A34A",
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
        gap: 4
    },
    quickAddBtnText: {
        color: "#FFFFFF",
        fontSize: 11,
        fontWeight: "bold"
    },
    formContainer: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: "#E2E8F0"
    },
    fieldLabel: {
        fontSize: 12,
        fontWeight: "bold",
        color: "#334155",
        marginTop: 10,
        marginBottom: 6
    },
    cropChipsScroll: {
        marginBottom: 10
    },
    cropChip: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 12,
        backgroundColor: "#F8FAFC",
        borderWidth: 1,
        borderColor: "#E2E8F0",
        marginRight: 8,
        gap: 6
    },
    cropChipActive: {
        backgroundColor: "#ECFDF5",
        borderColor: "#16A34A"
    },
    cropIcon: {
        fontSize: 16
    },
    cropChipText: {
        fontSize: 12,
        color: "#334155",
        fontWeight: "500"
    },
    cropChipTextActive: {
        color: "#16A34A",
        fontWeight: "bold"
    },
    formRow: {
        flexDirection: "row",
        marginBottom: 8
    },
    input: {
        backgroundColor: "#F8FAFC",
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 8,
        fontSize: 13,
        color: "#1E293B",
        borderWidth: 1,
        borderColor: "#CBD5E1"
    },
    qtyUnitRow: {
        flexDirection: "row"
    },
    unitBtn: {
        backgroundColor: "#16A34A",
        paddingHorizontal: 10,
        justifyContent: "center",
        alignItems: "center",
        borderTopRightRadius: 10,
        borderBottomRightRadius: 10
    },
    unitBtnText: {
        color: "#FFFFFF",
        fontSize: 11,
        fontWeight: "bold"
    },
    conditionsGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
        marginBottom: 12
    },
    condCard: {
        width: "48%",
        backgroundColor: "#F8FAFC",
        borderRadius: 10,
        padding: 8,
        borderWidth: 1,
        borderColor: "#E2E8F0"
    },
    condDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginRight: 6
    },
    condLabel: {
        fontSize: 11,
        color: "#334155",
        fontWeight: "600"
    },
    condSub: {
        fontSize: 9,
        color: "#64748B",
        marginTop: 2
    },
    toggleCard: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F8FAFC",
        padding: 10,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: "#E2E8F0",
        marginVertical: 10
    },
    toggleCardActive: {
        backgroundColor: "#ECFDF5",
        borderColor: "#16A34A"
    },
    toggleTitle: {
        fontSize: 12,
        fontWeight: "bold",
        color: "#334155"
    },
    toggleTitleActive: {
        color: "#16A34A"
    },
    toggleSub: {
        fontSize: 10,
        color: "#64748B"
    },
    submitBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#16A34A",
        paddingVertical: 12,
        borderRadius: 12,
        marginTop: 14,
        gap: 8
    },
    submitBtnText: {
        color: "#FFFFFF",
        fontSize: 13,
        fontWeight: "bold"
    },
    lotCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        padding: 14,
        borderWidth: 1,
        borderColor: "#E2E8F0",
        marginBottom: 12
    },
    lotCardSelected: {
        borderColor: "#16A34A",
        backgroundColor: "#F0FDF4"
    },
    lotTopRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 8
    },
    lotCropPill: {
        backgroundColor: "#ECFDF5",
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6
    },
    lotCropPillText: {
        fontSize: 12,
        fontWeight: "bold",
        color: "#16A34A"
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6
    },
    statusBadgeText: {
        fontSize: 10,
        fontWeight: "bold"
    },
    statusRegistered: {
        backgroundColor: "#E0F2FE"
    },
    statusPooled: {
        backgroundColor: "#FEF3C7"
    },
    statusStored: {
        backgroundColor: "#E0E7FF"
    },
    statusSold: {
        backgroundColor: "#DCFCE7"
    },
    lotDetailsRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 12
    },
    lotIdText: {
        fontSize: 10,
        color: "#94A3B8",
        fontWeight: "bold"
    },
    lotWeightText: {
        fontSize: 14,
        fontWeight: "bold",
        color: "#1E293B",
        marginVertical: 2
    },
    lotOriginText: {
        fontSize: 11,
        color: "#64748B"
    },
    lotExpectedLabel: {
        fontSize: 9,
        color: "#94A3B8"
    },
    lotExpectedVal: {
        fontSize: 13,
        fontWeight: "bold",
        color: "#059669"
    },
    lotConditionTag: {
        fontSize: 10,
        color: "#64748B",
        marginTop: 2
    },
    lotActionRow: {
        flexDirection: "row",
        gap: 8,
        borderTopWidth: 1,
        borderTopColor: "#F1F5F9",
        paddingTop: 10
    },
    passportBtn: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#ECFDF5",
        paddingVertical: 6,
        borderRadius: 8,
        gap: 4
    },
    passportBtnText: {
        fontSize: 11,
        fontWeight: "bold",
        color: "#16A34A"
    },
    adviceBtn: {
        flex: 1.2,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#16A34A",
        paddingVertical: 6,
        borderRadius: 8,
        gap: 4
    },
    adviceBtnText: {
        fontSize: 11,
        fontWeight: "bold",
        color: "#FFFFFF"
    },
    buyersBtn: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#F1F5F9",
        paddingVertical: 6,
        borderRadius: 8,
        gap: 4
    },
    buyersBtnText: {
        fontSize: 11,
        fontWeight: "bold",
        color: "#059669"
    },
    emptyCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 24,
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#E2E8F0",
        marginTop: 10
    },
    emptyTitle: {
        fontSize: 15,
        fontWeight: "bold",
        color: "#334155",
        marginTop: 10
    },
    emptySub: {
        fontSize: 11,
        color: "#64748B",
        textAlign: "center",
        marginVertical: 8,
        lineHeight: 16
    },
    emptyActionBtn: {
        backgroundColor: "#16A34A",
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 10,
        marginTop: 6
    },
    emptyActionBtnText: {
        color: "#FFFFFF",
        fontSize: 12,
        fontWeight: "bold"
    },
    loadingBox: {
        padding: 30,
        alignItems: "center"
    },
    loadingText: {
        fontSize: 12,
        color: "#64748B",
        marginTop: 10
    },
    recommendedHeroCard: {
        backgroundColor: "#16A34A",
        borderRadius: 16,
        padding: 16,
        marginBottom: 16
    },
    recBadge: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "rgba(255,255,255,0.25)",
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
        alignSelf: "flex-start",
        gap: 4,
        marginBottom: 6
    },
    recBadgeText: {
        color: "#FFFFFF",
        fontSize: 9,
        fontWeight: "bold"
    },
    recTitle: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#FFFFFF"
    },
    recGain: {
        fontSize: 14,
        color: "#FEF08A",
        fontWeight: "bold",
        marginTop: 4
    },
    recCropMeta: {
        fontSize: 11,
        color: "rgba(255,255,255,0.9)",
        marginTop: 2
    },
    decisionCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        padding: 14,
        borderWidth: 1,
        borderColor: "#E2E8F0",
        marginBottom: 12
    },
    decisionCardRecommended: {
        borderColor: "#16A34A",
        borderWidth: 1.5
    },
    decisionHeaderRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        marginBottom: 8
    },
    decisionOptTitle: {
        fontSize: 14,
        fontWeight: "bold",
        color: "#1E293B"
    },
    decisionDestination: {
        fontSize: 11,
        color: "#64748B",
        marginTop: 2
    },
    starBadge: {
        backgroundColor: "#DCFCE7",
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 6
    },
    starBadgeText: {
        fontSize: 9,
        fontWeight: "bold",
        color: "#16A34A"
    },
    financialsRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        backgroundColor: "#F8FAFC",
        padding: 10,
        borderRadius: 10,
        marginVertical: 8
    },
    finLabel: {
        fontSize: 9,
        color: "#64748B"
    },
    finVal: {
        fontSize: 12,
        fontWeight: "bold",
        color: "#334155"
    },
    finNetVal: {
        fontSize: 13,
        fontWeight: "bold",
        color: "#059669"
    },
    deductionsBox: {
        backgroundColor: "#FFFBEB",
        padding: 8,
        borderRadius: 8,
        marginBottom: 8
    },
    deductHeader: {
        fontSize: 10,
        fontWeight: "bold",
        color: "#92400E",
        marginBottom: 4
    },
    deductRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginVertical: 1
    },
    deductKey: {
        fontSize: 9,
        color: "#78350F"
    },
    deductVal: {
        fontSize: 10,
        fontWeight: "bold",
        color: "#92400E"
    },
    timelineRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4
    },
    timelineText: {
        fontSize: 10,
        color: "#64748B",
        fontStyle: "italic"
    },
    disclosureCard: {
        flexDirection: "row",
        backgroundColor: "#F0FDF4",
        padding: 10,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: "#86EFAC",
        gap: 8,
        marginTop: 6
    },
    disclosureText: {
        flex: 1,
        fontSize: 10,
        color: "#166534",
        lineHeight: 14
    },
    createPoolBtn: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#16A34A",
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
        gap: 4
    },
    createPoolBtnText: {
        color: "#FFFFFF",
        fontSize: 11,
        fontWeight: "bold"
    },
    poolCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        padding: 14,
        borderWidth: 1,
        borderColor: "#E2E8F0",
        marginBottom: 12
    },
    poolHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 6
    },
    poolVehiclePill: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#ECFDF5",
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
        gap: 6
    },
    poolVehicleText: {
        fontSize: 11,
        fontWeight: "bold",
        color: "#16A34A"
    },
    poolStatusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6
    },
    statusOpen: {
        backgroundColor: "#DCFCE7"
    },
    statusBooked: {
        backgroundColor: "#DBEAFE"
    },
    poolStatusText: {
        fontSize: 9,
        fontWeight: "bold"
    },
    poolRouteText: {
        fontSize: 13,
        fontWeight: "bold",
        color: "#1E293B"
    },
    poolDateText: {
        fontSize: 11,
        color: "#64748B",
        marginVertical: 4
    },
    capacityContainer: {
        marginVertical: 8
    },
    capacityLabelRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 4
    },
    capText: {
        fontSize: 10,
        color: "#334155",
        fontWeight: "600"
    },
    capRemText: {
        fontSize: 10,
        color: "#16A34A",
        fontWeight: "bold"
    },
    progressBarBg: {
        height: 6,
        backgroundColor: "#E2E8F0",
        borderRadius: 3,
        overflow: "hidden"
    },
    progressBarFill: {
        height: "100%",
        backgroundColor: "#16A34A"
    },
    membersBox: {
        backgroundColor: "#F8FAFC",
        padding: 8,
        borderRadius: 8,
        marginVertical: 6
    },
    membersHeader: {
        fontSize: 10,
        fontWeight: "bold",
        color: "#64748B",
        marginBottom: 4
    },
    memberRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginVertical: 1
    },
    memberName: {
        fontSize: 10,
        color: "#334155"
    },
    memberWeight: {
        fontSize: 10,
        fontWeight: "bold",
        color: "#059669"
    },
    poolActionRow: {
        flexDirection: "row",
        gap: 8,
        marginTop: 8
    },
    joinPoolBtn: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#16A34A",
        paddingVertical: 8,
        borderRadius: 8,
        gap: 4
    },
    joinPoolBtnText: {
        color: "#FFFFFF",
        fontSize: 11,
        fontWeight: "bold"
    },
    bookPoolBtn: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#0284C7",
        paddingVertical: 8,
        borderRadius: 8,
        gap: 4
    },
    bookPoolBtnText: {
        color: "#FFFFFF",
        fontSize: 11,
        fontWeight: "bold"
    },
    bookedOtpsBox: {
        flex: 1,
        flexDirection: "row",
        gap: 8
    },
    otpBox: {
        flex: 1,
        backgroundColor: "#ECFDF5",
        padding: 6,
        borderRadius: 6,
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#86EFAC"
    },
    otpLabel: {
        fontSize: 8,
        fontWeight: "bold",
        color: "#065F46"
    },
    otpVal: {
        fontSize: 14,
        fontWeight: "bold",
        color: "#16A34A",
        letterSpacing: 2
    },
    buyerCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        padding: 12,
        borderWidth: 1,
        borderColor: "#E2E8F0",
        marginBottom: 10
    },
    buyerHeaderRow: {
        flexDirection: "row",
        alignItems: "center"
    },
    buyerAvatar: {
        width: 34,
        height: 34,
        borderRadius: 17,
        backgroundColor: "#DCFCE7",
        justifyContent: "center",
        alignItems: "center"
    },
    buyerAvatarText: {
        fontSize: 14,
        fontWeight: "bold",
        color: "#16A34A"
    },
    buyerName: {
        fontSize: 13,
        fontWeight: "bold",
        color: "#1E293B"
    },
    buyerOrg: {
        fontSize: 10,
        color: "#64748B"
    },
    buyerPriceVal: {
        fontSize: 13,
        fontWeight: "bold",
        color: "#059669"
    },
    buyerTotalVal: {
        fontSize: 10,
        color: "#64748B"
    },
    buyerTerms: {
        fontSize: 10,
        color: "#334155",
        marginVertical: 6
    },
    buyerBtnRow: {
        flexDirection: "row",
        justifyContent: "flex-end"
    },
    acceptOfferBtn: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#16A34A",
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        gap: 4
    },
    acceptOfferBtnText: {
        color: "#FFFFFF",
        fontSize: 11,
        fontWeight: "bold"
    },
    emptyInlineText: {
        fontSize: 11,
        color: "#64748B",
        fontStyle: "italic",
        marginVertical: 8
    },
    storageCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        padding: 12,
        borderWidth: 1,
        borderColor: "#E2E8F0",
        marginBottom: 10
    },
    storageTopRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start"
    },
    storageName: {
        fontSize: 13,
        fontWeight: "bold",
        color: "#1E293B"
    },
    storageLocation: {
        fontSize: 10,
        color: "#64748B",
        marginTop: 2
    },
    storageRatePill: {
        backgroundColor: "#E0F2FE",
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6
    },
    storageRateText: {
        fontSize: 10,
        fontWeight: "bold",
        color: "#0284C7"
    },
    storageSpecsRow: {
        flexDirection: "row",
        gap: 12,
        marginVertical: 6
    },
    storageSpecItem: {
        fontSize: 10,
        color: "#475569"
    },
    storageAvailText: {
        fontSize: 10,
        fontWeight: "bold",
        color: "#16A34A"
    },
    reserveStorageBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#0284C7",
        paddingVertical: 7,
        borderRadius: 8,
        gap: 6,
        marginTop: 4
    },
    reserveStorageBtnText: {
        color: "#FFFFFF",
        fontSize: 11,
        fontWeight: "bold"
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.5)",
        justifyContent: "center",
        alignItems: "center",
        padding: 16
    },
    passportModalContent: {
        backgroundColor: "#FFFFFF",
        borderRadius: 20,
        padding: 18,
        width: "92%",
        maxWidth: 420
    },
    passportModalHeader: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 14
    },
    passportModalTitle: {
        fontSize: 15,
        fontWeight: "bold",
        color: "#1E293B"
    },
    passportModalSub: {
        fontSize: 10,
        color: "#16A34A"
    },
    qrWrapper: {
        alignItems: "center",
        backgroundColor: "#F8FAFC",
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: "#E2E8F0",
        marginBottom: 12
    },
    passportIdText: {
        fontSize: 12,
        fontWeight: "bold",
        color: "#1E293B",
        marginTop: 10
    },
    digitalSealText: {
        fontSize: 9,
        color: "#64748B",
        fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
        marginTop: 2
    },
    passportMetaBox: {
        backgroundColor: "#F8FAFC",
        padding: 10,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: "#E2E8F0",
        marginBottom: 10
    },
    metaRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginVertical: 2
    },
    metaLabel: {
        fontSize: 9,
        fontWeight: "bold",
        color: "#64748B"
    },
    metaVal: {
        fontSize: 10,
        color: "#1E293B",
        fontWeight: "600"
    },
    timelineHeaderTitle: {
        fontSize: 11,
        fontWeight: "bold",
        color: "#334155",
        marginVertical: 6
    },
    checkpointRow: {
        flexDirection: "row",
        alignItems: "flex-start",
        marginVertical: 4
    },
    checkpointDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: "#16A34A",
        marginTop: 4
    },
    checkpointAction: {
        fontSize: 10,
        fontWeight: "bold",
        color: "#1E293B"
    },
    checkpointDetails: {
        fontSize: 9,
        color: "#475569"
    },
    checkpointTime: {
        fontSize: 8,
        color: "#94A3B8"
    },
    legalNoticeText: {
        fontSize: 8,
        color: "#64748B",
        fontStyle: "italic",
        marginVertical: 8,
        textAlign: "center"
    },
    closePassportBtn: {
        backgroundColor: "#F1F5F9",
        paddingVertical: 10,
        borderRadius: 10,
        alignItems: "center",
        marginTop: 8
    },
    closePassportBtnText: {
        fontSize: 12,
        fontWeight: "bold",
        color: "#475569"
    },
    createPoolModalContent: {
        backgroundColor: "#FFFFFF",
        borderRadius: 20,
        padding: 18,
        width: "92%",
        maxWidth: 420
    },
    vehSelectBtn: {
        flex: 1,
        paddingVertical: 8,
        backgroundColor: "#F8FAFC",
        borderRadius: 8,
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#E2E8F0"
    },
    vehSelectBtnActive: {
        backgroundColor: "#ECFDF5",
        borderColor: "#16A34A"
    },
    vehSelectBtnText: {
        fontSize: 11,
        color: "#64748B",
        fontWeight: "600"
    },
    vehSelectBtnTextActive: {
        color: "#16A34A",
        fontWeight: "bold"
    }
});
