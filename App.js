// App.js
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useRef, useState } from "react";
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useColorScheme,
  Alert,
} from "react-native";
import SensorCard from "./components/SensorCard";
import mqtt from "mqtt";

// Importando os temas
import { lightTheme } from "./themes/light";
import { darkTheme } from "./themes/dark";

// Polyfills para mqtt.js funcionar no React Native/Expo
import { Buffer } from "buffer";
import process from "process";
import { decode, encode } from "base-64";

if (!global.Buffer) global.Buffer = Buffer;
if (!global.process) global.process = process;
if (!global.atob) global.atob = decode;
if (!global.btoa) global.btoa = encode;

export default function App() {
  const colorScheme = useColorScheme(); // detecta se o celular está em light ou dark
  const theme = colorScheme === "dark" ? darkTheme : lightTheme;

  const [temperature, setTemperature] = useState(null);
  const [humidity, setHumidity] = useState(null);
  const [tempMin, setTempMin] = useState(null);
  const [tempMax, setTempMax] = useState(null);
  const [humMin, setHumMin] = useState(null);
  const [humMax, setHumMax] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [isConnected, setIsConnected] = useState(false);

  const mqttClient = useRef(null);
  const MQTT_URL = "ws://broker.hivemq.com:8000/mqtt";
  const MQTT_TOPIC = "profcastello/temperatura";

  useEffect(() => {
    const client = mqtt.connect(MQTT_URL);
    mqttClient.current = client;

    client.on("connect", () => {
      setIsConnected(true);
      client.subscribe(MQTT_TOPIC);
    });

    client.on("message", (topic, message) => {
      try {
        const data = JSON.parse(message.toString());
        if (typeof data.temperatura === "number" && typeof data.umidade === "number") {
          updateSensorData(data.temperatura, data.umidade);
        }
      } catch {
        console.log("Mensagem MQTT inválida:", message.toString());
      }
    });

    client.on("error", (err) => {
      setIsConnected(false);
      Alert.alert("Erro MQTT", err.message);
    });

    client.on("close", () => setIsConnected(false));

    return () => client.end(true);
  }, []);

  const updateSensorData = (temp, hum) => {
    setTemperature(temp);
    setTempMin(prev => (prev === null || temp < prev ? temp : prev));
    setTempMax(prev => (prev === null || temp > prev ? temp : prev));

    setHumidity(hum);
    setHumMin(prev => (prev === null || hum < prev ? hum : prev));
    setHumMax(prev => (prev === null || hum > prev ? hum : prev));
  };

  const getTemperatureProgress = () => (temperature !== null ? Math.max(0, Math.min(100, ((temperature + 10) / 60) * 100)) : 0);
  const getHumidityProgress = () => (humidity !== null ? Math.max(0, Math.min(100, humidity)) : 0);

  const onRefresh = async () => {
    setRefreshing(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setRefreshing(false);
  };

  const styles = createStyles(theme);

  return (
    <View style={styles.container}>
      <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>🌡️ Dashboard IoT</Text>
          <View style={styles.connectionStatus}>
            <Text style={styles.connectionText}>{isConnected ? "🟢 Conectado" : "🔴 Desconectado"}</Text>
          </View>
        </View>

        <SensorCard
          title="Temperatura"
          value={temperature}
          unit="°C"
          icon="🌡️"
          progress={getTemperatureProgress()}
          min={tempMin}
          max={tempMax}
          theme={theme}
        />
        <SensorCard
          title="Umidade"
          value={humidity}
          unit="%"
          icon="💧"
          progress={getHumidityProgress()}
          min={humMin}
          max={humMax}
          theme={theme}
        />
      </ScrollView>
    </View>
  );
}

const createStyles = (theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    scrollContainer: {
      padding: 16,
      paddingBottom: 40,
    },
    header: {
      marginTop: 60,
      marginBottom: 24,
      alignItems: "center",
    },
    headerTitle: {
      fontSize: 26,
      fontWeight: "700",
      color: theme.text,
      letterSpacing: 1.2,
    },
    connectionStatus: {
      marginTop: 8,
      paddingVertical: 6,
      paddingHorizontal: 14,
      borderRadius: 12,
      backgroundColor: theme.card,
      borderWidth: 1,
      borderColor: theme.primary,
    },
    connectionText: {
      fontSize: 14,
      fontWeight: "500",
      color: theme.text,
    },
  });
