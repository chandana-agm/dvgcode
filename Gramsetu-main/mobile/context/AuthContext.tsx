import React, { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, User, signOut as firebaseSignOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { auth, db } from "../firebase";

export interface UserProfile {
  name: string;
  phone: string;
  village: string;
  documents?: any;
}

export interface AuthContextType {
  user: any | null;
  userProfile: UserProfile | null;
  loading: boolean;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  loginAsDemo: () => void;
  setUserSession: (user: any, profile: UserProfile) => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  userProfile: null,
  loading: true,
  logout: async () => {},
  refreshProfile: async () => {},
  loginAsDemo: () => {},
  setUserSession: async () => {},
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<any | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Restore cached session on startup (Offline-First support)
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const cachedUser = await AsyncStorage.getItem("@gramsetu_user");
        const cachedProfile = await AsyncStorage.getItem("@gramsetu_profile");

        if (cachedUser && cachedProfile) {
          const parsedUser = JSON.parse(cachedUser);
          const parsedProfile = JSON.parse(cachedProfile);
          setUser(parsedUser);
          setUserProfile(parsedProfile);
          setLoading(false);
          return;
        }
      } catch (err) {
        console.log("Session restore notice:", err);
      }

      // Also listen to Firebase auth changes if available
      try {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
          if (user?.uid === "demo_uid" || user?.isCustomAuth) return;
          if (currentUser) {
            setUser(currentUser);
            fetchFirebaseProfile(currentUser);
          }
          setLoading(false);
        });
        return unsubscribe;
      } catch (fbErr) {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  const fetchFirebaseProfile = async (currentUser: User) => {
    if (currentUser.uid === "demo_uid") {
      setUserProfile({
        name: "Ramesh Hegde",
        phone: "9876543210",
        village: "Dharwad"
      });
      return;
    }
    try {
      const docRef = doc(db, "users", currentUser.uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data() as UserProfile;
        setUserProfile(data);
        await AsyncStorage.setItem("@gramsetu_profile", JSON.stringify(data));
        return;
      }
    } catch (err) {
      console.log("Firestore profile fetch notice:", err);
    }
    // Reliable fallback so screens like Kisan Card are never blocked by Firestore permissions
    const fallbackProfile: UserProfile = {
      name: currentUser.displayName || "Ramesh Hegde",
      phone: currentUser.phoneNumber || "9876543210",
      village: "Dharwad",
    };
    setUserProfile(fallbackProfile);
    await AsyncStorage.setItem("@gramsetu_profile", JSON.stringify(fallbackProfile));
  };

  const setUserSession = async (userObj: any, profileObj: UserProfile) => {
    try {
      const enhancedUser = {
        ...userObj,
        isCustomAuth: true,
      };
      setUser(enhancedUser);
      setUserProfile(profileObj);

      await AsyncStorage.setItem("@gramsetu_user", JSON.stringify(enhancedUser));
      await AsyncStorage.setItem("@gramsetu_profile", JSON.stringify(profileObj));
      // Also cache profile by phone number for offline re-login
      if (profileObj.phone) {
        await AsyncStorage.setItem(`@user_${profileObj.phone}`, JSON.stringify(profileObj));
      }
    } catch (e) {
      console.error("Error setting user session:", e);
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem("@gramsetu_user");
      await AsyncStorage.removeItem("@gramsetu_profile");
      setUser(null);
      setUserProfile(null);
      try {
        await firebaseSignOut(auth);
      } catch (e) {
        // Ignore if offline
      }
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  const loginAsDemo = async () => {
    setLoading(true);
    const demoUser = {
      uid: "demo_uid",
      email: "demo@gramsetu.com",
      isCustomAuth: true,
    };
    const demoProfile: UserProfile = {
      name: "Ramesh Hegde (Demo)",
      phone: "9876543210",
      village: "Dharwad"
    };

    await setUserSession(demoUser, demoProfile);
    setLoading(false);
  };

  const refreshProfile = async () => {
    if (user && user.uid && !user.isCustomAuth) {
      await fetchFirebaseProfile(user);
    }
  };

  return (
    <AuthContext.Provider value={{ user, userProfile, loading, logout, refreshProfile, loginAsDemo, setUserSession }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
