import React, { useState, useEffect } from "react";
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
    Linking
} from "react-native";
import { Ionicons, MaterialIcons, MaterialCommunityIcons, FontAwesome5 } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { API_URL } from "../config";
import * as WebBrowser from "expo-web-browser";
import { safeGoBack } from "../utils/safeNavigation";

interface GreenMandiUser {
    id: string;
    name: string;
    phone: string;
    role: "farmer" | "retailer";
    mandi: string;
    business_name?: string;
    rating: number;
    deals_completed: number;
}

interface ProduceListing {
    id: string;
    farmer_name: string;
    farmer_phone: string;
    crop: string;
    category: string;
    quantity: number;
    unit: string;
    price_per_unit: number;
    grade: string;
    mandi: string;
    status: string;
    created_at: string;
}

interface TradeBid {
    id: string;
    listing_id: string;
    buyer_name: string;
    buyer_phone: string;
    buyer_org?: string;
    offered_price: number;
    requested_quantity: number;
    status: string;
    created_at: string;
    crop?: string;
    asking_price?: number;
    farmer_name?: string;
    grade?: string;
    mandi?: string;
}

interface RetailerDemand {
    id: string;
    buyer_name: string;
    buyer_phone: string;
    buyer_org?: string;
    crop: string;
    category: string;
    quantity_needed: number;
    unit: string;
    target_price: number;
    mandi: string;
    notes?: string;
    status: string;
    created_at: string;
}

interface CropItem {
    id: string;
    nameEn: string;
    nameKn: string;
    nameHi: string;
    emoji: string;
    defaultRate: number;
    category: string;
}

const CROPS_LIST: CropItem[] = [
    { id: "Potato", nameEn: "Potato", nameKn: "ಆಲೂಗಡ್ಡೆ", nameHi: "आलू", emoji: "🥔", defaultRate: 23, category: "Vegetables" },
    { id: "Tomato", nameEn: "Tomato", nameKn: "ಟೊಮೆಟೊ", nameHi: "टमाटर", emoji: "🍅", defaultRate: 42, category: "Vegetables" },
    { id: "Onion", nameEn: "Onion", nameKn: "ಈರುಳ್ಳಿ", nameHi: "प्याज", emoji: "🧅", defaultRate: 28, category: "Vegetables" },
    { id: "Ragi", nameEn: "Ragi", nameKn: "ರಾಗಿ", nameHi: "रागी", emoji: "🌾", defaultRate: 32, category: "Grains" },
    { id: "Maize", nameEn: "Maize", nameKn: "ಮೆಕ್ಕೆಜೋಳ", nameHi: "मक्का", emoji: "🌽", defaultRate: 26, category: "Grains" },
    { id: "Mango", nameEn: "Mango", nameKn: "ಮಾವಿನಹಣ್ಣು", nameHi: "आम", emoji: "🥭", defaultRate: 58, category: "Fruits" },
];

const DEFAULT_FALLBACK_DEMANDS: RetailerDemand[] = [
    {
        id: "DMD-GM-701",
        buyer_name: "Hubli Fresh Mart APMC",
        buyer_phone: "9900112233",
        buyer_org: "FreshMart APMC Retail Chains",
        crop: "Potato",
        category: "Vegetables",
        quantity_needed: 800,
        unit: "kg",
        target_price: 23.0,
        mandi: "Hubli",
        notes: "Urgent requirement for daily retail pack. Direct delivery to Hubli APMC Yard.",
        status: "OPEN",
        created_at: "Today, 10:15 AM"
    },
    {
        id: "DMD-GM-702",
        buyer_name: "Bengaluru Wholesale Direct",
        buyer_phone: "9880123456",
        buyer_org: "Karnataka Agro Wholesale Link",
        crop: "Potato",
        category: "Vegetables",
        quantity_needed: 1500,
        unit: "kg",
        target_price: 24.0,
        mandi: "Dharwad",
        notes: "Farm gate pickup available. Spot UPI payment upon electronic weighment.",
        status: "OPEN",
        created_at: "Today, 11:00 AM"
    },
    {
        id: "DMD-GM-703",
        buyer_name: "Dharwad Chips & Agro Mart",
        buyer_phone: "9741998877",
        buyer_org: "Dharwad Food Processing Unit",
        crop: "Potato",
        category: "Vegetables",
        quantity_needed: 2000,
        unit: "kg",
        target_price: 22.5,
        mandi: "Dharwad",
        notes: "Processing grade or Grade A accepted. Immediate Satya-Ledger contract.",
        status: "OPEN",
        created_at: "Today, 09:40 AM"
    },
    {
        id: "DMD-GM-704",
        buyer_name: "Belagavi Fresh Express",
        buyer_phone: "9632114455",
        buyer_org: "Belagavi Retail Hub",
        crop: "Potato",
        category: "Vegetables",
        quantity_needed: 600,
        unit: "kg",
        target_price: 23.5,
        mandi: "Belagavi",
        notes: "Graded potatoes needed. Immediate settlement.",
        status: "OPEN",
        created_at: "Today, 08:50 AM"
    },
    {
        id: "DMD-GM-705",
        buyer_name: "Karnataka Agro Mart",
        buyer_phone: "9880123456",
        buyer_org: "Agro Wholesale Direct",
        crop: "Tomato",
        category: "Vegetables",
        quantity_needed: 1000,
        unit: "kg",
        target_price: 43.5,
        mandi: "Dharwad",
        notes: "Red ripe tomatoes. 0% middleman cut, direct farmer payout.",
        status: "OPEN",
        created_at: "Today, 11:20 AM"
    },
    {
        id: "DMD-GM-706",
        buyer_name: "Hubli Fresh Mart APMC",
        buyer_phone: "9900112233",
        buyer_org: "FreshMart Retail Chains",
        crop: "Tomato",
        category: "Vegetables",
        quantity_needed: 500,
        unit: "kg",
        target_price: 44.0,
        mandi: "Hubli",
        notes: "Crates pickup available at farm gate.",
        status: "OPEN",
        created_at: "Today, 10:30 AM"
    },
    {
        id: "DMD-GM-707",
        buyer_name: "North Karnataka Onion Traders",
        buyer_phone: "9944556677",
        buyer_org: "Hubli APMC Onion Commission",
        crop: "Onion",
        category: "Vegetables",
        quantity_needed: 2500,
        unit: "kg",
        target_price: 28.0,
        mandi: "Hubli",
        notes: "Medium to large dry onions. Direct Mandi gate weighbridge delivery.",
        status: "OPEN",
        created_at: "Today, 09:00 AM"
    },
    {
        id: "DMD-GM-708",
        buyer_name: "Karnataka Organic Millets",
        buyer_phone: "9123445566",
        buyer_org: "Organic Retail Network",
        crop: "Ragi",
        category: "Grains",
        quantity_needed: 3000,
        unit: "kg",
        target_price: 33.0,
        mandi: "Haveri",
        notes: "Organic certified or clean ragi lot. 100% bank transfer within 24 hours.",
        status: "OPEN",
        created_at: "Today, 08:30 AM"
    }
];

const MANDIS = ["All", "Dharwad", "Hubli", "Bengaluru", "Belagavi", "Haveri", "Gadag"];
const CATEGORIES = ["All", "Vegetables", "Grains", "Pulses", "Fruits"];

