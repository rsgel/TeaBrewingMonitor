# Tea Brewing Companion App

A retro-styled Progressive Web App for timing tea brewing with precision. Features offline capability, browser notifications, and a beautiful vintage aesthetic.

## 🎯 Features Implemented (MVP - User Story 1)

- ✅ **Tea Selection**: Choose from 10 pre-loaded tea varieties
- ✅ **Precise Timer**: Timestamp-based countdown with ±1s accuracy
- ✅ **Visual Feedback**: Retro analog-style timer dial with smooth animations
- ✅ **Audio Alerts**: Web Audio API-generated bell or chime sounds
- ✅ **Browser Notifications**: Alert you when tea is ready (even when tab is backgrounded)
- ✅ **Pause/Resume**: Full timer control with accurate pause tracking
- ✅ **Offline Capable**: PWA with Service Worker - works without internet
- ✅ **Local Storage**: SQLite database persisted to localStorage
- ✅ **Responsive Design**: Works on mobile, tablet, and desktop

## 🚀 Quick Start

### Prerequisites
- Node.js v18+ 
- npm v9+
- Modern browser (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+)

### Installation

```bash
# Clone and navigate to repository
cd TeaBrewingMonitor

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173/`

### Build for Production

```bash
# Create optimized production build
npm run build

# Preview production build
npm run preview
```

The production files will be in the `dist/` directory.

## 📁 Project Structure

```
TeaBrewingMonitor/
├── index.html              # Entry point
├── package.json            # Dependencies
├── vite.config.js          # Vite + PWA configuration
├── public/
│   ├── sql-wasm.wasm       # SQLite WebAssembly binary
│   ├── manifest.json       # PWA manifest
│   └── icons/              # App icons
├── src/
│   ├── main.js             # App initialization
│   ├── styles/
│   │   ├── main.css        # Global retro theme
│   │   ├── reset.css       # CSS reset
│   │   └── components/
│   │       └── timer.css   # Timer component styles
│   ├── modules/
│   │   ├── db.js           # SQLite database wrapper
│   │   ├── timer.js        # Timer logic
│   │   ├── animations.js   # Animation utilities
│   │   └── notifications.js # Browser notifications
│   ├── services/
│   │   ├── tea-service.js      # Tea type business logic
│   │   └── brew-service.js     # Brew session management
│   ├── components/
│   │   ├── tea-selector.js     # Tea selection UI
│   │   └── timer-display.js    # Timer countdown UI
│   └── utils/
│       ├── dom.js          # DOM helpers
│       ├── format.js       # Formatting utilities
│       └── errors.js       # Custom error classes
└── specs/
    └── 001-tea-brewing-app/
        ├── spec.md         # Feature specification
        ├── plan.md         # Implementation plan
        ├── tasks.md        # Task breakdown
        ├── data-model.md   # Database schema
        ├── research.md     # Technical decisions
        ├── quickstart.md   # Developer guide
        └── contracts/      # API interfaces
```

## 🛠️ Technology Stack

- **Frontend**: Vanilla JavaScript (ES2022+)
- **Build Tool**: Vite 5.0
- **Database**: SQLite (via sql.js WebAssembly)
- **PWA**: vite-plugin-pwa
- **Testing**: Vitest (configured, tests to be written)
- **Styling**: Pure CSS with custom properties

## 🎨 Design Philosophy

### Retro Aesthetic
- Warm earth-tone color palette (tea-cream, tea-brown, tea-gold)
- Beveled buttons with gradient backgrounds
- Analog timer dial with radial gradients
- Paper texture effects
- Georgia serif and Courier New monospace fonts

### Performance
- 60fps animations using requestAnimationFrame
- GPU-accelerated CSS transitions (transform, opacity only)
- <100ms UI response time
- <300ms screen transitions

### Architecture
- Local-first design (no backend required)
- Timestamp-based timers (survive tab suspension)
- Modular vanilla JavaScript (no framework overhead)
- Service Worker for offline capability

## 📊 Database Schema

### Tables
- **TeaType**: Tea varieties with brewing parameters
- **BrewSession**: Active and completed brewing sessions
- **JournalEntry**: Tasting notes (feature not yet implemented)
- **UserPreference**: App settings

### Pre-loaded Tea Types
1. Green Tea - 3 min @ 80°C
2. Black Tea - 4 min @ 95°C
3. White Tea - 4 min @ 85°C
4. Oolong Tea - 3.5 min @ 90°C
5. Herbal Tea - 5 min @ 100°C
6. Earl Grey - 4 min @ 95°C
7. Chamomile - 5 min @ 100°C
8. Jasmine Green - 3 min @ 80°C
9. Matcha - 0 min @ 80°C (whisked, not steeped)
10. Pu-erh - 4 min @ 95°C

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

## 🔧 Development

### Available Scripts
- `npm run dev` - Start development server
- `npm run build` - Create production build
- `npm run preview` - Preview production build locally
- `npm test` - Run test suite
- `npm run lint` - Lint JavaScript files

### Code Quality
- ESLint configured for ES2022+
- JSDoc type annotations for IntelliSense
- Modular architecture (<300 lines per file)
- Separation of concerns (modules, services, components, utils)

## 📱 PWA Features

- **Installable**: Add to home screen on mobile/desktop
- **Offline**: Full functionality without internet
- **Background Notifications**: Alerts even when app is closed
- **Auto-updates**: Service Worker updates cache automatically

## 🚧 Future Features (Not Yet Implemented)

### User Story 2: Customizable Preferences
- Adjust brew time and temperature per tea type
- Reset to defaults
- Persistent customization

### User Story 3: Tasting Journal
- Log tasting notes and ratings
- Review past tea experiences
- Filter by tea type
- View statistics

### User Story 4: Tea Library
- Browse tea information
- Search by name/flavor
- Educational content
- Brewing tips

### User Story 5: Multiple Timers
- Run 5+ simultaneous timers
- Independent pause/resume per timer
- Timer restoration on app reload

### Polish Phase
- Onboarding flow
- Temperature unit conversion (C° ↔ F°)
- Keyboard navigation
- Enhanced accessibility (ARIA labels)

## 📄 License

MIT

## 👥 Contributing

This is a specification-driven project. See `/specs/001-tea-brewing-app/` for:
- Feature requirements (spec.md)
- Implementation plan (plan.md)
- Task breakdown (tasks.md)
- Technical research (research.md)

## 🙏 Acknowledgments

- Built following SpecKit planning methodology
- Tea brewing times sourced from traditional tea brewing guides
- Retro aesthetic inspired by 1970s-80s kitchen appliances

---

**Status**: MVP Complete (29/84 tasks) - Fully functional tea timer app ready for use! ☕
