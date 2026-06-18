# LingoCraft — AI Translation & Secure String Utility Hub

LingoCraft is a modern, responsive web application that combines a translation client (with support for multiple language engines) and a secure random string/password generator. Built using React, Vite, and Tailwind CSS v4, the application features glassmorphism design, smooth micro-animations, and a highly polished dark-themed user experience.

---

## 🚀 Key Features

### 🌐 1. LingoCraft Translator
* **Auto-Debounced Translation**: Instantly translates as you type (with a 800ms debounce to prevent rate-limiting).
* **Dual API Support**:
  * **RapidAPI (Google Translate)**: Provide your own RapidAPI Key & Endpoint for high-volume, premium translations.
  * **MyMemory API**: A free, public translation engine that requires zero keys or setup, serving as an automatic fallback.
* **Favorite Languages Quick-Select**: One-click toggles for **Tamil**, **Telugu**, and **Hindi**, along with a drop-down menu for other major global languages (Spanish, French, German, Japanese, Korean, Arabic, Russian).
* **Text-to-Speech (TTS)**: Listen to both the source English text and the translated output using the Web Speech API (`window.speechSynthesis`).
* **Clipboard Integrations**: Quick buttons to copy source text or target translations instantly.
* **Translation History**: Saves the last 5 translations in `localStorage` for easy restoration.

### 🔑 2. Secure String & Password Generator
* **Cryptographically Secure**: Generates random characters using browser-native cryptographically secure random number generators (`window.crypto.getRandomValues`).
* **Customizable Character Sets**: Choose to include uppercase letters (`A-Z`), lowercase letters (`a-z`), numbers (`0-9`), and special symbols (`!@#$%^&*...`).
* **Variable Length Slider**: Adjust length dynamically from 6 to 64 characters.
* **Strength Indicator**: Real-time strength estimation (Too Weak, Weak, Medium, Strong) based on length and character diversity.
* **Generator History**: Tracks the last 10 generated strings in `localStorage` with individual quick-copy features.

---

## 🛠️ Technology Stack & Tools Used

### Core Framework & Build Tool
* **React 19** (`react`, `react-dom`): The library for building the UI components, leveraging Hooks (`useState`, `useEffect`, `useCallback`).
* **Vite 8** (`vite`): Next-generation frontend tooling providing extremely fast hot module replacement (HMR) and production builds.

### Routing & Navigation
* **React Router DOM v7** (`react-router-dom`): Manages application routing between the main Translator workspace and the String Generator utility.

### Styling & Design
* **Tailwind CSS v4** (`tailwindcss`, `@tailwindcss/vite`): Modern CSS framework featuring a custom color palette, base dark mode values, and radial glow background overlays.
* **Lucide React** (`lucide-react`): Premium vector icon library providing beautiful, consistent interface icons.

---

## 📁 Project Structure

* [package.json](file:///c:/Text_Translator/package.json): Lists dependencies, devDependencies, and build scripts.
* [vite.config.js](file:///c:/Text_Translator/vite.config.js): Connects React and Tailwind CSS v4 plugins into Vite.
* [index.html](file:///c:/Text_Translator/index.html): The main entry document of the application.
* [src/main.jsx](file:///c:/Text_Translator/src/main.jsx): Mounts the React application to the DOM.
* [src/App.jsx](file:///c:/Text_Translator/src/App.jsx): Declares the browser routes and ties pages to the layout component.
* [src/index.css](file:///c:/Text_Translator/src/index.css): Implements Tailwind CSS directives, global custom colors (`--color-brand-primary`), scrollbars, and key class abstractions (`.glass-panel`, `.glow-btn`).
* [src/components/Layout.jsx](file:///c:/Text_Translator/src/components/Layout.jsx): Shell layout providing the header navigation, status banner, container width limits, and footer.
* [src/pages/Translator.jsx](file:///c:/Text_Translator/src/pages/Translator.jsx): The AI Translation page including endpoint settings, debouncing, TTS, and local history.
* [src/pages/StringGenerator.jsx](file:///c:/Text_Translator/src/pages/StringGenerator.jsx): The secure string generator page including strength checker and cryptography hooks.

---

## ⚙️ Running Locally

Follow these steps to run the project on your local system:

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start the Development Server**:
   ```bash
   npm run dev
   ```
   Open your browser and navigate to the printed local URL (typically `http://localhost:5173`).

3. **Build for Production**:
   ```bash
   npm run build
   ```

4. **Linting**:
   ```bash
   npm run lint
   ```

---

## 🌐 API Configuration Setup

By default, the application runs on **MyMemory API**, which is **completely free** and requires no keys. 

To use a premium Google Translate endpoint via **RapidAPI**:
1. Go to [RapidAPI](https://rapidapi.com/) and subscribe to a Google Translate API (e.g. `google-translate1`).
2. Open the **RapidAPI & Endpoint Configuration** accordion at the top of the Translator page.
3. Paste your **RapidAPI Key** and configure the host/endpoint URL if needed.
4. Click **Save Configuration**. The app will automatically switch to your custom RapidAPI client.
