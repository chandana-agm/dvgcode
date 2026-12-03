import React, { useState } from "react";
import { View, Text, StyleSheet, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Alert, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { auth, db } from "../firebase";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useAuth, UserProfile } from "../context/AuthContext";
import { API_URL } from "../config";

export default function AuthScreen() {
    const [isLogin, setIsLogin] = useState(true);
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");
    const [village, setVillage] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();
    const { loginAsDemo, setUserSession } = useAuth();

    const handleAuth = async () => {
        const cleanPhone = phone.replace(/[^0-9]/g, "").trim();

        if (!cleanPhone || cleanPhone.length < 10) {
            Alert.alert("Invalid Phone Number", "Please enter a valid 10-digit mobile number.");
            return;
        }

        if (!password.trim()) {
            Alert.alert("Missing Password", "Please enter your password or 4-digit PIN.");
            return;
        }

        if (!isLogin && !name.trim()) {
            Alert.alert("Missing Name", "Please enter your full name to create an account.");
            return;
        }

        setLoading(true);

        const email = `farmer_${cleanPhone}@gramsetu.com`;
        // Firebase strictly enforces minimum 6 characters for passwords.
        // Pad 4-digit PINs safely so Firebase doesn't throw auth/weak-password.
        const firebasePassword = password.trim().length < 6 ? `${password.trim()}_gramsetu` : password.trim();
        const userVillage = village.trim() || "Varur";
        const userName = name.trim() || `Farmer (${cleanPhone.slice(-4)})`;

        try {
            if (!isLogin) {
                // ==================== SIGN UP (CREATE ACCOUNT) ====================
                let createdUserId = `USR-KA-${Date.now().toString(36).toUpperCase()}`;

                // 1. Register with Backend SQLite (gramsetu.db)
                try {
                    const backendRes = await fetch(`${API_URL}/auth/register`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            phone: cleanPhone,
                            name: userName,
                            password: password.trim(),
                            pin: password.trim().slice(0, 4),
                            village: userVillage,
                            district: "Dharwad",
                            role: "farmer"
                        })
                    });
                    const resJson = await backendRes.json();
                    if (backendRes.ok && resJson.user_id) {
                        createdUserId = resJson.user_id;
                    }
                } catch (apiErr) {
                    console.log("Backend offline/unreachable during registration; proceeding with local storage:", apiErr);
                }

                // 2. Register with Firebase (if available)
                try {
                    const userCred = await createUserWithEmailAndPassword(auth, email, firebasePassword);
                    createdUserId = userCred.user.uid;
                    try {
                        await setDoc(doc(db, "users", createdUserId), {
                            name: userName,
                            phone: cleanPhone,
                            village: userVillage,
                            createdAt: new Date().toISOString()
                        });
                    } catch (fsErr) {
                        console.log("Firestore profile sync skipped:", fsErr);
                    }
                } catch (fbErr: any) {
                    console.log("Firebase registration notice:", fbErr?.code || fbErr?.message);
                    // If user already exists in Firebase, attempt immediate sign-in
                    if (fbErr?.code === "auth/email-already-in-use") {
                        try {
                            const cred = await signInWithEmailAndPassword(auth, email, firebasePassword);
                            createdUserId = cred.user.uid;
                        } catch (e) {
                            // Continue with custom user session
                        }
                    }
                }

                // 3. Set persistent authenticated session
                const userObj = {
                    uid: createdUserId,
                    email: email,
                    phone: cleanPhone,
                    name: userName,
                };
                const profileObj: UserProfile = {
                    name: userName,
                    phone: cleanPhone,
                    village: userVillage,
                };

                await setUserSession(userObj, profileObj);
                router.replace("/(tabs)");
            } else {
                // ==================== LOGIN (SIGN IN) ====================
                let authenticated = false;
                let activeName = userName;
                let activeVillage = userVillage;
                let activeUid = `usr_${cleanPhone}`;

                // 1. Check Backend SQLite Authentication
                try {
                    const backendRes = await fetch(`${API_URL}/auth/login`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            phone: cleanPhone,
                            password: password.trim(),
                            pin: password.trim()
                        })
                    });
                    const resJson = await backendRes.json();
                    if (backendRes.ok && resJson.status === "success") {
                        authenticated = true;
                        activeName = resJson.user.name || activeName;
                        activeVillage = resJson.user.village || activeVillage;
                        activeUid = resJson.user.id || activeUid;
                    }
                } catch (apiErr) {
                    console.log("Backend login check notice:", apiErr);
                }

                // 2. Check Firebase Authentication
                if (!authenticated) {
                    try {
                        const userCred = await signInWithEmailAndPassword(auth, email, firebasePassword);
                        authenticated = true;
                        activeUid = userCred.user.uid;
                    } catch (fbErr: any) {
                        console.log("Firebase login attempt:", fbErr?.code);
                    }
                }

                // 3. Check Local Stored Account (Offline-First)
                if (!authenticated) {
                    const cachedProfileStr = await AsyncStorage.getItem(`@user_${cleanPhone}`);
                    if (cachedProfileStr) {
                        const cachedProf = JSON.parse(cachedProfileStr);
                        authenticated = true;
                        activeName = cachedProf.name || activeName;
                        activeVillage = cachedProf.village || activeVillage;
                    }
                }

                if (authenticated) {
                    const userObj = {
                        uid: activeUid,
                        email: email,
                        phone: cleanPhone,
                        name: activeName,
                    };
                    const profileObj: UserProfile = {
                        name: activeName,
                        phone: cleanPhone,
                        village: activeVillage,
                    };

                    await setUserSession(userObj, profileObj);
                    router.replace("/(tabs)");
                } else {
                    Alert.alert(
                        "Account Not Found",
                        "We couldn't verify this account.\n\nPlease tap the 'Sign Up' tab at the top to create your account, or tap 'Try Demo / Skip Login'."
                    );
                }
            }
        } catch (err: any) {
            console.error("Authentication handler error:", err);
            Alert.alert("Authentication Notice", err?.message || "Please check your network and try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.container}>
            <View style={styles.content}>
                <View style={styles.header}>
                    <Ionicons name="leaf" size={50} color="#16A34A" />
                    <Text style={styles.title}>GramSetu</Text>
                    <Text style={styles.subtitle}>Empowering the Rural Ecosystem</Text>
                </View>

                <View style={styles.card}>
                    <View style={styles.tabContainer}>
                        <TouchableOpacity 
                            style={[styles.tab, isLogin && styles.activeTab]} 
                            onPress={() => setIsLogin(true)}
                        >
                            <Text style={[styles.tabText, isLogin && styles.activeTabText]}>Login</Text>
                        </TouchableOpacity>
                        <TouchableOpacity 
                            style={[styles.tab, !isLogin && styles.activeTab]} 
                            onPress={() => setIsLogin(false)}
                        >
                            <Text style={[styles.tabText, !isLogin && styles.activeTabText]}>Sign Up</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.form}>
                        {!isLogin && (
                            <View style={styles.inputGroup}>
                                <Ionicons name="person-outline" size={20} color="#64748B" style={styles.inputIcon} />
                                <TextInput 
                                    style={styles.input} 
                                    placeholder="Full Name (e.g. Ramesh Hegde)" 
                                    placeholderTextColor="#94A3B8"
                                    value={name}
                                    onChangeText={setName}
                                />
                            </View>
                        )}
                        
                        <View style={styles.inputGroup}>
                            <Ionicons name="call-outline" size={20} color="#64748B" style={styles.inputIcon} />
                            <TextInput 
                                style={styles.input} 
                                placeholder="10-Digit Mobile Number" 
                                placeholderTextColor="#94A3B8"
                                keyboardType="phone-pad"
                                value={phone}
                                onChangeText={setPhone}
                                autoCapitalize="none"
                            />
                        </View>

                        {!isLogin && (
                            <View style={styles.inputGroup}>
                                <Ionicons name="home-outline" size={20} color="#64748B" style={styles.inputIcon} />
                                <TextInput 
                                    style={styles.input} 
                                    placeholder="Village (e.g. Varur)" 
                                    placeholderTextColor="#94A3B8"
                                    value={village}
                                    onChangeText={setVillage}
                                />
                            </View>
                        )}

                        <View style={styles.inputGroup}>
                            <Ionicons name="lock-closed-outline" size={20} color="#64748B" style={styles.inputIcon} />
                            <TextInput 
                                style={styles.input} 
                                placeholder="Password or 4-Digit PIN" 
                                placeholderTextColor="#94A3B8"
                                secureTextEntry
                                value={password}
                                onChangeText={setPassword}
                            />
                        </View>

                        <TouchableOpacity 
                            style={styles.submitBtn} 
                            onPress={handleAuth}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="#FFFFFF" />
                            ) : (
                                <Text style={styles.submitBtnText}>{isLogin ? "Login to GramSetu" : "Create Account"}</Text>
                            )}
                        </TouchableOpacity>

                        <TouchableOpacity 
                            style={styles.demoBtn} 
                            onPress={loginAsDemo}
                        >
                            <Text style={styles.demoBtnText}>⚡ Try Demo / Skip Login</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F0FDF4',
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        padding: 24,
        maxWidth: Platform.OS === 'web' ? 450 : '100%',
        alignSelf: 'center',
        width: '100%',
    },
    header: {
        alignItems: 'center',
        marginBottom: 40,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#16A34A',
        marginTop: 10,
    },
    subtitle: {
        fontSize: 16,
        color: '#475569',
        marginTop: 5,
    },
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 24,
        padding: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
        elevation: 5,
    },
    tabContainer: {
        flexDirection: 'row',
        backgroundColor: '#F1F5F9',
        borderRadius: 12,
        padding: 4,
        marginBottom: 24,
    },
    tab: {
        flex: 1,
        paddingVertical: 12,
        alignItems: 'center',
        borderRadius: 8,
    },
    activeTab: {
        backgroundColor: '#FFFFFF',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
    },
    tabText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#64748B',
    },
    activeTabText: {
        color: '#16A34A',
    },
    form: {
        marginTop: 10,
    },
    inputGroup: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 12,
        paddingHorizontal: 16,
        marginBottom: 16,
        height: 56,
    },
    inputIcon: {
        marginRight: 12,
    },
    input: {
        flex: 1,
        height: '100%',
        fontSize: 16,
        color: '#0F172A',
    },
    submitBtn: {
        backgroundColor: '#16A34A',
        borderRadius: 12,
        height: 56,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
    },
    submitBtnText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
    },
    demoBtn: {
        backgroundColor: '#F1F5F9',
        borderRadius: 12,
        height: 56,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    demoBtnText: {
        color: '#475569',
        fontSize: 16,
        fontWeight: 'bold',
    }
});
