# MARKET ADVISOR AI — native iPhone starter

This is a single React Native / Expo app plus a small private Node backend.
It is an executable foundation, not a finished brokerage-connected trading system.

## Included
- Native iPhone-first dashboard and chat screen
- Voice output (iOS text-to-speech)
- Private backend proxy for OpenAI text responses
- Private backend endpoint for short-lived OpenAI Realtime client secrets
- Beginner-friendly trading-analysis system prompt
- Watchlist, setup checklist, risk-plan and journal UI foundations
- Clear separation between analysis and order execution

## Not yet connected
- Live market data provider (prices in the watchlist are sample placeholders)
- Native low-latency Realtime audio transport in React Native
- iOS ReplayKit screen-broadcast extension
- Vest Markets API / order execution (must be confirmed with Vest)
- Authentication, persistent cloud journal, push notifications

Do not treat sample prices or generated analysis as live trading signals.

## 1. Requirements
- Node.js 20+
- Expo account for cloud builds
- Apple Developer account to install a signed development build on a physical iPhone
- OpenAI API key for backend only

## 2. Start the private backend
```bash
cd server
cp .env.example .env
# Add OPENAI_API_KEY to server/.env. Never put it in the mobile app.
npm install
npm run dev
```
Deploy the server to a trusted HTTPS host before connecting from an iPhone outside your local network.

## 3. Start the iPhone app
In another terminal:
```bash
cd mobile
npm install
cp .env.example .env
# Set EXPO_PUBLIC_API_URL to your backend HTTPS URL
npx expo start
```

## 4. Build for iPhone from a Chromebook
```bash
cd mobile
npm install -g eas-cli
eas login
eas build:configure
eas build --platform ios --profile development
```
Follow the Apple signing prompts. Install the resulting development build using the link/QR supplied by EAS. Physical-device development builds require Apple signing credentials.

## 5. Next engineering milestones
1. Add authenticated users and a database (e.g. Supabase) before storing journal data.
2. Add a licensed market-data provider and display source + timestamp for every quote.
3. Implement React Native WebRTC Realtime audio, then test interruption, reconnect and audio routing on a real iPhone.
4. Add ReplayKit Broadcast Upload Extension as a separate iOS app-extension target. Screen sharing must be started and stopped by the user through iOS controls.
5. Verify Vest's official API availability and permitted scopes. Never automate the Vest UI or collect brokerage passwords. Keep live orders disabled until a documented API, account authorization, testing and explicit risk controls exist.

## Security
- Keep OPENAI_API_KEY on the backend only.
- The `/api/realtime-token` endpoint returns a short-lived client secret. Protect it with user authentication and rate limits before public deployment.
- Do not commit `.env` files.
- AI analysis is informational, can be wrong, and does not guarantee outcomes. Confirm prices and orders independently.
