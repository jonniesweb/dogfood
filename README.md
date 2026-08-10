# Dog Food Calculator

A React Native app for calculating daily dog-food portions and packing totals for trips. The same application code runs in a web browser through React Native for Web and as a native macOS app through React Native macOS.

The deployed web app is available at [dogfood.jonniesweb.workers.dev](https://dogfood.jonniesweb.workers.dev).

## Features

- Raw-food and kibble portion calculations based on weight and birth date
- Two- or three-serving daily plans
- 50/50 mixed-feeding portions
- Inclusive travel-date calculations for kibble-only or mixed feeding
- Persistent dog and trip details on both platforms
- Calendar date pickers on both web and macOS
- Responsive React Native UI with accessible inputs and selection controls

## Platforms

| Target | Runtime | Entry point |
| --- | --- | --- |
| Web | React Native for Web + Vite | `index.web.jsx` |
| macOS | React Native macOS + Metro | `index.js` |

The shared UI and calculator logic live under `src/`. Date-field UI and storage adapters use platform-specific files. The macOS date field bridges to AppKit's native `NSDatePicker`, while the web uses the browser's native date input.

## Requirements

- Node.js 20.19.4 or newer
- npm
- For macOS builds: macOS 14 or newer, Xcode 16.1 or newer, Ruby/Bundler, and CocoaPods

## Install

```bash
npm install
```

## Run on the web

```bash
npm run web
```

Open the Vite URL shown in the terminal. To create and preview a production build:

```bash
npm run build
npm run preview
```

Deploy the static web build with Wrangler:

```bash
npm run deploy
```

## Run on macOS

Install the Ruby and native dependencies once:

```bash
bundle install
bundle exec pod install --project-directory=macos
```

Start Metro in one terminal:

```bash
npm start
```

Build and launch the native app in another terminal:

```bash
npm run macos
```

Create a release build without launching it:

```bash
npm run macos:build
```

You can also open `macos/DogfoodApp.xcworkspace` in Xcode after installing the pods.

## Quality checks

```bash
npm run lint -- --max-warnings=0
npm test -- --runInBand
npm run build
```

Pull requests run these web checks and compile a Release build of the native macOS app on GitHub Actions.

## Project structure

```text
dogfood/
├── __tests__/                 # Calculator and date-picker behavior tests
├── macos/                     # Native Xcode project and Podfile
├── src/
│   ├── App.jsx                # Shared React Native UI
│   ├── DateField.jsx          # Native calendar date picker
│   ├── DateField.web.jsx      # Browser date picker
│   ├── calculations.js        # Shared feeding and travel calculations
│   ├── storage.js             # Native AsyncStorage adapter
│   └── storage.web.js         # Browser localStorage adapter
├── index.js                   # Native entry point
├── index.web.jsx              # Web entry point
├── metro.config.js            # Native Metro configuration
└── vite.config.mjs            # React Native for Web build configuration
```

## Feeding model

Raw-food amounts use weight ranges with puppy and adult values. Kibble amounts use age bands and linear interpolation between table weights. One cup of kibble is represented as 112 grams, matching the original calculator.
