# 🚐 Motorhome Manager

App mobile para gerenciamento inteligente de motorhome, conectando-se via Bluetooth e WiFi aos sensores do veículo.

## Funcionalidades

- **Dashboard**: Leitura em tempo real dos sensores (nível de água, bateria, energia solar, temperaturas, balanço energético)
- **Equipamentos**: Liga/desliga de equipamentos por categoria (energia, eletrodomésticos, clima, segurança)
- **Iluminação**: Controle de 6 zonas de luz com ajuste de brilho em 4 níveis
- **Alertas & Testes**: Feed de alertas com severidade + testes automáticos de circuitos com intervalos configuráveis
- **Configurações**: Gerenciamento de dispositivos BT/WiFi, limites de alertas, automação e preferências

## Stack

- **Framework**: [Expo](https://expo.dev) / React Native com Expo Router
- **Navegação**: Tab bar nativa com suporte a Liquid Glass (iOS 26+)
- **Estado**: React Context + AsyncStorage
- **Animações**: react-native-reanimated
- **Tema**: Dark mode (fundo charcoal #0A0E17, acento teal #00E5C5)

## Estrutura do Projeto

```
artifacts/motorhome/
├── app/
│   ├── _layout.tsx            # Layout raiz com providers
│   └── (tabs)/
│       ├── index.tsx          # Dashboard - sensores em tempo real
│       ├── equipment.tsx      # Controle de equipamentos
│       ├── lights.tsx         # Gerenciamento de iluminação
│       ├── alerts.tsx         # Alertas e testes de circuitos
│       └── settings.tsx       # Configurações do sistema
├── components/
│   ├── SensorCard.tsx         # Card de métricas com barra de progresso
│   ├── EquipmentToggle.tsx    # Toggle de equipamento com animação
│   └── LightZoneCard.tsx      # Card de zona de luz com controle de brilho
└── context/
    └── MotorHomeContext.tsx   # Estado global (sensores, equipamentos, luzes, alertas)
```

## Como Executar

```bash
# Instalar dependências
pnpm install

# Iniciar app mobile
pnpm --filter @workspace/motorhome run dev
```

## Conexão com Arduino

O app está preparado para receber dados reais via:
- **Bluetooth (BLE)**: Substitua a simulação de sensores em `MotorHomeContext.tsx` pela leitura BLE
- **WiFi**: Use WebSocket ou HTTP polling para dados via rede local

## Sensores Suportados

| Sensor | Protocolo | Unidade |
|--------|-----------|---------|
| Nível de água | BT/WiFi | % |
| Nível de bateria | BT/WiFi | % |
| Tensão da bateria | BT/WiFi | V |
| Potência solar | WiFi | W |
| Tensão solar | WiFi | V |
| Temperatura externa | BT/WiFi | °C |
| Temperatura interna | BT/WiFi | °C |
| Temperatura da água | BT | °C |

---

Desenvolvido com ❤️ para exploradores de estrada