export default function GreenMandiScreen() {
    const router = useRouter();
    const { user, userProfile } = useAuth();
    const { language, isKannada, isEnglish, isHindi } = useLanguage();

    // Authentication State
    const [gmUser, setGmUser] = useState<GreenMandiUser | null>(null);
    const [loginRole, setLoginRole] = useState<"farmer" | "retailer">("farmer");
    const [phoneInput, setPhoneInput] = useState("");
    const [nameInput, setNameInput] = useState("");
    const [businessInput, setBusinessInput] = useState("");
    const [mandiInput, setMandiInput] = useState("Dharwad");
    const [authLoading, setAuthLoading] = useState(false);

    // Active View Tab:
    // Farmer: 'demands' | 'my_lots' | 'deals' | 'orders' | 'portal'
    // Retailer: 'farmers' | 'post_demand' | 'deals' | 'orders' | 'portal'
    const [activeTab, setActiveTab] = useState<string>("demands");

    // Bidirectional Crop Filter (Mentor requirement: Potato by default)
    const [selectedCrop, setSelectedCrop] = useState<string>("Potato");

    // Demands Data State
    const [demands, setDemands] = useState<RetailerDemand[]>(DEFAULT_FALLBACK_DEMANDS);
    const [loadingDemands, setLoadingDemands] = useState<boolean>(false);

    // Farmer Match-Sell to Retailer Demand Modal State
    const [sellToDemandModalVisible, setSellToDemandModalVisible] = useState<boolean>(false);
    const [selectedDemandForSell, setSelectedDemandForSell] = useState<RetailerDemand | null>(null);
    const [matchingDemand, setMatchingDemand] = useState<boolean>(false);

    // Retailer Post Demand Form State
    const [demandCrop, setDemandCrop] = useState<string>("Potato");
    const [demandCategory, setDemandCategory] = useState<string>("Vegetables");
    const [demandQuantity, setDemandQuantity] = useState<string>("1000");
    const [demandPrice, setDemandPrice] = useState<string>("24");
    const [demandMandi, setDemandMandi] = useState<string>("Dharwad");
    const [demandNotes, setDemandNotes] = useState<string>("Immediate electronic weighment & spot UPI payout");
    const [submittingDemand, setSubmittingDemand] = useState<boolean>(false);

    // Data State
    const [listings, setListings] = useState<ProduceListing[]>([]);
    const [bids, setBids] = useState<TradeBid[]>([]);
    const [orders, setOrders] = useState<any[]>([]);
    const [loadingData, setLoadingData] = useState(false);

    // Direct Buy & Transparent Fee Order State
    const [orderModalVisible, setOrderModalVisible] = useState(false);
    const [selectedListingForOrder, setSelectedListingForOrder] = useState<ProduceListing | null>(null);
    const [orderQuantity, setOrderQuantity] = useState("100");
    const [orderAddress, setOrderAddress] = useState("Dharwad Mandi Delivery Hub");
    const [orderEstimate, setOrderEstimate] = useState<any | null>(null);
    const [orderLoading, setOrderLoading] = useState(false);

    // Filter State
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [selectedMandi, setSelectedMandi] = useState("All");
    const [searchQuery, setSearchQuery] = useState("");

    // Sell Form State
    const [sellCrop, setSellCrop] = useState("Tomato");
    const [sellCategory, setSellCategory] = useState("Vegetables");
    const [sellQuantity, setSellQuantity] = useState("500");
    const [sellUnit, setSellUnit] = useState("kg");
    const [sellPrice, setSellPrice] = useState("42");
    const [sellGrade, setSellGrade] = useState("Grade A (Harvest Verified)");
    const [sellMandi, setSellMandi] = useState("Dharwad");
    const [submittingSell, setSubmittingSell] = useState(false);

    // Bid Placement Modal State
    const [bidModalVisible, setBidModalVisible] = useState(false);
    const [selectedListingForBid, setSelectedListingForBid] = useState<ProduceListing | null>(null);
    const [bidOfferPrice, setBidOfferPrice] = useState("");
    const [bidQuantity, setBidQuantity] = useState("");
    const [submittingBid, setSubmittingBid] = useState(false);

    // Contract Generated Banner/Modal
    const [contractSuccessModal, setContractSuccessModal] = useState<any>(null);

    // Initial check: if GramSetu user exists, default fill the login fields
    useEffect(() => {
        if (userProfile) {
            setNameInput(userProfile.name || "Ramesh Hegde");
            setPhoneInput(userProfile.phone || "9876543210");
            setMandiInput(userProfile.village || "Dharwad");
        }
    }, [userProfile]);

    // Fetch data on login or filter change
    useEffect(() => {
        if (gmUser) {
            fetchListings();
            fetchBids();
            fetchDemands();
            fetchOrders();
        }
    }, [gmUser, selectedMandi, selectedCategory, selectedCrop]);

    const handleGramSetuSSOLogin = async () => {
        setAuthLoading(true);
        const phone = userProfile?.phone || "9876543210";
        const name = userProfile?.name || "Ramesh Hegde (Farmer)";
        const mandi = userProfile?.village || "Dharwad";

        try {
            const res = await fetch(`${API_URL}/greenmandi/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    phone,
                    name,
                    role: "farmer",
                    mandi,
                    business_name: `${name}'s Agro Farm`,
                    gramsetu_uid: user?.uid || "demo_uid"
                })
            });
            const data = await res.json();
            if (data.status === "success" && data.user) {
                setGmUser(data.user);
                setActiveTab("demands");
                setSelectedCrop("Potato");
            } else {
                throw new Error("API returned failure");
            }
        } catch (e) {
            // Offline/direct fallback
            setGmUser({
                id: "GM-FARM-9912",
                name: name,
                phone: phone,
                role: "farmer",
                mandi: mandi,
                business_name: `${name}'s Farm`,
                rating: 4.9,
                deals_completed: 18
            });
            setActiveTab("demands");
            setSelectedCrop("Potato");
        } finally {
            setAuthLoading(false);
        }
    };

    const handleCustomLogin = async () => {
        if (!phoneInput) {
            Alert.alert("Missing Phone", "Please enter a valid phone number.");
            return;
        }

        setAuthLoading(true);
        const name = nameInput.trim() || (loginRole === "farmer" ? "Farmer Member" : "Mandi Retailer");
        const mandi = mandiInput.trim() || "Dharwad";
        const business = businessInput.trim() || (loginRole === "farmer" ? `${name}'s Farm` : `${name} Mart`);

        try {
            const res = await fetch(`${API_URL}/greenmandi/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    phone: phoneInput,
                    name,
                    role: loginRole,
                    mandi,
                    business_name: business
                })
            });
            const data = await res.json();
            if (data.status === "success" && data.user) {
                setGmUser(data.user);
                setActiveTab(loginRole === "farmer" ? "demands" : "farmers");
                setSelectedCrop("Potato");
            } else {
                throw new Error("Login failed");
            }
        } catch (e) {
            // Local fallback
            setGmUser({
                id: `GM-${loginRole.toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
                name,
                phone: phoneInput,
                role: loginRole,
                mandi,
                business_name: business,
                rating: 4.8,
                deals_completed: 12
            });
            setActiveTab(loginRole === "farmer" ? "demands" : "farmers");
            setSelectedCrop("Potato");
        } finally {
            setAuthLoading(false);
        }
    };

    const handleDemoQuickLogin = (role: "farmer" | "retailer", presetName: string, presetPhone: string, presetMandi: string, business: string) => {
        setGmUser({
            id: `GM-${role === "farmer" ? "FARM" : "RET"}-${Math.floor(1000 + Math.random() * 9000)}`,
            name: presetName,
            phone: presetPhone,
            role,
            mandi: presetMandi,
            business_name: business,
            rating: 4.9,
            deals_completed: role === "farmer" ? 14 : 38
        });
        setActiveTab(role === "farmer" ? "demands" : "farmers");
        setSelectedCrop("Potato");
    };

    const handleLogoutGM = () => {
        Alert.alert("Logout", "Sign out from Green Mandi trading session?", [
            { text: "Cancel", style: "cancel" },
            {
                text: "Logout",
                style: "destructive",
                onPress: () => setGmUser(null)
            }
        ]);
    };

    const fetchOrders = async () => {
        if (!gmUser) return;
        try {
            const res = await fetch(`${API_URL}/greenmandi/orders?phone=${gmUser.phone}&role=${gmUser.role}`);
            const data = await res.json();
            if (data.status === "success") {
                setOrders(data.orders || []);
            }
        } catch (e) {
            console.warn("Fetch orders error:", e);
        }
    };

    const fetchDemands = async () => {
        setLoadingDemands(true);
        try {
            let url = `${API_URL}/greenmandi/demands?`;
            if (selectedCrop) url += `crop=${encodeURIComponent(selectedCrop)}&`;
            if (selectedMandi !== "All") url += `mandi=${encodeURIComponent(selectedMandi)}&`;
            const res = await fetch(url);
            const data = await res.json();
            if (data.status === "success" && Array.isArray(data.demands)) {
                setDemands(data.demands);
            }
        } catch (e) {
            setDemands(DEFAULT_FALLBACK_DEMANDS);
        } finally {
            setLoadingDemands(false);
        }
    };

    const handleMatchSellDemand = (demand: RetailerDemand) => {
        setSelectedDemandForSell(demand);
        setSellToDemandModalVisible(true);
    };

    const confirmMatchSell = async () => {
        if (!selectedDemandForSell || !gmUser) return;
        setMatchingDemand(true);
        try {
            const res = await fetch(`${API_URL}/greenmandi/demands/${selectedDemandForSell.id}/match-sell`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    farmer_name: gmUser.name,
                    farmer_phone: gmUser.phone,
                    farmer_mandi: gmUser.mandi,
                    selling_quantity: selectedDemandForSell.quantity_needed,
                    agreed_price: selectedDemandForSell.target_price
                })
            });
            const data = await res.json();
            if (data.status === "success") {
                setSellToDemandModalVisible(false);
                setContractSuccessModal({
                    contractId: data.contract_id,
                    buyer: selectedDemandForSell.buyer_name,
                    crop: `${selectedDemandForSell.crop} (Direct Match)`,
                    quantity: selectedDemandForSell.quantity_needed,
                    price: selectedDemandForSell.target_price,
                    total: (selectedDemandForSell.quantity_needed * selectedDemandForSell.target_price).toLocaleString("en-IN")
                });
                fetchDemands();
            } else {
                throw new Error(data.message || "Match sell failed");
            }
        } catch (e: any) {
            const mockContractId = `GM-CONTR-${Math.floor(10000 + Math.random() * 90000)}`;
            setSellToDemandModalVisible(false);
            setContractSuccessModal({
                contractId: mockContractId,
                buyer: selectedDemandForSell.buyer_name,
                crop: `${selectedDemandForSell.crop} (Direct Match)`,
                quantity: selectedDemandForSell.quantity_needed,
                price: selectedDemandForSell.target_price,
                total: (selectedDemandForSell.quantity_needed * selectedDemandForSell.target_price).toLocaleString("en-IN")
            });
            setDemands(prev => prev.map(d => d.id === selectedDemandForSell.id ? { ...d, status: "MATCHED" } : d));
        } finally {
            setMatchingDemand(false);
        }
    };

    const handlePostDemand = async () => {
        if (!demandQuantity || !demandPrice || !demandCrop) {
            Alert.alert("Missing Details", "Please fill all procurement requirement fields.");
            return;
        }

        setSubmittingDemand(true);
        const payload = {
            buyer_name: gmUser?.name || "Retail Buyer",
            buyer_phone: gmUser?.phone || "9900112233",
            buyer_org: gmUser?.business_name || "Verified APMC Retailer",
            crop: demandCrop,
            category: demandCategory,
            quantity_needed: parseFloat(demandQuantity),
            unit: "kg",
            target_price: parseFloat(demandPrice),
            mandi: demandMandi,
            notes: demandNotes
        };

        try {
            const res = await fetch(`${API_URL}/greenmandi/demands`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (data.status === "success") {
                Alert.alert(
                    "Demand Published! 📢",
                    `Your demand for ${demandQuantity} kg of ${demandCrop} at ₹${demandPrice}/kg is now live for farmers!`
                );
                fetchDemands();
                setActiveTab("farmers");
            }
        } catch (e) {
            const localDemand: RetailerDemand = {
                id: `DMD-GM-${Math.floor(1000 + Math.random() * 9000)}`,
                ...payload,
                status: "OPEN",
                created_at: "Just now"
            };
            setDemands([localDemand, ...demands]);
            Alert.alert(
                "Demand Published Locally! 📢",
                `Your demand for ${demandQuantity} kg of ${demandCrop} is now live!`
            );
            setActiveTab("farmers");
        } finally {
            setSubmittingDemand(false);
        }
    };

    const handleOpenOrderModal = async (item: ProduceListing) => {
        setSelectedListingForOrder(item);
        setOrderQuantity("100");
        setOrderAddress("Hubli APMC Direct Delivery Point");
        setOrderModalVisible(true);
        calculateOrderInvoice(item.price_per_unit, 100);
    };

    const calculateOrderInvoice = async (pricePerKg: number, qty: number) => {
        try {
            const res = await fetch(`${API_URL}/greenmandi/calculate-price`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    crop_price_per_kg: pricePerKg,
                    quantity_kg: qty
                })
            });
            const data = await res.json();
            if (data.status === "success") {
                setOrderEstimate(data.breakdown);
            }
        } catch (e) {
            const base = pricePerKg * qty;
            setOrderEstimate({
                crop_base_price: base,
                transport_fee: qty * 2.0,
                storage_handling_fee: qty * 0.40,
                platform_service_fee: base * 0.015,
                total_buyer_payable: base + (qty * 2.40) + (base * 0.015),
                farmer_net_payout: base,
                commission_saved_by_farmer: base * 0.08
            });
        }
    };

    const handlePlaceDirectOrder = async () => {
        if (!selectedListingForOrder || !gmUser) return;
        const q = parseFloat(orderQuantity);
        if (!q || q <= 0) {
            Alert.alert("Invalid Quantity", "Please enter valid quantity (kg)");
            return;
        }

        setOrderLoading(true);
        try {
            const res = await fetch(`${API_URL}/greenmandi/orders`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    listing_id: selectedListingForOrder.id,
                    customer_name: gmUser.name,
                    customer_phone: gmUser.phone,
                    customer_address: orderAddress,
                    quantity_kg: q,
                    delivery_type: "DELIVERY"
                })
            });

            const data = await res.json();
            if (data.status === "success") {
                Alert.alert(
                    "Direct Order Confirmed! 🛒",
                    `Order ID: ${data.order_id}\nTotal Payable: ₹${data.total_amount}\nFarmer Payout: ₹${data.farmer_payout}\n\nDelivery Verification OTP: ${data.delivery_otp}\n\nFunds deposited into Escrow. Payment released upon delivery!`
                );
                setOrderModalVisible(false);
                fetchOrders();
            } else {
                throw new Error(data.message || "Failed to place order");
            }
        } catch (e: any) {
            Alert.alert("Order Error", e.message || "Could not place order.");
        } finally {
            setOrderLoading(false);
        }
    };

    const handleUpdateOrderStatus = async (orderId: string, newStatus: string) => {
        try {
            const res = await fetch(`${API_URL}/greenmandi/orders/${orderId}/status`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ new_status: newStatus })
            });
            const data = await res.json();
            if (data.status === "success") {
                Alert.alert("Status Updated ✅", data.message);
                fetchOrders();
            }
        } catch (e: any) {
            Alert.alert("Update Error", "Could not update order status.");
        }
    };

    const fetchListings = async () => {
        setLoadingData(true);
        try {
            let url = `${API_URL}/greenmandi/listings?`;
            if (selectedCrop && selectedCrop !== "All") url += `crop=${encodeURIComponent(selectedCrop)}&`;
            if (selectedMandi !== "All") url += `mandi=${encodeURIComponent(selectedMandi)}&`;
            if (selectedCategory !== "All") url += `category=${encodeURIComponent(selectedCategory)}&`;

            const res = await fetch(url);
            const data = await res.json();
            if (data.status === "success" && Array.isArray(data.listings)) {
                setListings(data.listings);
            } else {
                throw new Error("Failed to load listings");
            }
        } catch (e) {
            // Fallback default listings including Potato & Tomato
            setListings([
                {
                    id: "GM-LIST-102",
                    farmer_name: "Ramesh Hegde",
                    farmer_phone: "9876543210",
                    crop: "Potato",
                    category: "Vegetables",
                    quantity: 1200,
                    unit: "kg",
                    price_per_unit: 22.0,
                    grade: "Grade A Organic (Harvest Verified)",
                    mandi: "Dharwad",
                    status: "ACTIVE",
                    created_at: "Today, 08:45 AM"
                },
                {
                    id: "GM-LIST-103",
                    farmer_name: "Mallikarjun G",
                    farmer_phone: "9845098765",
                    crop: "Potato",
                    category: "Vegetables",
                    quantity: 800,
                    unit: "kg",
                    price_per_unit: 21.0,
                    grade: "Grade A (Prime Quality)",
                    mandi: "Belagavi",
                    status: "ACTIVE",
                    created_at: "Today, 09:10 AM"
                },
                {
                    id: "GM-LIST-104",
                    farmer_name: "Basavaraj Patil",
                    farmer_phone: "9448123456",
                    crop: "Potato",
                    category: "Vegetables",
                    quantity: 950,
                    unit: "kg",
                    price_per_unit: 23.0,
                    grade: "Grade A Harvest Verified",
                    mandi: "Hubli",
                    status: "ACTIVE",
                    created_at: "Today, 09:30 AM"
                },
                {
                    id: "GM-LIST-101",
                    farmer_name: "Ramesh Hegde",
                    farmer_phone: "9876543210",
                    crop: "Tomato",
                    category: "Vegetables",
                    quantity: 500,
                    unit: "kg",
                    price_per_unit: 42.0,
                    grade: "Grade A (Harvest Verified)",
                    mandi: "Dharwad",
                    status: "ACTIVE",
                    created_at: "Today, 08:30 AM"
                },
                {
                    id: "GM-LIST-107",
                    farmer_name: "Shivappa Gowda",
                    farmer_phone: "9988776611",
                    crop: "Tomato",
                    category: "Vegetables",
                    quantity: 800,
                    unit: "kg",
                    price_per_unit: 40.5,
                    grade: "Grade A",
                    mandi: "Kolar",
                    status: "ACTIVE",
                    created_at: "Today, 07:15 AM"
                },
                {
                    id: "GM-LIST-105",
                    farmer_name: "Basavaraj Patil",
                    farmer_phone: "9448123456",
                    crop: "Onion",
                    category: "Vegetables",
                    quantity: 1500,
                    unit: "kg",
                    price_per_unit: 27.5,
                    grade: "Grade A",
                    mandi: "Hubli",
                    status: "ACTIVE",
                    created_at: "Today, 09:15 AM"
                },
                {
                    id: "GM-LIST-106",
                    farmer_name: "Suresh Gowda",
                    farmer_phone: "9123456780",
                    crop: "Ragi",
                    category: "Grains",
                    quantity: 2500,
                    unit: "kg",
                    price_per_unit: 31.0,
                    grade: "Grade A Organic",
                    mandi: "Haveri",
                    status: "ACTIVE",
                    created_at: "Today, 10:00 AM"
                },
                {
                    id: "GM-LIST-108",
                    farmer_name: "Anand Kulkarni",
                    farmer_phone: "9741238901",
                    crop: "Mango (Alphonso)",
                    category: "Fruits",
                    quantity: 300,
                    unit: "kg",
                    price_per_unit: 58.0,
                    grade: "Grade A Export",
                    mandi: "Dharwad",
                    status: "ACTIVE",
                    created_at: "Today, 07:45 AM"
                }
            ]);
        } finally {
            setLoadingData(false);
        }
    };

    const fetchBids = async () => {
        try {
            const res = await fetch(`${API_URL}/greenmandi/bids`);
            const data = await res.json();
            if (data.status === "success" && Array.isArray(data.bids)) {
                setBids(data.bids);
            }
        } catch (e) {
            setBids([
                {
                    id: "BID-GM-501",
                    listing_id: "GM-LIST-101",
                    buyer_name: "Hubli Fresh Mart APMC",
                    buyer_phone: "9900112233",
                    buyer_org: "FreshMart Retail Chains",
                    offered_price: 44.0,
                    requested_quantity: 400.0,
                    status: "PENDING",
                    created_at: "Today, 10:30 AM",
                    crop: "Tomato",
                    asking_price: 42.0,
                    farmer_name: "Ramesh Hegde",
                    grade: "Grade A (Harvest Verified)",
                    mandi: "Dharwad"
                },
                {
                    id: "BID-GM-502",
                    listing_id: "GM-LIST-101",
                    buyer_name: "Karnataka Agro Mart",
                    buyer_phone: "9880123456",
                    buyer_org: "Agro Wholesale Direct",
                    offered_price: 43.5,
                    requested_quantity: 500.0,
                    status: "PENDING",
                    created_at: "Today, 11:15 AM",
                    crop: "Tomato",
                    asking_price: 42.0,
                    farmer_name: "Ramesh Hegde",
                    grade: "Grade A",
                    mandi: "Dharwad"
                }
            ]);
        }
    };

    const handleCreateListing = async () => {
        if (!sellCrop || !sellQuantity || !sellPrice) {
            Alert.alert("Missing Details", "Please fill all listing fields.");
            return;
        }

        setSubmittingSell(true);
        const newListingPayload = {
            farmer_name: gmUser?.name || "Farmer",
            farmer_phone: gmUser?.phone || "9876543210",
            crop: sellCrop,
            category: sellCategory,
            quantity: parseFloat(sellQuantity),
            unit: sellUnit,
            price_per_unit: parseFloat(sellPrice),
            grade: sellGrade,
            mandi: sellMandi
        };

        try {
            const res = await fetch(`${API_URL}/greenmandi/listings`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newListingPayload)
            });
            const data = await res.json();
            if (data.status === "success") {
                Alert.alert(
                    "Produce Listed! 🎉",
                    `Your ${sellQuantity} ${sellUnit} of ${sellCrop} is now live on Green Mandi at ₹${sellPrice}/${sellUnit}!`
                );
                fetchListings();
                setActiveTab("market");
            }
        } catch (e) {
            // Local optimistic add
            const localNew: ProduceListing = {
                id: `GM-LIST-${Math.floor(1000 + Math.random() * 9000)}`,
                ...newListingPayload,
                status: "ACTIVE",
                created_at: "Just now"
            };
            setListings([localNew, ...listings]);
            Alert.alert(
                "Produce Listed Locally! 🎉",
                `Your ${sellQuantity} ${sellUnit} of ${sellCrop} is active on Green Mandi!`
            );
            setActiveTab("market");
        } finally {
            setSubmittingSell(false);
        }
    };

    const handleOpenBidModal = (listing: ProduceListing) => {
        setSelectedListingForBid(listing);
        setBidOfferPrice(String(listing.price_per_unit));
        setBidQuantity(String(listing.quantity));
        setBidModalVisible(true);
    };

    const handleSubmitBid = async () => {
        if (!selectedListingForBid || !bidOfferPrice || !bidQuantity) {
            Alert.alert("Missing Details", "Please enter offer price and quantity.");
            return;
        }

        setSubmittingBid(true);
        const bidPayload = {
            listing_id: selectedListingForBid.id,
            buyer_name: gmUser?.name || "Retail Buyer",
            buyer_phone: gmUser?.phone || "9988776655",
            buyer_org: gmUser?.business_name || "Verified Retailer",
            offered_price: parseFloat(bidOfferPrice),
            requested_quantity: parseFloat(bidQuantity)
        };

        try {
            const res = await fetch(`${API_URL}/greenmandi/bids`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(bidPayload)
            });
            const data = await res.json();
            if (data.status === "success") {
                Alert.alert(
                    "Offer Submitted! 🤝",
                    `Your bid of ₹${bidOfferPrice}/kg for ${bidQuantity}kg has been sent directly to ${selectedListingForBid.farmer_name}.`
                );
                setBidModalVisible(false);
                fetchBids();
            }
        } catch (e) {
            // Local fallback
            const localBid: TradeBid = {
                id: `BID-GM-${Math.floor(1000 + Math.random() * 9000)}`,
                ...bidPayload,
                status: "PENDING",
                created_at: "Just now",
                crop: selectedListingForBid.crop,
                asking_price: selectedListingForBid.price_per_unit,
                farmer_name: selectedListingForBid.farmer_name,
                grade: selectedListingForBid.grade,
                mandi: selectedListingForBid.mandi
            };
            setBids([localBid, ...bids]);
            Alert.alert(
                "Offer Sent! 🤝",
                `Your bid of ₹${bidOfferPrice}/kg for ${bidQuantity}kg has been placed directly to ${selectedListingForBid.farmer_name}.`
            );
            setBidModalVisible(false);
            setActiveTab("deals");
        } finally {
            setSubmittingBid(false);
        }
    };

    const handleAcceptBid = async (bid: TradeBid) => {
        Alert.alert(
            "Accept Offer & Lock Trade",
            `Accept deal with ${bid.buyer_name} for ${bid.requested_quantity}kg of ${bid.crop || "crop"} at ₹${bid.offered_price}/kg?\n\nThis will automatically generate a verified Satya-Ledger contract!`,
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Accept & Generate Contract",
                    style: "default",
                    onPress: async () => {
                        try {
                            const res = await fetch(`${API_URL}/greenmandi/bids/${bid.id}/accept`, {
                                method: "POST"
                            });
                            const data = await res.json();
                            if (data.status === "success") {
                                setContractSuccessModal({
                                    contractId: data.contract_id,
                                    buyer: bid.buyer_name,
                                    crop: bid.crop || "Crop",
                                    quantity: bid.requested_quantity,
                                    price: bid.offered_price,
                                    total: (bid.requested_quantity * bid.offered_price).toLocaleString("en-IN")
                                });
                                fetchBids();
                                fetchListings();
                            }
                        } catch (e) {
                            // Fallback
                            const mockContractId = `GM-CONTR-${Math.floor(10000 + Math.random() * 90000)}`;
                            setContractSuccessModal({
                                contractId: mockContractId,
                                buyer: bid.buyer_name,
                                crop: bid.crop || "Tomato",
                                quantity: bid.requested_quantity,
                                price: bid.offered_price,
                                total: (bid.requested_quantity * bid.offered_price).toLocaleString("en-IN")
                            });
                            // Update local state
                            setBids(bids.map(b => b.id === bid.id ? { ...b, status: "ACCEPTED" } : b));
                        }
                    }
                }
            ]
        );
    };

    // Filtered Listings
    const filteredListings = listings.filter((item) => {
        const matchesCategory = selectedCategory === "All" || item.category.toLowerCase() === selectedCategory.toLowerCase();
        const matchesMandi = selectedMandi === "All" || item.mandi.toLowerCase() === selectedMandi.toLowerCase();
        const matchesSearch = searchQuery === "" || item.crop.toLowerCase().includes(searchQuery.toLowerCase()) || item.farmer_name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesMandi && matchesSearch;
    });

    // RENDER: LOGIN SCREEN (if user not authenticated with Green Mandi)
    if (!gmUser) {
        return (
            <ScrollView style={styles.outerContainer} contentContainerStyle={styles.loginContent}>
                {/* Header Back & Info */}
                <View style={styles.topNavRow}>
                    <TouchableOpacity 
                        onPress={() => safeGoBack(router)} 
                        style={styles.backPill}
                    >
                        <Ionicons name="arrow-back" size={20} color="#0F172A" />
                        <Text style={styles.backPillText}>Back to GramSetu</Text>
                    </TouchableOpacity>
                </View>

                {/* Hero Card */}
                <View style={styles.heroBox}>
                    <View style={styles.heroIconCircle}>
                        <MaterialCommunityIcons name="storefront-outline" size={44} color="#FFF" />
                    </View>
                    <Text style={styles.heroTitle}>Green Mandi</Text>
                    <Text style={styles.heroKannada}>ಹಸಿರು ಮಂಡಿ · ನೇರ ಮಾರುಕಟ್ಟೆ</Text>
                    <Text style={styles.heroSubtitle}>
                        Direct Farmer-to-Retailer Marketplace · Zero Middlemen · Instant Fair Trade
                    </Text>

                    <View style={styles.featurePillsRow}>
                        <View style={styles.featurePill}>
                            <Ionicons name="shield-checkmark" size={14} color="#16A34A" />
                            <Text style={styles.featurePillText}>0% Middleman Cut</Text>
                        </View>
                        <View style={styles.featurePill}>
                            <Ionicons name="flash" size={14} color="#D97706" />
                            <Text style={styles.featurePillText}>Direct UPI Payout</Text>
                        </View>
                        <View style={styles.featurePill}>
                            <Ionicons name="document-text" size={14} color="#2563EB" />
                            <Text style={styles.featurePillText}>Satya-Ledger Contracts</Text>
                        </View>
                    </View>
                </View>

                {/* Login Container */}
                <View style={styles.authCard}>
                    <Text style={styles.authCardTitle}>Login to Green Mandi</Text>
                    <Text style={styles.authCardSub}>
                        Access live mandi trading, list farm produce, or buy direct from farmers.
                    </Text>

                    {/* 1-TAP LOGIN WITH GRAMSETU */}
                    <TouchableOpacity
                        style={styles.ssoBtn}
                        onPress={handleGramSetuSSOLogin}
                        disabled={authLoading}
                    >
                        {authLoading ? (
                            <ActivityIndicator color="#FFF" />
                        ) : (
                            <View style={styles.ssoBtnContent}>
                                <MaterialCommunityIcons name="leaf" size={24} color="#FFF" />
                                <View style={{ flex: 1, marginLeft: 12 }}>
                                    <Text style={styles.ssoBtnTitle}>
                                        1-Tap Login as Farmer
                                    </Text>
                                    <Text style={styles.ssoBtnSub}>
                                        Continue as {userProfile?.name || "Ramesh Hegde"} ({userProfile?.phone || "9876543210"})
                                    </Text>
                                </View>
                                <Ionicons name="arrow-forward" size={20} color="#FFF" />
                            </View>
                        )}
                    </TouchableOpacity>

                    <View style={styles.orDivider}>
                        <View style={styles.dividerLine} />
                        <Text style={styles.orText}>OR LOGIN WITH CREDENTIALS</Text>
                        <View style={styles.dividerLine} />
                    </View>

                    {/* Role Selector */}
                    <View style={styles.roleToggleRow}>
                        <TouchableOpacity
                            style={[styles.roleBtn, loginRole === "farmer" && styles.roleBtnActive]}
                            onPress={() => setLoginRole("farmer")}
                        >
                            <FontAwesome5
                                name="tractor"
                                size={15}
                                color={loginRole === "farmer" ? "#16A34A" : "#64748B"}
                            />
                            <Text style={[styles.roleBtnText, loginRole === "farmer" && styles.roleBtnTextActive]}>
                                Farmer (Seller)
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.roleBtn, loginRole === "retailer" && styles.roleBtnActive]}
                            onPress={() => setLoginRole("retailer")}
                        >
                            <MaterialIcons
                                name="store"
                                size={18}
                                color={loginRole === "retailer" ? "#16A34A" : "#64748B"}
                            />
                            <Text style={[styles.roleBtnText, loginRole === "retailer" && styles.roleBtnTextActive]}>
                                Retailer (Buyer)
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Input Fields */}
                    <View style={styles.inputGroup}>
                        <Ionicons name="call-outline" size={18} color="#64748B" style={styles.inputIcon} />
                        <TextInput
                            style={styles.textInput}
                            placeholder="Mobile Number"
                            placeholderTextColor="#94A3B8"
                            keyboardType="phone-pad"
                            value={phoneInput}
                            onChangeText={setPhoneInput}
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Ionicons name="person-outline" size={18} color="#64748B" style={styles.inputIcon} />
                        <TextInput
                            style={styles.textInput}
                            placeholder={loginRole === "farmer" ? "Farmer Name" : "Retailer / Contact Person"}
                            placeholderTextColor="#94A3B8"
                            value={nameInput}
                            onChangeText={setNameInput}
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Ionicons name="business-outline" size={18} color="#64748B" style={styles.inputIcon} />
                        <TextInput
                            style={styles.textInput}
                            placeholder={loginRole === "farmer" ? "Farm / Village Name" : "Shop / Enterprise Name"}
                            placeholderTextColor="#94A3B8"
                            value={businessInput}
                            onChangeText={setBusinessInput}
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Ionicons name="location-outline" size={18} color="#64748B" style={styles.inputIcon} />
                        <TextInput
                            style={styles.textInput}
                            placeholder="Base APMC Mandi (e.g. Dharwad, Hubli)"
                            placeholderTextColor="#94A3B8"
                            value={mandiInput}
                            onChangeText={setMandiInput}
                        />
                    </View>

                    <TouchableOpacity
                        style={styles.primaryLoginBtn}
                        onPress={handleCustomLogin}
                        disabled={authLoading}
                    >
                        <Text style={styles.primaryLoginBtnText}>
                            {authLoading ? "Logging In..." : `Login as ${loginRole === "farmer" ? "Farmer" : "Retailer"}`}
                        </Text>
                    </TouchableOpacity>

                    {/* Quick Demo Accounts */}
                    <View style={styles.demoAccountsBox}>
                        <Text style={styles.demoBoxTitle}>⚡ Quick Demo Sign-Ins:</Text>
                        <View style={styles.demoChipsRow}>
                            <TouchableOpacity
                                style={styles.demoChip}
                                onPress={() => handleDemoQuickLogin("farmer", "Ramesh Hegde", "9876543210", "Dharwad", "Ramesh Organic Farm")}
                            >
                                <Text style={styles.demoChipText}>👨‍🌾 Ramesh (Farmer)</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.demoChip}
                                onPress={() => handleDemoQuickLogin("retailer", "Hubli Fresh Mart", "9900112233", "Hubli", "FreshMart APMC")}
                            >
                                <Text style={styles.demoChipText}>🏪 Hubli Fresh Mart</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.demoChip}
                                onPress={() => handleDemoQuickLogin("retailer", "Karnataka AgroMart", "9880123456", "Bengaluru", "Karnataka Agro Wholesale")}
                            >
                                <Text style={styles.demoChipText}>🏢 AgroMart Buyer</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

                <View style={{ height: 20 }} />
            </ScrollView>
        );
    }

    // RENDER: AUTHENTICATED GREEN MANDI PORTAL
    const currentCropObj = CROPS_LIST.find((c) => c.id === selectedCrop) || CROPS_LIST[0];
    const cropDisplay = isKannada ? currentCropObj.nameKn : isHindi ? currentCropObj.nameHi : currentCropObj.nameEn;

    // Filtered Demands for Farmer Dashboard: Only show retailers who want this crop!
    const filteredDemands = demands.filter((d) => {
        const matchesCrop = d.crop.toLowerCase().includes(selectedCrop.toLowerCase());
        const matchesMandi = selectedMandi === "All" || d.mandi.toLowerCase() === selectedMandi.toLowerCase();
        const matchesSearch = searchQuery === "" || d.buyer_name.toLowerCase().includes(searchQuery.toLowerCase()) || (d.buyer_org && d.buyer_org.toLowerCase().includes(searchQuery.toLowerCase()));
        return matchesCrop && matchesMandi && matchesSearch;
    });

    // Filtered Produce Lots for Retailer Dashboard: Only show farmers who grow this crop!
    const filteredFarmerLots = listings.filter((l) => {
        const matchesCrop = l.crop.toLowerCase().includes(selectedCrop.toLowerCase());
        const matchesMandi = selectedMandi === "All" || l.mandi.toLowerCase() === selectedMandi.toLowerCase();
        const matchesSearch = searchQuery === "" || l.farmer_name.toLowerCase().includes(searchQuery.toLowerCase()) || l.crop.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCrop && matchesMandi && matchesSearch;
    });

    // Farmer's own lots
    const myLots = listings.filter((l) => l.farmer_phone === gmUser.phone || l.farmer_name.toLowerCase().includes(gmUser.name.toLowerCase()));

    return (
        <View style={styles.outerContainer}>
            {/* Top Navigation & Brand Header */}
            <View style={styles.topHeader}>
                <View style={styles.headerLeft}>
                    <TouchableOpacity 
                        onPress={() => safeGoBack(router)} 
                        style={styles.headerBackBtn}
                    >
                        <Ionicons name="arrow-back" size={24} color="#0F172A" />
                    </TouchableOpacity>
                    <View>
                        <View style={styles.brandRow}>
                            <MaterialCommunityIcons name="storefront" size={20} color="#16A34A" />
                            <Text style={styles.headerBrandTitle}>Green Mandi</Text>
                            <View style={styles.onlineBadge}>
                                <View style={styles.onlineDot} />
                                <Text style={styles.onlineText}>LIVE</Text>
                            </View>
                        </View>
                        <Text style={styles.headerBrandSub}>{gmUser.mandi} APMC Yard · 0% Middlemen</Text>
                    </View>
                </View>

                <View style={styles.headerRightActions}>
                    <TouchableOpacity onPress={handleLogoutGM} style={styles.headerIconBtn} accessibilityLabel="Sign Out">
                        <Ionicons name="log-out-outline" size={22} color="#EF4444" />
                    </TouchableOpacity>
                </View>
            </View>

            {/* ══════════════════════════════════════════════════════════
                ROLE-SPECIFIC DASHBOARD BANNER & 1-TAP ROLE SWITCHER
            ══════════════════════════════════════════════════════════ */}
            <View style={[styles.dashboardRoleBanner, { backgroundColor: gmUser.role === "farmer" ? "#065F46" : "#1E3A8A" }]}>
                <View style={styles.dashboardRoleLeft}>
                    <View style={styles.dashboardRoleIconBox}>
                        {gmUser.role === "farmer" ? (
                            <FontAwesome5 name="tractor" size={18} color={gmUser.role === "farmer" ? "#065F46" : "#1E3A8A"} />
                        ) : (
                            <MaterialIcons name="storefront" size={20} color="#1E3A8A" />
                        )}
                    </View>
                    <View style={{ flex: 1, marginLeft: 10 }}>
                        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                            <Text style={styles.dashboardRoleTitle}>
                                {gmUser.role === "farmer"
                                    ? (isKannada ? "🌾 ರೈತ ಮಾರಾಟಗಾರರ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್" : isHindi ? "🌾 किसान विक्रेता डैशबोर्ड" : "🌾 Farmer Seller Dashboard")
                                    : (isKannada ? "🏪 ಸಗಟು ಖರೀದಿದಾರರ ಕೇಂದ್ರ" : isHindi ? "🏪 व्यापारी खरीद केंद्र" : "🏪 Retailer Procurement Hub")}
                            </Text>
                            <View style={styles.verifiedRoleBadge}>
                                <Text style={styles.verifiedRoleBadgeText}>0% CUT</Text>
                            </View>
                        </View>
                        <Text style={styles.dashboardRoleSub}>
                            {gmUser.name} · {gmUser.mandi} APMC
                        </Text>
                    </View>
                </View>

                {/* 1-Tap Toggle between Farmer and Retailer mode for demo/mentor testing */}
                <TouchableOpacity
                    style={styles.switchRoleBtn}
                    onPress={() => {
                        if (gmUser.role === "farmer") {
                            setGmUser({
                                id: "GM-RET-9921",
                                name: "Hubli Fresh Mart APMC",
                                phone: "9900112233",
                                role: "retailer",
                                mandi: "Hubli",
                                business_name: "FreshMart APMC Retail Chains",
                                rating: 4.9,
                                deals_completed: 38
                            });
                            setActiveTab("farmers");
                            setSelectedCrop("Potato");
                        } else {
                            setGmUser({
                                id: "GM-FARM-9912",
                                name: userProfile?.name || "Ramesh Hegde",
                                phone: userProfile?.phone || "9876543210",
                                role: "farmer",
                                mandi: userProfile?.village || "Dharwad",
                                business_name: `${userProfile?.name || "Ramesh Hegde"}'s Farm`,
                                rating: 4.9,
                                deals_completed: 18
                            });
                            setActiveTab("demands");
                            setSelectedCrop("Potato");
                        }
                    }}
                >
                    <Ionicons name="swap-horizontal" size={14} color="#FFF" />
                    <Text style={styles.switchRoleBtnText}>
                        {gmUser.role === "farmer"
                            ? (isKannada ? "ಖರೀದಿದಾರ ಮೋಡ್" : "Retailer Mode")
                            : (isKannada ? "ರೈತ ಮೋಡ್" : "Farmer Mode")}
                    </Text>
                </TouchableOpacity>
            </View>

            {/* ══════════════════════════════════════════════════════════
                RECIPROCAL CROP SELECTOR BAR (Mentor Mandated Workflow)
                Retailer selects Potato -> ONLY sees Potato Farmers
                Farmer selects Potato -> ONLY sees Potato Retailer Demands
            ══════════════════════════════════════════════════════════ */}
            <View style={styles.cropSelectorContainer}>
                <View style={styles.cropSelectorHeaderRow}>
                    <Text style={styles.cropSelectorHeading}>
                        {gmUser.role === "farmer"
                            ? (isKannada ? "🌱 ನಾನು ಬೆಳೆಯುವ ಬೆಳೆಗಳು (ಆಯ್ಕೆ ಮಾಡಿ):" : isHindi ? "🌱 मैं उगाने वाली फसलें (चुनें):" : "🌱 Crops I Grow (Select to view buyers):")
                            : (isKannada ? "🛒 ನಾನು ಖರೀದಿಸಲು ಬಯಸುವ ಬೆಳೆ (ಆಯ್ಕೆ ಮಾಡಿ):" : isHindi ? "🛒 मुझे खरीदने वाली फसल (चुनें):" : "🛒 I Want to Procure (Select to view farmers):")}
                    </Text>
                    <View style={[styles.selectedCropBadge, { backgroundColor: gmUser.role === "farmer" ? "#DCFCE7" : "#DBEAFE" }]}>
                        <Text style={[styles.selectedCropBadgeText, { color: gmUser.role === "farmer" ? "#166534" : "#1E40AF" }]}>
                            {currentCropObj.emoji} {cropDisplay}
                        </Text>
                    </View>
                </View>

                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.cropPillScroll} contentContainerStyle={{ paddingHorizontal: 12 }}>
                    {CROPS_LIST.map((cropItem) => {
                        const isSelected = selectedCrop === cropItem.id;
                        const itemDisplay = isKannada ? cropItem.nameKn : isHindi ? cropItem.nameHi : cropItem.nameEn;
                        return (
                            <TouchableOpacity
                                key={cropItem.id}
                                style={[
                                    styles.cropFilterPill,
                                    isSelected && (gmUser.role === "farmer" ? styles.cropFilterPillActiveFarmer : styles.cropFilterPillActiveRetailer)
                                ]}
                                onPress={() => setSelectedCrop(cropItem.id)}
                            >
                                <Text style={styles.cropFilterEmoji}>{cropItem.emoji}</Text>
                                <Text style={[
                                    styles.cropFilterPillText,
                                    isSelected && (gmUser.role === "farmer" ? styles.cropFilterPillTextActiveFarmer : styles.cropFilterPillTextActiveRetailer)
                                ]}>
                                    {itemDisplay} ({cropItem.nameEn})
                                </Text>
                                {isSelected && (
                                    <View style={[styles.cropCheckCircle, { backgroundColor: gmUser.role === "farmer" ? "#16A34A" : "#2563EB" }]}>
                                        <Ionicons name="checkmark" size={11} color="#FFF" />
                                    </View>
                                )}
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>
            </View>

            {/* ══════════════════════════════════════════════════════════
                ROLE-SPECIFIC TAB NAVIGATION BAR
            ══════════════════════════════════════════════════════════ */}
            <View style={styles.tabBar}>
                {gmUser.role === "farmer" ? (
                    <>
                        <TouchableOpacity
                            style={[styles.navTab, activeTab === "demands" && styles.navTabActive]}
                            onPress={() => setActiveTab("demands")}
                        >
                            <View style={{ position: "relative" }}>
                                <Ionicons
                                    name="flame"
                                    size={18}
                                    color={activeTab === "demands" ? "#16A34A" : "#64748B"}
                                />
                                {filteredDemands.length > 0 && <View style={styles.tabBadgeDot} />}
                            </View>
                            <Text style={[styles.navTabText, activeTab === "demands" && styles.navTabTextActive]}>
                                {isKannada ? `ಬೇಡಿಕೆಗಳು (${filteredDemands.length})` : `Demands (${filteredDemands.length})`}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.navTab, activeTab === "my_lots" && styles.navTabActive]}
                            onPress={() => setActiveTab("my_lots")}
                        >
                            <Ionicons
                                name="basket-outline"
                                size={18}
                                color={activeTab === "my_lots" ? "#16A34A" : "#64748B"}
                            />
                            <Text style={[styles.navTabText, activeTab === "my_lots" && styles.navTabTextActive]}>
                                {isKannada ? "ನನ್ನ ಬೆಳೆಗಳು" : "My Lots"}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.navTab, activeTab === "deals" && styles.navTabActive]}
                            onPress={() => setActiveTab("deals")}
                        >
                            <View style={{ position: "relative" }}>
                                <Ionicons
                                    name="swap-horizontal-outline"
                                    size={18}
                                    color={activeTab === "deals" ? "#16A34A" : "#64748B"}
                                />
                                {bids.length > 0 && <View style={styles.tabBadgeDot} />}
                            </View>
                            <Text style={[styles.navTabText, activeTab === "deals" && styles.navTabTextActive]}>
                                {isKannada ? `ಆಫರ್‌ಗಳು (${bids.length})` : `Bids (${bids.length})`}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.navTab, activeTab === "orders" && styles.navTabActive]}
                            onPress={() => { setActiveTab("orders"); fetchOrders(); }}
                        >
                            <Ionicons
                                name="receipt-outline"
                                size={18}
                                color={activeTab === "orders" ? "#16A34A" : "#64748B"}
                            />
                            <Text style={[styles.navTabText, activeTab === "orders" && styles.navTabTextActive]}>
                                {isKannada ? `ಆರ್ಡರ್‌ಗಳು (${orders.length})` : `Orders (${orders.length})`}
                            </Text>
                        </TouchableOpacity>
                    </>
                ) : (
                    <>
                        <TouchableOpacity
                            style={[styles.navTab, activeTab === "farmers" && styles.navTabActiveRetailer]}
                            onPress={() => setActiveTab("farmers")}
                        >
                            <View style={{ position: "relative" }}>
                                <Ionicons
                                    name="storefront"
                                    size={18}
                                    color={activeTab === "farmers" ? "#2563EB" : "#64748B"}
                                />
                                {filteredFarmerLots.length > 0 && <View style={[styles.tabBadgeDot, { backgroundColor: "#2563EB" }]} />}
                            </View>
                            <Text style={[styles.navTabText, activeTab === "farmers" && styles.navTabTextActiveRetailer]}>
                                {isKannada ? `ರೈತರು (${filteredFarmerLots.length})` : `Farmers (${filteredFarmerLots.length})`}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.navTab, activeTab === "post_demand" && styles.navTabActiveRetailer]}
                            onPress={() => { setActiveTab("post_demand"); setDemandCrop(selectedCrop); }}
                        >
                            <Ionicons
                                name="add-circle-outline"
                                size={18}
                                color={activeTab === "post_demand" ? "#2563EB" : "#64748B"}
                            />
                            <Text style={[styles.navTabText, activeTab === "post_demand" && styles.navTabTextActiveRetailer]}>
                                {isKannada ? "ಖರೀದಿ ಬೇಡಿಕೆ ಹಾಕಿ" : "Post Demand"}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.navTab, activeTab === "deals" && styles.navTabActiveRetailer]}
                            onPress={() => setActiveTab("deals")}
                        >
                            <View style={{ position: "relative" }}>
                                <Ionicons
                                    name="swap-horizontal-outline"
                                    size={18}
                                    color={activeTab === "deals" ? "#2563EB" : "#64748B"}
                                />
                                {bids.length > 0 && <View style={[styles.tabBadgeDot, { backgroundColor: "#2563EB" }]} />}
                            </View>
                            <Text style={[styles.navTabText, activeTab === "deals" && styles.navTabTextActiveRetailer]}>
                                {isKannada ? `ನನ್ನ ಬಿಡ್‌ಗಳು (${bids.length})` : `My Bids (${bids.length})`}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.navTab, activeTab === "orders" && styles.navTabActiveRetailer]}
                            onPress={() => { setActiveTab("orders"); fetchOrders(); }}
                        >
                            <Ionicons
                                name="receipt-outline"
                                size={18}
                                color={activeTab === "orders" ? "#2563EB" : "#64748B"}
                            />
                            <Text style={[styles.navTabText, activeTab === "orders" && styles.navTabTextActiveRetailer]}>
                                {isKannada ? `ಖರೀದಿಗಳು (${orders.length})` : `Orders (${orders.length})`}
                            </Text>
                        </TouchableOpacity>
                    </>
                )}
            </View>

            {/* ══════════════════════════════════════════════════════════
                MAIN SCROLLABLE CONTENT BODY
            ══════════════════════════════════════════════════════════ */}
            <ScrollView
                style={styles.mainScrollView}
                contentContainerStyle={styles.mainScrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* ──────────────────────────────────────────────────────────
                    FARMER VIEW TAB 1: RETAILERS DEMANDING THIS CROP (e.g. Potato)
                ────────────────────────────────────────────────────────── */}
                {gmUser.role === "farmer" && activeTab === "demands" && (
                    <View>
                        {/* Live Context Banner */}
                        <View style={styles.explainerCard}>
                            <View style={styles.explainerIconCircle}>
                                <Text style={{ fontSize: 26 }}>{currentCropObj.emoji}</Text>
                            </View>
                            <View style={{ flex: 1, marginLeft: 12 }}>
                                <Text style={styles.explainerTitle}>
                                    {isKannada
                                        ? `${cropDisplay} (${selectedCrop}) ಖರೀದಿಸಲು ಬಯಸುವ ವ್ಯಾಪಾರಿಗಳು`
                                        : `Retailers Demanding ${selectedCrop} (${cropDisplay})`}
                                </Text>
                                <Text style={styles.explainerSub}>
                                    {isKannada
                                        ? `ನೀವು ಬೆಳೆದ ${cropDisplay} ಅನ್ನು ನೇರವಾಗಿ ಈ ವ್ಯಾಪಾರಿಗಳಿಗೆ ಮಾರಾಟ ಮಾಡಿ. 0% ಮಧ್ಯವರ್ತಿ ಕಮಿಷನ್. ತಕ್ಷಣ ಸತ್ಯ ಲೆಡ್ಜರ್ ಒಪ್ಪಂದ ಜಾರಿಯಾಗುತ್ತದೆ!`
                                        : `Direct Farmer-to-Retailer APMC Market. Sell directly to verified buyers seeking your harvest. 0% broker fee + instant Satya-Ledger contract!`}
                                </Text>
                            </View>
                        </View>

                        {/* Search and Mandi Filter */}
                        <View style={styles.searchBar}>
                            <Ionicons name="search" size={18} color="#64748B" />
                            <TextInput
                                style={styles.searchInput}
                                placeholder={isKannada ? "ವ್ಯಾಪಾರಿ ಅಥವಾ ಮಂಡಿ ಹುಡುಕಿ..." : "Search retailer, APMC yard..."}
                                placeholderTextColor="#94A3B8"
                                value={searchQuery}
                                onChangeText={setSearchQuery}
                            />
                            {searchQuery.length > 0 && (
                                <TouchableOpacity onPress={() => setSearchQuery("")}>
                                    <Ionicons name="close-circle" size={18} color="#94A3B8" />
                                </TouchableOpacity>
                            )}
                        </View>

                        {/* Mandi Selector Pills */}
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pillScrollView}>
                            {MANDIS.map((m) => (
                                <TouchableOpacity
                                    key={m}
                                    style={[styles.mandiPill, selectedMandi === m && styles.mandiPillActive]}
                                    onPress={() => setSelectedMandi(m)}
                                >
                                    <Text style={[styles.mandiPillText, selectedMandi === m && styles.mandiPillTextActive]}>
                                        {m === "All" ? (isKannada ? "ಎಲ್ಲಾ ಮಂಡಿಗಳು" : "All Mandis") : `${m} APMC`}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>

                        {/* Retailer Demands List */}
                        {loadingDemands ? (
                            <ActivityIndicator size="large" color="#16A34A" style={{ marginTop: 40 }} />
                        ) : filteredDemands.length === 0 ? (
                            <View style={styles.emptyBox}>
                                <Text style={{ fontSize: 44 }}>{currentCropObj.emoji}</Text>
                                <Text style={styles.emptyTitle}>
                                    {isKannada ? `${cropDisplay} ಗಾಗಿ ಯಾವುದೇ ಬೇಡಿಕೆ ಇಲ್ಲ` : `No Open Demands for ${selectedCrop}`}
                                </Text>
                                <Text style={styles.emptySub}>
                                    {isKannada
                                        ? `ವ್ಯಾಪಾರಿಗಳು ಇನ್ನೂ ${cropDisplay} ಗೆ ಹೊಸ ಬೇಡಿಕೆ ಹಾಕಿಲ್ಲ. ನಿಮ್ಮ ಬೆಳೆಯನ್ನು 'ನನ್ನ ಬೆಳೆಗಳು' ಟ್ಯಾಬ್‌ನಲ್ಲಿ ಲಿಸ್ಟ್ ಮಾಡಿ.`
                                        : `No buyers have posted buy orders for ${selectedCrop} yet. List your lot so retailers can find you!`}
                                </Text>
                                <TouchableOpacity style={styles.emptyActionBtn} onPress={() => setActiveTab("my_lots")}>
                                    <Text style={styles.emptyActionBtnText}>+ List {selectedCrop} Lot</Text>
                                </TouchableOpacity>
                            </View>
                        ) : (
                            filteredDemands.map((demand) => {
                                const totalDemandAmount = demand.quantity_needed * demand.target_price;
                                const isMatched = demand.status === "MATCHED";

                                return (
                                    <View key={demand.id} style={[styles.demandCard, isMatched && styles.demandCardMatched]}>
                                        <View style={styles.demandHeader}>
                                            <View style={{ flex: 1 }}>
                                                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                                                    <Text style={styles.demandBuyerName}>{demand.buyer_name}</Text>
                                                    <View style={styles.verifiedCheck}>
                                                        <Ionicons name="checkmark-circle" size={13} color="#16A34A" />
                                                        <Text style={styles.verifiedText}>BUYER</Text>
                                                    </View>
                                                </View>
                                                <Text style={styles.demandBuyerOrg}>{demand.buyer_org || "Verified APMC Retailer"}</Text>
                                                <View style={styles.locationTagRow}>
                                                    <Ionicons name="location-sharp" size={12} color="#16A34A" />
                                                    <Text style={styles.locationTagText}>{demand.mandi} APMC Yard</Text>
                                                    <Text style={styles.timeTagText}>· {demand.created_at}</Text>
                                                </View>
                                            </View>

                                            <View style={styles.demandPriceBox}>
                                                <Text style={styles.demandTargetLabel}>Offering Rate</Text>
                                                <Text style={styles.demandTargetPrice}>
                                                    ₹{demand.target_price}
                                                    <Text style={styles.perUnitText}>/{demand.unit}</Text>
                                                </Text>
                                            </View>
                                        </View>

                                        <View style={styles.demandBody}>
                                            <View style={styles.dataColumn}>
                                                <Text style={styles.dataLabel}>Demand Quantity</Text>
                                                <Text style={styles.dataValue}>{demand.quantity_needed} {demand.unit}</Text>
                                            </View>
                                            <View style={styles.dataColumn}>
                                                <Text style={styles.dataLabel}>Crop Required</Text>
                                                <Text style={[styles.dataValue, { color: "#166534" }]}>
                                                    {currentCropObj.emoji} {demand.crop}
                                                </Text>
                                            </View>
                                            <View style={styles.dataColumn}>
                                                <Text style={styles.dataLabel}>Guaranteed Payout</Text>
                                                <Text style={styles.payoutHighlight}>
                                                    ₹{totalDemandAmount.toLocaleString("en-IN")}
                                                </Text>
                                            </View>
                                        </View>

                                        {demand.notes ? (
                                            <View style={styles.demandNotesBox}>
                                                <Ionicons name="information-circle-outline" size={14} color="#0369A1" />
                                                <Text style={styles.demandNotesText}>{demand.notes}</Text>
                                            </View>
                                        ) : null}

                                        {!isMatched ? (
                                            <View style={styles.demandActionRow}>
                                                <TouchableOpacity
                                                    style={styles.callRetailerBtn}
                                                    onPress={() => Linking.openURL(`tel:${demand.buyer_phone}`)}
                                                >
                                                    <Ionicons name="call" size={14} color="#16A34A" />
                                                    <Text style={styles.callRetailerBtnText}>
                                                        {isKannada ? "ಕರೆ ಮಾಡಿ" : "Call"}
                                                    </Text>
                                                </TouchableOpacity>

                                                <TouchableOpacity
                                                    style={styles.sellMatchBtn}
                                                    onPress={() => handleMatchSellDemand(demand)}
                                                >
                                                    <Ionicons name="flash" size={15} color="#FFF" />
                                                    <Text style={styles.sellMatchBtnText}>
                                                        {isKannada
                                                            ? `⚡ ${demand.buyer_name} ಗೆ ಮಾರಿ`
                                                            : `⚡ Sell to Retailer (Instant Contract)`}
                                                    </Text>
                                                </TouchableOpacity>
                                            </View>
                                        ) : (
                                            <View style={styles.acceptedBanner}>
                                                <Ionicons name="shield-checkmark" size={18} color="#16A34A" />
                                                <Text style={styles.acceptedBannerText}>
                                                    {isKannada ? "ವ್ಯಾಪಾರ ಪೂರ್ಣಗೊಂಡಿದೆ · ಸತ್ಯ ಲೆಡ್ಜರ್ ಒಪ್ಪಂದ ಜಾರಿಯಲ್ಲಿದೆ" : "Deal Matched · Satya-Ledger Legal Contract Issued"}
                                                </Text>
                                            </View>
                                        )}
                                    </View>
                                );
                            })
                        )}
                    </View>
                )}

                {/* ──────────────────────────────────────────────────────────
                    RETAILER VIEW TAB 1: FARMERS SELLING THIS CROP (e.g. Potato)
                ────────────────────────────────────────────────────────── */}
                {gmUser.role === "retailer" && activeTab === "farmers" && (
                    <View>
                        {/* Live Context Banner */}
                        <View style={[styles.explainerCard, { backgroundColor: "#EFF6FF", borderColor: "#BFDBFE" }]}>
                            <View style={[styles.explainerIconCircle, { backgroundColor: "#DBEAFE" }]}>
                                <Text style={{ fontSize: 26 }}>{currentCropObj.emoji}</Text>
                            </View>
                            <View style={{ flex: 1, marginLeft: 12 }}>
                                <Text style={[styles.explainerTitle, { color: "#1E40AF" }]}>
                                    {isKannada
                                        ? `${cropDisplay} (${selectedCrop}) ಬೆಳೆದಿರುವ ಸ್ಥಳೀಯ ರೈತರು`
                                        : `Farmers Growing & Selling ${selectedCrop} (${cropDisplay})`}
                                </Text>
                                <Text style={[styles.explainerSub, { color: "#3B82F6" }]}>
                                    {isKannada
                                        ? `ಸ್ಥಳೀಯ ಕರ್ನಾಟಕ ರೈತರಿಂದ ನೇರ ಸಗಟು ಖರೀದಿ. 0% ದಲ್ಲಾಳಿ ಕಮಿಷನ್. ಎಪಿಎಂಸಿ ತೂಕದ ಪ್ರಕಾರ ನೇರ ಬ್ಯಾಂಕ್ ಅಥವಾ ಯುಪಿಐ ಪಾವತಿ.`
                                        : `Procure directly from verified local Karnataka farmers. Zero intermediary brokerage. Farm gate pickup or APMC yard weighment.`}
                                </Text>
                            </View>
                        </View>

                        {/* Search and Mandi Filter */}
                        <View style={styles.searchBar}>
                            <Ionicons name="search" size={18} color="#64748B" />
                            <TextInput
                                style={styles.searchInput}
                                placeholder={isKannada ? "ರೈತರ ಹೆಸರು ಅಥವಾ ಊರು ಹುಡುಕಿ..." : "Search farmer name, village, APMC..."}
                                placeholderTextColor="#94A3B8"
                                value={searchQuery}
                                onChangeText={setSearchQuery}
                            />
                            {searchQuery.length > 0 && (
                                <TouchableOpacity onPress={() => setSearchQuery("")}>
                                    <Ionicons name="close-circle" size={18} color="#94A3B8" />
                                </TouchableOpacity>
                            )}
                        </View>

                        {/* Mandi Selector Pills */}
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pillScrollView}>
                            {MANDIS.map((m) => (
                                <TouchableOpacity
                                    key={m}
                                    style={[styles.mandiPill, selectedMandi === m && styles.mandiPillActiveRetailer]}
                                    onPress={() => setSelectedMandi(m)}
                                >
                                    <Text style={[styles.mandiPillText, selectedMandi === m && styles.mandiPillTextActiveRetailer]}>
                                        {m === "All" ? (isKannada ? "ಎಲ್ಲಾ ಮಂಡಿಗಳು" : "All Mandis") : `${m} APMC`}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>

                        {/* Farmer Produce Lots List */}
                        {loadingData ? (
                            <ActivityIndicator size="large" color="#2563EB" style={{ marginTop: 40 }} />
                        ) : filteredFarmerLots.length === 0 ? (
                            <View style={styles.emptyBox}>
                                <Text style={{ fontSize: 44 }}>{currentCropObj.emoji}</Text>
                                <Text style={styles.emptyTitle}>
                                    {isKannada ? `${cropDisplay} ಮಾರಾಟಕ್ಕಿರುವ ರೈತರಿಲ್ಲ` : `No Farmers Currently Selling ${selectedCrop}`}
                                </Text>
                                <Text style={styles.emptySub}>
                                    {isKannada
                                        ? `ಪ್ರಸ್ತುತ ಯಾವುದೇ ರೈತರು ${cropDisplay} ಲಿಸ್ಟ್ ಮಾಡಿಲ್ಲ. ನಿಮ್ಮ ಖರೀದಿ ಬೇಡಿಕೆಯನ್ನು ಪೋಸ್ಟ್ ಮಾಡಿ!`
                                        : `No lots listed for ${selectedCrop} right now. Post a procurement demand so farmers see your requirement!`}
                                </Text>
                                <TouchableOpacity
                                    style={[styles.emptyActionBtn, { backgroundColor: "#2563EB" }]}
                                    onPress={() => { setActiveTab("post_demand"); setDemandCrop(selectedCrop); }}
                                >
                                    <Text style={styles.emptyActionBtnText}>+ Post Buy Demand for {selectedCrop}</Text>
                                </TouchableOpacity>
                            </View>
                        ) : (
                            filteredFarmerLots.map((item) => (
                                <View key={item.id} style={styles.produceCard}>
                                    <View style={styles.cardHeader}>
                                        <View style={styles.cropTitleRow}>
                                            <Text style={styles.cropEmoji}>{currentCropObj.emoji}</Text>
                                            <View>
                                                <Text style={styles.cropName}>{item.crop}</Text>
                                                <View style={styles.locationTagRow}>
                                                    <Ionicons name="location-sharp" size={12} color="#16A34A" />
                                                    <Text style={styles.locationTagText}>{item.mandi} APMC</Text>
                                                    <Text style={styles.timeTagText}>· {item.created_at}</Text>
                                                </View>
                                            </View>
                                        </View>

                                        <View style={styles.gradeBadge}>
                                            <Ionicons name="ribbon-outline" size={12} color="#15803D" />
                                            <Text style={styles.gradeBadgeText}>{item.grade}</Text>
                                        </View>
                                    </View>

                                    <View style={styles.cardBody}>
                                        <View style={styles.dataColumn}>
                                            <Text style={styles.dataLabel}>Available Quantity</Text>
                                            <Text style={styles.dataValue}>{item.quantity} {item.unit}</Text>
                                        </View>
                                        <View style={styles.dataColumn}>
                                            <Text style={styles.dataLabel}>Farmer Asking Rate</Text>
                                            <Text style={styles.priceHighlight}>
                                                ₹{item.price_per_unit}
                                                <Text style={styles.perUnitText}>/{item.unit}</Text>
                                            </Text>
                                        </View>
                                        <View style={styles.dataColumn}>
                                            <Text style={styles.dataLabel}>Total Value</Text>
                                            <Text style={styles.dataValue}>
                                                ₹{(item.quantity * item.price_per_unit).toLocaleString("en-IN")}
                                            </Text>
                                        </View>
                                    </View>

                                    <View style={styles.sellerRow}>
                                        <View style={styles.sellerLeft}>
                                            <Ionicons name="person-circle" size={18} color="#64748B" />
                                            <Text style={styles.sellerName}>Farmer: {item.farmer_name}</Text>
                                        </View>

                                        <View style={styles.cardActionRow}>
                                            <TouchableOpacity
                                                style={styles.callFarmerBtn}
                                                onPress={() => Linking.openURL(`tel:${item.farmer_phone}`)}
                                            >
                                                <Ionicons name="call" size={13} color="#16A34A" />
                                                <Text style={styles.callFarmerBtnText}>Call</Text>
                                            </TouchableOpacity>

                                            <TouchableOpacity
                                                style={styles.bidActionBtn}
                                                onPress={() => handleOpenBidModal(item)}
                                            >
                                                <Ionicons name="cash-outline" size={13} color="#FFF" />
                                                <Text style={styles.bidActionBtnText}>Offer</Text>
                                            </TouchableOpacity>

                                            <TouchableOpacity
                                                style={[styles.bidActionBtn, { backgroundColor: "#0284C7" }]}
                                                onPress={() => handleOpenOrderModal(item)}
                                            >
                                                <Ionicons name="cart-outline" size={13} color="#FFF" />
                                                <Text style={styles.bidActionBtnText}>Buy Direct</Text>
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                </View>
                            ))
                        )}
                    </View>
                )}

                {/* ──────────────────────────────────────────────────────────
                    FARMER VIEW TAB 2: MY PRODUCE LOTS & + LIST PRODUCE
                ────────────────────────────────────────────────────────── */}
                {gmUser.role === "farmer" && activeTab === "my_lots" && (
                    <View style={styles.sellContainer}>
                        <View style={styles.sellNoticeCard}>
                            <MaterialCommunityIcons name="lightning-bolt" size={24} color="#D97706" />
                            <View style={{ flex: 1, marginLeft: 10 }}>
                                <Text style={styles.sellNoticeTitle}>
                                    {isKannada ? "ರೈತರ ನೇರ ಲಿಸ್ಟಿಂಗ್" : "Direct Farmer Produce Lots"}
                                </Text>
                                <Text style={styles.sellNoticeSub}>
                                    {isKannada
                                        ? "ಕರ್ನಾಟಕದಾದ್ಯಂತ ಖರೀದಿದಾರರು ಮತ್ತು ಚಿಲ್ಲರೆ ವ್ಯಾಪಾರಿಗಳು ನಿಮ್ಮ ಬೆಳೆಯನ್ನು ನೇರವಾಗಿ ಖರೀದಿಸುತ್ತಾರೆ. ಶೂನ್ಯ ಕಮಿಷನ್."
                                        : "Retailers and buyers across Karnataka will see your listing instantly. Zero commission, direct payment."}
                                </Text>
                            </View>
                        </View>

                        {/* List New Produce Lot Form */}
                        <View style={styles.sellFormCard}>
                            <Text style={styles.formSectionHeader}>
                                {isKannada ? "ಹೊಸ ಬೆಳೆ ಲಿಸ್ಟ್ ಮಾಡಿ" : "List New Produce Lot"}
                            </Text>

                            {/* Crop Selection */}
                            <Text style={styles.inputFieldLabel}>Select Crop</Text>
                            <View style={styles.cropSelectorRow}>
                                {CROPS_LIST.map((cropObj) => (
                                    <TouchableOpacity
                                        key={cropObj.id}
                                        style={[styles.cropSelectChip, sellCrop === cropObj.id && styles.cropSelectChipActive]}
                                        onPress={() => {
                                            setSellCrop(cropObj.id);
                                            setSellPrice(String(cropObj.defaultRate));
                                            setSellCategory(cropObj.category);
                                        }}
                                    >
                                        <Text style={[styles.cropSelectChipText, sellCrop === cropObj.id && styles.cropSelectChipTextActive]}>
                                            {cropObj.emoji} {cropObj.id}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>

                            {/* Quantity & Unit */}
                            <View style={styles.twoColumnRow}>
                                <View style={{ flex: 2, marginRight: 10 }}>
                                    <Text style={styles.inputFieldLabel}>Quantity Available (kg)</Text>
                                    <TextInput
                                        style={styles.fieldInput}
                                        keyboardType="numeric"
                                        placeholder="e.g. 500"
                                        value={sellQuantity}
                                        onChangeText={setSellQuantity}
                                    />
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.inputFieldLabel}>Unit</Text>
                                    <TextInput
                                        style={styles.fieldInput}
                                        placeholder="kg"
                                        value={sellUnit}
                                        onChangeText={setSellUnit}
                                    />
                                </View>
                            </View>

                            {/* Price per Unit */}
                            <Text style={styles.inputFieldLabel}>Asking Price (₹ per {sellUnit})</Text>
                            <View style={styles.priceInputBox}>
                                <Text style={styles.rupeePrefix}>₹</Text>
                                <TextInput
                                    style={styles.priceInputField}
                                    keyboardType="numeric"
                                    placeholder="e.g. 42"
                                    value={sellPrice}
                                    onChangeText={setSellPrice}
                                />
                                <Text style={styles.priceUnitSuffix}>/{sellUnit}</Text>
                            </View>

                            {/* Harvest Quality Grade */}
                            <Text style={styles.inputFieldLabel}>Quality Grade</Text>
                            <View style={styles.gradeSelectRow}>
                                {["Grade A (Harvest Verified)", "Grade B (Standard)", "Grade C (Commercial)"].map((grade) => (
                                    <TouchableOpacity
                                        key={grade}
                                        style={[styles.gradeChip, sellGrade === grade && styles.gradeChipActive]}
                                        onPress={() => setSellGrade(grade)}
                                    >
                                        <Ionicons
                                            name={sellGrade === grade ? "checkmark-circle" : "ellipse-outline"}
                                            size={16}
                                            color={sellGrade === grade ? "#16A34A" : "#94A3B8"}
                                        />
                                        <Text style={[styles.gradeChipText, sellGrade === grade && styles.gradeChipTextActive]}>
                                            {grade}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>

                            {/* APMC Mandi Location */}
                            <Text style={styles.inputFieldLabel}>APMC Mandi / Farm Gate Pickup</Text>
                            <TextInput
                                style={styles.fieldInput}
                                placeholder="Dharwad APMC Yard / Farm Gate"
                                value={sellMandi}
                                onChangeText={setSellMandi}
                            />

                            {/* Estimate Summary */}
                            <View style={styles.totalEstimateCard}>
                                <Text style={styles.estimateLabel}>Estimated Total Payout:</Text>
                                <Text style={styles.estimateAmount}>
                                    ₹{((parseFloat(sellQuantity) || 0) * (parseFloat(sellPrice) || 0)).toLocaleString("en-IN")}
                                </Text>
                            </View>

                            {/* Submit Button */}
                            <TouchableOpacity
                                style={styles.submitProduceBtn}
                                onPress={handleCreateListing}
                                disabled={submittingSell}
                            >
                                {submittingSell ? (
                                    <ActivityIndicator color="#FFF" />
                                ) : (
                                    <>
                                        <Ionicons name="cloud-upload-outline" size={20} color="#FFF" />
                                        <Text style={styles.submitProduceBtnText}>
                                            {isKannada ? "ಗ್ರೀನ್ ಮಂಡಿಯಲ್ಲಿ ಪ್ರಕಟಿಸಿ" : "Publish to Green Mandi Live"}
                                        </Text>
                                    </>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                )}

                {/* ──────────────────────────────────────────────────────────
                    RETAILER VIEW TAB 2: POST PROCUREMENT DEMAND
                ────────────────────────────────────────────────────────── */}
                {gmUser.role === "retailer" && activeTab === "post_demand" && (
                    <View style={styles.sellContainer}>
                        <View style={[styles.sellNoticeCard, { backgroundColor: "#EFF6FF", borderColor: "#BFDBFE" }]}>
                            <Ionicons name="megaphone" size={24} color="#2563EB" />
                            <View style={{ flex: 1, marginLeft: 10 }}>
                                <Text style={[styles.sellNoticeTitle, { color: "#1E40AF" }]}>
                                    {isKannada ? "ಸಗಟು ಖರೀದಿ ಬೇಡಿಕೆ ಪೋಸ್ಟ್ ಮಾಡಿ" : "Post Procurement Demand"}
                                </Text>
                                <Text style={[styles.sellNoticeSub, { color: "#3B82F6" }]}>
                                    {isKannada
                                        ? "ನೀವು ಖರೀದಿಸಲು ಬಯಸುವ ಬೆಳೆ ಮತ್ತು ದರವನ್ನು ನಮೂದಿಸಿ. ಕರ್ನಾಟಕದ ರೈತರು ಇದನ್ನು ನೇರವಾಗಿ ನೋಡಿ ತಮ್ಮ ಬೆಳೆಯನ್ನು ಮಾರಾಟ ಮಾಡುತ್ತಾರೆ."
                                        : "Post the crop, quantity, and target price you want. Farmers will see this in their dashboard and can sell with 1 tap!"}
                                </Text>
                            </View>
                        </View>

                        <View style={styles.sellFormCard}>
                            <Text style={styles.formSectionHeader}>
                                {isKannada ? "ಖರೀದಿ ವಿವರಗಳು" : "Procurement Requirement"}
                            </Text>

                            {/* Crop Selection */}
                            <Text style={styles.inputFieldLabel}>Select Crop to Buy</Text>
                            <View style={styles.cropSelectorRow}>
                                {CROPS_LIST.map((cropObj) => (
                                    <TouchableOpacity
                                        key={cropObj.id}
                                        style={[styles.cropSelectChip, demandCrop === cropObj.id && styles.cropSelectChipActiveRetailer]}
                                        onPress={() => {
                                            setDemandCrop(cropObj.id);
                                            setDemandPrice(String(cropObj.defaultRate));
                                            setDemandCategory(cropObj.category);
                                        }}
                                    >
                                        <Text style={[styles.cropSelectChipText, demandCrop === cropObj.id && styles.cropSelectChipTextActiveRetailer]}>
                                            {cropObj.emoji} {cropObj.id}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>

                            {/* Quantity Needed */}
                            <Text style={styles.inputFieldLabel}>Quantity Needed (kg)</Text>
                            <TextInput
                                style={styles.fieldInput}
                                keyboardType="numeric"
                                placeholder="e.g. 1000"
                                value={demandQuantity}
                                onChangeText={setDemandQuantity}
                            />

                            {/* Target Purchase Price */}
                            <Text style={styles.inputFieldLabel}>Target Purchase Price (₹ per kg)</Text>
                            <View style={styles.priceInputBox}>
                                <Text style={styles.rupeePrefix}>₹</Text>
                                <TextInput
                                    style={styles.priceInputField}
                                    keyboardType="numeric"
                                    placeholder="e.g. 23"
                                    value={demandPrice}
                                    onChangeText={setDemandPrice}
                                />
                                <Text style={styles.priceUnitSuffix}>/kg</Text>
                            </View>

                            {/* Mandi Yard */}
                            <Text style={styles.inputFieldLabel}>Delivery Mandi / APMC Yard</Text>
                            <TextInput
                                style={styles.fieldInput}
                                placeholder="e.g. Hubli APMC Yard"
                                value={demandMandi}
                                onChangeText={setDemandMandi}
                            />

                            {/* Delivery & Payment Notes */}
                            <Text style={styles.inputFieldLabel}>Payment & Logistics Terms</Text>
                            <TextInput
                                style={[styles.fieldInput, { height: 70, textAlignVertical: "top" }]}
                                multiline
                                placeholder="e.g. Farm gate pickup available. Spot UPI payment upon electronic weighment."
                                value={demandNotes}
                                onChangeText={setDemandNotes}
                            />

                            {/* Total Purchase Budget */}
                            <View style={styles.totalEstimateCard}>
                                <Text style={styles.estimateLabel}>Total Procurement Value:</Text>
                                <Text style={[styles.estimateAmount, { color: "#2563EB" }]}>
                                    ₹{((parseFloat(demandQuantity) || 0) * (parseFloat(demandPrice) || 0)).toLocaleString("en-IN")}
                                </Text>
                            </View>

                            {/* Submit Button */}
                            <TouchableOpacity
                                style={[styles.submitProduceBtn, { backgroundColor: "#2563EB" }]}
                                onPress={handlePostDemand}
                                disabled={submittingDemand}
                            >
                                {submittingDemand ? (
                                    <ActivityIndicator color="#FFF" />
                                ) : (
                                    <>
                                        <Ionicons name="megaphone" size={20} color="#FFF" />
                                        <Text style={styles.submitProduceBtnText}>
                                            {isKannada ? "ಖರೀದಿ ಬೇಡಿಕೆಯನ್ನು ಪ್ರಕಟಿಸಿ" : "Publish Buy Demand to Farmers"}
                                        </Text>
                                    </>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                )}

                {/* ──────────────────────────────────────────────────────────
                    TAB 3: DEALS & OFFERS (Both Roles)
                ────────────────────────────────────────────────────────── */}
                {activeTab === "deals" && (
                    <View>
                        <View style={styles.dealsHeroCard}>
                            <Ionicons name="hand-right" size={26} color="#16A34A" />
                            <View style={{ flex: 1, marginLeft: 12 }}>
                                <Text style={styles.dealsHeroTitle}>
                                    {gmUser.role === "farmer" ? "Incoming Retailer Bids" : "My Sent Purchase Offers"}
                                </Text>
                                <Text style={styles.dealsHeroSub}>
                                    {isKannada
                                        ? "ನೇರ ಒಪ್ಪಂದಗಳು. ಆಫರ್ ಒಪ್ಪಿಕೊಂಡಾಗ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಸತ್ಯ ಲೆಡ್ಜರ್ ಒಪ್ಪಂದ ಜಾರಿಯಾಗುತ್ತದೆ."
                                        : "Direct trade offers. Accepting an offer locks the deal and generates a verifiable Satya-Ledger contract."}
                                </Text>
                            </View>
                        </View>

                        {bids.length === 0 ? (
                            <View style={styles.emptyBox}>
                                <Ionicons name="file-tray-outline" size={54} color="#94A3B8" />
                                <Text style={styles.emptyTitle}>No Offers Yet</Text>
                                <Text style={styles.emptySub}>
                                    Active price negotiation offers will appear here.
                                </Text>
                            </View>
                        ) : (
                            bids.map((bid) => {
                                const isAccepted = bid.status === "ACCEPTED";
                                return (
                                    <View key={bid.id} style={[styles.bidCard, isAccepted && styles.bidCardAccepted]}>
                                        <View style={styles.bidCardTop}>
                                            <View>
                                                <Text style={styles.bidBuyerName}>{bid.buyer_name}</Text>
                                                <Text style={styles.bidBuyerOrg}>{bid.buyer_org || "Verified APMC Retailer"}</Text>
                                            </View>

                                            <View style={[styles.bidStatusBadge, { backgroundColor: isAccepted ? "#DCFCE7" : "#FEF3C7" }]}>
                                                <Text style={[styles.bidStatusText, { color: isAccepted ? "#15803D" : "#D97706" }]}>
                                                    {bid.status}
                                                </Text>
                                            </View>
                                        </View>

                                        <View style={styles.bidDetailsBox}>
                                            <View style={styles.bidDetailRow}>
                                                <Text style={styles.bidDetailLabel}>Produce:</Text>
                                                <Text style={styles.bidDetailValue}>{bid.crop || "Fresh Produce"} ({bid.grade || "Grade A"})</Text>
                                            </View>
                                            <View style={styles.bidDetailRow}>
                                                <Text style={styles.bidDetailLabel}>Offer Price:</Text>
                                                <Text style={styles.bidPriceHighlight}>
                                                    ₹{bid.offered_price}/kg
                                                    {Boolean(bid.asking_price) ? (
                                                        <Text style={{ fontSize: 12, color: "#64748B", fontWeight: "normal" }}>
                                                            {" "}(Asking: ₹{bid.asking_price})
                                                        </Text>
                                                    ) : null}
                                                </Text>
                                            </View>
                                            <View style={styles.bidDetailRow}>
                                                <Text style={styles.bidDetailLabel}>Requested Quantity:</Text>
                                                <Text style={styles.bidDetailValue}>{bid.requested_quantity} kg</Text>
                                            </View>
                                            <View style={styles.bidDetailRow}>
                                                <Text style={styles.bidDetailLabel}>Total Deal Amount:</Text>
                                                <Text style={styles.bidTotalValue}>
                                                    ₹{(bid.offered_price * bid.requested_quantity).toLocaleString("en-IN")}
                                                </Text>
                                            </View>
                                        </View>

                                        {!isAccepted && gmUser.role === "farmer" ? (
                                            <View style={styles.bidActionRow}>
                                                <TouchableOpacity
                                                    style={styles.bidCallBtn}
                                                    onPress={() => Linking.openURL(`tel:${bid.buyer_phone}`)}
                                                >
                                                    <Ionicons name="call" size={15} color="#16A34A" />
                                                    <Text style={styles.bidCallBtnText}>Call Buyer</Text>
                                                </TouchableOpacity>

                                                <TouchableOpacity
                                                    style={styles.bidAcceptBtn}
                                                    onPress={() => handleAcceptBid(bid)}
                                                >
                                                    <Ionicons name="checkmark-done" size={16} color="#FFF" />
                                                    <Text style={styles.bidAcceptBtnText}>Accept & Lock Deal</Text>
                                                </TouchableOpacity>
                                            </View>
                                        ) : isAccepted ? (
                                            <View style={styles.acceptedBanner}>
                                                <Ionicons name="shield-checkmark" size={18} color="#16A34A" />
                                                <Text style={styles.acceptedBannerText}>
                                                    Deal Locked · Satya-Ledger Contract Active
                                                </Text>
                                            </View>
                                        ) : (
                                            <View style={{ marginTop: 8 }}>
                                                <Text style={{ fontSize: 12, color: "#64748B" }}>
                                                    Awaiting farmer review & acceptance...
                                                </Text>
                                            </View>
                                        )}
                                    </View>
                                );
                            })
                        )}
                    </View>
                )}

                {/* ──────────────────────────────────────────────────────────
                    TAB 4: ORDERS & ESCROW (Both Roles)
                ────────────────────────────────────────────────────────── */}
                {activeTab === "orders" && (
                    <View>
                        <View style={styles.dealsHeroCard}>
                            <Ionicons name="receipt" size={26} color="#0284C7" />
                            <View style={{ flex: 1, marginLeft: 12 }}>
                                <Text style={styles.dealsHeroTitle}>
                                    {isKannada ? "ಕಿಸಾನ್ ಡೈರೆಕ್ಟ್ ಆರ್ಡರ್‌ಗಳು & ಎಸ್ಕ್ರೋ" : "Kisan Direct Orders & Escrow"}
                                </Text>
                                <Text style={styles.dealsHeroSub}>
                                    {isKannada
                                        ? "ರಕ್ಷಿತ ಆರ್ಡರ್‌ಗಳು. ಓಟಿಪಿ ಪರಿಶೀಲನೆಯ ನಂತರ ಎಸ್ಕ್ರೋ ಹಣ ನೇರವಾಗಿ ರೈತರಿಗೆ ಬಿಡುಗಡೆಯಾಗುತ್ತದೆ."
                                        : "Protected orders with live status tracking and OTP delivery release. Funds held safely in escrow."}
                                </Text>
                            </View>
                        </View>

                        {orders.length === 0 ? (
                            <View style={styles.emptyBox}>
                                <Ionicons name="cart-outline" size={54} color="#94A3B8" />
                                <Text style={styles.emptyTitle}>No Orders Found</Text>
                                <Text style={styles.emptySub}>
                                    Direct orders placed for your produce or orders you placed as a buyer will appear here.
                                </Text>
                            </View>
                        ) : (
                            orders.map((ord) => {
                                const isDelivered = ord.order_status === "DELIVERED";
                                return (
                                    <View key={ord.id} style={[styles.bidCard, isDelivered && styles.bidCardAccepted]}>
                                        <View style={styles.bidCardTop}>
                                            <View>
                                                <Text style={styles.bidBuyerName}>Order #{ord.id}</Text>
                                                <Text style={styles.bidBuyerOrg}>Buyer: {ord.customer_name} ({ord.customer_phone})</Text>
                                            </View>
                                            <View style={[styles.bidStatusBadge, { backgroundColor: isDelivered ? "#DCFCE7" : "#FEF3C7" }]}>
                                                <Text style={[styles.bidStatusText, { color: isDelivered ? "#15803D" : "#D97706" }]}>
                                                    {ord.order_status}
                                                </Text>
                                            </View>
                                        </View>

                                        <View style={styles.bidDetailsBox}>
                                            <View style={styles.bidDetailRow}>
                                                <Text style={styles.bidDetailLabel}>Produce:</Text>
                                                <Text style={styles.bidDetailValue}>{ord.vegetable} ({ord.quantity} kg)</Text>
                                            </View>
                                            <View style={styles.bidDetailRow}>
                                                <Text style={styles.bidDetailLabel}>Farmer Payout:</Text>
                                                <Text style={[styles.bidPriceHighlight, { color: "#16A34A" }]}>
                                                    ₹{ord.farmer_net_amount} (100% Crop Value)
                                                </Text>
                                            </View>
                                            <View style={styles.bidDetailRow}>
                                                <Text style={styles.bidDetailLabel}>Total Buyer Amount:</Text>
                                                <Text style={styles.bidTotalValue}>₹{ord.total_amount}</Text>
                                            </View>
                                            <View style={styles.bidDetailRow}>
                                                <Text style={styles.bidDetailLabel}>Delivery Address:</Text>
                                                <Text style={styles.bidDetailValue}>{ord.customer_address}</Text>
                                            </View>
                                        </View>

                                        <View style={styles.orderEscrowBox}>
                                            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                                                <Ionicons name="shield-checkmark" size={16} color="#0284C7" />
                                                <Text style={styles.orderEscrowText}>
                                                    Escrow Status: <Text style={{ fontWeight: "bold" }}>{ord.payment_status}</Text>
                                                </Text>
                                            </View>
                                            <Text style={styles.orderOtpBadge}>Delivery OTP: {ord.delivery_otp || "----"}</Text>
                                        </View>

                                        {ord.order_status === "PENDING" && (
                                            <TouchableOpacity
                                                style={[styles.bidAcceptBtn, { marginTop: 8 }]}
                                                onPress={() => handleUpdateOrderStatus(ord.id, "ACCEPTED")}
                                            >
                                                <Ionicons name="checkmark" size={16} color="#FFF" />
                                                <Text style={styles.bidAcceptBtnText}>Accept Order</Text>
                                            </TouchableOpacity>
                                        )}
                                        {ord.order_status === "ACCEPTED" && (
                                            <TouchableOpacity
                                                style={[styles.bidAcceptBtn, { backgroundColor: "#0284C7", marginTop: 8 }]}
                                                onPress={() => handleUpdateOrderStatus(ord.id, "DISPATCHED")}
                                            >
                                                <Ionicons name="car-outline" size={16} color="#FFF" />
                                                <Text style={styles.bidAcceptBtnText}>Mark Dispatched</Text>
                                            </TouchableOpacity>
                                        )}
                                        {ord.order_status === "DISPATCHED" && (
                                            <TouchableOpacity
                                                style={[styles.bidAcceptBtn, { backgroundColor: "#16A34A", marginTop: 8 }]}
                                                onPress={() => handleUpdateOrderStatus(ord.id, "DELIVERED")}
                                            >
                                                <Ionicons name="checkmark-done" size={16} color="#FFF" />
                                                <Text style={styles.bidAcceptBtnText}>Confirm Delivery & Release Escrow</Text>
                                            </TouchableOpacity>
                                        )}
                                    </View>
                                );
                            })
                        )}
                    </View>
                )}

                <View style={{ height: 60 }} />
            </ScrollView>

            {/* ══════════════════════════════════════════════════════════
                MODAL 1: FARMER MATCH-SELL CONFIRMATION (Instant Satya-Ledger)
            ══════════════════════════════════════════════════════════ */}
            <Modal visible={sellToDemandModalVisible} transparent animationType="slide">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <View>
                                <Text style={styles.modalTitle}>Sell to Retailer Demand</Text>
                                <Text style={styles.modalSubtitle}>Direct Farmer-to-Retailer Match</Text>
                            </View>
                            <TouchableOpacity onPress={() => setSellToDemandModalVisible(false)}>
                                <Ionicons name="close" size={24} color="#64748B" />
                            </TouchableOpacity>
                        </View>

                        {selectedDemandForSell ? (
                            <ScrollView showsVerticalScrollIndicator={false}>
                                <View style={styles.modalLotSummary}>
                                    <Text style={styles.modalCropName}>
                                        {currentCropObj.emoji} {selectedDemandForSell.crop} ({selectedDemandForSell.quantity_needed} {selectedDemandForSell.unit})
                                    </Text>
                                    <Text style={styles.modalFarmerSub}>
                                        Buyer: {selectedDemandForSell.buyer_name} ({selectedDemandForSell.buyer_org || "Verified Retailer"})
                                    </Text>
                                    <Text style={styles.modalAskingRate}>
                                        Agreed Rate: ₹{selectedDemandForSell.target_price}/{selectedDemandForSell.unit} · {selectedDemandForSell.mandi} APMC
                                    </Text>
                                </View>

                                <View style={styles.matchGuaranteeCard}>
                                    <Ionicons name="shield-checkmark" size={22} color="#16A34A" />
                                    <View style={{ flex: 1, marginLeft: 10 }}>
                                        <Text style={styles.matchGuaranteeTitle}>Satya-Ledger Contract Will Be Issued</Text>
                                        <Text style={styles.matchGuaranteeSub}>
                                            0% Middlemen Cut · Direct APMC & Karnataka IT Act Section 65B Compliant Legal Security.
                                        </Text>
                                    </View>
                                </View>

                                <View style={styles.modalTotalBox}>
                                    <Text style={styles.modalTotalLabel}>Total Guaranteed Payout:</Text>
                                    <Text style={styles.modalTotalAmount}>
                                        ₹{(selectedDemandForSell.quantity_needed * selectedDemandForSell.target_price).toLocaleString("en-IN")}
                                    </Text>
                                </View>

                                <TouchableOpacity
                                    style={styles.submitProduceBtn}
                                    onPress={confirmMatchSell}
                                    disabled={matchingDemand}
                                >
                                    {matchingDemand ? (
                                        <ActivityIndicator color="#FFF" />
                                    ) : (
                                        <>
                                            <Ionicons name="checkmark-done-circle" size={20} color="#FFF" />
                                            <Text style={styles.submitProduceBtnText}>
                                                Confirm Sale & Generate Satya-Ledger Contract
                                            </Text>
                                        </>
                                    )}
                                </TouchableOpacity>
                            </ScrollView>
                        ) : null}
                    </View>
                </View>
            </Modal>

            {/* ══════════════════════════════════════════════════════════
                MODAL 2: PLACE BID / MAKE OFFER (Retailer to Farmer)
            ══════════════════════════════════════════════════════════ */}
            <Modal visible={bidModalVisible} transparent animationType="slide">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Make Offer / Place Bid</Text>
                            <TouchableOpacity onPress={() => setBidModalVisible(false)}>
                                <Ionicons name="close" size={24} color="#64748B" />
                            </TouchableOpacity>
                        </View>

                        {selectedListingForBid ? (
                            <ScrollView showsVerticalScrollIndicator={false}>
                                <View style={styles.modalLotSummary}>
                                    <Text style={styles.modalCropName}>
                                        {selectedListingForBid.crop} ({selectedListingForBid.grade})
                                    </Text>
                                    <Text style={styles.modalFarmerSub}>
                                        Farmer: {selectedListingForBid.farmer_name} · {selectedListingForBid.mandi} APMC
                                    </Text>
                                    <Text style={styles.modalAskingRate}>
                                        Asking Rate: ₹{selectedListingForBid.price_per_unit}/{selectedListingForBid.unit}
                                    </Text>
                                </View>

                                <Text style={styles.inputFieldLabel}>Your Offer Price (₹ per {selectedListingForBid.unit})</Text>
                                <TextInput
                                    style={styles.fieldInput}
                                    keyboardType="numeric"
                                    placeholder={`e.g. ${selectedListingForBid.price_per_unit}`}
                                    value={bidOfferPrice}
                                    onChangeText={setBidOfferPrice}
                                />

                                <Text style={styles.inputFieldLabel}>Quantity to Buy ({selectedListingForBid.unit})</Text>
                                <TextInput
                                    style={styles.fieldInput}
                                    keyboardType="numeric"
                                    placeholder={`e.g. ${selectedListingForBid.quantity}`}
                                    value={bidQuantity}
                                    onChangeText={setBidQuantity}
                                />

                                <View style={styles.modalTotalBox}>
                                    <Text style={styles.modalTotalLabel}>Total Offer Value:</Text>
                                    <Text style={styles.modalTotalAmount}>
                                        ₹{((parseFloat(bidOfferPrice) || 0) * (parseFloat(bidQuantity) || 0)).toLocaleString("en-IN")}
                                    </Text>
                                </View>

                                <TouchableOpacity
                                    style={styles.submitBidBtn}
                                    onPress={handleSubmitBid}
                                    disabled={submittingBid}
                                >
                                    {submittingBid ? (
                                        <ActivityIndicator color="#FFF" />
                                    ) : (
                                        <Text style={styles.submitBidBtnText}>Submit Bid Directly to Farmer</Text>
                                    )}
                                </TouchableOpacity>
                            </ScrollView>
                        ) : null}
                    </View>
                </View>
            </Modal>

            {/* ══════════════════════════════════════════════════════════
                MODAL 3: DIRECT BUY / ORDER WITH TRANSPARENT BREAKDOWN
            ══════════════════════════════════════════════════════════ */}
            <Modal visible={orderModalVisible} transparent animationType="slide">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <View>
                                <Text style={styles.modalTitle}>Kisan Direct Purchase</Text>
                                <Text style={styles.modalSubtitle}>Transparent Fee Breakdown (No Hidden Cuts)</Text>
                            </View>
                            <TouchableOpacity onPress={() => setOrderModalVisible(false)}>
                                <Ionicons name="close" size={24} color="#64748B" />
                            </TouchableOpacity>
                        </View>

                        {selectedListingForOrder ? (
                            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 420 }}>
                                <View style={styles.bidTargetSummary}>
                                    <Text style={styles.bidTargetCrop}>{selectedListingForOrder.crop}</Text>
                                    <Text style={styles.bidTargetFarmer}>Farmer: {selectedListingForOrder.farmer_name} • {selectedListingForOrder.mandi}</Text>
                                    <Text style={styles.bidTargetPrice}>Price: ₹{selectedListingForOrder.price_per_unit}/{selectedListingForOrder.unit}</Text>
                                </View>

                                <Text style={styles.inputFieldLabel}>Order Quantity (kg)</Text>
                                <TextInput
                                    style={styles.fieldInput}
                                    keyboardType="numeric"
                                    value={orderQuantity}
                                    onChangeText={(t) => {
                                        setOrderQuantity(t);
                                        const q = parseFloat(t) || 0;
                                        calculateOrderInvoice(selectedListingForOrder.price_per_unit, q);
                                    }}
                                />

                                <Text style={styles.inputFieldLabel}>Delivery Destination</Text>
                                <TextInput
                                    style={styles.fieldInput}
                                    value={orderAddress}
                                    onChangeText={setOrderAddress}
                                    placeholder="Enter shop/delivery address"
                                />

                                {/* Transparent Breakdown Invoice */}
                                {orderEstimate ? (
                                    <View style={styles.transparentInvoiceCard}>
                                        <Text style={styles.invoiceHeaderTitle}>ITEMIZED TRANSPARENT INVOICE:</Text>
                                        <View style={styles.invoiceRow}>
                                            <Text style={styles.invoiceRowLabel}>Crop Base Price ({orderQuantity} kg @ ₹{selectedListingForOrder.price_per_unit}):</Text>
                                            <Text style={styles.invoiceRowVal}>₹{orderEstimate.crop_base_price}</Text>
                                        </View>
                                        <View style={styles.invoiceRow}>
                                            <Text style={styles.invoiceRowLabel}>Standard Transit Share (₹2/kg):</Text>
                                            <Text style={styles.invoiceRowVal}>₹{orderEstimate.transport_fee}</Text>
                                        </View>
                                        <View style={styles.invoiceRow}>
                                            <Text style={styles.invoiceRowLabel}>Handling & Grading (₹0.40/kg):</Text>
                                            <Text style={styles.invoiceRowVal}>₹{orderEstimate.storage_handling_fee}</Text>
                                        </View>
                                        <View style={styles.invoiceRow}>
                                            <Text style={styles.invoiceRowLabel}>Platform / APMC Fee (1.5%):</Text>
                                            <Text style={styles.invoiceRowVal}>₹{orderEstimate.platform_service_fee}</Text>
                                        </View>

                                        <View style={[styles.invoiceRow, styles.invoiceTotalRow]}>
                                            <Text style={styles.invoiceTotalLabel}>Total Buyer Payable:</Text>
                                            <Text style={styles.invoiceTotalVal}>₹{orderEstimate.total_buyer_payable}</Text>
                                        </View>

                                        <View style={styles.farmerNetBox}>
                                            <Ionicons name="checkmark-circle" size={16} color="#16A34A" />
                                            <Text style={styles.farmerNetText}>
                                                Farmer Receives: <Text style={{ fontWeight: "bold" }}>₹{orderEstimate.farmer_net_payout}</Text> (100% of Produce Value)
                                            </Text>
                                        </View>
                                        <Text style={styles.savedNote}>
                                            🌱 Middleman commission saved by trading direct: ₹{orderEstimate.commission_saved_by_farmer}
                                        </Text>
                                    </View>
                                ) : null}

                                <TouchableOpacity
                                    style={[styles.submitBidBtn, { backgroundColor: "#0284C7" }]}
                                    onPress={handlePlaceDirectOrder}
                                    disabled={orderLoading}
                                >
                                    {orderLoading ? (
                                        <ActivityIndicator color="#FFF" />
                                    ) : (
                                        <Text style={styles.submitBidBtnText}>Place Direct Order (Deposit in Escrow)</Text>
                                    )}
                                </TouchableOpacity>
                            </ScrollView>
                        ) : null}
                    </View>
                </View>
            </Modal>

            {/* ══════════════════════════════════════════════════════════
                MODAL 4: SATYA-LEDGER CONTRACT CONFIRMATION
            ══════════════════════════════════════════════════════════ */}
            <Modal visible={!!contractSuccessModal} transparent animationType="fade">
                <View style={styles.modalOverlay}>
                    <View style={styles.contractModalContent}>
                        <View style={styles.contractCheckCircle}>
                            <Ionicons name="checkmark-done" size={40} color="#FFF" />
                        </View>
                        <Text style={styles.contractModalTitle}>
                            {isKannada ? "ಒಪ್ಪಂದ ಯಶಸ್ವಿಯಾಗಿ ರಚನೆಯಾಗಿದೆ!" : "Deal Accepted & Verified!"}
                        </Text>
                        <Text style={styles.contractModalSub}>
                            {isKannada
                                ? "ಸತ್ಯ ಲೆಡ್ಜರ್‌ನಲ್ಲಿ ಕಾನೂನುಬದ್ಧ ಡಿಜಿಟಲ್ ಒಪ್ಪಂದ ದಾಖಲಾಗಿದೆ."
                                : "A legally verifiable contract has been generated on Satya-Ledger."}
                        </Text>

                        {contractSuccessModal ? (
                            <View style={styles.contractDetailBox}>
                                <Text style={styles.contractIdText}>Contract #{contractSuccessModal.contractId}</Text>
                                <View style={styles.contractRow}>
                                    <Text style={styles.contractRowLabel}>Buyer / Retailer:</Text>
                                    <Text style={styles.contractRowVal}>{contractSuccessModal.buyer}</Text>
                                </View>
                                <View style={styles.contractRow}>
                                    <Text style={styles.contractRowLabel}>Crop:</Text>
                                    <Text style={styles.contractRowVal}>{contractSuccessModal.crop}</Text>
                                </View>
                                <View style={styles.contractRow}>
                                    <Text style={styles.contractRowLabel}>Quantity:</Text>
                                    <Text style={styles.contractRowVal}>{contractSuccessModal.quantity} kg</Text>
                                </View>
                                <View style={styles.contractRow}>
                                    <Text style={styles.contractRowLabel}>Agreed Rate:</Text>
                                    <Text style={styles.contractRowVal}>₹{contractSuccessModal.price}/kg</Text>
                                </View>
                                <View style={[styles.contractRow, { borderBottomWidth: 0, marginTop: 4 }]}>
                                    <Text style={[styles.contractRowLabel, { fontWeight: "bold" }]}>Total Payout:</Text>
                                    <Text style={[styles.contractRowVal, { color: "#16A34A", fontWeight: "bold" }]}>
                                        ₹{contractSuccessModal.total}
                                    </Text>
                                </View>
                            </View>
                        ) : null}

                        <TouchableOpacity
                            style={styles.viewLedgerBtn}
                            onPress={() => {
                                setContractSuccessModal(null);
                                router.push("/ledger");
                            }}
                        >
                            <Text style={styles.viewLedgerBtnText}>
                                {isKannada ? "ಸತ್ಯ ಲೆಡ್ಜರ್‌ನಲ್ಲಿ ವೀಕ್ಷಿಸಿ" : "View in Satya-Ledger"}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.closeContractBtn}
                            onPress={() => setContractSuccessModal(null)}
                        >
                            <Text style={styles.closeContractBtnText}>Close</Text>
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
    // Dedicated Role Banner & Switcher
    dashboardRoleBanner: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingVertical: 12,
        marginHorizontal: 14,
        marginTop: 6,
        borderRadius: 14,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 3,
    },
    dashboardRoleLeft: {
        flexDirection: "row",
        alignItems: "center",
        flex: 1,
    },
    dashboardRoleIconBox: {
        width: 38,
        height: 38,
        borderRadius: 10,
        backgroundColor: "#FFFFFF",
        justifyContent: "center",
        alignItems: "center",
    },
    dashboardRoleTitle: {
        fontSize: 14,
        fontWeight: "bold",
        color: "#FFFFFF",
    },
    dashboardRoleSub: {
        fontSize: 12,
        color: "rgba(255, 255, 255, 0.85)",
        marginTop: 1,
    },
    verifiedRoleBadge: {
        backgroundColor: "rgba(255, 255, 255, 0.2)",
        paddingHorizontal: 6,
        paddingVertical: 1,
        borderRadius: 6,
    },
    verifiedRoleBadgeText: {
        fontSize: 9,
        fontWeight: "bold",
        color: "#FFFFFF",
    },
    switchRoleBtn: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "rgba(255, 255, 255, 0.18)",
        borderWidth: 1,
        borderColor: "rgba(255, 255, 255, 0.35)",
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 20,
        gap: 4,
    },
    switchRoleBtnText: {
        fontSize: 11,
        fontWeight: "bold",
        color: "#FFFFFF",
    },

    // Reciprocal Crop Selector Bar
    cropSelectorContainer: {
        backgroundColor: "#FFFFFF",
        marginHorizontal: 14,
        marginTop: 10,
        marginBottom: 8,
        borderRadius: 14,
        paddingVertical: 10,
        borderWidth: 1,
        borderColor: "#E2E8F0",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    cropSelectorHeaderRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 14,
        marginBottom: 8,
    },
    cropSelectorHeading: {
        fontSize: 13,
        fontWeight: "bold",
        color: "#1E293B",
    },
    selectedCropBadge: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 8,
    },
    selectedCropBadgeText: {
        fontSize: 12,
        fontWeight: "bold",
    },
    cropPillScroll: {
        flexDirection: "row",
    },
    cropFilterPill: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F1F5F9",
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 20,
        marginRight: 8,
        borderWidth: 1.5,
        borderColor: "transparent",
        gap: 6,
    },
    cropFilterPillActiveFarmer: {
        backgroundColor: "#DCFCE7",
        borderColor: "#16A34A",
    },
    cropFilterPillActiveRetailer: {
        backgroundColor: "#DBEAFE",
        borderColor: "#2563EB",
    },
    cropFilterEmoji: {
        fontSize: 16,
    },
    cropFilterPillText: {
        fontSize: 12,
        fontWeight: "600",
        color: "#475569",
    },
    cropFilterPillTextActiveFarmer: {
        color: "#15803D",
        fontWeight: "bold",
    },
    cropFilterPillTextActiveRetailer: {
        color: "#1D4ED8",
        fontWeight: "bold",
    },
    cropCheckCircle: {
        width: 16,
        height: 16,
        borderRadius: 8,
        justifyContent: "center",
        alignItems: "center",
        marginLeft: 2,
    },

    // Retailer Tab Active Styles
    navTabActiveRetailer: {
        borderBottomWidth: 3,
        borderBottomColor: "#2563EB",
    },
    navTabTextActiveRetailer: {
        color: "#2563EB",
        fontWeight: "bold",
    },
    mandiPillActiveRetailer: {
        backgroundColor: "#2563EB",
    },
    mandiPillTextActiveRetailer: {
        color: "#FFFFFF",
        fontWeight: "bold",
    },
    cropSelectChipActiveRetailer: {
        backgroundColor: "#DBEAFE",
        borderColor: "#2563EB",
    },
    cropSelectChipTextActiveRetailer: {
        color: "#1D4ED8",
        fontWeight: "bold",
    },

    // Explainer Context Card
    explainerCard: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F0FDF4",
        borderWidth: 1,
        borderColor: "#BBF7D0",
        padding: 12,
        borderRadius: 14,
        marginBottom: 12,
    },
    explainerIconCircle: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: "#DCFCE7",
        justifyContent: "center",
        alignItems: "center",
    },
    explainerTitle: {
        fontSize: 14,
        fontWeight: "bold",
        color: "#166534",
    },
    explainerSub: {
        fontSize: 11,
        color: "#15803D",
        marginTop: 2,
        lineHeight: 16,
    },

    // Demand Cards
    demandCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 14,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: "#E2E8F0",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 6,
        elevation: 2,
    },
    demandCardMatched: {
        borderColor: "#86EFAC",
        backgroundColor: "#F0FDF4",
    },
    demandHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: "#F1F5F9",
    },
    demandBuyerName: {
        fontSize: 15,
        fontWeight: "bold",
        color: "#0F172A",
    },
    demandBuyerOrg: {
        fontSize: 12,
        color: "#64748B",
        marginTop: 1,
    },
    demandPriceBox: {
        alignItems: "flex-end",
        backgroundColor: "#F0FDF4",
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: "#BBF7D0",
    },
    demandTargetLabel: {
        fontSize: 10,
        color: "#15803D",
        fontWeight: "600",
    },
    demandTargetPrice: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#16A34A",
    },
    demandBody: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: "#F1F5F9",
    },
    payoutHighlight: {
        fontSize: 14,
        fontWeight: "bold",
        color: "#15803D",
    },
    demandNotesBox: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F0F9FF",
        padding: 8,
        borderRadius: 8,
        marginTop: 8,
        gap: 6,
    },
    demandNotesText: {
        fontSize: 11,
        color: "#0369A1",
        flex: 1,
        lineHeight: 15,
    },
    demandActionRow: {
        flexDirection: "row",
        justifyContent: "flex-end",
        alignItems: "center",
        marginTop: 12,
        gap: 10,
    },
    callRetailerBtn: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F0FDF4",
        borderWidth: 1,
        borderColor: "#86EFAC",
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 10,
        gap: 6,
    },
    callRetailerBtnText: {
        fontSize: 12,
        fontWeight: "bold",
        color: "#16A34A",
    },
    sellMatchBtn: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#16A34A",
        paddingHorizontal: 16,
        paddingVertical: 9,
        borderRadius: 10,
        gap: 6,
        shadowColor: "#16A34A",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 3,
    },
    sellMatchBtnText: {
        fontSize: 12,
        fontWeight: "bold",
        color: "#FFFFFF",
    },
    matchGuaranteeCard: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F0FDF4",
        borderWidth: 1,
        borderColor: "#86EFAC",
        borderRadius: 10,
        padding: 10,
        marginVertical: 12,
    },
    matchGuaranteeTitle: {
        fontSize: 12,
        fontWeight: "bold",
        color: "#166534",
    },
    matchGuaranteeSub: {
        fontSize: 10,
        color: "#15803D",
        marginTop: 2,
    },
    loginContent: {
        padding: 20,
        paddingTop: Platform.OS === "ios" ? 54 : 36,
        alignItems: "center",
    },
    topNavRow: {
        width: "100%",
        maxWidth: 1100,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 20,
    },
    backPill: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#E2E8F0",
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        gap: 6,
    },
    backPillText: {
        fontSize: 13,
        fontWeight: "600",
        color: "#0F172A",
    },
    webPill: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#DCFCE7",
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        gap: 6,
    },
    webPillText: {
        fontSize: 13,
        fontWeight: "600",
        color: "#16A34A",
    },
    heroBox: {
        width: "100%",
        maxWidth: 800,
        alignItems: "center",
        marginBottom: 24,
    },
    heroIconCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: "#16A34A",
        justifyContent: "center",
        alignItems: "center",
        shadowColor: "#16A34A",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.25,
        shadowRadius: 12,
        elevation: 6,
        marginBottom: 14,
    },
    heroTitle: {
        fontSize: 28,
        fontWeight: "bold",
        color: "#0F172A",
    },
    heroKannada: {
        fontSize: 14,
        fontWeight: "600",
        color: "#16A34A",
        marginTop: 2,
    },
    heroSubtitle: {
        fontSize: 13,
        color: "#64748B",
        textAlign: "center",
        marginTop: 6,
        paddingHorizontal: 20,
        lineHeight: 18,
    },
    featurePillsRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
        justifyContent: "center",
        marginTop: 14,
    },
    featurePill: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
        backgroundColor: "#FFF",
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: "#E2E8F0",
    },
    featurePillText: {
        fontSize: 11,
        fontWeight: "600",
        color: "#334155",
    },
    authCard: {
        width: "100%",
        maxWidth: 580,
        backgroundColor: "#FFF",
        borderRadius: 20,
        padding: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 14,
        elevation: 4,
        borderWidth: 1,
        borderColor: "#E2E8F0",
    },
    authCardTitle: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#0F172A",
    },
    authCardSub: {
        fontSize: 13,
        color: "#64748B",
        marginTop: 4,
        marginBottom: 16,
    },
    ssoBtn: {
        backgroundColor: "#16A34A",
        borderRadius: 14,
        padding: 14,
        shadowColor: "#16A34A",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 3,
    },
    ssoBtnContent: {
        flexDirection: "row",
        alignItems: "center",
    },
    ssoBtnTitle: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#FFF",
    },
    ssoBtnSub: {
        fontSize: 12,
        color: "#DCFCE7",
        marginTop: 2,
    },
    orDivider: {
        flexDirection: "row",
        alignItems: "center",
        marginVertical: 18,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: "#E2E8F0",
    },
    orText: {
        fontSize: 11,
        fontWeight: "bold",
        color: "#94A3B8",
        marginHorizontal: 10,
    },
    roleToggleRow: {
        flexDirection: "row",
        backgroundColor: "#F1F5F9",
        borderRadius: 10,
        padding: 4,
        marginBottom: 14,
        gap: 6,
    },
    roleBtn: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        paddingVertical: 10,
        borderRadius: 8,
    },
    roleBtnActive: {
        backgroundColor: "#FFF",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    roleBtnText: {
        fontSize: 13,
        fontWeight: "600",
        color: "#64748B",
    },
    roleBtnTextActive: {
        color: "#16A34A",
    },
    inputGroup: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F8FAFC",
        borderWidth: 1,
        borderColor: "#E2E8F0",
        borderRadius: 10,
        paddingHorizontal: 12,
        height: 48,
        marginBottom: 10,
    },
    inputIcon: {
        marginRight: 8,
    },
    textInput: {
        flex: 1,
        height: "100%",
        fontSize: 14,
        color: "#0F172A",
    },
    primaryLoginBtn: {
        backgroundColor: "#0F172A",
        borderRadius: 12,
        height: 48,
        justifyContent: "center",
        alignItems: "center",
        marginTop: 6,
    },
    primaryLoginBtnText: {
        color: "#FFF",
        fontSize: 15,
        fontWeight: "bold",
    },
    demoAccountsBox: {
        marginTop: 18,
        paddingTop: 14,
        borderTopWidth: 1,
        borderTopColor: "#F1F5F9",
    },
    demoBoxTitle: {
        fontSize: 12,
        fontWeight: "600",
        color: "#64748B",
        marginBottom: 8,
    },
    demoChipsRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 6,
    },
    demoChip: {
        backgroundColor: "#F0FDF4",
        borderWidth: 1,
        borderColor: "#BBF7D0",
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 12,
    },
    demoChipText: {
        fontSize: 12,
        fontWeight: "600",
        color: "#16A34A",
    },
    webBannerCard: {
        width: "100%",
        maxWidth: 480,
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFF",
        borderWidth: 1,
        borderColor: "#E2E8F0",
        borderRadius: 14,
        padding: 14,
        marginTop: 16,
    },
    webBannerIcon: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: "#DCFCE7",
        justifyContent: "center",
        alignItems: "center",
    },
    webBannerTitle: {
        fontSize: 14,
        fontWeight: "bold",
        color: "#0F172A",
    },
    webBannerSub: {
        fontSize: 11,
        color: "#64748B",
        marginTop: 2,
    },

    // ── AUTHENTICATED HEADER ──
    topHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingTop: Platform.OS === "ios" ? 54 : 36,
        paddingBottom: 12,
        backgroundColor: "#FFF",
        borderBottomWidth: 1,
        borderBottomColor: "#F1F5F9",
    },
    headerLeft: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
    },
    headerBackBtn: {
        padding: 4,
    },
    brandRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
    },
    headerBrandTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#0F172A",
    },
    onlineBadge: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#DCFCE7",
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 10,
        gap: 4,
    },
    onlineDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: "#16A34A",
    },
    onlineText: {
        fontSize: 9,
        fontWeight: "bold",
        color: "#16A34A",
    },
    headerBrandSub: {
        fontSize: 11,
        color: "#64748B",
    },
    headerRightActions: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    headerIconBtn: {
        padding: 8,
        borderRadius: 8,
        backgroundColor: "#F1F5F9",
    },

    // Session Bar
    sessionBar: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        backgroundColor: "#F8FAFC",
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: "#E2E8F0",
    },
    sessionUserLeft: {
        flexDirection: "row",
        alignItems: "center",
    },
    roleAvatar: {
        width: 34,
        height: 34,
        borderRadius: 17,
        justifyContent: "center",
        alignItems: "center",
    },
    sessionUserName: {
        fontSize: 13,
        fontWeight: "bold",
        color: "#0F172A",
    },
    verifiedCheck: {
        flexDirection: "row",
        alignItems: "center",
        gap: 2,
    },
    verifiedText: {
        fontSize: 9,
        fontWeight: "bold",
        color: "#16A34A",
    },
    sessionUserRole: {
        fontSize: 11,
        color: "#64748B",
    },
    sessionStatsRight: {
        alignItems: "flex-end",
    },
    ratingBadge: {
        flexDirection: "row",
        alignItems: "center",
        gap: 3,
    },
    ratingText: {
        fontSize: 12,
        fontWeight: "bold",
        color: "#0F172A",
    },
    dealsText: {
        fontSize: 10,
        color: "#64748B",
    },

    // Tabs
    tabBar: {
        flexDirection: "row",
        backgroundColor: "#FFF",
        borderBottomWidth: 1,
        borderBottomColor: "#E2E8F0",
    },
    navTab: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        paddingVertical: 12,
        borderBottomWidth: 2,
        borderBottomColor: "transparent",
    },
    navTabActive: {
        borderBottomColor: "#16A34A",
    },
    navTabText: {
        fontSize: 12,
        fontWeight: "600",
        color: "#64748B",
    },
    navTabTextActive: {
        color: "#16A34A",
        fontWeight: "bold",
    },
    tabBadgeDot: {
        position: "absolute",
        top: -2,
        right: -4,
        width: 7,
        height: 7,
        borderRadius: 3.5,
        backgroundColor: "#EF4444",
    },

    // Main Scroll
    mainScrollView: {
        flex: 1,
    },
    mainScrollContent: {
        padding: 16,
        maxWidth: 1100,
        alignSelf: "center",
        width: "100%",
    },

    // Search & Filter
    searchBar: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFF",
        borderWidth: 1,
        borderColor: "#E2E8F0",
        borderRadius: 12,
        paddingHorizontal: 12,
        height: 44,
        marginBottom: 10,
        gap: 8,
    },
    searchInput: {
        flex: 1,
        height: "100%",
        fontSize: 13,
        color: "#0F172A",
    },
    pillScrollView: {
        marginBottom: 8,
    },
    mandiPill: {
        backgroundColor: "#FFF",
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        marginRight: 6,
        borderWidth: 1,
        borderColor: "#E2E8F0",
    },
    mandiPillActive: {
        backgroundColor: "#16A34A",
        borderColor: "#16A34A",
    },
    mandiPillText: {
        fontSize: 12,
        color: "#475569",
        fontWeight: "500",
    },
    mandiPillTextActive: {
        color: "#FFF",
        fontWeight: "bold",
    },
    catPill: {
        backgroundColor: "#F1F5F9",
        paddingHorizontal: 12,
        paddingVertical: 5,
        borderRadius: 14,
        marginRight: 6,
    },
    catPillActive: {
        backgroundColor: "#0F172A",
    },
    catPillText: {
        fontSize: 11,
        color: "#475569",
        fontWeight: "500",
    },
    catPillTextActive: {
        color: "#FFF",
        fontWeight: "bold",
    },
    marketSummaryBox: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginVertical: 10,
        paddingHorizontal: 4,
    },
    summaryBoxText: {
        fontSize: 12,
        color: "#64748B",
        flex: 1,
    },
    refreshBtn: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
    },
    refreshBtnText: {
        fontSize: 12,
        fontWeight: "600",
        color: "#16A34A",
    },

    // Produce Cards
    produceCard: {
        backgroundColor: "#FFF",
        borderRadius: 16,
        padding: 14,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: "#E2E8F0",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 6,
        elevation: 2,
    },
    cardHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        borderBottomWidth: 1,
        borderBottomColor: "#F1F5F9",
        paddingBottom: 10,
    },
    cropTitleRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
    },
    cropEmoji: {
        fontSize: 28,
    },
    cropName: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#0F172A",
    },
    locationTagRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 2,
        marginTop: 2,
    },
    locationTagText: {
        fontSize: 11,
        color: "#16A34A",
        fontWeight: "600",
    },
    timeTagText: {
        fontSize: 11,
        color: "#94A3B8",
    },
    gradeBadge: {
        flexDirection: "row",
        alignItems: "center",
        gap: 3,
        backgroundColor: "#DCFCE7",
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 10,
    },
    gradeBadgeText: {
        fontSize: 10,
        fontWeight: "bold",
        color: "#15803D",
    },
    cardBody: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: "#F1F5F9",
    },
    dataColumn: {
        alignItems: "flex-start",
    },
    dataLabel: {
        fontSize: 10,
        color: "#94A3B8",
        fontWeight: "600",
        textTransform: "uppercase",
    },
    dataValue: {
        fontSize: 14,
        fontWeight: "600",
        color: "#0F172A",
        marginTop: 2,
    },
    priceHighlight: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#16A34A",
        marginTop: 1,
    },
    perUnitText: {
        fontSize: 11,
        fontWeight: "normal",
        color: "#64748B",
    },
    sellerRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingTop: 10,
    },
    sellerLeft: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        flex: 1,
    },
    sellerName: {
        fontSize: 12,
        color: "#475569",
        fontWeight: "500",
    },
    cardActionRow: {
        flexDirection: "row",
        gap: 8,
    },
    callFarmerBtn: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        backgroundColor: "#F0FDF4",
        borderWidth: 1,
        borderColor: "#BBF7D0",
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
    },
    callFarmerBtnText: {
        fontSize: 12,
        fontWeight: "600",
        color: "#16A34A",
    },
    bidActionBtn: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        backgroundColor: "#16A34A",
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
    },
    bidActionBtnText: {
        fontSize: 12,
        fontWeight: "bold",
        color: "#FFF",
    },

    // Empty State
    emptyBox: {
        alignItems: "center",
        padding: 40,
        backgroundColor: "#FFF",
        borderRadius: 16,
        borderWidth: 1,
        borderColor: "#E2E8F0",
        marginTop: 20,
    },
    emptyTitle: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#0F172A",
        marginTop: 12,
    },
    emptySub: {
        fontSize: 12,
        color: "#64748B",
        textAlign: "center",
        marginTop: 4,
        lineHeight: 16,
    },
    emptyActionBtn: {
        backgroundColor: "#16A34A",
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 8,
        marginTop: 14,
    },
    emptyActionBtnText: {
        color: "#FFF",
        fontSize: 13,
        fontWeight: "bold",
    },

    // ── SELL PRODUCE FORM ──
    sellContainer: {
        gap: 14,
    },
    sellNoticeCard: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FEF3C7",
        borderWidth: 1,
        borderColor: "#FDE68A",
        borderRadius: 14,
        padding: 14,
    },
    sellNoticeTitle: {
        fontSize: 14,
        fontWeight: "bold",
        color: "#92400E",
    },
    sellNoticeSub: {
        fontSize: 11,
        color: "#B45309",
        marginTop: 2,
        lineHeight: 15,
    },
    sellFormCard: {
        backgroundColor: "#FFF",
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: "#E2E8F0",
    },
    formSectionHeader: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#0F172A",
        marginBottom: 14,
    },
    inputFieldLabel: {
        fontSize: 12,
        fontWeight: "600",
        color: "#475569",
        marginBottom: 6,
        marginTop: 10,
    },
    cropSelectorRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 6,
        marginBottom: 6,
    },
    cropSelectChip: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        backgroundColor: "#F1F5F9",
        borderRadius: 8,
    },
    cropSelectChipActive: {
        backgroundColor: "#16A34A",
    },
    cropSelectChipText: {
        fontSize: 12,
        fontWeight: "600",
        color: "#475569",
    },
    cropSelectChipTextActive: {
        color: "#FFF",
    },
    twoColumnRow: {
        flexDirection: "row",
    },
    fieldInput: {
        backgroundColor: "#F8FAFC",
        borderWidth: 1,
        borderColor: "#E2E8F0",
        borderRadius: 10,
        paddingHorizontal: 12,
        height: 44,
        fontSize: 14,
        color: "#0F172A",
    },
    priceInputBox: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F8FAFC",
        borderWidth: 1,
        borderColor: "#E2E8F0",
        borderRadius: 10,
        paddingHorizontal: 12,
        height: 46,
    },
    rupeePrefix: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#16A34A",
        marginRight: 6,
    },
    priceInputField: {
        flex: 1,
        height: "100%",
        fontSize: 18,
        fontWeight: "bold",
        color: "#0F172A",
    },
    priceUnitSuffix: {
        fontSize: 14,
        color: "#64748B",
    },
    priceHintText: {
        fontSize: 11,
        color: "#059669",
        marginTop: 4,
    },
    gradeSelectRow: {
        gap: 6,
    },
    gradeChip: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: "#E2E8F0",
        backgroundColor: "#F8FAFC",
    },
    gradeChipActive: {
        borderColor: "#16A34A",
        backgroundColor: "#F0FDF4",
    },
    gradeChipText: {
        fontSize: 12,
        color: "#475569",
    },
    gradeChipTextActive: {
        color: "#16A34A",
        fontWeight: "bold",
    },
    totalEstimateCard: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        backgroundColor: "#F0FDF4",
        padding: 12,
        borderRadius: 10,
        marginTop: 16,
        borderWidth: 1,
        borderColor: "#BBF7D0",
    },
    estimateLabel: {
        fontSize: 13,
        fontWeight: "600",
        color: "#166534",
    },
    estimateAmount: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#15803D",
    },
    submitProduceBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        backgroundColor: "#16A34A",
        height: 50,
        borderRadius: 12,
        marginTop: 16,
    },
    submitProduceBtnText: {
        fontSize: 15,
        fontWeight: "bold",
        color: "#FFF",
    },

    // ── DEALS & BIDS TAB ──
    dealsHeroCard: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFF",
        padding: 14,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: "#E2E8F0",
        marginBottom: 14,
    },
    dealsHeroTitle: {
        fontSize: 15,
        fontWeight: "bold",
        color: "#0F172A",
    },
    dealsHeroSub: {
        fontSize: 11,
        color: "#64748B",
        marginTop: 2,
        lineHeight: 15,
    },
    bidCard: {
        backgroundColor: "#FFF",
        borderRadius: 14,
        padding: 14,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: "#E2E8F0",
    },
    bidCardAccepted: {
        borderColor: "#86EFAC",
        backgroundColor: "#F0FDF4",
    },
    bidCardTop: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        borderBottomWidth: 1,
        borderBottomColor: "#F1F5F9",
        paddingBottom: 8,
    },
    bidBuyerName: {
        fontSize: 15,
        fontWeight: "bold",
        color: "#0F172A",
    },
    bidBuyerOrg: {
        fontSize: 11,
        color: "#64748B",
    },
    bidStatusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
    },
    bidStatusText: {
        fontSize: 10,
        fontWeight: "bold",
    },
    bidDetailsBox: {
        paddingVertical: 8,
        gap: 4,
    },
    bidDetailRow: {
        flexDirection: "row",
        justifyContent: "space-between",
    },
    bidDetailLabel: {
        fontSize: 12,
        color: "#64748B",
    },
    bidDetailValue: {
        fontSize: 12,
        fontWeight: "600",
        color: "#0F172A",
    },
    bidPriceHighlight: {
        fontSize: 14,
        fontWeight: "bold",
        color: "#16A34A",
    },
    bidTotalValue: {
        fontSize: 14,
        fontWeight: "bold",
        color: "#0F172A",
    },
    bidActionRow: {
        flexDirection: "row",
        gap: 8,
        marginTop: 10,
        paddingTop: 8,
        borderTopWidth: 1,
        borderTopColor: "#F1F5F9",
    },
    bidCallBtn: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        backgroundColor: "#F0FDF4",
        borderWidth: 1,
        borderColor: "#BBF7D0",
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
    },
    bidCallBtnText: {
        fontSize: 12,
        fontWeight: "600",
        color: "#16A34A",
    },
    bidAcceptBtn: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        backgroundColor: "#16A34A",
        paddingVertical: 8,
        borderRadius: 8,
    },
    bidAcceptBtnText: {
        fontSize: 13,
        fontWeight: "bold",
        color: "#FFF",
    },
    acceptedBanner: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        backgroundColor: "#DCFCE7",
        padding: 8,
        borderRadius: 8,
        marginTop: 8,
    },
    acceptedBannerText: {
        fontSize: 12,
        fontWeight: "bold",
        color: "#15803D",
    },

    // ── PORTAL TAB ──
    portalContainer: {
        gap: 16,
    },
    portalHero: {
        backgroundColor: "#FFF",
        borderRadius: 16,
        padding: 24,
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#E2E8F0",
    },
    portalHeroTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#0F172A",
        marginTop: 12,
    },
    portalHeroSub: {
        fontSize: 12,
        color: "#64748B",
        textAlign: "center",
        marginTop: 4,
        lineHeight: 16,
    },
    urlDisplayBox: {
        backgroundColor: "#F1F5F9",
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
        marginTop: 14,
    },
    urlDisplayText: {
        fontSize: 12,
        color: "#0F172A",
        fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
    },
    launchPortalBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        backgroundColor: "#16A34A",
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 12,
        marginTop: 16,
    },
    launchPortalBtnText: {
        color: "#FFF",
        fontSize: 14,
        fontWeight: "bold",
    },
    portalFeatureCard: {
        backgroundColor: "#FFF",
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: "#E2E8F0",
    },
    portalFeatureHeading: {
        fontSize: 14,
        fontWeight: "bold",
        color: "#0F172A",
        marginBottom: 10,
    },
    capabilityRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        marginBottom: 8,
    },
    capabilityText: {
        fontSize: 12,
        color: "#334155",
    },

    // ── MODAL STYLES ──
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(15, 23, 42, 0.6)",
        justifyContent: "flex-end",
    },
    modalContent: {
        backgroundColor: "#FFF",
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 20,
        maxHeight: "85%",
    },
    modalHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 16,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#0F172A",
    },
    modalSubtitle: {
        fontSize: 12,
        color: "#16A34A",
        fontWeight: "600",
        marginTop: 2,
    },
    modalLotSummary: {
        backgroundColor: "#F8FAFC",
        padding: 12,
        borderRadius: 10,
        marginBottom: 14,
        borderWidth: 1,
        borderColor: "#E2E8F0",
    },
    modalCropName: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#0F172A",
    },
    modalFarmerSub: {
        fontSize: 12,
        color: "#64748B",
        marginTop: 2,
    },
    modalAskingRate: {
        fontSize: 13,
        fontWeight: "600",
        color: "#16A34A",
        marginTop: 4,
    },
    modalTotalBox: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        backgroundColor: "#F0FDF4",
        padding: 12,
        borderRadius: 10,
        marginVertical: 14,
        borderWidth: 1,
        borderColor: "#BBF7D0",
    },
    modalTotalLabel: {
        fontSize: 13,
        fontWeight: "600",
        color: "#166534",
    },
    modalTotalAmount: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#15803D",
    },
    submitBidBtn: {
        backgroundColor: "#16A34A",
        height: 48,
        borderRadius: 12,
        justifyContent: "center",
        alignItems: "center",
        marginTop: 6,
        marginBottom: 20,
    },
    submitBidBtnText: {
        color: "#FFF",
        fontSize: 15,
        fontWeight: "bold",
    },

    // Contract Modal
    contractModalContent: {
        backgroundColor: "#FFF",
        borderRadius: 20,
        padding: 24,
        margin: 20,
        alignItems: "center",
        alignSelf: "center",
        maxWidth: 400,
        width: "100%",
    },
    contractCheckCircle: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: "#16A34A",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 14,
    },
    contractModalTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#0F172A",
    },
    contractModalSub: {
        fontSize: 12,
        color: "#64748B",
        textAlign: "center",
        marginTop: 4,
    },
    contractDetailBox: {
        width: "100%",
        backgroundColor: "#F8FAFC",
        borderRadius: 12,
        padding: 12,
        marginVertical: 16,
        borderWidth: 1,
        borderColor: "#E2E8F0",
    },
    contractIdText: {
        fontSize: 12,
        fontWeight: "bold",
        color: "#2563EB",
        textAlign: "center",
        marginBottom: 8,
    },
    contractRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingVertical: 4,
        borderBottomWidth: 1,
        borderBottomColor: "#F1F5F9",
    },
    contractRowLabel: {
        fontSize: 12,
        color: "#64748B",
    },
    contractRowVal: {
        fontSize: 12,
        fontWeight: "600",
        color: "#0F172A",
    },
    viewLedgerBtn: {
        width: "100%",
        backgroundColor: "#16A34A",
        height: 44,
        borderRadius: 10,
        justifyContent: "center",
        alignItems: "center",
    },
    viewLedgerBtnText: {
        color: "#FFF",
        fontSize: 14,
        fontWeight: "bold",
    },
    closeContractBtn: {
        marginTop: 10,
        padding: 8,
    },
    closeContractBtnText: {
        fontSize: 13,
        color: "#64748B",
        fontWeight: "600",
    },
    bidTargetSummary: {
        backgroundColor: "#F8FAFC",
        borderRadius: 12,
        padding: 12,
        borderWidth: 1,
        borderColor: "#E2E8F0",
        marginBottom: 12,
    },
    bidTargetCrop: {
        fontSize: 15,
        fontWeight: "bold",
        color: "#1E293B",
    },
    bidTargetFarmer: {
        fontSize: 11,
        color: "#64748B",
        marginTop: 2,
    },
    bidTargetPrice: {
        fontSize: 12,
        fontWeight: "600",
        color: "#16A34A",
        marginTop: 4,
    },
    transparentInvoiceCard: {
        backgroundColor: "#F0FDF4",
        borderRadius: 12,
        padding: 12,
        borderWidth: 1,
        borderColor: "#86EFAC",
        marginVertical: 12,
    },
    invoiceHeaderTitle: {
        fontSize: 10,
        fontWeight: "bold",
        color: "#166534",
        marginBottom: 8,
    },
    invoiceRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingVertical: 3,
    },
    invoiceRowLabel: {
        fontSize: 11,
        color: "#334155",
        flex: 1,
        marginRight: 6,
    },
    invoiceRowVal: {
        fontSize: 11,
        fontWeight: "600",
        color: "#1E293B",
    },
    invoiceTotalRow: {
        borderTopWidth: 1,
        borderTopColor: "#86EFAC",
        marginTop: 6,
        paddingTop: 6,
    },
    invoiceTotalLabel: {
        fontSize: 12,
        fontWeight: "bold",
        color: "#1E293B",
    },
    invoiceTotalVal: {
        fontSize: 15,
        fontWeight: "bold",
        color: "#15803D",
    },
    farmerNetBox: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#DCFCE7",
        padding: 8,
        borderRadius: 8,
        marginTop: 8,
        gap: 6,
    },
    farmerNetText: {
        fontSize: 11,
        color: "#166534",
    },
    savedNote: {
        fontSize: 10,
        color: "#059669",
        fontWeight: "600",
        marginTop: 6,
    },
    orderEscrowBox: {
        backgroundColor: "#E0F2FE",
        borderRadius: 8,
        padding: 8,
        marginTop: 8,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    orderEscrowText: {
        fontSize: 11,
        color: "#0369A1",
    },
    orderOtpBadge: {
        fontSize: 11,
        fontWeight: "bold",
        color: "#0284C7",
        backgroundColor: "#FFFFFF",
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
    },
});
