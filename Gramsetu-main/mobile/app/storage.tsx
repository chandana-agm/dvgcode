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

export default function StorageScreen() {
  const router = useRouter();
  const { userProfile } = useAuth();

  // Role Switcher: 'farmer' vs 'owner'
  const [userRole, setUserRole] = useState<"farmer" | "owner">("farmer");

  const [selectedDistrict, setSelectedDistrict] = useState("All");
  const [facilities, setFacilities] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Tabs
  // Farmer: 'facilities' | 'my_bookings' | 'inventory'
  // Owner: 'dashboard' | 'incoming_requests' | 'chamber_inventory'
  const [farmerTab, setFarmerTab] = useState<"facilities" | "my_bookings" | "inventory">("facilities");
  const [ownerTab, setOwnerTab] = useState<"dashboard" | "incoming_requests" | "chamber_inventory">("dashboard");

  // Booking Modal State (Farmer)
  const [bookModalVisible, setBookModalVisible] = useState(false);
  const [targetFacility, setTargetFacility] = useState<any | null>(null);
  const [crop, setCrop] = useState("Tomato");
  const [variety, setVariety] = useState("Hybrid Shivam");
  const [quantityMt, setQuantityMt] = useState("5.0");
  const [durationDays, setDurationDays] = useState("15");
  const [packagingType, setPackagingType] = useState("Crates");
  const [bookingLoading, setBookingLoading] = useState(false);

  // Release Request Modal (Farmer)
  const [releaseModalVisible, setReleaseModalVisible] = useState(false);
  const [targetInventoryItem, setTargetInventoryItem] = useState<any | null>(null);
  const [releaseQty, setReleaseQty] = useState("2.0");
  const [releaseRole, setReleaseRole] = useState<"SELF" | "BUYER" | "TRANSPORT">("SELF");
  const [releaseRecipient, setReleaseRecipient] = useState("Direct Market Buyer");
  const [releaseVehicle, setReleaseVehicle] = useState("KA-25-TR-4412");
  const [releaseLoading, setReleaseLoading] = useState(false);

  // Invoice Modal State
  const [invoiceModalVisible, setInvoiceModalVisible] = useState(false);
  const [invoiceData, setInvoiceData] = useState<any | null>(null);
  const [payingInvoice, setPayingInvoice] = useState(false);

  // Owner Actions Modals
  const [registerFacModal, setRegisterFacModal] = useState(false);
  const [newFacName, setNewFacName] = useState("");
  const [newFacDistrict, setNewFacDistrict] = useState("Dharwad");
  const [newFacCapacity, setNewFacCapacity] = useState("1000");
  const [newFacRate, setNewFacRate] = useState("35");
  const [registeringFac, setRegisteringFac] = useState(false);

  // Owner Operations: Receive & Store
  const [receiveModalVisible, setReceiveModalVisible] = useState(false);
  const [targetBookingForReceive, setTargetBookingForReceive] = useState<any | null>(null);
  const [receivedQtyMt, setReceivedQtyMt] = useState("5.0");
  const [qualityGrade, setQualityGrade] = useState("Grade A");
  const [chamberId, setChamberId] = useState("Chamber A");
  const [rackNo, setRackNo] = useState("RACK-01");

  // Data Collections
  const [myBookings, setMyBookings] = useState<any[]>([]);
  const [inventoryList, setInventoryList] = useState<any[]>([]);
  const [ownerFacilities, setOwnerFacilities] = useState<any[]>([]);
  const [ownerBookings, setOwnerBookings] = useState<any[]>([]);

  useEffect(() => {
    fetchFacilities(selectedDistrict);
    fetchMyBookings();
    fetchInventory();
  }, [selectedDistrict]);

  useEffect(() => {
    if (userRole === "owner") {
      fetchOwnerFacilities();
      fetchOwnerBookings();
    }
  }, [userRole]);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([
      fetchFacilities(selectedDistrict),
      fetchMyBookings(),
      fetchInventory(),
      userRole === "owner" ? fetchOwnerFacilities() : Promise.resolve(),
      userRole === "owner" ? fetchOwnerBookings() : Promise.resolve()
    ]);
    setRefreshing(false);
  };

  const fetchFacilities = async (dist: string) => {
    setLoading(true);
    try {
      const url = dist === "All" ? `${API_URL}/storage/facilities` : `${API_URL}/storage/facilities?district=${dist}`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.status === "success") {
        setFacilities(data.facilities || []);
      }
    } catch (e) {
      console.warn("Storage fetch error:", e);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyBookings = async () => {
    try {
      const phone = userProfile?.phone || "9876543210";
      const res = await fetch(`${API_URL}/storage/bookings?farmer_phone=${phone}`);
      const data = await res.json();
      if (data.status === "success") {
        setMyBookings(data.bookings || []);
      }
    } catch (e) {
      console.warn("Fetch bookings error:", e);
    }
  };

  const fetchInventory = async () => {
    try {
      const phone = userProfile?.phone || "9876543210";
      const res = await fetch(`${API_URL}/storage/inventory?farmer_phone=${phone}`);
      const data = await res.json();
      if (data.status === "success") {
        setInventoryList(data.inventory || []);
      }
    } catch (e) {
      console.warn("Fetch inventory error:", e);
    }
  };

  const fetchOwnerFacilities = async () => {
    try {
      const phone = userProfile?.phone || "9880199887";
      const res = await fetch(`${API_URL}/storage/owner/facilities?owner_phone=${phone}`);
      const data = await res.json();
      if (data.status === "success") {
        setOwnerFacilities(data.facilities || []);
      }
    } catch (e) {
      console.warn("Fetch owner facilities error:", e);
    }
  };

  const fetchOwnerBookings = async () => {
    try {
      const res = await fetch(`${API_URL}/storage/bookings`);
      const data = await res.json();
      if (data.status === "success") {
        setOwnerBookings(data.bookings || []);
      }
    } catch (e) {
      console.warn("Fetch owner bookings error:", e);
    }
  };

  // Farmer: Reserve Space
  const openBookModal = (facility: any) => {
    setTargetFacility(facility);
    setBookModalVisible(true);
  };

  const calculateEstimate = () => {
    const q = parseFloat(quantityMt) || 0;
    const d = parseInt(durationDays) || 0;
    const rate = targetFacility ? parseFloat(targetFacility.price_per_ton_day || 35) : 35;
    const base = q * rate * d;
    const handling = q * 45.0;
    const cess = base * 0.05;
    return {
      base: Math.round(base),
      handling: Math.round(handling),
      cess: Math.round(cess),
      total: Math.round(base + handling + cess)
    };
  };

  const handleConfirmBooking = async () => {
    if (!targetFacility) return;
    const q = parseFloat(quantityMt);
    if (!q || q <= 0) {
      Alert.alert("Invalid Quantity", "Please enter valid Metric Tons (MT)");
      return;
    }

    setBookingLoading(true);
    try {
      const today = new Date();
      const endD = new Date();
      endD.setDate(today.getDate() + (parseInt(durationDays) || 15));

      const payload = {
        facility_id: targetFacility.id,
        farmer_name: userProfile?.name || "Ramesh Patil",
        farmer_phone: userProfile?.phone || "9876543210",
        crop: crop,
        variety: variety,
        quantity_mt: q,
        packaging_type: packagingType,
        start_date: today.toISOString().split("T")[0],
        end_date: endD.toISOString().split("T")[0]
      };

      const res = await fetch(`${API_URL}/storage/book`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (data.status === "success") {
        Alert.alert(
          "Storage Space Reserved! ❄️",
          `Booking ID: ${data.booking_id}\n\nFacility: ${data.facility_name}\nTotal Cost: ₹${data.total_estimated_cost}\n\n${data.reminder_note}`
        );
        setBookModalVisible(false);
        fetchFacilities(selectedDistrict);
        fetchMyBookings();
      } else {
        throw new Error(data.detail || data.message || "Booking failed");
      }
    } catch (e: any) {
      Alert.alert("Booking Error", e.message || "Could not reserve storage space.");
    } finally {
      setBookingLoading(false);
    }
  };

  // Farmer: View Invoice
  const handleViewInvoice = async (bookingId: string) => {
    try {
      const res = await fetch(`${API_URL}/storage/bookings/${bookingId}/invoice`);
      const data = await res.json();
      if (data.status === "success") {
        setInvoiceData(data);
        setInvoiceModalVisible(true);
      }
    } catch (e: any) {
      Alert.alert("Invoice Error", "Could not load invoice.");
    }
  };

  const handlePayInvoice = async (bookingId: string) => {
    setPayingInvoice(true);
    try {
      const res = await fetch(`${API_URL}/storage/bookings/${bookingId}/pay`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payment_method: "UPI" })
      });
      const data = await res.json();
      if (data.status === "success") {
        Alert.alert("Payment Complete! 💳", "Storage bill settled successfully via UPI.");
        setInvoiceModalVisible(false);
        fetchMyBookings();
      }
    } catch (e: any) {
      Alert.alert("Payment Error", e.message || "Payment failed.");
    } finally {
      setPayingInvoice(false);
    }
  };

  // Farmer: Request Release
  const openReleaseModal = (item: any) => {
    setTargetInventoryItem(item);
    setReleaseQty(String(item.current_quantity_mt));
    setReleaseModalVisible(true);
  };

  const handleRequestRelease = async () => {
    if (!targetInventoryItem) return;
    const q = parseFloat(releaseQty);
    if (!q || q <= 0 || q > targetInventoryItem.current_quantity_mt) {
      Alert.alert("Invalid Release Quantity", `Enter between 0.1 and ${targetInventoryItem.current_quantity_mt} MT.`);
      return;
    }

    setReleaseLoading(true);
    try {
      const res = await fetch(`${API_URL}/storage/inventory/${targetInventoryItem.id}/request-release`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          release_quantity_mt: q,
          release_to_role: releaseRole,
          release_to_name: releaseRecipient,
          vehicle_number: releaseVehicle,
          expected_pickup_date: new Date().toISOString().split("T")[0]
        })
      });
      const data = await res.json();
      if (data.status === "success") {
        Alert.alert("Release Request Logged! 📦", data.message);
        setReleaseModalVisible(false);
        fetchInventory();
        fetchMyBookings();
      } else {
        throw new Error(data.detail || "Release request failed");
      }
    } catch (e: any) {
      Alert.alert("Request Error", e.message || "Failed to submit release request.");
    } finally {
      setReleaseLoading(false);
    }
  };

  // Owner: Register Facility
  const handleRegisterFacility = async () => {
    if (!newFacName.trim()) {
      Alert.alert("Missing Name", "Enter warehouse / cold storage facility name.");
      return;
    }
    setRegisteringFac(true);
    try {
      const res = await fetch(`${API_URL}/storage/facilities/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          facility_name: newFacName.trim(),
          owner_name: userProfile?.name || "Somesh Agro Facilities",
          owner_phone: userProfile?.phone || "9880199887",
          address: `${newFacDistrict} Industrial Agricultural Estate`,
          district: newFacDistrict,
          total_capacity_mt: parseFloat(newFacCapacity) || 1000.0,
          price_per_ton_day: parseFloat(newFacRate) || 35.0,
          supported_crops: "Tomato, Potato, Onion, Chilli, Grains"
        })
      });
      const data = await res.json();
      if (data.status === "success") {
        Alert.alert("Facility Registered! 🏢", "Storage facility registered. Awaiting admin verification.");
        setRegisterFacModal(false);
        setNewFacName("");
        fetchFacilities(selectedDistrict);
        fetchOwnerFacilities();
      } else {
        throw new Error(data.detail || "Registration failed");
      }
    } catch (e: any) {
      Alert.alert("Registration Error", e.message);
    } finally {
      setRegisteringFac(false);
    }
  };

  // Owner: Accept / Reject Booking
  const handleAcceptBooking = async (bookingId: string) => {
    try {
      const res = await fetch(`${API_URL}/storage/bookings/${bookingId}/accept`, { method: "PUT" });
      const data = await res.json();
      if (data.status === "success") {
        Alert.alert("Booking Accepted", `Reservation ${bookingId} confirmed.`);
        fetchOwnerBookings();
        fetchFacilities(selectedDistrict);
      }
    } catch (e: any) {
      Alert.alert("Error", e.message);
    }
  };

  const handleRejectBooking = async (bookingId: string) => {
    try {
      const res = await fetch(`${API_URL}/storage/bookings/${bookingId}/reject`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ remarks: "Chamber undergoing scheduled maintenance" })
      });
      const data = await res.json();
      if (data.status === "success") {
        Alert.alert("Booking Rejected", "Capacity restored.");
        fetchOwnerBookings();
        fetchFacilities(selectedDistrict);
      }
    } catch (e: any) {
      Alert.alert("Error", e.message);
    }
  };

  // Owner: Receive at Gate & Move to Chamber
  const openReceiveModal = (booking: any) => {
    setTargetBookingForReceive(booking);
    setReceivedQtyMt(String(booking.quantity_mt));
    setReceiveModalVisible(true);
  };

  const handleReceiveAndStore = async () => {
    if (!targetBookingForReceive) return;
    try {
      // 1. Receive
      const rQty = parseFloat(receivedQtyMt) || targetBookingForReceive.quantity_mt;
      await fetch(`${API_URL}/storage/bookings/${targetBookingForReceive.id}/receive-crop`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ actual_quantity_received_mt: rQty, quality_grade: qualityGrade })
      });

      // 2. Store in chamber
      const res2 = await fetch(`${API_URL}/storage/bookings/${targetBookingForReceive.id}/store-crop`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chamber_id: chamberId, rack_no: rackNo, temperature_c: 8.0, humidity_percent: 90.0 })
      });
      const d2 = await res2.json();

      if (d2.status === "success") {
        Alert.alert("Crop Stored! ❄️", `Lot allocated to ${d2.chamber_rack_no}. Inventory ID: ${d2.inventory_id}`);
        setReceiveModalVisible(false);
        fetchOwnerBookings();
        fetchInventory();
        fetchFacilities(selectedDistrict);
      }
    } catch (e: any) {
      Alert.alert("Storage Error", e.message);
    }
  };

  // Owner: Approve Release
  const handleApproveRelease = async (invId: string, currentQty: number) => {
    try {
      const res = await fetch(`${API_URL}/storage/inventory/${invId}/approve-release`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approved_quantity_mt: currentQty })
      });
      const data = await res.json();
      if (data.status === "success") {
        Alert.alert("Release Approved! 🚛", `${data.released_quantity_mt} MT released. Warehouse capacity freed.`);
        fetchInventory();
        fetchOwnerBookings();
        fetchFacilities(selectedDistrict);
      }
    } catch (e: any) {
      Alert.alert("Error", e.message);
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
            <Text style={styles.headerTitle}>Storage Connect</Text>
            <Text style={styles.headerSubtitle}>Cold Storages & Warehouses (ಕರ್ನಾಟಕ)</Text>
          </View>
          <View style={styles.vaultBadge}>
            <MaterialCommunityIcons name="snowflake" size={18} color="#0284C7" />
          </View>
        </View>

        {/* User Role Switcher */}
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
            style={[styles.roleBtn, userRole === "owner" && styles.roleBtnActive]}
            onPress={() => setUserRole("owner")}
          >
            <Text style={[styles.roleBtnText, userRole === "owner" && styles.roleBtnTextActive]}>
              🏭 Storage Owner View
            </Text>
          </TouchableOpacity>
        </View>

        {/* Tab Row */}
        {userRole === "farmer" ? (
          <View style={styles.tabRow}>
            <TouchableOpacity
              style={[styles.tabBtn, farmerTab === "facilities" && styles.tabBtnActive]}
              onPress={() => setFarmerTab("facilities")}
            >
              <Text style={[styles.tabBtnText, farmerTab === "facilities" && styles.tabBtnTextActive]}>
                Facilities ({facilities.length})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tabBtn, farmerTab === "my_bookings" && styles.tabBtnActive]}
              onPress={() => setFarmerTab("my_bookings")}
            >
              <Text style={[styles.tabBtnText, farmerTab === "my_bookings" && styles.tabBtnTextActive]}>
                Bookings ({myBookings.length})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tabBtn, farmerTab === "inventory" && styles.tabBtnActive]}
              onPress={() => setFarmerTab("inventory")}
            >
              <Text style={[styles.tabBtnText, farmerTab === "inventory" && styles.tabBtnTextActive]}>
                Stored Stock ({inventoryList.length})
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.tabRow}>
            <TouchableOpacity
              style={[styles.tabBtn, ownerTab === "dashboard" && styles.tabBtnActive]}
              onPress={() => setOwnerTab("dashboard")}
            >
              <Text style={[styles.tabBtnText, ownerTab === "dashboard" && styles.tabBtnTextActive]}>
                My Facilities ({ownerFacilities.length})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tabBtn, ownerTab === "incoming_requests" && styles.tabBtnActive]}
              onPress={() => setOwnerTab("incoming_requests")}
            >
              <Text style={[styles.tabBtnText, ownerTab === "incoming_requests" && styles.tabBtnTextActive]}>
                Incoming Bookings ({ownerBookings.filter(b => b.status === "REQUESTED" || b.status === "CONFIRMED" || b.status === "ARRIVAL_SCHEDULED").length})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tabBtn, ownerTab === "chamber_inventory" && styles.tabBtnActive]}
              onPress={() => setOwnerTab("chamber_inventory")}
            >
              <Text style={[styles.tabBtnText, ownerTab === "chamber_inventory" && styles.tabBtnTextActive]}>
                Chambers ({inventoryList.length})
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* FARMER: TAB 1 - FACILITIES */}
        {userRole === "farmer" && farmerTab === "facilities" && (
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
                <Text style={styles.loaderText}>Searching certified storage facilities...</Text>
              </View>
            ) : facilities.length === 0 ? (
              <View style={styles.emptyBox}>
                <MaterialCommunityIcons name="warehouse" size={48} color="#CBD5E1" />
                <Text style={styles.emptyText}>No facilities listed in this district.</Text>
              </View>
            ) : (
              facilities.map((fac, idx) => {
                const totalCap = parseFloat(fac.total_capacity_mt || 1);
                const availCap = parseFloat(fac.available_capacity_mt || 0);
                const usedCap = Math.max(0, totalCap - availCap);
                const utilPercent = Math.min(100, Math.round((usedCap / totalCap) * 100));

                return (
                  <View key={fac.id || idx} style={styles.facilityCard}>
                    <View style={styles.facCardTop}>
                      <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                          <Text style={styles.facName}>{fac.facility_name}</Text>
                          {fac.is_verified === 1 && (
                            <View style={styles.verifiedBadge}>
                              <Ionicons name="checkmark-circle" size={12} color="#16A34A" />
                              <Text style={styles.verifiedBadgeText}>VERIFIED</Text>
                            </View>
                          )}
                        </View>
                        <Text style={styles.facProvider}>{fac.facility_type || "Cold storage"}</Text>
                        <Text style={styles.facAddress}>
                          📍 {fac.taluk || "APMC Yard"}, {fac.district} • {fac.address}
                        </Text>
                      </View>
                      <View style={styles.pricePill}>
                        <Text style={styles.pricePillAmount}>₹{fac.price_per_ton_day || 35}</Text>
                        <Text style={styles.pricePillUnit}>/ ton / day</Text>
                      </View>
                    </View>

                    {/* Real-Time Capacity Progress Bar */}
                    <View style={styles.capacityBarSection}>
                      <View style={styles.capacityTextRow}>
                        <Text style={styles.capacityLabel}>Live Available Capacity:</Text>
                        <Text style={styles.capacityValHighlight}>
                          {fac.available_capacity_mt} MT / {fac.total_capacity_mt} MT
                        </Text>
                      </View>
                      <View style={styles.progressBarTrack}>
                        <View style={[styles.progressBarFill, { width: `${utilPercent}%`, backgroundColor: utilPercent > 85 ? "#DC2626" : "#16A34A" }]} />
                      </View>
                      <Text style={styles.utilizationText}>{utilPercent}% space occupied • {fac.available_capacity_mt} MT ready to book</Text>
                    </View>

                    <View style={styles.specsRow}>
                      <View style={styles.specItem}>
                        <Text style={styles.specLabel}>Temp Range</Text>
                        <Text style={styles.specValue}>{fac.temperature_range || "2°C - 10°C"}</Text>
                      </View>
                      <View style={styles.specItem}>
                        <Text style={styles.specLabel}>Humidity</Text>
                        <Text style={styles.specValue}>{fac.humidity_range || "85% - 95%"}</Text>
                      </View>
                      <View style={styles.specItem}>
                        <Text style={styles.specLabel}>Supported Crops</Text>
                        <Text style={styles.specValue} numberOfLines={1}>{fac.supported_crops}</Text>
                      </View>
                    </View>

                    <View style={styles.facActionsRow}>
                      <View style={styles.contactInfo}>
                        <Ionicons name="call-outline" size={14} color="#64748B" />
                        <Text style={styles.contactText}>{fac.contact_person}: {fac.contact_phone}</Text>
                      </View>
                      <TouchableOpacity
                        style={[styles.bookBtn, fac.available_capacity_mt <= 0 && styles.bookBtnDisabled]}
                        onPress={() => openBookModal(fac)}
                        disabled={fac.available_capacity_mt <= 0}
                      >
                        <Text style={styles.bookBtnText}>
                          {fac.available_capacity_mt > 0 ? "Reserve Space" : "Full"}
                        </Text>
                        <Ionicons name="arrow-forward" size={14} color="#FFFFFF" />
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })
            )}
          </ScrollView>
        )}

        {/* FARMER: TAB 2 - MY BOOKINGS */}
        {userRole === "farmer" && farmerTab === "my_bookings" && (
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          >
            {myBookings.length === 0 ? (
              <View style={styles.emptyBox}>
                <MaterialCommunityIcons name="folder-open-outline" size={48} color="#CBD5E1" />
                <Text style={styles.emptyText}>No storage reservations recorded yet.</Text>
              </View>
            ) : (
              myBookings.map((b, idx) => (
                <View key={b.id || idx} style={styles.bookingCard}>
                  <View style={styles.bookingCardTop}>
                    <View>
                      <Text style={styles.bookingFacility}>{b.facility_name}</Text>
                      <Text style={styles.bookingId}>Booking ID: {b.id}</Text>
                      {b.chamber_rack_no ? (
                        <Text style={styles.chamberBadge}>Chamber: {b.chamber_rack_no}</Text>
                      ) : null}
                    </View>
                    <View style={[styles.statusPillActive, b.status === "STORED" ? styles.statusStored : b.status === "COMPLETED" ? styles.statusCompleted : null]}>
                      <Text style={styles.statusPillActiveText}>{b.status}</Text>
                    </View>
                  </View>

                  <View style={styles.bookingDetailsRow}>
                    <Text style={styles.bookingCrop}>Produce: <Text style={{ fontWeight: "bold" }}>{b.crop} ({b.quantity_mt} MT)</Text></Text>
                    <Text style={styles.bookingCost}>Total: <Text style={{ fontWeight: "bold", color: "#16A34A" }}>₹{b.total_estimated_cost}</Text></Text>
                  </View>

                  <View style={styles.bookingDateRow}>
                    <Ionicons name="calendar-outline" size={14} color="#64748B" />
                    <Text style={styles.bookingDateText}>
                      {b.start_date} to {b.end_date} ({b.total_days} days)
                    </Text>
                  </View>

                  {/* Invoice and Payment Button */}
                  <View style={styles.actionRow}>
                    <TouchableOpacity style={styles.invoiceBtn} onPress={() => handleViewInvoice(b.id)}>
                      <Ionicons name="receipt-outline" size={14} color="#0284C7" />
                      <Text style={styles.invoiceBtnText}>View Itemized Bill</Text>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.alertBox}>
                    <Ionicons name="notifications" size={14} color="#059669" />
                    <Text style={styles.alertBoxText}>{b.reminder_alert || "Active"}</Text>
                  </View>
                </View>
              ))
            )}
          </ScrollView>
        )}

        {/* FARMER: TAB 3 - STORED STOCK & RELEASES */}
        {userRole === "farmer" && farmerTab === "inventory" && (
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          >
            {inventoryList.length === 0 ? (
              <View style={styles.emptyBox}>
                <MaterialCommunityIcons name="cube-outline" size={48} color="#CBD5E1" />
                <Text style={styles.emptyText}>No produce currently stored in cold storage.</Text>
              </View>
            ) : (
              inventoryList.map((item, idx) => (
                <View key={item.id || idx} style={styles.inventoryCard}>
                  <View style={styles.inventoryCardHeader}>
                    <View>
                      <Text style={styles.inventoryLotId}>Lot ID: {item.id}</Text>
                      <Text style={styles.inventoryCropName}>{item.crop} ({item.variety || "Hybrid"})</Text>
                    </View>
                    <View style={styles.inventoryStatusBadge}>
                      <Text style={styles.inventoryStatusText}>{item.status}</Text>
                    </View>
                  </View>

                  <View style={styles.inventoryChamberRow}>
                    <Ionicons name="grid-outline" size={14} color="#0284C7" />
                    <Text style={styles.inventoryChamberText}>
                      Chamber: {item.chamber_id} • Rack: {item.rack_no} • {item.facility_name}
                    </Text>
                  </View>

                  <View style={styles.inventoryMetricsRow}>
                    <View style={styles.metricBlock}>
                      <Text style={styles.metricLabel}>Stored Weight</Text>
                      <Text style={styles.metricValue}>{item.current_quantity_mt} MT</Text>
                    </View>
                    <View style={styles.metricBlock}>
                      <Text style={styles.metricLabel}>Days Stored</Text>
                      <Text style={styles.metricValue}>{item.days_stored || 1} Days</Text>
                    </View>
                    <View style={styles.metricBlock}>
                      <Text style={styles.metricLabel}>Chamber Temp</Text>
                      <Text style={styles.metricValue}>{item.temperature_c}°C</Text>
                    </View>
                  </View>

                  {item.status === "ACTIVE" && item.current_quantity_mt > 0 && (
                    <TouchableOpacity style={styles.releaseBtn} onPress={() => openReleaseModal(item)}>
                      <Ionicons name="exit-outline" size={16} color="#FFFFFF" />
                      <Text style={styles.releaseBtnText}>Request Partial or Complete Release</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ))
            )}
          </ScrollView>
        )}

        {/* OWNER: TAB 1 - FACILITY DASHBOARD */}
        {userRole === "owner" && ownerTab === "dashboard" && (
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          >
            {/* Quick Actions Header */}
            <View style={styles.ownerActionsCard}>
              <Text style={styles.ownerActionsTitle}>Warehouse Management Actions</Text>
              <TouchableOpacity style={styles.ownerActionBtn} onPress={() => setRegisterFacModal(true)}>
                <Ionicons name="add-circle" size={18} color="#FFFFFF" />
                <Text style={styles.ownerActionBtnText}>Register New Facility</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.filterTitle}>Managed Facilities:</Text>
            {ownerFacilities.length === 0 ? (
              <View style={styles.emptyBox}>
                <MaterialCommunityIcons name="warehouse" size={48} color="#CBD5E1" />
                <Text style={styles.emptyText}>No registered facilities yet.</Text>
              </View>
            ) : (
              ownerFacilities.map((fac, idx) => (
                <View key={fac.id || idx} style={styles.facilityCard}>
                  <View style={styles.facCardTop}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.facName}>{fac.facility_name}</Text>
                      <Text style={styles.facProvider}>{fac.district} • {fac.facility_type}</Text>
                    </View>
                    <View style={styles.verifiedBadge}>
                      <Text style={styles.verifiedBadgeText}>{fac.verification_status || "VERIFIED"}</Text>
                    </View>
                  </View>

                  <View style={styles.capacityBarSection}>
                    <View style={styles.capacityTextRow}>
                      <Text style={styles.capacityLabel}>Total Capacity:</Text>
                      <Text style={styles.capacityValHighlight}>{fac.total_capacity_mt} MT</Text>
                    </View>
                    <View style={styles.progressBarTrack}>
                      <View style={[styles.progressBarFill, { width: `${fac.utilization_percent || 30}%`, backgroundColor: "#0284C7" }]} />
                    </View>
                    <Text style={styles.utilizationText}>
                      Available: {fac.available_capacity_mt} MT • Stored: {fac.stored_inventory_mt || 0} MT • Reserved: {fac.confirmed_reservations_mt || 0} MT
                    </Text>
                  </View>
                </View>
              ))
            )}
          </ScrollView>
        )}

        {/* OWNER: TAB 2 - INCOMING BOOKINGS */}
        {userRole === "owner" && ownerTab === "incoming_requests" && (
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          >
            {ownerBookings.length === 0 ? (
              <View style={styles.emptyBox}>
                <MaterialCommunityIcons name="inbox" size={48} color="#CBD5E1" />
                <Text style={styles.emptyText}>No booking requests right now.</Text>
              </View>
            ) : (
              ownerBookings.map((b, idx) => (
                <View key={b.id || idx} style={styles.bookingCard}>
                  <View style={styles.bookingCardTop}>
                    <View>
                      <Text style={styles.bookingFacility}>{b.farmer_name} (📞 {b.farmer_phone})</Text>
                      <Text style={styles.bookingId}>Booking: {b.id} • {b.facility_name}</Text>
                    </View>
                    <View style={styles.statusPillActive}>
                      <Text style={styles.statusPillActiveText}>{b.status}</Text>
                    </View>
                  </View>

                  <Text style={styles.bookingCrop}>Crop: {b.crop} • Requested: {b.quantity_mt} MT</Text>
                  <Text style={styles.bookingDateText}>Dates: {b.start_date} to {b.end_date} ({b.total_days} days)</Text>

                  {/* Status Decision Buttons */}
                  <View style={styles.ownerDecisionRow}>
                    {b.status === "CONFIRMED" || b.status === "REQUESTED" ? (
                      <>
                        <TouchableOpacity style={styles.acceptBtn} onPress={() => handleAcceptBooking(b.id)}>
                          <Ionicons name="checkmark-circle" size={16} color="#FFFFFF" />
                          <Text style={styles.decisionBtnText}>Accept Space</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.rejectBtn} onPress={() => handleRejectBooking(b.id)}>
                          <Ionicons name="close-circle" size={16} color="#FFFFFF" />
                          <Text style={styles.decisionBtnText}>Decline</Text>
                        </TouchableOpacity>
                      </>
                    ) : null}

                    {b.status === "ACCEPTED" || b.status === "ARRIVAL_SCHEDULED" ? (
                      <TouchableOpacity style={styles.receiveGateBtn} onPress={() => openReceiveModal(b)}>
                        <Ionicons name="barcode-outline" size={16} color="#FFFFFF" />
                        <Text style={styles.decisionBtnText}>Weigh & Store at Gate</Text>
                      </TouchableOpacity>
                    ) : null}
                  </View>
                </View>
              ))
            )}
          </ScrollView>
        )}

        {/* OWNER: TAB 3 - WAREHOUSE INVENTORY */}
        {userRole === "owner" && ownerTab === "chamber_inventory" && (
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          >
            {inventoryList.length === 0 ? (
              <View style={styles.emptyBox}>
                <MaterialCommunityIcons name="cube-outline" size={48} color="#CBD5E1" />
                <Text style={styles.emptyText}>No chamber inventory active.</Text>
              </View>
            ) : (
              inventoryList.map((item, idx) => (
                <View key={item.id || idx} style={styles.inventoryCard}>
                  <View style={styles.inventoryCardHeader}>
                    <View>
                      <Text style={styles.inventoryLotId}>Chamber: {item.chamber_id} • Rack: {item.rack_no}</Text>
                      <Text style={styles.inventoryCropName}>{item.crop} ({item.current_quantity_mt} MT)</Text>
                      <Text style={styles.inventoryFarmerInfo}>Farmer: {item.farmer_name} (📞 {item.farmer_phone})</Text>
                    </View>
                    <View style={styles.inventoryStatusBadge}>
                      <Text style={styles.inventoryStatusText}>{item.status}</Text>
                    </View>
                  </View>

                  <TouchableOpacity
                    style={styles.approveReleaseBtn}
                    onPress={() => handleApproveRelease(item.id, item.current_quantity_mt)}
                  >
                    <Ionicons name="checkmark-done-circle" size={16} color="#FFFFFF" />
                    <Text style={styles.approveReleaseBtnText}>Approve Dispatch Release</Text>
                  </TouchableOpacity>
                </View>
              ))
            )}
          </ScrollView>
        )}

        {/* MODAL 1: Farmer Booking Reservation */}
        <Modal visible={bookModalVisible} animationType="slide" transparent>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <View>
                  <Text style={styles.modalTitle}>Reserve Cold Storage</Text>
                  <Text style={styles.modalSubtitle}>{targetFacility?.facility_name}</Text>
                </View>
                <TouchableOpacity onPress={() => setBookModalVisible(false)}>
                  <Ionicons name="close" size={24} color="#64748B" />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 420 }}>
                <View style={styles.formRow}>
                  <View style={{ flex: 1, marginRight: 8 }}>
                    <Text style={styles.inputLabel}>Produce Crop</Text>
                    <TextInput style={styles.input} value={crop} onChangeText={setCrop} placeholder="e.g. Tomato" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.inputLabel}>Variety</Text>
                    <TextInput style={styles.input} value={variety} onChangeText={setVariety} placeholder="e.g. Hybrid" />
                  </View>
                </View>

                <View style={styles.formRow}>
                  <View style={{ flex: 1, marginRight: 8 }}>
                    <Text style={styles.inputLabel}>Quantity (MT)</Text>
                    <TextInput style={styles.input} value={quantityMt} onChangeText={setQuantityMt} keyboardType="numeric" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.inputLabel}>Storage Days</Text>
                    <TextInput style={styles.input} value={durationDays} onChangeText={setDurationDays} keyboardType="numeric" />
                  </View>
                </View>

                {/* Live Transparent Cost Calculation */}
                {(() => {
                  const est = calculateEstimate();
                  return (
                    <View style={styles.breakdownCard}>
                      <Text style={styles.breakdownTitle}>TRANSPARENT APMC COST BREAKDOWN:</Text>
                      <View style={styles.breakdownRow}>
                        <Text style={styles.breakdownLabel}>Base Storage ({durationDays} days):</Text>
                        <Text style={styles.breakdownVal}>₹{est.base}</Text>
                      </View>
                      <View style={styles.breakdownRow}>
                        <Text style={styles.breakdownLabel}>Handling Labor (₹45/MT):</Text>
                        <Text style={styles.breakdownVal}>₹{est.handling}</Text>
                      </View>
                      <View style={styles.breakdownRow}>
                        <Text style={styles.breakdownLabel}>Karnataka APMC Cess (5%):</Text>
                        <Text style={styles.breakdownVal}>₹{est.cess}</Text>
                      </View>
                      <View style={[styles.breakdownRow, styles.breakdownTotal]}>
                        <Text style={styles.totalLabel}>Total Estimated Cost:</Text>
                        <Text style={styles.totalVal}>₹{est.total}</Text>
                      </View>
                    </View>
                  );
                })()}

                <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirmBooking} disabled={bookingLoading}>
                  {bookingLoading ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Text style={styles.confirmBtnText}>Confirm Storage Space</Text>
                  )}
                </TouchableOpacity>
              </ScrollView>
            </View>
          </View>
        </Modal>

        {/* MODAL 2: Farmer Release Request */}
        <Modal visible={releaseModalVisible} animationType="slide" transparent>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <View>
                  <Text style={styles.modalTitle}>Request Produce Release</Text>
                  <Text style={styles.modalSubtitle}>Lot: {targetInventoryItem?.id}</Text>
                </View>
                <TouchableOpacity onPress={() => setReleaseModalVisible(false)}>
                  <Ionicons name="close" size={24} color="#64748B" />
                </TouchableOpacity>
              </View>

              <Text style={styles.inputLabel}>Release Quantity (MT) [Max: {targetInventoryItem?.current_quantity_mt} MT]</Text>
              <TextInput style={styles.input} value={releaseQty} onChangeText={setReleaseQty} keyboardType="numeric" />

              <Text style={[styles.inputLabel, { marginTop: 12 }]}>Dispatch To / Buyer Name</Text>
              <TextInput style={styles.input} value={releaseRecipient} onChangeText={setReleaseRecipient} />

              <Text style={[styles.inputLabel, { marginTop: 12 }]}>Pickup Vehicle Number</Text>
              <TextInput style={styles.input} value={releaseVehicle} onChangeText={setReleaseVehicle} />

              <TouchableOpacity style={styles.confirmBtn} onPress={handleRequestRelease} disabled={releaseLoading}>
                {releaseLoading ? <ActivityIndicator size="small" color="#FFFFFF" /> : <Text style={styles.confirmBtnText}>Submit Release Dispatch Request</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* MODAL 3: Invoicing & Billing */}
        <Modal visible={invoiceModalVisible} animationType="fade" transparent>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <View>
                  <Text style={styles.modalTitle}>Storage Invoice</Text>
                  <Text style={styles.modalSubtitle}>{invoiceData?.invoice_id}</Text>
                </View>
                <TouchableOpacity onPress={() => setInvoiceModalVisible(false)}>
                  <Ionicons name="close" size={24} color="#64748B" />
                </TouchableOpacity>
              </View>

              {invoiceData && (
                <View>
                  <Text style={styles.invoiceFacility}>{invoiceData.facility_name}</Text>
                  <Text style={styles.invoiceMeta}>Farmer: {invoiceData.farmer_name} • Crop: {invoiceData.crop}</Text>
                  <Text style={styles.invoiceMeta}>Duration: {invoiceData.days_stored} Days ({invoiceData.quantity_mt} MT)</Text>

                  <View style={styles.breakdownCard}>
                    {invoiceData.line_items?.map((li: any, i: number) => (
                      <View key={i} style={styles.breakdownRow}>
                        <Text style={styles.breakdownLabel}>{li.description}:</Text>
                        <Text style={styles.breakdownVal}>₹{li.amount}</Text>
                      </View>
                    ))}
                    <View style={[styles.breakdownRow, styles.breakdownTotal]}>
                      <Text style={styles.totalLabel}>Total Payable:</Text>
                      <Text style={styles.totalVal}>₹{invoiceData.total_payable}</Text>
                    </View>
                  </View>

                  <TouchableOpacity
                    style={[styles.confirmBtn, invoiceData.payment_status === "PAID" && { backgroundColor: "#0284C7" }]}
                    onPress={() => handlePayInvoice(invoiceData.booking_id)}
                    disabled={payingInvoice || invoiceData.payment_status === "PAID"}
                  >
                    <Text style={styles.confirmBtnText}>
                      {invoiceData.payment_status === "PAID" ? "Invoice Paid (Receipt Verified)" : "1-Tap Settle Bill via UPI"}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
        </Modal>

        {/* MODAL 4: Owner - Register New Facility */}
        <Modal visible={registerFacModal} animationType="slide" transparent>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Register Storage Facility</Text>
                <TouchableOpacity onPress={() => setRegisterFacModal(false)}>
                  <Ionicons name="close" size={24} color="#64748B" />
                </TouchableOpacity>
              </View>

              <Text style={styles.inputLabel}>Facility Name</Text>
              <TextInput style={styles.input} value={newFacName} onChangeText={setNewFacName} placeholder="e.g. Varur Kisan Cold Hub" />

              <Text style={[styles.inputLabel, { marginTop: 10 }]}>District</Text>
              <TextInput style={styles.input} value={newFacDistrict} onChangeText={setNewFacDistrict} />

              <View style={styles.formRow}>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <Text style={styles.inputLabel}>Capacity (MT)</Text>
                  <TextInput style={styles.input} value={newFacCapacity} onChangeText={setNewFacCapacity} keyboardType="numeric" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.inputLabel}>Rate (₹/ton/day)</Text>
                  <TextInput style={styles.input} value={newFacRate} onChangeText={setNewFacRate} keyboardType="numeric" />
                </View>
              </View>

              <TouchableOpacity style={styles.confirmBtn} onPress={handleRegisterFacility} disabled={registeringFac}>
                {registeringFac ? <ActivityIndicator size="small" color="#FFFFFF" /> : <Text style={styles.confirmBtnText}>Submit for Verification</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* MODAL 5: Owner - Weigh & Store at Gate */}
        <Modal visible={receiveModalVisible} animationType="slide" transparent>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Gate Weighment & Storage</Text>
                <TouchableOpacity onPress={() => setReceiveModalVisible(false)}>
                  <Ionicons name="close" size={24} color="#64748B" />
                </TouchableOpacity>
              </View>

              <Text style={styles.inputLabel}>Actual Received Weight (MT)</Text>
              <TextInput style={styles.input} value={receivedQtyMt} onChangeText={setReceivedQtyMt} keyboardType="numeric" />

              <Text style={[styles.inputLabel, { marginTop: 10 }]}>Quality Inspection Grade</Text>
              <TextInput style={styles.input} value={qualityGrade} onChangeText={setQualityGrade} />

              <View style={styles.formRow}>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <Text style={styles.inputLabel}>Chamber ID</Text>
                  <TextInput style={styles.input} value={chamberId} onChangeText={setChamberId} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.inputLabel}>Rack / Floor</Text>
                  <TextInput style={styles.input} value={rackNo} onChangeText={setRackNo} />
                </View>
              </View>

              <TouchableOpacity style={styles.confirmBtn} onPress={handleReceiveAndStore}>
                <Text style={styles.confirmBtnText}>Confirm Weighment & Allocate Chamber</Text>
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
  vaultBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#E0F2FE",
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
  facilityCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  facCardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  facName: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#1E293B",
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
  facProvider: {
    fontSize: 11,
    color: "#0284C7",
    fontWeight: "600",
    marginTop: 2,
  },
  facAddress: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 2,
  },
  pricePill: {
    alignItems: "flex-end",
  },
  pricePillAmount: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#16A34A",
  },
  pricePillUnit: {
    fontSize: 9,
    color: "#64748B",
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
    fontSize: 11,
    color: "#475569",
    fontWeight: "600",
  },
  capacityValHighlight: {
    fontSize: 11,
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
    fontSize: 10,
    color: "#64748B",
    marginTop: 4,
  },
  specsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    paddingTop: 8,
    marginBottom: 8,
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
  facActionsRow: {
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
  bookBtnDisabled: {
    backgroundColor: "#CBD5E1",
  },
  bookBtnText: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  bookingCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  bookingCardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  bookingFacility: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#1E293B",
  },
  bookingId: {
    fontSize: 10,
    color: "#64748B",
  },
  chamberBadge: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#0284C7",
    marginTop: 2,
  },
  statusPillActive: {
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusStored: {
    backgroundColor: "#DCFCE7",
  },
  statusCompleted: {
    backgroundColor: "#E0F2FE",
  },
  statusPillActiveText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#D97706",
  },
  bookingDetailsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  bookingCrop: {
    fontSize: 11,
    color: "#334155",
  },
  bookingCost: {
    fontSize: 11,
    color: "#334155",
  },
  bookingDateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
  },
  bookingDateText: {
    fontSize: 10,
    color: "#64748B",
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 4,
  },
  invoiceBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F0F9FF",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    gap: 4,
    borderWidth: 1,
    borderColor: "#BAE6FD",
  },
  invoiceBtnText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#0284C7",
  },
  alertBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F0FDF4",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginTop: 8,
    gap: 6,
  },
  alertBoxText: {
    fontSize: 10,
    color: "#059669",
    fontWeight: "600",
  },
  inventoryCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  inventoryCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  inventoryLotId: {
    fontSize: 10,
    color: "#64748B",
    fontWeight: "bold",
  },
  inventoryCropName: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#1E293B",
  },
  inventoryFarmerInfo: {
    fontSize: 10,
    color: "#64748B",
  },
  inventoryStatusBadge: {
    backgroundColor: "#DCFCE7",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: "flex-start",
  },
  inventoryStatusText: {
    fontSize: 9,
    fontWeight: "bold",
    color: "#16A34A",
  },
  inventoryChamberRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  inventoryChamberText: {
    fontSize: 11,
    color: "#0284C7",
    fontWeight: "600",
  },
  inventoryMetricsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#F8FAFC",
    padding: 8,
    borderRadius: 8,
    marginBottom: 10,
  },
  metricBlock: {
    alignItems: "center",
  },
  metricLabel: {
    fontSize: 9,
    color: "#94A3B8",
  },
  metricValue: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#1E293B",
  },
  releaseBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#D97706",
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  releaseBtnText: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  ownerActionsCard: {
    backgroundColor: "#F0FDF4",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#BBF7D0",
    marginBottom: 14,
  },
  ownerActionsTitle: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#166534",
    marginBottom: 8,
  },
  ownerActionBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#16A34A",
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  ownerActionBtnText: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  ownerDecisionRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 8,
  },
  acceptBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#16A34A",
    paddingVertical: 7,
    borderRadius: 6,
    gap: 4,
  },
  rejectBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#DC2626",
    paddingVertical: 7,
    borderRadius: 6,
    gap: 4,
  },
  receiveGateBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#0284C7",
    paddingVertical: 7,
    borderRadius: 6,
    gap: 4,
  },
  decisionBtnText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  approveReleaseBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#16A34A",
    paddingVertical: 8,
    borderRadius: 6,
    gap: 6,
  },
  approveReleaseBtnText: {
    fontSize: 11,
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
  invoiceFacility: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#1E293B",
  },
  invoiceMeta: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 2,
  },
});
