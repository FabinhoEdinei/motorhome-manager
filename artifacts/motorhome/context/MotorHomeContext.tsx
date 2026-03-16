import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type ConnectionStatus = "connected" | "disconnected" | "connecting";
export type AlertSeverity = "info" | "warning" | "critical";

export interface SensorData {
  waterLevel: number; // 0-100%
  batteryLevel: number; // 0-100%
  solarPower: number; // Watts
  solarVoltage: number;
  batteryVoltage: number;
  waterTemperature: number; // Celsius
  externalTemperature: number;
  internalTemperature: number;
  lastUpdated: number; // timestamp
}

export interface Equipment {
  id: string;
  name: string;
  icon: string;
  category: "power" | "appliance" | "climate" | "security";
  isOn: boolean;
  power?: number; // Watts when on
}

export interface LightZone {
  id: string;
  name: string;
  icon: string;
  isOn: boolean;
  brightness: number; // 0-100
  color?: string;
}

export interface Alert {
  id: string;
  title: string;
  message: string;
  severity: AlertSeverity;
  timestamp: number;
  isRead: boolean;
  circuitId?: string;
}

export interface CircuitTest {
  id: string;
  name: string;
  description: string;
  lastTested: number | null;
  status: "ok" | "warning" | "fault" | "untested";
  autoTest: boolean;
  intervalHours: number;
}

export interface SystemConfig {
  waterLowAlert: number; // %
  batteryLowAlert: number; // %
  solarLowAlert: number; // Watts
  autoTestEnabled: boolean;
  bluetoothDevice: string;
  wifiDevice: string;
  temperatureUnit: "C" | "F";
  notifications: boolean;
}

interface MotorHomeContextValue {
  sensors: SensorData;
  equipment: Equipment[];
  lightZones: LightZone[];
  alerts: Alert[];
  circuitTests: CircuitTest[];
  config: SystemConfig;
  connectionStatus: ConnectionStatus;
  unreadAlerts: number;
  toggleEquipment: (id: string) => void;
  toggleLight: (id: string) => void;
  setLightBrightness: (id: string, brightness: number) => void;
  markAlertRead: (id: string) => void;
  clearAllAlerts: () => void;
  runCircuitTest: (id: string) => void;
  toggleAutoTest: (id: string) => void;
  updateConfig: (partial: Partial<SystemConfig>) => void;
  refreshSensors: () => void;
}

const MotorHomeContext = createContext<MotorHomeContextValue | null>(null);

const DEFAULT_SENSORS: SensorData = {
  waterLevel: 73,
  batteryLevel: 85,
  solarPower: 240,
  solarVoltage: 18.4,
  batteryVoltage: 12.6,
  waterTemperature: 22,
  externalTemperature: 28,
  internalTemperature: 24,
  lastUpdated: Date.now(),
};

const DEFAULT_EQUIPMENT: Equipment[] = [
  { id: "1", name: "Inversor", icon: "zap", category: "power", isOn: true, power: 150 },
  { id: "2", name: "Bomba d'Água", icon: "droplets", category: "power", isOn: false, power: 80 },
  { id: "3", name: "Ar-Condicionado", icon: "wind", category: "climate", isOn: false, power: 1200 },
  { id: "4", name: "Aquecedor", icon: "thermometer", category: "climate", isOn: false, power: 800 },
  { id: "5", name: "TV", icon: "monitor", category: "appliance", isOn: true, power: 60 },
  { id: "6", name: "Geladeira", icon: "box", category: "appliance", isOn: true, power: 45 },
  { id: "7", name: "Câmera Traseira", icon: "camera", category: "security", isOn: true, power: 5 },
  { id: "8", name: "Alarme", icon: "shield", category: "security", isOn: true, power: 3 },
];

const DEFAULT_LIGHTS: LightZone[] = [
  { id: "l1", name: "Sala", icon: "home", isOn: true, brightness: 80 },
  { id: "l2", name: "Quarto", icon: "moon", isOn: false, brightness: 50 },
  { id: "l3", name: "Cozinha", icon: "coffee", isOn: true, brightness: 100 },
  { id: "l4", name: "Banheiro", icon: "droplet", isOn: false, brightness: 70 },
  { id: "l5", name: "Externo", icon: "sun", isOn: true, brightness: 60 },
  { id: "l6", name: "Cabine", icon: "truck", isOn: false, brightness: 40 },
];

