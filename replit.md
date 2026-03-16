# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── motorhome/          # Expo mobile app - Motorhome Manager
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts (single workspace package)
│   └── src/                # Individual .ts scripts
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## Motorhome Manager App (artifacts/motorhome)

Expo React Native mobile app for motorhome management.

### Features
- **Dashboard**: Real-time sensor readings (water, battery, solar power, temperatures, energy balance)
- **Equipment Control**: Toggle 8 equipment items (inverter, pump, AC, heater, TV, fridge, camera, alarm) with category filtering
- **Lighting Management**: 6 light zones with on/off and 4-step brightness control
- **Alerts & Circuit Tests**: Alert feed with severity levels + automated circuit testing with manual run and auto-test intervals
- **Settings**: Bluetooth/WiFi device info, alert thresholds, automation toggles, temperature unit preference

### Tech
- Expo Router with file-based routing (5 tabs)
- Native tab bar with liquid glass support on iOS 26+
- React Context + AsyncStorage for state persistence
- Simulated sensor data updating every 3 seconds (ready to replace with real BT/WiFi data)
- react-native-reanimated for animations
- Dark theme: charcoal background (#0A0E17) with teal (#00E5C5) accent

### App Structure
```
artifacts/motorhome/
├── app/
│   ├── _layout.tsx               # Root layout with providers
│   └── (tabs)/
│       ├── _layout.tsx           # Tab navigation (NativeTabs + Classic fallback)
│       ├── index.tsx             # Dashboard screen
│       ├── equipment.tsx         # Equipment control screen
│       ├── lights.tsx            # Lighting management screen
│       ├── alerts.tsx            # Alerts & circuit tests screen
│       └── settings.tsx          # System settings screen
├── components/
│   ├── SensorCard.tsx            # Sensor metric card with progress bar
│   ├── EquipmentToggle.tsx       # Equipment toggle card with animation
│   ├── LightZoneCard.tsx         # Light zone card with brightness control
│   ├── ErrorBoundary.tsx
│   └── ErrorFallback.tsx
├── context/
│   └── MotorHomeContext.tsx      # Global state (sensors, equipment, lights, alerts, config)
└── constants/
    └── colors.ts                 # Dark theme color palette
```
