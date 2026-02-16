<div align="center">

# ShiftCalc

**Calculate complex weekly pay including overtime tiers, night differentials, and unpaid breaks**

![React Native (or PWA)](https://img.shields.io/badge/React%20Native%20(or%20PWA)-333?style=flat-square) ![date-fns for time math](https://img.shields.io/badge/date--fns%20for%20time%20math-333?style=flat-square) ![localStorage persistence](https://img.shields.io/badge/localStorage%20persistence-333?style=flat-square)
![Utility Tool](https://img.shields.io/badge/Utility-Tool-success?style=flat-square)
![Type](https://img.shields.io/badge/Type-Mobile%20App-blue?style=flat-square)
![Tests](https://img.shields.io/badge/Tests-10%2F14-brightgreen?style=flat-square)

</div>

---

## Problem

Hourly workers manually compute irregular shifts with varying rates across days/nights/weekends

## Who Is This For?

Nurses, retail managers, factory workers, hourly contractors


## Inspiration

Built based on trending product categories and market analysis of high-demand utility tools.


## Features

- **Visual timeline drag interface to set clock-in/out times**
- **Auto-application of overtime rules (daily 8h+ and weekly 40h+) with custom differential rates**

## Tech Stack

| Technology | Purpose |
|-----------|---------|
| React Native (or PWA) | Core dependency |
| date-fns for time math | Core dependency |
| localStorage persistence | Core dependency |

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [Expo CLI](https://docs.expo.dev/get-started/installation/) (`npm install -g expo-cli`)
- Expo Go app on your phone ([iOS](https://apps.apple.com/app/expo-go/id982107779) / [Android](https://play.google.com/store/apps/details?id=host.exp.exponent))

### Installation

1. Clone the repository
```bash
git clone https://github.com/malikmuhammadsaadshafiq-dev/mvp-shiftcalc.git
cd mvp-shiftcalc
```

2. Install dependencies
```bash
npm install
```

3. Start the development server
```bash
npx expo start
```

4. Scan the QR code with Expo Go (Android) or Camera app (iOS)

## Usage Guide

### Core Workflows

**1. Visual timeline drag interface to set clock-in/out times**
   - Navigate to the relevant section in the app
   - Follow the on-screen prompts to complete the action
   - Results are displayed in real-time

**2. Auto-application of overtime rules (daily 8h+ and weekly 40h+) with custom differential rates**
   - Navigate to the relevant section in the app
   - Follow the on-screen prompts to complete the action
   - Results are displayed in real-time


## Quality Assurance

| Test | Status |
|------|--------|
| Has state management | ✅ Pass |
| Has form/input handling | ✅ Pass |
| Has click handlers (2+) | ⚠️ Needs attention |
| Has demo data | ⚠️ Needs attention |
| Has loading states | ✅ Pass |
| Has user feedback | ✅ Pass |
| No placeholder text | ✅ Pass |
| Has CRUD operations | ✅ Pass |
| Has empty states | ✅ Pass |
| Has responsive layout | ✅ Pass |
| Has search/filter | ⚠️ Needs attention |
| Has tab navigation | ⚠️ Needs attention |
| Has data persistence | ✅ Pass |
| No dead links | ✅ Pass |

**Overall Score: 10/14**

## Project Structure

```
├── App.tsx                # Entry point
├── app.json              # Expo configuration
├── package.json          # Dependencies
├── assets/               # Images & fonts
└── src/
    ├── components/       # Reusable UI components
    ├── screens/          # App screens
    └── utils/            # Helper functions
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT License — use freely for personal and commercial projects.

---

<div align="center">

**Built autonomously by [NeuraFinity MVP Factory](https://github.com/malikmuhammadsaadshafiq-dev/NeuraFinity)** — an AI-powered system that discovers real user needs and ships working software.

</div>