const DEFAULT_CIRCUITS: CircuitTest[] = [
  { id: "c1", name: "Circuito Principal 12V", description: "Tensão e corrente do barramento principal", lastTested: Date.now() - 3600000, status: "ok", autoTest: true, intervalHours: 6 },
  { id: "c2", name: "Circuito Solar", description: "Painéis, controlador de carga e conexões", lastTested: Date.now() - 7200000, status: "ok", autoTest: true, intervalHours: 4 },
  { id: "c3", name: "Circuito 220V", description: "Inversor e tomadas 220V", lastTested: Date.now() - 86400000, status: "warning", autoTest: false, intervalHours: 24 },
  { id: "c4", name: "Sistema Hídrico", description: "Bomba, válvulas e sensores de nível", lastTested: null, status: "untested", autoTest: false, intervalHours: 12 },
  { id: "c5", name: "Iluminação", description: "Todos os circuitos de iluminação LED", lastTested: Date.now() - 1800000, status: "ok", autoTest: true, intervalHours: 8 },
  { id: "c6", name: "Segurança", description: "Alarme, câmeras e sensores de movimento", lastTested: Date.now() - 3600000 * 2, status: "fault", autoTest: true, intervalHours: 2 },
];

const DEFAULT_CONFIG: SystemConfig = {
  waterLowAlert: 20,
  batteryLowAlert: 20,
  solarLowAlert: 50,
  autoTestEnabled: true,
  bluetoothDevice: "MH-Sensor-BT01",
  wifiDevice: "MH-Sensor-WiFi",
  temperatureUnit: "C",
  notifications: true,
};

function simulateSensorUpdate(prev: SensorData): SensorData {
  const delta = (v: number, range: number) =>
    Math.max(0, Math.min(100, v + (Math.random() - 0.5) * range));
  return {
    ...prev,
    waterLevel: delta(prev.waterLevel, 0.3),
    batteryLevel: delta(prev.batteryLevel, 0.5),
    solarPower: Math.max(0, prev.solarPower + (Math.random() - 0.45) * 10),
    solarVoltage: parseFloat((prev.solarVoltage + (Math.random() - 0.5) * 0.2).toFixed(1)),
    batteryVoltage: parseFloat((prev.batteryVoltage + (Math.random() - 0.5) * 0.05).toFixed(2)),
    externalTemperature: parseFloat((prev.externalTemperature + (Math.random() - 0.5) * 0.3).toFixed(1)),
    internalTemperature: parseFloat((prev.internalTemperature + (Math.random() - 0.5) * 0.1).toFixed(1)),
    lastUpdated: Date.now(),
  };
}

