import { Platform } from "react-native";

/**
 * Safely navigates back without throwing "The action 'GO_BACK' was not handled by any navigator".
 * If there is no navigation stack history, it gracefully replaces the route to the main dashboard.
 */
export function safeGoBack(router: any, fallbackRoute: string = "/(tabs)") {
  try {
    if (router && typeof router.canGoBack === "function" && router.canGoBack()) {
      router.back();
      return;
    }
  } catch (err) {
    console.log("Safe back caught error:", err);
  }

  // Graceful fallback to dashboard
  try {
    if (router && typeof router.replace === "function") {
      router.replace(fallbackRoute as any);
    } else if (router && typeof router.push === "function") {
      router.push(fallbackRoute as any);
    }
  } catch (navErr) {
    console.log("Fallback navigation notice:", navErr);
  }
}
