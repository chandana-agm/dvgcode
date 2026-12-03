import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, Platform, ActivityIndicator, Dimensions } from "react-native";
import { Ionicons, MaterialCommunityIcons, FontAwesome5, Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { safeGoBack } from "../utils/safeNavigation";

const { width } = Dimensions.get('window');

// Global cache to prevent redundant fetches and make transitions instant
let weatherCache: { data: any, timestamp: number } | null = null;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export default function WeatherScreen() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [weatherData, setWeatherData] = useState<any>(null);
    const [locationName, setLocationName] = useState<string>("Tumakuru");
    const [stateName, setStateName] = useState<string>("Karnataka");

    useEffect(() => {
        fetchWeatherData();
    }, []);

    const fetchWeatherData = async () => {
        // Use cache if available and fresh
        if (weatherCache && (Date.now() - weatherCache.timestamp < CACHE_DURATION)) {
            setWeatherData(weatherCache.data);
            setLoading(false);
            return;
        }

        setLoading(true);
        try {
            let lat = 13.34;
            let lon = 77.10;
            let city = locationName;
            let state = stateName;

            // 1. Check cached device location from home screen
            try {
                const savedLoc = await AsyncStorage.getItem('cached_device_location');
                if (savedLoc) {
                    const parsed = JSON.parse(savedLoc);
                    if (parsed.lat && parsed.lon) {
                        lat = parsed.lat;
                        lon = parsed.lon;
                    }
                    if (parsed.city) city = parsed.city;
                    if (parsed.state) state = parsed.state;
                }
            } catch (e) {}

            // 2. Direct device location check
            if (typeof navigator !== 'undefined' && navigator.geolocation) {
                try {
                    const pos: any = await new Promise((res) => {
                        navigator.geolocation.getCurrentPosition(res, () => res(null), { timeout: 6000, enableHighAccuracy: true });
                    });
                    if (pos && pos.coords) {
                        lat = pos.coords.latitude;
                        lon = pos.coords.longitude;
                        try {
                            const revRes = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`, {
                                headers: { 'User-Agent': 'GramSetuApp/1.0' }
                            });
                            const revData = await revRes.json();
                            const addr = revData.address || {};
                            city = addr.city || addr.town || addr.village || addr.county || addr.state_district || city;
                            state = addr.state || state;
                        } catch (e) {}
                    }
                } catch (e) {}
            }

            setLocationName(city);
            setStateName(state);

            // Optimized query: only essential fields for faster response with real coordinates
            const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,surface_pressure,visibility&hourly=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max&timezone=auto`);
            const data = await response.json();
            
            // Save to cache
            weatherCache = { data, timestamp: Date.now() };
            setWeatherData(data);
        } catch (error) {
            console.error("Weather fetch failed:", error);
            // If fetch fails but we have stale cache, use it as fallback
            if (weatherCache) {
                setWeatherData(weatherCache.data);
            }
        } finally {
            setLoading(false);
        }
    };

    if (loading || !weatherData) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#16A34A" />
                <Text style={styles.loadingText}>Fetching real-time weather...</Text>
            </View>
        );
    }

    const current = weatherData?.current;
    const daily = weatherData?.daily;
    const hourly = weatherData?.hourly;

    if (!current || !daily || !hourly) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#16A34A" />
                <Text style={styles.loadingText}>Preparing forecast...</Text>
            </View>
        );
    }

    const getWeatherDesc = (code: number) => {
        if (code === 0) return 'Sunny';
        if (code <= 3) return 'Partly Cloudy';
        if (code <= 48) return 'Foggy';
        if (code <= 55) return 'Drizzle';
        if (code <= 65) return 'Rainy';
        if (code <= 82) return 'Rain Showers';
        if (code >= 95) return 'Thunderstorm';
        return 'Cloudy';
    };

    const getWeatherIcon = (code: number) => {
        if (code === 0) return 'sunny';
        if (code <= 3) return 'partly-sunny';
        if (code <= 48) return 'cloudy';
        if (code <= 65) return 'rainy';
        if (code <= 82) return 'rainy';
        if (code >= 95) return 'thunderstorm';
        return 'partly-sunny';
    };

    return (
        <View style={styles.webContainer}>
            <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity 
                        onPress={() => safeGoBack(router)} 
                        style={styles.iconButton}
                    >
                        <Ionicons name="arrow-back" size={26} color="#1E293B" />
                    </TouchableOpacity>
                    <View style={styles.headerTitleContainer}>
                        <Text style={styles.headerTitle}>{locationName} Weather</Text>
                        <Text style={styles.locationText}>{locationName}, {stateName}</Text>
                    </View>
                    <TouchableOpacity style={styles.iconButton} onPress={fetchWeatherData}>
                        <Ionicons name="refresh" size={26} color="#1E293B" />
                    </TouchableOpacity>
                </View>

                {/* Main Temperature Card (MSN Weather Style) */}
                <View style={styles.mainCard}>
                    <View style={styles.mainTop}>
                        <View style={styles.locationBadge}>
                             <Text style={styles.badgeText}>{locationName}, {stateName}</Text>
                             <Text style={styles.updateText}>Updated just now</Text>
                        </View>
                        <View style={styles.unitToggle}>
                            <Text style={styles.unitText}>°F</Text>
                            <View style={styles.unitActive}><Text style={styles.unitTextActive}>°C</Text></View>
                        </View>
                    </View>

                    <View style={styles.mainContent}>
                        <Ionicons name={getWeatherIcon(current?.weather_code || 0)} size={100} color="#FBBF24" />
                        <View style={styles.tempGroup}>
                            <Text style={styles.tempText}>{Math.round(current?.temperature_2m || 0)}°</Text>
                            <View>
                                <Text style={styles.statusText}>{getWeatherDesc(current?.weather_code || 0)}</Text>
                                <Text style={styles.rangeText}>
                                    H:{Math.round(daily?.temperature_2m_max?.[0] || 0)}° 
                                    L:{Math.round(daily?.temperature_2m_min?.[0] || 0)}°
                                </Text>
                            </View>
                        </View>
                    </View>

                    {/* Hourly Mini Forecast */}
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.hourlyScroll}>
                        {hourly.time.slice(12, 19).map((time: string, i: number) => {
                            const hIndex = i + 12;
                            const t = new Date(time).getHours();
                            const ampm = t >= 12 ? 'PM' : 'AM';
                            const hourLabel = (t % 12 || 12) + ampm;
                            return (
                                <View key={i} style={styles.hourItem}>
                                    <Text style={styles.hourText}>{hourLabel}</Text>
                                    <Ionicons name={getWeatherIcon(hourly?.weather_code?.[hIndex] || 0)} size={20} color="#FBBF24" />
                                    <Text style={styles.hourTemp}>{Math.round(hourly?.temperature_2m?.[hIndex] || 0)}°</Text>
                                    <View style={styles.rainChance}>
                                        <Ionicons name="water" size={10} color="#3B82F6" />
                                        <Text style={styles.rainText}>{hourly.chance_of_rain ? hourly.chance_of_rain[hIndex] : 0}%</Text>
                                    </View>
                                </View>
                            );
                        })}
                    </ScrollView>
                </View>

                {/* Details Grid (Matching Screenshot) */}
                <View style={styles.grid}>
                    <View style={styles.gridItem}>
                        <View style={styles.itemHeader}>
                            <Text style={styles.itemLabel}>Visibility</Text>
                        </View>
                        <Text style={styles.itemValue}>{current.visibility / 1000} <Text style={styles.itemUnit}>km</Text></Text>
                        <Text style={styles.itemSub}>{current.visibility > 8000 ? "Excellent" : "Moderate"}</Text>
                        <View style={styles.visualizer}>
                            {[...Array(5)].map((_, i) => (
                                <View key={i} style={[styles.visBar, { width: 10 + i * 15, backgroundColor: i < (current.visibility / 2000) ? '#16A34A' : '#E2E8F0' }]} />
                            ))}
                        </View>
                    </View>

                    {/* Wind */}
                    <View style={styles.gridItem}>
                         <View style={styles.itemHeader}>
                            <Text style={styles.itemLabel}>Wind</Text>
                            <Ionicons name="chevron-forward" size={16} color="#CBD5E1" />
                        </View>
                        <View style={styles.windDial}>
                             <Ionicons name="navigate" size={30} color="#3B82F6" style={{ transform: [{ rotate: '45deg' }] }} />
                             <View style={styles.windStats}>
                                <Text style={styles.itemValue}>{current.wind_speed_10m} <Text style={styles.itemUnit}>km/h</Text></Text>
                                <Text style={styles.itemSub}>Force: Light</Text>
                             </View>
                        </View>
                    </View>

                    {/* Pressure */}
                    <View style={styles.gridItem}>
                        <View style={styles.itemHeader}>
                            <Text style={styles.itemLabel}>Pressure</Text>
                        </View>
                        <Text style={styles.itemValue}>{Math.round(current.surface_pressure)} <Text style={styles.itemUnit}>mb</Text></Text>
                        <Text style={styles.itemSub}>Steady</Text>
                        <View style={styles.pressureLine}>
                            <View style={styles.line} />
                            <View style={[styles.dot, { left: '50%' }]} />
                        </View>
                    </View>

                    {/* Humidity */}
                    <View style={styles.gridItem}>
                        <View style={styles.itemHeader}>
                            <Text style={styles.itemLabel}>Humidity</Text>
                            <Ionicons name="chevron-forward" size={16} color="#CBD5E1" />
                        </View>
                        <Text style={styles.itemValue}>{current.relative_humidity_2m}%</Text>
                        <Text style={styles.itemSub}>Feels like: {Math.round(current.apparent_temperature)}°</Text>
                        <View style={styles.humidityBars}>
                             {[...Array(8)].map((_, i) => (
                                <View key={i} style={[styles.humBar, { 
                                    height: 10 + (current.relative_humidity_2m / (i + 2)) * 0.5, 
                                    backgroundColor: i < (current.relative_humidity_2m / 12) ? '#3B82F6' : '#E2E8F0' 
                                }]} />
                            ))}
                        </View>
                    </View>

                    {/* UV Index */}
                    <View style={styles.gridItem}>
                        <View style={styles.itemHeader}>
                            <Text style={styles.itemLabel}>UV Index</Text>
                        </View>
                        <Text style={styles.itemValue}>{Math.round(daily.uv_index_max[0])}</Text>
                        <Text style={styles.itemSub}>{daily.uv_index_max[0] > 5 ? "High" : "Low"}</Text>
                        <View style={styles.uvArc}>
                             <View style={styles.arcBase} />
                             <View style={[styles.arcValue, { transform: [{ rotate: `${(daily.uv_index_max[0] / 11) * 180}deg` }] }]} />
                        </View>
                    </View>

                    {/* Sun Hours */}
                    <View style={styles.gridItem}>
                        <View style={styles.itemHeader}>
                            <Text style={styles.itemLabel}>Sun hours</Text>
                        </View>
                        <View style={styles.sunGraphic}>
                             <View style={styles.sunArc} />
                             <Ionicons name="sunny" size={20} color="#FBBF24" style={styles.sunIcon} />
                        </View>
                        <View style={styles.sunTimes}>
                            <View>
                                <Text style={styles.timeValue}>{daily.sunrise[0].split('T')[1]}</Text>
                                <Text style={styles.timeLabel}>Sunrise</Text>
                            </View>
                            <View style={{ alignItems: 'flex-end' }}>
                                <Text style={styles.timeValue}>{daily.sunset[0].split('T')[1]}</Text>
                                <Text style={styles.timeLabel}>Sunset</Text>
                            </View>
                        </View>
                    </View>
                </View>

                {/* Next 3 Days Forecast */}
                <View style={styles.forecastSection}>
                    <Text style={styles.sectionTitle}>Next 3 Days</Text>
                    {daily.time.slice(1, 4).map((time: string, i: number) => {
                        const dIndex = i + 1;
                        const dateObj = new Date(time);
                        const dateLabel = dateObj.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' });
                        return (
                            <View key={i} style={styles.forecastRow}>
                                <Text style={styles.fDate}>{dateLabel}</Text>
                                <Ionicons name={getWeatherIcon(daily.weather_code[dIndex])} size={24} color="#FBBF24" />
                                <View style={styles.fTempRange}>
                                    <Text style={styles.fHigh}>{Math.round(daily.temperature_2m_max[dIndex])}°</Text>
                                    <View style={styles.fBar} />
                                    <Text style={styles.fLow}>{Math.round(daily.temperature_2m_min[dIndex])}°</Text>
                                </View>
                            </View>
                        );
                    })}
                </View>

                <View style={{ height: 40 }} />
            </ScrollView>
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
        backgroundColor: '#F8FAFC',
        width: '100%',
        maxWidth: 1100,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
    },
    loadingText: {
        marginTop: 15,
        color: '#64748B',
        fontSize: 16,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
    },
    iconButton: {
        padding: 8,
    },
    headerTitleContainer: {
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1E293B',
    },
    locationText: {
        fontSize: 12,
        color: '#64748B',
        marginTop: 2,
    },
    mainCard: {
        backgroundColor: '#FFFFFF',
        marginHorizontal: 20,
        borderRadius: 24,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 3,
        marginBottom: 20,
    },
    mainTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 20,
    },
    locationBadge: {
        flex: 1,
    },
    badgeText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#1E293B',
    },
    updateText: {
        fontSize: 11,
        color: '#94A3B8',
        marginTop: 2,
    },
    unitToggle: {
        flexDirection: 'row',
        backgroundColor: '#F1F5F9',
        borderRadius: 12,
        padding: 4,
    },
    unitText: {
        fontSize: 12,
        paddingHorizontal: 8,
        color: '#64748B',
    },
    unitActive: {
        backgroundColor: '#FFFFFF',
        borderRadius: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    unitTextActive: {
        fontSize: 12,
        paddingHorizontal: 8,
        fontWeight: 'bold',
        color: '#1E293B',
    },
    mainContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 20,
        marginBottom: 25,
    },
    tempGroup: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 15,
    },
    tempText: {
        fontSize: 64,
        fontWeight: 'bold',
        color: '#1E293B',
    },
    statusText: {
        fontSize: 22,
        fontWeight: '600',
        color: '#1E293B',
    },
    rangeText: {
        fontSize: 14,
        color: '#64748B',
        marginTop: 2,
    },
    hourlyScroll: {
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
        paddingTop: 15,
    },
    hourItem: {
        alignItems: 'center',
        marginRight: 25,
        gap: 8,
    },
    hourText: {
        fontSize: 11,
        color: '#64748B',
        fontWeight: '600',
    },
    hourTemp: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#1E293B',
    },
    rainChance: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
    },
    rainText: {
        fontSize: 10,
        color: '#3B82F6',
        fontWeight: 'bold',
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        paddingHorizontal: 15,
        justifyContent: 'space-between',
    },
    gridItem: {
        width: '47%',
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        padding: 16,
        marginBottom: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
    },
    itemHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    itemLabel: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: 'bold',
    },
    itemValue: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1E293B',
    },
    itemUnit: {
        fontSize: 12,
        color: '#94A3B8',
    },
    itemSub: {
        fontSize: 11,
        color: '#94A3B8',
        marginTop: 2,
    },
    visualizer: {
        marginTop: 12,
        gap: 4,
    },
    visBar: {
        height: 4,
        borderRadius: 2,
    },
    windDial: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginTop: 5,
    },
    windStats: {
        flex: 1,
    },
    pressureLine: {
        height: 20,
        justifyContent: 'center',
        marginTop: 10,
    },
    line: {
        height: 4,
        backgroundColor: '#F1F5F9',
        borderRadius: 2,
    },
    dot: {
        position: 'absolute',
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: '#3B82F6',
        borderWidth: 2,
        borderColor: '#FFFFFF',
    },
    humidityBars: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        gap: 4,
        height: 35,
        marginTop: 10,
    },
    humBar: {
        flex: 1,
        borderRadius: 2,
    },
    uvArc: {
        height: 40,
        justifyContent: 'flex-end',
        alignItems: 'center',
        marginTop: 10,
    },
    arcBase: {
        width: 60,
        height: 30,
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        borderWidth: 6,
        borderColor: '#F1F5F9',
        borderBottomWidth: 0,
    },
    arcValue: {
        position: 'absolute',
        bottom: 0,
        width: 60,
        height: 30,
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        borderWidth: 6,
        borderColor: '#F59E0B',
        borderBottomWidth: 0,
    },
    sunGraphic: {
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 5,
    },
    sunArc: {
        width: '100%',
        height: 2,
        backgroundColor: '#F1F5F9',
    },
    sunIcon: {
        position: 'absolute',
        top: 0,
    },
    sunTimes: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 10,
    },
    timeValue: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#1E293B',
    },
    timeLabel: {
        fontSize: 9,
        color: '#94A3B8',
    },
    forecastSection: {
        paddingHorizontal: 20,
        marginTop: 10,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#1E293B',
        marginBottom: 15,
    },
    forecastRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#FFFFFF',
        padding: 15,
        borderRadius: 16,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    fDate: {
        fontSize: 13,
        color: '#64748B',
        fontWeight: '600',
        width: 100,
    },
    fTempRange: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    fHigh: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#1E293B',
    },
    fLow: {
        fontSize: 14,
        color: '#94A3B8',
    },
    fBar: {
        width: 60,
        height: 4,
        backgroundColor: '#F1F5F9',
        borderRadius: 2,
    }
});
