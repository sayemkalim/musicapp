# Mume Music Player 🎵

Mume is a premium, high-performance music player built with React Native and Expo. It features a stunning interface, seamless audio playback, and deep integration with a real-world music API.

## 🚀 Detailed Features

### 🎵 Music Playback Engine
- **Advanced Playback**: Seamless play, pause, and seek functionality powered by `expo-av`.
- **Progress Tracking**: Real-time progress bar with interactive seeking and duration display.
- **Queue Control**: Move to the next or previous track instantly from any screen.
- **Auto-Play**: Automatically plays the next song in the queue when the current one ends.
- **Mini Player**: Persistent playback controls at the bottom of the screen that allow you to control music while browsing other sections.

### 🔍 Discovery & Search
- **Live Search**: Debounced search functionality to find any song from a database of millions.
- **Multi-Category Results**: Segmented results for Songs, Artists, and Albums.
- **Recent Searches**: Saves your search history locally for quick access later.
- **Trending & Suggested**: Home screen featuring trending songs and artist recommendations.

### 📋 Queue & Playlist Management
- **Play Next**: Insert a song to be played immediately after the current one.
- **Queue Addition**: Add songs to the end of the current session's playing list.
- **Custom Playlists**: Create, manage, and add songs to multiple personal playlists.
- **Favorites System**: Traditional "Heart" system to save your most-loved tracks in a dedicated section.

### 📱 Premium Interface (UI/UX)
- **Fluid Navigation**: Deep links from songs to their respective **Album Profile** or **Artist Profile**.
- **Song Options Menu**: A sleek bottom sheet for all song-related actions (Details, Share, Play Next, etc.).
- **Theme Support**: Full Dark Mode and Light Mode synchronization with system settings.
- **Typography**: Custom **Iansui** font for a unique logo aesthetic and **Outfit** for modern UI readability.
- **Rich Media**: High-quality album art loading with blur-hash placeholders for a smooth experience.

### 💾 Persistence & Performance
- **Offline Memory**: Favorites, playlists, and theme preferences are saved locally on the device.
- **Optimized API**: Efficient data fetching with `axios` and smart error handling.
- **Performance**: Zero lag during screen transitions and list scrolling.

---

## 🛠️ Tech Stack

- **Framework**: [React Native](https://reactnative.dev/) with [Expo](https://expo.dev/) (SDK 50+)
- **State Management**: [Zustand](https://github.com/pmndrs/zustand) with Persistence middleware.
- **Audio Engine**: [expo-av](https://docs.expo.dev/versions/latest/sdk/av/)
- **Icons**: [Lucide React Native](https://lucide.dev/)
- **Styling**: Vanilla StyleSheet (Design System based on HSL color tokens)
- **Networking**: Axios for API interaction with Saavn Music API.

---

## 🏗️ Architecture

The app follows a modular and scalable architecture:

```
src/
├── components/     # Reusable UI elements (MiniPlayer, SongOptionsMenu, etc.)
├── navigation/     # Navigation configuration (Tab & Stack Navigators)
├── screens/        # Full-page components (Home, Player, Search, etc.)
├── store/          # Zustand store for global state (Player status, Queue, Playlists)
├── services/       # API abstraction layer (Axios instances and endpoints)
└── theme/          # Centralized color palette and design tokens
```

### Key Architectural Patterns:
- **Centralized Store**: All playback logic, queue management, and persistence are handled in a single `usePlayerStore`. This avoids prop drilling and ensures the UI stays in sync with the audio state.
- **Service Layer**: API calls are decoupled from UI components, making it easy to swap data sources or mock data for testing.
- **Component Composition**: Shared components like `SongOptionsMenu` are used across multiple screens to maintain UI consistency and reduce code duplication.

---

## ⚖️ Trade-offs & Decisions

### 1. Zustand vs. Redux
- **Decision**: Used Zustand for state management.
- **Trade-off**: While Redux is more standard for large teams, Zustand's boilerplate-free approach allowed for faster development of complex features like real-time queue synchronization without the overhead of actions/reducers.

### 2. Expo AV vs. Track Player
- **Decision**: Used `expo-av`.
- **Trade-off**: `react-native-track-player` is often preferred for advanced background audio (notification controls). However, `expo-av` provided a more stable and integrated experience for the Expo Managed workflow, ensuring better compatibility with other Expo modules and faster iterations during this phase.

### 3. Local Persistence
- **Decision**: Zustand Persist with `AsyncStorage`.
- **Trade-off**: For thousands of songs, a real database (like SQLite or Realm) would be better. For a standard user's favorites and playlists, `AsyncStorage` is significantly lighter and faster to implement.

---

## 📦 Setup & Installation

### Prerequisites
- Node.js (v18 or higher)
- Expo Go app on your phone (for wireless testing) or an Android/iOS emulator.

### Steps
1. **Clone the repository**
   ```bash
   git clone <repo-url>
   cd MusicPlayerApp
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the project**
   ```bash
   npx expo start
   ```

4. **Connect a device**
   - Press `i` for iOS simulator.
   - Press `a` for Android emulator.
   - Scan the QR code with your camera (iOS) or Expo Go (Android).

---

## 📝 License
Distributed under the MIT License. See `LICENSE` for more information.
