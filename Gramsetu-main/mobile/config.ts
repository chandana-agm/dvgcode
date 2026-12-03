import { Platform } from "react-native";

const LAN_IP = "10.149.18.5";

export const API_URL =
  Platform.OS === "web" && typeof window !== "undefined" && window.location?.hostname
    ? `http://${window.location.hostname}:8000`
    : `http://${LAN_IP}:8000`;