export function MotorHomeProvider({ children }: { children: React.ReactNode }) {
  const [sensors, setSensors] = useState<SensorData>(DEFAULT_SENSORS);
  const [equipment, setEquipment] = useState<Equipment[]>(DEFAULT_EQUIPMENT);
  const [lightZones, setLightZones] = useState<LightZone[]>(DEFAULT_LIGHTS);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [circuitTests, setCircuitTests] = useState<CircuitTest[]>(DEFAULT_CIRCUITS);
  const [config, setConfig] = useState<SystemConfig>(DEFAULT_CONFIG);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>("connecting");

  useEffect(() => {
    const loadData = async () => {
      try {
        const [eq, lights, alts, circuits, cfg] = await Promise.all([
          AsyncStorage.getItem("equipment"),
          AsyncStorage.getItem("lightZones"),
          AsyncStorage.getItem("alerts"),
          AsyncStorage.getItem("circuitTests"),
          AsyncStorage.getItem("config"),
        ]);
        if (eq) setEquipment(JSON.parse(eq));
        if (lights) setLightZones(JSON.parse(lights));
        if (alts) setAlerts(JSON.parse(alts));
        if (circuits) setCircuitTests(JSON.parse(circuits));
        if (cfg) setConfig(JSON.parse(cfg));
      } catch {}
    };
    loadData();

    setTimeout(() => setConnectionStatus("connected"), 1500);
    const interval = setInterval(() => {
      setSensors((prev) => simulateSensorUpdate(prev));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // Generate alerts based on sensor thresholds
    if (sensors.waterLevel < config.waterLowAlert) {
      addAlert({
        title: "Nível de água baixo",
        message: `Tanque com apenas ${Math.round(sensors.waterLevel)}% de capacidade`,
        severity: "warning",
      });
    }
    if (sensors.batteryLevel < config.batteryLowAlert) {
      addAlert({
        title: "Bateria baixa",
        message: `Bateria em ${Math.round(sensors.batteryLevel)}%. Conecte ao carregador.`,
        severity: "critical",
      });
    }
  }, [sensors.waterLevel, sensors.batteryLevel]);

  const addAlert = useCallback(
    (alert: Omit<Alert, "id" | "timestamp" | "isRead">) => {
      setAlerts((prev) => {
        const exists = prev.find(
          (a) => a.title === alert.title && Date.now() - a.timestamp < 60000
        );
        if (exists) return prev;
        const newAlert: Alert = {
          ...alert,
          id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
          timestamp: Date.now(),
          isRead: false,
        };
        const next = [newAlert, ...prev].slice(0, 50);
        AsyncStorage.setItem("alerts", JSON.stringify(next));
        return next;
      });
    },
    []
  );

  const toggleEquipment = useCallback((id: string) => {
    setEquipment((prev) => {
      const next = prev.map((e) => (e.id === id ? { ...e, isOn: !e.isOn } : e));
      AsyncStorage.setItem("equipment", JSON.stringify(next));
      return next;
    });
  }, []);

  const toggleLight = useCallback((id: string) => {
    setLightZones((prev) => {
      const next = prev.map((l) => (l.id === id ? { ...l, isOn: !l.isOn } : l));
      AsyncStorage.setItem("lightZones", JSON.stringify(next));
      return next;
    });
  }, []);

  const setLightBrightness = useCallback((id: string, brightness: number) => {
    setLightZones((prev) => {
      const next = prev.map((l) => (l.id === id ? { ...l, brightness } : l));
      AsyncStorage.setItem("lightZones", JSON.stringify(next));
      return next;
    });
  }, []);

  const markAlertRead = useCallback((id: string) => {
    setAlerts((prev) => {
      const next = prev.map((a) => (a.id === id ? { ...a, isRead: true } : a));
      AsyncStorage.setItem("alerts", JSON.stringify(next));
      return next;
    });
  }, []);

  const clearAllAlerts = useCallback(() => {
    setAlerts([]);
    AsyncStorage.setItem("alerts", JSON.stringify([]));
  }, []);

  const runCircuitTest = useCallback((id: string) => {
    setCircuitTests((prev) => {
      const next = prev.map((c) => {
        if (c.id !== id) return c;
        const rand = Math.random();
        const status = rand > 0.85 ? "warning" : rand > 0.95 ? "fault" : "ok";
        return { ...c, lastTested: Date.now(), status };
      });
      AsyncStorage.setItem("circuitTests", JSON.stringify(next));
      return next;
    });
  }, []);

  const toggleAutoTest = useCallback((id: string) => {
    setCircuitTests((prev) => {
      const next = prev.map((c) =>
        c.id === id ? { ...c, autoTest: !c.autoTest } : c
      );
      AsyncStorage.setItem("circuitTests", JSON.stringify(next));
      return next;
    });
  }, []);

  const updateConfig = useCallback((partial: Partial<SystemConfig>) => {
    setConfig((prev) => {
      const next = { ...prev, ...partial };
      AsyncStorage.setItem("config", JSON.stringify(next));
      return next;
    });
  }, []);

  const refreshSensors = useCallback(() => {
    setConnectionStatus("connecting");
    setTimeout(() => {
      setSensors((prev) => simulateSensorUpdate(prev));
      setConnectionStatus("connected");
    }, 1200);
  }, []);

  const unreadAlerts = useMemo(
    () => alerts.filter((a) => !a.isRead).length,
    [alerts]
  );

  const value = useMemo(
    () => ({
      sensors,
      equipment,
      lightZones,
      alerts,
      circuitTests,
      config,
      connectionStatus,
      unreadAlerts,
      toggleEquipment,
      toggleLight,
      setLightBrightness,
      markAlertRead,
      clearAllAlerts,
      runCircuitTest,
      toggleAutoTest,
      updateConfig,
      refreshSensors,
    }),
    [
      sensors,
      equipment,
      lightZones,
      alerts,
      circuitTests,
      config,
      connectionStatus,
      unreadAlerts,
      toggleEquipment,
      toggleLight,
      setLightBrightness,
      markAlertRead,
      clearAllAlerts,
      runCircuitTest,
      toggleAutoTest,
      updateConfig,
      refreshSensors,
    ]
  );

  return (
    <MotorHomeContext.Provider value={value}>
      {children}
    </MotorHomeContext.Provider>
  );
}

export function useMotorHome() {
  const context = useContext(MotorHomeContext);
  if (!context) throw new Error("useMotorHome must be used within MotorHomeProvider");
  return context;
}
