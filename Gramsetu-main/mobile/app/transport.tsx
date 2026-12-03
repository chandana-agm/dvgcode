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
  RefreshControl
} from "react-native";
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useAuth } from "../context/AuthContext";
import { API_URL } from "../config";
import { safeGoBack } from "../utils/safeNavigation";

const DISTRICTS = ["All", "Dharwad", "Hubli", "Belagavi", "Haveri", "Gadag", "Bengaluru", "Mysuru", "Kolar"];

export default function TransportScreen() {
  const router = useRouter();
  const { userProfile } = useAuth();

  // Role Switcher: 'farmer' vs 'driver'
  const [userRole, setUserRole] = useState<"farmer" | "driver">("farmer");

  const [selectedDistrict, setSelectedDistrict] = useState("All");
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Tabs
  // Farmer: 'vehicles' | 'my_bookings' | 'village_pools'
  // Driver: 'active_jobs' | 'fleet_management'
  const [farmerTab, setFarmerTab] = useState<"vehicles" | "my_bookings" | "village_pools">("vehicles");
  const [driverTab, setDriverTab] = useState<"active_jobs" | "fleet_management">("active_jobs");

  // Booking Modal State (Farmer)
  const [bookModalVisible, setBookModalVisible] = useState(false);
  const [targetVehicle, setTargetVehicle] = useState<any | null>(null);
  const [crop, setCrop] = useState("Tomato");
  const [weightTons, setWeightTons] = useState("2.0");
  const [pickupAddr, setPickupAddr] = useState("Varur Farm, Hubli Taluk");
  const [dropAddr, setDropAddr] = useState("Hubli APMC Yard");
  const [distanceKm, setDistanceKm] = useState("25");
  const [includeLabor, setIncludeLabor] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);

  // Farmer's Bookings
  const [myBookings, setMyBookings] = useState<any[]>([]);
  const [tripFilter, setTripFilter] = useState<"ALL" | "ASSIGNED" | "IN_TRANSIT" | "DELIVERED">("ALL");

  // Live GPS Tracking Modal
  const [trackingModalVisible, setTrackingModalVisible] = useState(false);
  const [liveTrackingData, setLiveTrackingData] = useState<any | null>(null);
  const [loadingTracking, setLoadingTracking] = useState(false);

  // Digital Delivery Receipt Modal
  const [receiptModalVisible, setReceiptModalVisible] = useState(false);
  const [receiptData, setReceiptData] = useState<any | null>(null);
  const [loadingReceipt, setLoadingReceipt] = useState(false);

  // Village Load Pooling State
  const [pools, setPools] = useState<any[]>([]);
  const [createPoolModalVisible, setCreatePoolModalVisible] = useState(false);
  const [poolVillage, setPoolVillage] = useState("Varur");
  const [poolMandi, setPoolMandi] = useState("Hubli APMC Yard");
  const [poolDate, setPoolDate] = useState(new Date().toISOString().split("T")[0]);
  const [poolVehType, setPoolVehType] = useState("Tata Ace (1.5T)");
  const [creatingPool, setCreatingPool] = useState(false);

  // Driver Console Modals & States
  const [driverBookings, setDriverBookings] = useState<any[]>([]);
  const [otpVerifyModalVisible, setOtpVerifyModalVisible] = useState(false);
  const [otpTargetBookingId, setOtpTargetBookingId] = useState("");
  const [otpType, setOtpType] = useState<"pickup" | "delivery">("pickup");
  const [otpCodeInput, setOtpCodeInput] = useState("");
  const [verifyingOtp, setVerifyingOtp] = useState(false);

  // Driver: Delivery Proof Modal
  const [proofModalVisible, setProofModalVisible] = useState(false);
  const [proofBookingId, setProofBookingId] = useState("");
  const [proofWeightTons, setProofWeightTons] = useState("2.0");
  const [weighbridgeSlip, setWeighbridgeSlip] = useState("WB-KA-2026-991");
  const [receiverName, setReceiverName] = useState("Suresh Mandi Agent");
  const [receiverPhone, setReceiverPhone] = useState("9880123456");
  const [submittingProof, setSubmittingProof] = useState(false);

  // Driver: Register Vehicle Modal
  const [registerVehModalVisible, setRegisterVehModalVisible] = useState(false);
  const [newVehNumber, setNewVehNumber] = useState("");
  const [newVehType, setNewVehType] = useState("Tata Ace (1.5T)");
  const [newVehCapTons, setNewVehCapTons] = useState("1.5");
  const [newVehBaseFare, setNewVehBaseFare] = useState("350");
  const [newVehKmRate, setNewVehKmRate] = useState("18");
  const [registeringVehicle, setRegisteringVehicle] = useState(false);

  useEffect(() => {
    fetchVehicles(selectedDistrict);
    fetchMyBookings();
    fetchPools();
  }, [selectedDistrict]);

  useEffect(() => {
    if (userRole === "driver") {
      fetchDriverJobs();
    }
  }, [userRole]);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([
      fetchVehicles(selectedDistrict),
      fetchMyBookings(),
      fetchPools(),
      userRole === "driver" ? fetchDriverJobs() : Promise.resolve()
    ]);
    setRefreshing(false);
  };

  const fetchVehicles = async (dist: string) => {
    setLoading(true);
    try {
      const url = dist === "All" ? `${API_URL}/transport/vehicles` : `${API_URL}/transport/vehicles?district=${dist}`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.status === "success") {
        setVehicles(data.vehicles || []);
      }
    } catch (e) {
      console.warn("Transport fetch error:", e);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyBookings = async () => {
    try {
      const phone = userProfile?.phone || "9876543210";
      const res = await fetch(`${API_URL}/transport/bookings?farmer_phone=${phone}`);
      const data = await res.json();
      if (data.status === "success") {
        setMyBookings(data.bookings || []);
      }
    } catch (e) {
      console.warn("Fetch bookings error:", e);
    }
  };

  const fetchDriverJobs = async () => {
    try {
      const res = await fetch(`${API_URL}/transport/bookings`);
      const data = await res.json();
      if (data.status === "success") {
        setDriverBookings(data.bookings || []);
      }
    } catch (e) {
      console.warn("Fetch driver jobs error:", e);
    }
  };

  const fetchPools = async () => {
    try {
      const res = await fetch(`${API_URL}/transport/pools`);
      const data = await res.json();
      if (data.status === "success") {
        setPools(data.pools || []);
      }
    } catch (e) {
      console.warn("Fetch pools error:", e);
    }
  };

  // Farmer: Booking calculation
  const openBookModal = (veh: any) => {
    setTargetVehicle(veh);
    setBookModalVisible(true);
  };

  const calculateEstimate = () => {
    if (!targetVehicle) return { base: 0, distance: 0, labor: 0, total: 0 };
    const dist = parseFloat(distanceKm) || 0;
    const base = parseFloat(targetVehicle.base_fare || 350);
    const kmRate = parseFloat(targetVehicle.per_km_rate || 18);
    const distanceFare = dist * kmRate;
    const labor = includeLabor ? (parseFloat(targetVehicle.loading_charge || 150)) : 0;
    return {
      base: Math.round(base),
      distance: Math.round(distanceFare),
      labor: Math.round(labor),
      total: Math.round(base + distanceFare + labor)
    };
  };

  const handleConfirmBooking = async () => {
    if (!targetVehicle) return;
    const wt = parseFloat(weightTons);
    const dist = parseFloat(distanceKm);

    if (!wt || wt <= 0) {
      Alert.alert("Invalid Weight", "Please enter valid produce weight in Tons.");
      return;
    }
    if (!dist || dist <= 0) {
      Alert.alert("Invalid Distance", "Please enter estimated transit distance (km).");
      return;
    }

    setBookingLoading(true);
    try {
      const payload = {
        vehicle_id: targetVehicle.id,
        farmer_name: userProfile?.name || "Ramesh Patil",
        farmer_phone: userProfile?.phone || "9876543210",
        crop: crop,
        weight_tons: wt,
        pickup_address: pickupAddr,
        drop_address: dropAddr,
        distance_km: dist,
        scheduled_date: new Date().toISOString().split("T")[0],
        special_instructions: includeLabor ? "Labor loading requested" : "Self-loading"
      };

      const res = await fetch(`${API_URL}/transport/book`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (data.status === "success") {
        Alert.alert(
          "Vehicle Confirmed! 🚛",
          `Booking ID: ${data.booking_id}\nDriver: ${data.driver_name} (${data.driver_phone})\nVehicle: ${data.vehicle_number} (${data.vehicle_type})\n\nPickup OTP: ${data.pickup_otp}\nDelivery OTP: ${data.delivery_otp}\n\n${data.otp_security_explanation}`
        );
        setBookModalVisible(false);
        fetchVehicles(selectedDistrict);
        fetchMyBookings();
      } else {
        throw new Error(data.detail || data.message || "Booking failed");
      }
    } catch (e: any) {
      Alert.alert("Booking Error", e.message || "Could not book transport.");
    } finally {
      setBookingLoading(false);
    }
  };

  // Farmer: Live GPS Tracking
  const handleOpenLiveTracking = async (bookingId: string) => {
    setLoadingTracking(true);
    setTrackingModalVisible(true);
    try {
      const res = await fetch(`${API_URL}/transport/trips/${bookingId}/live`);
      const data = await res.json();
      if (data.status === "success") {
        setLiveTrackingData(data);
      } else {
        throw new Error(data.detail || "Tracking unavailable");
      }
    } catch (e: any) {
      Alert.alert("Tracking Error", e.message);
    } finally {
      setLoadingTracking(false);
    }
  };

  // Farmer: View Delivery Receipt
  const handleOpenReceipt = async (bookingId: string) => {
    setLoadingReceipt(true);
    setReceiptModalVisible(true);
    try {
      const res = await fetch(`${API_URL}/transport/trips/${bookingId}/receipt`);
      const data = await res.json();
      if (data.status === "success") {
        setReceiptData(data);
      } else {
        throw new Error(data.detail || "Receipt unavailable");
      }
    } catch (e: any) {
      Alert.alert("Receipt Error", e.message);
    } finally {
      setLoadingReceipt(false);
    }
  };

  // Farmer: Create Village Pool
  const handleCreatePool = async () => {
    setCreatingPool(true);
    try {
      const res = await fetch(`${API_URL}/transport/pools/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          creator_name: userProfile?.name || "Ramesh Patil",
          creator_phone: userProfile?.phone || "9876543210",
          village: poolVillage,
          destination_mandi: poolMandi,
          scheduled_date: poolDate,
          vehicle_type: poolVehType
        })
      });
      const data = await res.json();
      if (data.status === "success") {
        Alert.alert("Village Pool Created! 🤝", `Pool ID: ${data.pool_id}. Other farmers can now join to share vehicle fare.`);
        setCreatePoolModalVisible(false);
        fetchPools();
      } else {
        throw new Error(data.detail || "Pool creation failed");
      }
    } catch (e: any) {
      Alert.alert("Pool Error", e.message);
    } finally {
      setCreatingPool(false);
    }
  };

  // Driver: Step status transition
  const handleDriverUpdateStatus = async (bookingId: string, targetStatus: string) => {
    try {
      const res = await fetch(`${API_URL}/transport/bookings/${bookingId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: targetStatus, latitude: 15.3647, longitude: 75.1240 })
      });
      const data = await res.json();
      if (data.status === "success") {
        Alert.alert("Status Updated", `Trip is now ${targetStatus}.`);
        fetchDriverJobs();
        fetchMyBookings();
      }
    } catch (e: any) {
      Alert.alert("Update Error", e.message);
    }
  };

  // Driver: Transmit live GPS ping simulation
  const handleTransmitGpsPing = async (bookingId: string) => {
    try {
      const lat = 15.3800 + (Math.random() * 0.05);
      const lon = 75.1100 + (Math.random() * 0.05);
      const speed = Math.round(35 + Math.random() * 20);

      const res = await fetch(`${API_URL}/transport/trips/${bookingId}/location`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          latitude: lat,
          longitude: lon,
          speed_kmh: speed,
          milestone: "Cruising on National Highway 48"
        })
      });
      const data = await res.json();
      if (data.status === "success") {
        Alert.alert("GPS Ping Transmitted! 📡", `Lat: ${lat.toFixed(4)}, Lon: ${lon.toFixed(4)}, Speed: ${speed} km/h.`);
      }
    } catch (e: any) {
      Alert.alert("Telemetry Error", e.message);
    }
  };

  // Driver: Verify OTP
  const openOtpModal = (bookingId: string, type: "pickup" | "delivery") => {
    setOtpTargetBookingId(bookingId);
    setOtpType(type);
    setOtpCodeInput("");
    setOtpVerifyModalVisible(true);
  };

  const handleVerifyOtp = async () => {
    if (!otpCodeInput.trim() || otpCodeInput.length < 6) {
      Alert.alert("Invalid Code", "Please enter 6-digit OTP provided by farmer / mandi agent.");
      return;
    }
    setVerifyingOtp(true);
    try {
      const res = await fetch(`${API_URL}/transport/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          booking_id: otpTargetBookingId,
          otp_type: otpType,
          otp_code: otpCodeInput.trim()
        })
      });
      const data = await res.json();
      if (data.status === "success") {
        Alert.alert("OTP Verified! 🔐", data.message);
        setOtpVerifyModalVisible(false);
        fetchDriverJobs();
        fetchMyBookings();
      } else {
        throw new Error(data.detail || "Invalid OTP code.");
      }
    } catch (e: any) {
      Alert.alert("Verification Failed", e.message);
    } finally {
      setVerifyingOtp(false);
    }
  };

  // Driver: Submit Delivery Proof
  const openProofModal = (booking: any) => {
    setProofBookingId(booking.id);
    setProofWeightTons(String(booking.weight_tons));
    setProofModalVisible(true);
  };

  const handleSubmitProof = async () => {
    setSubmittingProof(true);
    try {
      const res = await fetch(`${API_URL}/transport/trips/${proofBookingId}/delivery-proof`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          actual_weight_tons: parseFloat(proofWeightTons) || 2.0,
          weighbridge_slip_number: weighbridgeSlip,
          receiver_name: receiverName,
          receiver_phone: receiverPhone,
          discrepancy_notes: "Weighbridge certified. Produce unloaded at APMC shed."
        })
      });
      const data = await res.json();
      if (data.status === "success") {
        Alert.alert("Delivery Verified! 🏆", `Trip completed. Tamper-evident seal generated: ${data.tamper_seal_hash?.slice(0, 10)}...`);
        setProofModalVisible(false);
        fetchDriverJobs();
        fetchMyBookings();
      } else {
        throw new Error(data.detail || "Submission failed");
      }
    } catch (e: any) {
      Alert.alert("Submission Error", e.message);
    } finally {
      setSubmittingProof(false);
    }
  };

  // Driver: Register Vehicle
  const handleRegisterVehicle = async () => {
    if (!newVehNumber.trim()) {
      Alert.alert("Missing RC", "Please enter vehicle registration number.");
      return;
    }
    setRegisteringVehicle(true);
    try {
      const res = await fetch(`${API_URL}/transport/vehicles/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vehicle_number: newVehNumber.trim().toUpperCase(),
          vehicle_type: newVehType,
          carrying_capacity_tons: parseFloat(newVehCapTons) || 1.5,
          base_fare: parseFloat(newVehBaseFare) || 350,
          per_km_rate: parseFloat(newVehKmRate) || 18,
          provider_name: userProfile?.name || "Somesh Logistics",
          phone: userProfile?.phone || "9880199887",
          service_districts: "Dharwad, Hubli, Belagavi, Haveri"
        })
      });
      const data = await res.json();
      if (data.status === "success") {
        Alert.alert("Vehicle Registered! 🚛", "Transit vehicle registered and pending verification.");
        setRegisterVehModalVisible(false);
        setNewVehNumber("");
        fetchVehicles(selectedDistrict);
      } else {
        throw new Error(data.detail || "Registration failed");
      }
    } catch (e: any) {
      Alert.alert("Registration Error", e.message);
    } finally {
      setRegisteringVehicle(false);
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
            <Ionicons name="arrow-back" size={26} color="#1E293B" />
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <Text style={styles.headerTitle}>Transport Connect</Text>
            <Text style={styles.headerSubtitle}>Verified Goods Transit (ಕಿಸಾನ್ ಸಾಗಣೆ)</Text>
          </View>
          <View style={styles.truckBadge}>
            <MaterialCommunityIcons name="truck-fast" size={20} color="#16A34A" />
          </View>
        </View>

        {/* Role Switcher */}
        <View style={styles.roleSwitcherRow}>
          <TouchableOpacity
            style={[styles.roleBtn, userRole === "farmer" && styles.roleBtnActive]}
            onPress={() => setUserRole("farmer")}
          >
            <Text style={[styles.roleBtnText, userRole === "farmer" && styles.roleBtnTextActive]}>
              👨‍🌾 Farmer View
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.roleBtn, userRole === "driver" && styles.roleBtnActive]}
            onPress={() => setUserRole("driver")}
          >
            <Text style={[styles.roleBtnText, userRole === "driver" && styles.roleBtnTextActive]}>
              🚛 Driver / Fleet Console
            </Text>
          </TouchableOpacity>
        </View>

        {/* Tab Row */}
        {userRole === "farmer" ? (
          <View style={styles.tabRow}>
            <TouchableOpacity
              style={[styles.tabBtn, farmerTab === "vehicles" && styles.tabBtnActive]}
              onPress={() => setFarmerTab("vehicles")}
            >
              <Text style={[styles.tabBtnText, farmerTab === "vehicles" && styles.tabBtnTextActive]}>
                Available Trucks ({vehicles.length})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tabBtn, farmerTab === "my_bookings" && styles.tabBtnActive]}
              onPress={() => setFarmerTab("my_bookings")}
            >
              <Text style={[styles.tabBtnText, farmerTab === "my_bookings" && styles.tabBtnTextActive]}>
                My Transit Trips ({myBookings.length})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tabBtn, farmerTab === "village_pools" && styles.tabBtnActive]}
              onPress={() => setFarmerTab("village_pools")}
            >
              <Text style={[styles.tabBtnText, farmerTab === "village_pools" && styles.tabBtnTextActive]}>
                Village Pooling ({pools.length})
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.tabRow}>
            <TouchableOpacity
              style={[styles.tabBtn, driverTab === "active_jobs" && styles.tabBtnActive]}
              onPress={() => setDriverTab("active_jobs")}
            >
              <Text style={[styles.tabBtnText, driverTab === "active_jobs" && styles.tabBtnTextActive]}>
                Active Transit Jobs ({driverBookings.filter(b => b.status !== "CANCELLED").length})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tabBtn, driverTab === "fleet_management" && styles.tabBtnActive]}
              onPress={() => setDriverTab("fleet_management")}
            >
              <Text style={[styles.tabBtnText, driverTab === "fleet_management" && styles.tabBtnTextActive]}>
                Fleet & Vehicles ({vehicles.length})
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* FARMER: TAB 1 - AVAILABLE VEHICLES */}
        {userRole === "farmer" && farmerTab === "vehicles" && (
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          >
            <Text style={styles.filterTitle}>Select Karnataka District:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pillsScroll}>
              {DISTRICTS.map((dist, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={[styles.districtPill, selectedDistrict === dist && styles.districtPillActive]}
                  onPress={() => setSelectedDistrict(dist)}
                >
                  <Text style={[styles.districtPillText, selectedDistrict === dist && styles.districtPillTextActive]}>
                    {dist}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {loading ? (
              <View style={styles.loaderBox}>
                <ActivityIndicator size="large" color="#16A34A" />
                <Text style={styles.loaderText}>Finding available transport vehicles...</Text>
              </View>
            ) : vehicles.length === 0 ? (
              <View style={styles.emptyBox}>
                <MaterialCommunityIcons name="truck" size={48} color="#CBD5E1" />
                <Text style={styles.emptyText}>No transit vehicles listed in this district.</Text>
              </View>
            ) : (
              vehicles.map((veh, idx) => (
                <View key={veh.id || idx} style={styles.vehicleCard}>
                  <View style={styles.vehCardTop}>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                        <Text style={styles.vehType}>{veh.vehicle_type}</Text>
                        <Text style={styles.vehPlate}>{veh.vehicle_number}</Text>
                        {veh.is_verified === 1 && (
                          <View style={styles.verifiedBadge}>
                            <Ionicons name="shield-checkmark" size={10} color="#16A34A" />
                            <Text style={styles.verifiedBadgeText}>VERIFIED</Text>
                          </View>
                        )}
                      </View>
                      <Text style={styles.vehProvider}>{veh.provider_name}</Text>
                      <Text style={styles.vehCorridor}>
                        🛣️ Routes: {veh.service_districts || "Karnataka APMC Corridors"}
                      </Text>
                    </View>
                    <View style={styles.ratingBox}>
                      <Ionicons name="star" size={14} color="#EAB308" />
                      <Text style={styles.ratingText}>{veh.rating || 4.9}</Text>
                    </View>
                  </View>

                  <View style={styles.specsRow}>
                    <View style={styles.specItem}>
                      <Text style={styles.specLabel}>Capacity</Text>
                      <Text style={styles.specValue}>{veh.carrying_capacity_tons} MT</Text>
                    </View>
                    <View style={styles.specItem}>
                      <Text style={styles.specLabel}>Base Fare</Text>
                      <Text style={styles.specValue}>₹{veh.base_fare}</Text>
                    </View>
                    <View style={styles.specItem}>
                      <Text style={styles.specLabel}>Per Km Rate</Text>
                      <Text style={styles.specValue}>₹{veh.per_km_rate}/km</Text>
                    </View>
                  </View>

                  <View style={styles.vehActionsRow}>
                    <View style={styles.contactInfo}>
                      <Ionicons name="call-outline" size={14} color="#64748B" />
                      <Text style={styles.contactText}>📞 {veh.phone}</Text>
                    </View>
                    <TouchableOpacity style={styles.bookBtn} onPress={() => openBookModal(veh)}>
                      <Text style={styles.bookBtnText}>Book Transit</Text>
                      <Ionicons name="arrow-forward" size={14} color="#FFFFFF" />
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </ScrollView>
        )}

        {/* FARMER: TAB 2 - MY TRANSIT TRIPS */}
        {userRole === "farmer" && farmerTab === "my_bookings" && (
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          >
            {/* Filter Pills */}
            <View style={styles.filterRow}>
              {(["ALL", "ASSIGNED", "IN_TRANSIT", "DELIVERED"] as const).map((f) => (
                <TouchableOpacity
                  key={f}
                  style={[styles.filterChip, tripFilter === f && styles.filterChipActive]}
                  onPress={() => setTripFilter(f)}
                >
                  <Text style={[styles.filterChipText, tripFilter === f && styles.filterChipTextActive]}>
                    {f}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {myBookings.filter(b => tripFilter === "ALL" || b.status === tripFilter).length === 0 ? (
              <View style={styles.emptyBox}>
                <MaterialCommunityIcons name="folder-open-outline" size={48} color="#CBD5E1" />
                <Text style={styles.emptyText}>No transport bookings match this filter.</Text>
              </View>
            ) : (
              myBookings
                .filter(b => tripFilter === "ALL" || b.status === tripFilter)
                .map((b, idx) => (
                  <View key={b.id || idx} style={styles.bookingCard}>
                    <View style={styles.bookingCardTop}>
                      <View>
                        <Text style={styles.bookingVehicle}>{b.vehicle_type} ({b.vehicle_number || "KA-25-TR-4412"})</Text>
                        <Text style={styles.bookingId}>Booking ID: {b.id}</Text>
                        <Text style={styles.bookingDriverText}>Driver: {b.driver_name || "Somesh Gowda"} • 📞 {b.driver_phone || "9880199887"}</Text>
                      </View>
                      <View style={[
                        styles.statusPill,
                        b.status === "DELIVERED" ? styles.statusDelivered :
                        b.status === "IN_TRANSIT" ? styles.statusInTransit : styles.statusTransit
                      ]}>
                        <Text style={styles.statusPillText}>{b.status}</Text>
                      </View>
                    </View>

                    <View style={styles.bookingRouteBox}>
                      <Text style={styles.routeFrom}>📍 Pickup: {b.pickup_address || b.pickup_location}</Text>
                      <Text style={styles.routeTo}>🏛️ Mandi: {b.drop_address || b.delivery_location} ({b.distance_km || b.estimated_distance_km} km)</Text>
                    </View>

                    <View style={styles.bookingFareRow}>
                      <Text style={styles.bookingProduce}>Cargo: {b.crop} ({b.weight_tons} MT)</Text>
                      <Text style={styles.bookingFare}>Fare: ₹{b.estimated_fare || b.total_fare}</Text>
                    </View>

                    {/* Anti-Theft OTP Box */}
                    {b.status !== "CANCELLED" && (
                      <View style={styles.otpSecurityBox}>
                        <View style={styles.otpHeaderRow}>
                          <Ionicons name="shield-checkmark" size={14} color="#16A34A" />
                          <Text style={styles.otpHeaderTitle}>ANTI-THEFT TRANSIT VERIFICATION OTPS:</Text>
                        </View>
                        <View style={styles.otpCodesRow}>
                          <View style={styles.otpItem}>
                            <Text style={styles.otpItemLabel}>1. PICKUP OTP</Text>
                            <Text style={styles.otpItemCode}>{b.pickup_otp || "------"}</Text>
                            <Text style={styles.otpItemHint}>Give to driver at loading</Text>
                          </View>
                          <View style={styles.otpItem}>
                            <Text style={styles.otpItemLabel}>2. DELIVERY OTP</Text>
                            <Text style={styles.otpItemCode}>{b.delivery_otp || "------"}</Text>
                            <Text style={styles.otpItemHint}>Give at APMC yard upon arrival</Text>
                          </View>
                        </View>
                      </View>
                    )}

                    {/* Real-time Tracking & Delivery Receipt Buttons */}
                    <View style={styles.tripActionsRow}>
                      <TouchableOpacity
                        style={styles.liveTrackingBtn}
                        onPress={() => handleOpenLiveTracking(b.id)}
                      >
                        <Ionicons name="navigate-circle" size={16} color="#0284C7" />
                        <Text style={styles.liveTrackingBtnText}>Track Live GPS & ETA</Text>
                      </TouchableOpacity>

                      {b.status === "DELIVERED" && (
                        <TouchableOpacity
                          style={styles.receiptBtn}
                          onPress={() => handleOpenReceipt(b.id)}
                        >
                          <Ionicons name="document-text" size={16} color="#16A34A" />
                          <Text style={styles.receiptBtnText}>View Delivery Receipt</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>
                ))
            )}
          </ScrollView>
        )}

        {/* FARMER: TAB 3 - VILLAGE LOAD POOLING */}
        {userRole === "farmer" && farmerTab === "village_pools" && (
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          >
            {/* Create Pool Banner */}
            <View style={styles.poolBannerCard}>
              <View style={{ flex: 1 }}>
                <Text style={styles.poolBannerTitle}>🤝 Village Transport Pooling</Text>
                <Text style={styles.poolBannerSub}>
                  Share a single mini-truck with neighboring farmers and cut your transport expenses by up to 60%!
                </Text>
              </View>
              <TouchableOpacity style={styles.createPoolBtn} onPress={() => setCreatePoolModalVisible(true)}>
                <Ionicons name="add-circle" size={16} color="#FFFFFF" />
                <Text style={styles.createPoolBtnText}>Start New Pool</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.filterTitle}>Active Shared Transit Pools:</Text>
            {pools.length === 0 ? (
              <View style={styles.emptyBox}>
                <MaterialCommunityIcons name="transit-connection-variant" size={48} color="#CBD5E1" />
                <Text style={styles.emptyText}>No active pools right now. Tap Start New Pool to aggregate.</Text>
              </View>
            ) : (
              pools.map((p, idx) => (
                <View key={p.id || idx} style={styles.poolCard}>
                  <View style={styles.poolCardHeader}>
                    <View>
                      <Text style={styles.poolRoute}>{p.village} ➔ {p.destination_mandi}</Text>
                      <Text style={styles.poolDate}>Scheduled: {p.scheduled_date} • {p.vehicle_type}</Text>
                    </View>
                    <View style={styles.poolStatusBadge}>
                      <Text style={styles.poolStatusText}>{p.status}</Text>
                    </View>
                  </View>

                  {/* Capacity Bar */}
                  <View style={styles.capacityBarSection}>
                    <View style={styles.capacityTextRow}>
                      <Text style={styles.capacityLabel}>Truck Load Share:</Text>
                      <Text style={styles.capacityValHighlight}>
                        {p.current_weight_kg} kg / {p.max_capacity_kg} kg ({p.utilization_percent || 0}% full)
                      </Text>
                    </View>
                    <View style={styles.progressBarTrack}>
                      <View style={[styles.progressBarFill, { width: `${p.utilization_percent || 10}%`, backgroundColor: "#16A34A" }]} />
                    </View>
                    <Text style={styles.utilizationText}>
                      {p.available_space_kg} kg remaining space • {p.member_count} farmers participating
                    </Text>
                  </View>

                  <View style={styles.poolFareRow}>
                    <Text style={styles.totalFareLabel}>Total Vehicle Fare: ₹{p.total_fare}</Text>
                    <Text style={styles.proportionalSavings}>
                      Proportional Cost: ₹{Math.round(p.total_fare / (p.member_count || 1))} / farmer avg
                    </Text>
                  </View>
                </View>
              ))
            )}
          </ScrollView>
        )}

        {/* DRIVER: TAB 1 - ACTIVE TRANSIT JOBS */}
        {userRole === "driver" && driverTab === "active_jobs" && (
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          >
            {driverBookings.length === 0 ? (
              <View style={styles.emptyBox}>
                <MaterialCommunityIcons name="steering" size={48} color="#CBD5E1" />
                <Text style={styles.emptyText}>No assigned trips right now.</Text>
              </View>
            ) : (
              driverBookings.map((b, idx) => (
                <View key={b.id || idx} style={styles.driverJobCard}>
                  <View style={styles.bookingCardTop}>
                    <View>
                      <Text style={styles.bookingVehicle}>{b.crop} ({b.weight_tons} MT)</Text>
                      <Text style={styles.bookingDriverText}>Farmer: {b.farmer_name} • 📞 {b.farmer_phone}</Text>
                      <Text style={styles.bookingId}>Trip ID: {b.id}</Text>
                    </View>
                    <View style={styles.statusPillActive}>
                      <Text style={styles.statusPillActiveText}>{b.status}</Text>
                    </View>
                  </View>

                  <Text style={styles.routeFrom}>📍 From: {b.pickup_location}</Text>
                  <Text style={styles.routeTo}>🏛️ To: {b.delivery_location}</Text>

                  {/* Driver Workflow Action Buttons */}
                  <View style={styles.driverActionsGrid}>
                    {/* OTP verification buttons */}
                    {b.status === "ASSIGNED" || b.status === "ARRIVED_AT_FARM" ? (
                      <TouchableOpacity
                        style={styles.driverActionPill}
                        onPress={() => openOtpModal(b.id, "pickup")}
                      >
                        <Ionicons name="key" size={14} color="#FFFFFF" />
                        <Text style={styles.driverActionPillText}>Verify Farmer Pickup OTP</Text>
                      </TouchableOpacity>
                    ) : null}

                    {b.status === "IN_TRANSIT" || b.status === "ARRIVED_AT_DESTINATION" ? (
                      <TouchableOpacity
                        style={[styles.driverActionPill, { backgroundColor: "#0284C7" }]}
                        onPress={() => openOtpModal(b.id, "delivery")}
                      >
                        <Ionicons name="shield-checkmark" size={14} color="#FFFFFF" />
                        <Text style={styles.driverActionPillText}>Verify Mandi Delivery OTP</Text>
                      </TouchableOpacity>
                    ) : null}

                    {/* GPS Ping simulation */}
                    {b.status === "IN_TRANSIT" && (
                      <TouchableOpacity
                        style={[styles.driverActionPill, { backgroundColor: "#D97706" }]}
                        onPress={() => handleTransmitGpsPing(b.id)}
                      >
                        <Ionicons name="radio" size={14} color="#FFFFFF" />
                        <Text style={styles.driverActionPillText}>Send Live GPS Ping</Text>
                      </TouchableOpacity>
                    )}

                    {/* Submit delivery proof */}
                    {b.status === "IN_TRANSIT" || b.status === "ARRIVED_AT_DESTINATION" ? (
                      <TouchableOpacity
                        style={[styles.driverActionPill, { backgroundColor: "#16A34A" }]}
                        onPress={() => openProofModal(b)}
                      >
                        <Ionicons name="receipt" size={14} color="#FFFFFF" />
                        <Text style={styles.driverActionPillText}>Upload Weighbridge Proof</Text>
                      </TouchableOpacity>
                    ) : null}
                  </View>
                </View>
              ))
            )}
          </ScrollView>
        )}

        {/* DRIVER: TAB 2 - FLEET MANAGEMENT */}
        {userRole === "driver" && driverTab === "fleet_management" && (
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          >
            <View style={styles.poolBannerCard}>
              <View style={{ flex: 1 }}>
                <Text style={styles.poolBannerTitle}>🚛 Fleet Management</Text>
                <Text style={styles.poolBannerSub}>
                  Register your commercial vehicles to receive instant farm produce delivery orders.
                </Text>
              </View>
              <TouchableOpacity style={styles.createPoolBtn} onPress={() => setRegisterVehModalVisible(true)}>
                <Ionicons name="add-circle" size={16} color="#FFFFFF" />
                <Text style={styles.createPoolBtnText}>Add Vehicle</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.filterTitle}>Registered Transit Fleet:</Text>
            {vehicles.map((v, idx) => (
              <View key={v.id || idx} style={styles.vehicleCard}>
                <View style={styles.vehCardTop}>
                  <View>
                    <Text style={styles.vehType}>{v.vehicle_type} ({v.vehicle_number})</Text>
                    <Text style={styles.vehProvider}>Capacity: {v.carrying_capacity_tons} MT • Rate: ₹{v.per_km_rate}/km</Text>
                  </View>
                  <View style={styles.verifiedBadge}>
                    <Text style={styles.verifiedBadgeText}>{v.is_verified === 1 ? "VERIFIED" : "PENDING"}</Text>
                  </View>
                </View>
              </View>
            ))}
          </ScrollView>
        )}

        {/* MODAL 1: Farmer Transport Booking */}
        <Modal visible={bookModalVisible} animationType="slide" transparent>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <View>
                  <Text style={styles.modalTitle}>Book Farm Transit</Text>
                  <Text style={styles.modalSubtitle}>{targetVehicle?.vehicle_type} ({targetVehicle?.vehicle_number})</Text>
                </View>
                <TouchableOpacity onPress={() => setBookModalVisible(false)}>
                  <Ionicons name="close" size={24} color="#64748B" />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 420 }}>
                <View style={styles.formRow}>
                  <View style={{ flex: 1, marginRight: 8 }}>
                    <Text style={styles.inputLabel}>Vegetable / Crop</Text>
                    <TextInput style={styles.input} value={crop} onChangeText={setCrop} placeholder="Tomato" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.inputLabel}>Weight (Tons)</Text>
                    <TextInput style={styles.input} value={weightTons} onChangeText={setWeightTons} keyboardType="numeric" />
                  </View>
                </View>

                <Text style={styles.inputLabel}>Pickup Address (Farm Gate)</Text>
                <TextInput style={styles.input} value={pickupAddr} onChangeText={setPickupAddr} />

                <Text style={[styles.inputLabel, { marginTop: 10 }]}>Destination Mandi</Text>
                <TextInput style={styles.input} value={dropAddr} onChangeText={setDropAddr} />

                <View style={[styles.formRow, { marginTop: 10 }]}>
                  <View style={{ flex: 1, marginRight: 8 }}>
                    <Text style={styles.inputLabel}>Distance (km)</Text>
                    <TextInput style={styles.input} value={distanceKm} onChangeText={setDistanceKm} keyboardType="numeric" />
                  </View>
                  <View style={{ flex: 1, justifyContent: "center" }}>
                    <TouchableOpacity
                      style={[styles.laborToggle, includeLabor && styles.laborToggleActive]}
                      onPress={() => setIncludeLabor(!includeLabor)}
                    >
                      <Ionicons name={includeLabor ? "checkbox" : "square-outline"} size={16} color={includeLabor ? "#16A34A" : "#64748B"} />
                      <Text style={styles.laborToggleText}>Include Loading Labor</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Estimate Breakdown */}
                {(() => {
                  const est = calculateEstimate();
                  return (
                    <View style={styles.breakdownCard}>
                      <Text style={styles.breakdownTitle}>TRANSPARENT TRANSIT FARE QUOTE:</Text>
                      <View style={styles.breakdownRow}>
                        <Text style={styles.breakdownLabel}>Base Vehicle Charge:</Text>
                        <Text style={styles.breakdownVal}>₹{est.base}</Text>
                      </View>
                      <View style={styles.breakdownRow}>
                        <Text style={styles.breakdownLabel}>Distance Fare ({distanceKm} km × ₹{targetVehicle?.per_km_rate || 18}/km):</Text>
                        <Text style={styles.breakdownVal}>₹{est.distance}</Text>
                      </View>
                      <View style={styles.breakdownRow}>
                        <Text style={styles.breakdownLabel}>Loading/Unloading Labor:</Text>
                        <Text style={styles.breakdownVal}>₹{est.labor}</Text>
                      </View>
                      <View style={[styles.breakdownRow, styles.breakdownTotal]}>
                        <Text style={styles.totalLabel}>Total Estimated Fare:</Text>
                        <Text style={styles.totalVal}>₹{est.total}</Text>
                      </View>
                    </View>
                  );
                })()}

                <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirmBooking} disabled={bookingLoading}>
                  {bookingLoading ? <ActivityIndicator size="small" color="#FFFFFF" /> : <Text style={styles.confirmBtnText}>Confirm Vehicle Booking</Text>}
                </TouchableOpacity>
              </ScrollView>
            </View>
          </View>
        </Modal>

        {/* MODAL 2: Live GPS Tracking & Telemetry */}
        <Modal visible={trackingModalVisible} animationType="slide" transparent>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <View>
                  <Text style={styles.modalTitle}>Live Transit GPS Tracking</Text>
                  <Text style={styles.modalSubtitle}>{liveTrackingData?.booking_id}</Text>
                </View>
                <TouchableOpacity onPress={() => setTrackingModalVisible(false)}>
                  <Ionicons name="close" size={24} color="#64748B" />
                </TouchableOpacity>
              </View>

              {loadingTracking ? (
                <View style={styles.loaderBox}>
                  <ActivityIndicator size="large" color="#0284C7" />
                  <Text style={styles.loaderText}>Connecting to satellite telemetry stream...</Text>
                </View>
              ) : liveTrackingData ? (
                <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 420 }}>
                  <View style={styles.telemetryCard}>
                    <View style={styles.telemetryMetricRow}>
                      <View style={styles.metricBlock}>
                        <Text style={styles.metricLabel}>Current Speed</Text>
                        <Text style={styles.telemetrySpeed}>{liveTrackingData.current_location?.speed_kmh} km/h</Text>
                      </View>
                      <View style={styles.metricBlock}>
                        <Text style={styles.metricLabel}>Remaining Distance</Text>
                        <Text style={styles.metricValue}>{liveTrackingData.remaining_distance_km} km</Text>
                      </View>
                      <View style={styles.metricBlock}>
                        <Text style={styles.metricLabel}>ETA Mandi Arrival</Text>
                        <Text style={styles.telemetryEta}>{liveTrackingData.eta_time} ({liveTrackingData.eta_minutes} min)</Text>
                      </View>
                    </View>
                    <Text style={styles.telemetryMilestone}>📌 Milestone: {liveTrackingData.current_location?.milestone}</Text>
                  </View>

                  {/* Route Breadcrumbs Timeline */}
                  <Text style={[styles.filterTitle, { marginTop: 12 }]}>Transit Milestones & Breadcrumbs:</Text>
                  {liveTrackingData.breadcrumbs?.map((pt: any, i: number) => (
                    <View key={i} style={styles.breadcrumbItem}>
                      <View style={styles.breadcrumbDot} />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.breadcrumbTitle}>{pt.milestone}</Text>
                        <Text style={styles.breadcrumbCoord}>GPS: {pt.latitude}, {pt.longitude} • Speed: {pt.speed_kmh} km/h</Text>
                      </View>
                      <Text style={styles.breadcrumbTime}>{pt.timestamp?.slice(11, 16) || "Active"}</Text>
                    </View>
                  ))}
                </ScrollView>
              ) : null}
            </View>
          </View>
        </Modal>

        {/* MODAL 3: Digital Delivery Receipt */}
        <Modal visible={receiptModalVisible} animationType="slide" transparent>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <View>
                  <Text style={styles.modalTitle}>Agricultural Delivery Receipt</Text>
                  <Text style={styles.modalSubtitle}>{receiptData?.receipt_id}</Text>
                </View>
                <TouchableOpacity onPress={() => setReceiptModalVisible(false)}>
                  <Ionicons name="close" size={24} color="#64748B" />
                </TouchableOpacity>
              </View>

              {receiptData && (
                <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 420 }}>
                  <View style={styles.receiptBox}>
                    <Text style={styles.receiptHeader}>KARNATAKA AGRICULTURAL PRODUCE DELIVERY VOUCHER</Text>
                    <Text style={styles.receiptSub}>Tamper-Proof Verification Seal: {receiptData.tamper_evident_seal?.slice(0, 16)}...</Text>

                    <View style={styles.breakdownCard}>
                      <View style={styles.breakdownRow}>
                        <Text style={styles.breakdownLabel}>Dispatched Weight:</Text>
                        <Text style={styles.breakdownVal}>{receiptData.cargo_audit?.dispatched_weight_tons} MT</Text>
                      </View>
                      <View style={styles.breakdownRow}>
                        <Text style={styles.breakdownLabel}>Weighbridge Delivered Weight:</Text>
                        <Text style={styles.breakdownVal}>{receiptData.cargo_audit?.received_weight_tons} MT</Text>
                      </View>
                      <View style={styles.breakdownRow}>
                        <Text style={styles.breakdownLabel}>Transit Moisture Loss / Shrinkage:</Text>
                        <Text style={styles.breakdownVal}>{receiptData.cargo_audit?.transit_shrinkage_kg} kg ({receiptData.cargo_audit?.shrinkage_loss_percentage})</Text>
                      </View>
                      <View style={[styles.breakdownRow, styles.breakdownTotal]}>
                        <Text style={styles.totalLabel}>Total Transit Fare:</Text>
                        <Text style={styles.totalVal}>₹{receiptData.financial_breakdown?.total_fare}</Text>
                      </View>
                    </View>

                    <Text style={styles.receiptReceiverSign}>
                      Receiver Sign-off: {receiptData.consignee_receiver?.name} (Slip: {receiptData.consignee_receiver?.weighbridge_slip})
                    </Text>
                  </View>
                </ScrollView>
              )}
            </View>
          </View>
        </Modal>

        {/* MODAL 4: Driver - Verify OTP */}
        <Modal visible={otpVerifyModalVisible} animationType="fade" transparent>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Verify Transit OTP Code</Text>
                <TouchableOpacity onPress={() => setOtpVerifyModalVisible(false)}>
                  <Ionicons name="close" size={24} color="#64748B" />
                </TouchableOpacity>
              </View>

              <Text style={styles.inputLabel}>
                {otpType === "pickup" ? "Ask Farmer for 6-Digit Pickup OTP:" : "Ask Mandi Receiver for 6-Digit Delivery OTP:"}
              </Text>
              <TextInput
                style={[styles.input, { letterSpacing: 4, textAlign: "center", fontSize: 20 }]}
                value={otpCodeInput}
                onChangeText={setOtpCodeInput}
                keyboardType="numeric"
                maxLength={6}
                placeholder="123456"
              />

              <TouchableOpacity style={styles.confirmBtn} onPress={handleVerifyOtp} disabled={verifyingOtp}>
                {verifyingOtp ? <ActivityIndicator size="small" color="#FFFFFF" /> : <Text style={styles.confirmBtnText}>Verify & Proceed</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* MODAL 5: Driver - Submit Delivery Proof */}
        <Modal visible={proofModalVisible} animationType="slide" transparent>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Mandi Weighment & Delivery Proof</Text>
                <TouchableOpacity onPress={() => setProofModalVisible(false)}>
                  <Ionicons name="close" size={24} color="#64748B" />
                </TouchableOpacity>
              </View>

              <Text style={styles.inputLabel}>Weighbridge Slip Number</Text>
              <TextInput style={styles.input} value={weighbridgeSlip} onChangeText={setWeighbridgeSlip} />

              <Text style={[styles.inputLabel, { marginTop: 10 }]}>Actual Delivered Weight (Tons)</Text>
              <TextInput style={styles.input} value={proofWeightTons} onChangeText={setProofWeightTons} keyboardType="numeric" />

              <Text style={[styles.inputLabel, { marginTop: 10 }]}>Receiver Name (APMC Agent)</Text>
              <TextInput style={styles.input} value={receiverName} onChangeText={setReceiverName} />

              <TouchableOpacity style={styles.confirmBtn} onPress={handleSubmitProof} disabled={submittingProof}>
                {submittingProof ? <ActivityIndicator size="small" color="#FFFFFF" /> : <Text style={styles.confirmBtnText}>Complete Delivery & Generate Seal</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* MODAL 6: Create Village Pool */}
        <Modal visible={createPoolModalVisible} animationType="slide" transparent>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Create Village Shared Load</Text>
                <TouchableOpacity onPress={() => setCreatePoolModalVisible(false)}>
                  <Ionicons name="close" size={24} color="#64748B" />
                </TouchableOpacity>
              </View>

              <Text style={styles.inputLabel}>Village Name</Text>
              <TextInput style={styles.input} value={poolVillage} onChangeText={setPoolVillage} />

              <Text style={[styles.inputLabel, { marginTop: 10 }]}>Destination APMC Mandi</Text>
              <TextInput style={styles.input} value={poolMandi} onChangeText={setPoolMandi} />

              <Text style={[styles.inputLabel, { marginTop: 10 }]}>Vehicle Size</Text>
              <TextInput style={styles.input} value={poolVehType} onChangeText={setPoolVehType} />

              <TouchableOpacity style={styles.confirmBtn} onPress={handleCreatePool} disabled={creatingPool}>
                {creatingPool ? <ActivityIndicator size="small" color="#FFFFFF" /> : <Text style={styles.confirmBtnText}>Create Village Transit Pool</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* MODAL 7: Register Vehicle */}
        <Modal visible={registerVehModalVisible} animationType="slide" transparent>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Register Transit Vehicle</Text>
                <TouchableOpacity onPress={() => setRegisterVehModalVisible(false)}>
                  <Ionicons name="close" size={24} color="#64748B" />
                </TouchableOpacity>
              </View>

              <Text style={styles.inputLabel}>RC / Vehicle Number</Text>
              <TextInput style={styles.input} value={newVehNumber} onChangeText={setNewVehNumber} placeholder="KA-25-TR-9901" />

              <Text style={[styles.inputLabel, { marginTop: 10 }]}>Vehicle Type</Text>
              <TextInput style={styles.input} value={newVehType} onChangeText={setNewVehType} />

              <View style={[styles.formRow, { marginTop: 10 }]}>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <Text style={styles.inputLabel}>Capacity (MT)</Text>
                  <TextInput style={styles.input} value={newVehCapTons} onChangeText={setNewVehCapTons} keyboardType="numeric" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.inputLabel}>Per Km Rate (₹)</Text>
                  <TextInput style={styles.input} value={newVehKmRate} onChangeText={setNewVehKmRate} keyboardType="numeric" />
                </View>
              </View>

              <TouchableOpacity style={styles.confirmBtn} onPress={handleRegisterVehicle} disabled={registeringVehicle}>
                {registeringVehicle ? <ActivityIndicator size="small" color="#FFFFFF" /> : <Text style={styles.confirmBtnText}>Submit Vehicle for Verification</Text>}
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
    backgroundColor: "#F8FAFC",
    alignItems: "center",
    width: "100%",
  },
  container: {
    flex: 1,
    width: "100%",
    maxWidth: 1100,
    backgroundColor: "#FFFFFF",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: Platform.OS === "ios" ? 48 : 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  iconButton: {
    padding: 6,
  },
  headerTitleContainer: {
    flex: 1,
    marginLeft: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#0F172A",
  },
  headerSubtitle: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 1,
  },
  truckBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#DCFCE7",
    alignItems: "center",
    justifyContent: "center",
  },
  roleSwitcherRow: {
    flexDirection: "row",
    backgroundColor: "#F8FAFC",
    padding: 6,
    marginHorizontal: 16,
    marginTop: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  roleBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
    borderRadius: 8,
  },
  roleBtnActive: {
    backgroundColor: "#16A34A",
  },
  roleBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#64748B",
  },
  roleBtnTextActive: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  tabRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    paddingHorizontal: 16,
    marginTop: 6,
  },
  tabBtn: {
    paddingVertical: 10,
    marginRight: 16,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  tabBtnActive: {
    borderBottomColor: "#16A34A",
  },
  tabBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#64748B",
  },
  tabBtnTextActive: {
    color: "#16A34A",
    fontWeight: "bold",
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  filterTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#475569",
    marginBottom: 8,
  },
  pillsScroll: {
    marginBottom: 16,
  },
  districtPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "#F1F5F9",
    marginRight: 8,
  },
  districtPillActive: {
    backgroundColor: "#16A34A",
  },
  districtPillText: {
    fontSize: 12,
    color: "#475569",
  },
  districtPillTextActive: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  loaderBox: {
    alignItems: "center",
    paddingVertical: 32,
  },
  loaderText: {
    marginTop: 8,
    fontSize: 12,
    color: "#64748B",
  },
  emptyBox: {
    alignItems: "center",
    paddingVertical: 40,
  },
  emptyText: {
    marginTop: 8,
    fontSize: 13,
    color: "#94A3B8",
  },
  vehicleCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    elevation: 2,
  },
  vehCardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  vehType: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#1E293B",
  },
  vehPlate: {
    fontSize: 11,
    color: "#64748B",
    fontWeight: "bold",
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#DCFCE7",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    gap: 4,
  },
  verifiedBadgeText: {
    fontSize: 9,
    fontWeight: "bold",
    color: "#16A34A",
  },
  vehProvider: {
    fontSize: 11,
    color: "#0284C7",
    fontWeight: "600",
    marginTop: 2,
  },
  vehCorridor: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 2,
  },
  ratingBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#1E293B",
  },
  specsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    paddingTop: 8,
    marginVertical: 8,
  },
  specItem: {
    flex: 1,
  },
  specLabel: {
    fontSize: 9,
    color: "#94A3B8",
    fontWeight: "bold",
  },
  specValue: {
    fontSize: 11,
    color: "#334155",
    fontWeight: "600",
    marginTop: 1,
  },
  vehActionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  contactInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  contactText: {
    fontSize: 11,
    color: "#64748B",
  },
  bookBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#16A34A",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    gap: 4,
  },
  bookBtnText: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  filterRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
  },
  filterChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: "#F1F5F9",
  },
  filterChipActive: {
    backgroundColor: "#16A34A",
  },
  filterChipText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#64748B",
  },
  filterChipTextActive: {
    color: "#FFFFFF",
  },
  bookingCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  bookingCardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  bookingVehicle: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#1E293B",
  },
  bookingId: {
    fontSize: 10,
    color: "#64748B",
  },
  bookingDriverText: {
    fontSize: 10,
    color: "#0284C7",
    fontWeight: "600",
    marginTop: 1,
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: "#E2E8F0",
  },
  statusTransit: {
    backgroundColor: "#FEF3C7",
  },
  statusInTransit: {
    backgroundColor: "#E0F2FE",
  },
  statusDelivered: {
    backgroundColor: "#DCFCE7",
  },
  statusPillText: {
    fontSize: 9,
    fontWeight: "bold",
    color: "#1E293B",
  },
  bookingRouteBox: {
    backgroundColor: "#F8FAFC",
    padding: 8,
    borderRadius: 8,
    marginVertical: 6,
  },
  routeFrom: {
    fontSize: 11,
    color: "#334155",
    fontWeight: "600",
  },
  routeTo: {
    fontSize: 11,
    color: "#334155",
    fontWeight: "600",
    marginTop: 2,
  },
  bookingFareRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 4,
  },
  bookingProduce: {
    fontSize: 11,
    color: "#475569",
  },
  bookingFare: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#16A34A",
  },
  otpSecurityBox: {
    backgroundColor: "#F0FDF4",
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#BBF7D0",
    marginVertical: 8,
  },
  otpHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
  },
  otpHeaderTitle: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#166534",
  },
  otpCodesRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  otpItem: {
    flex: 1,
    alignItems: "center",
  },
  otpItemLabel: {
    fontSize: 9,
    fontWeight: "bold",
    color: "#475569",
  },
  otpItemCode: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#16A34A",
    letterSpacing: 2,
  },
  otpItemHint: {
    fontSize: 8,
    color: "#64748B",
  },
  tripActionsRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 8,
  },
  liveTrackingBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F0F9FF",
    borderWidth: 1,
    borderColor: "#BAE6FD",
    paddingVertical: 7,
    borderRadius: 8,
    gap: 4,
  },
  liveTrackingBtnText: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#0284C7",
  },
  receiptBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F0FDF4",
    borderWidth: 1,
    borderColor: "#BBF7D0",
    paddingVertical: 7,
    borderRadius: 8,
    gap: 4,
  },
  receiptBtnText: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#16A34A",
  },
  poolBannerCard: {
    backgroundColor: "#F0FDF4",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#BBF7D0",
    marginBottom: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  poolBannerTitle: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#166534",
  },
  poolBannerSub: {
    fontSize: 10,
    color: "#475569",
    marginTop: 2,
  },
  createPoolBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#16A34A",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
    marginLeft: 8,
  },
  createPoolBtnText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  poolCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  poolCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  poolRoute: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#1E293B",
  },
  poolDate: {
    fontSize: 10,
    color: "#64748B",
    marginTop: 1,
  },
  poolStatusBadge: {
    backgroundColor: "#DCFCE7",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    alignSelf: "flex-start",
  },
  poolStatusText: {
    fontSize: 9,
    fontWeight: "bold",
    color: "#16A34A",
  },
  capacityBarSection: {
    marginVertical: 10,
    padding: 8,
    backgroundColor: "#F8FAFC",
    borderRadius: 8,
  },
  capacityTextRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  capacityLabel: {
    fontSize: 10,
    color: "#475569",
    fontWeight: "600",
  },
  capacityValHighlight: {
    fontSize: 10,
    color: "#16A34A",
    fontWeight: "bold",
  },
  progressBarTrack: {
    height: 6,
    backgroundColor: "#E2E8F0",
    borderRadius: 3,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
  },
  utilizationText: {
    fontSize: 9,
    color: "#64748B",
    marginTop: 4,
  },
  poolFareRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    paddingTop: 8,
  },
  totalFareLabel: {
    fontSize: 11,
    color: "#475569",
    fontWeight: "600",
  },
  proportionalSavings: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#16A34A",
  },
  driverJobCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  statusPillActive: {
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusPillActiveText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#D97706",
  },
  driverActionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 10,
  },
  driverActionPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#16A34A",
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 6,
    gap: 4,
  },
  driverActionPillText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#1E293B",
  },
  modalSubtitle: {
    fontSize: 11,
    color: "#16A34A",
  },
  formRow: {
    flexDirection: "row",
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#475569",
    marginBottom: 4,
  },
  input: {
    backgroundColor: "#F8FAFC",
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    fontSize: 13,
  },
  laborToggle: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
    gap: 6,
  },
  laborToggleActive: {},
  laborToggleText: {
    fontSize: 11,
    color: "#334155",
    fontWeight: "600",
  },
  breakdownCard: {
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginVertical: 12,
  },
  breakdownTitle: {
    fontSize: 9,
    fontWeight: "bold",
    color: "#94A3B8",
    marginBottom: 8,
  },
  breakdownRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 3,
  },
  breakdownLabel: {
    fontSize: 11,
    color: "#64748B",
  },
  breakdownVal: {
    fontSize: 11,
    fontWeight: "600",
    color: "#1E293B",
  },
  breakdownTotal: {
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    marginTop: 6,
    paddingTop: 6,
  },
  totalLabel: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#1E293B",
  },
  totalVal: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#16A34A",
  },
  confirmBtn: {
    backgroundColor: "#16A34A",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },
  confirmBtnText: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  telemetryCard: {
    backgroundColor: "#F0F9FF",
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#BAE6FD",
  },
  telemetryMetricRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  metricBlock: {
    alignItems: "center",
  },
  metricLabel: {
    fontSize: 9,
    color: "#64748B",
  },
  metricValue: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#1E293B",
  },
  telemetrySpeed: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#0284C7",
  },
  telemetryEta: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#16A34A",
  },
  telemetryMilestone: {
    fontSize: 11,
    color: "#0369A1",
    fontWeight: "600",
    borderTopWidth: 1,
    borderTopColor: "#E0F2FE",
    paddingTop: 6,
  },
  breadcrumbItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    gap: 8,
  },
  breadcrumbDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#16A34A",
  },
  breadcrumbTitle: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#1E293B",
  },
  breadcrumbCoord: {
    fontSize: 9,
    color: "#64748B",
  },
  breadcrumbTime: {
    fontSize: 10,
    color: "#94A3B8",
  },
  receiptBox: {
    padding: 10,
  },
  receiptHeader: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#166534",
    textAlign: "center",
  },
  receiptSub: {
    fontSize: 9,
    color: "#64748B",
    textAlign: "center",
    marginBottom: 8,
  },
  receiptReceiverSign: {
    fontSize: 10,
    color: "#334155",
    fontWeight: "600",
    marginTop: 6,
  },
});
