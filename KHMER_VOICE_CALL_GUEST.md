# Khmer Voice Announcement for "Call Guest" Feature

## Overview
The Kitchen Display System (KDS) now includes a **Khmer voice announcement** feature when calling guests to pick up their orders. This provides an authentic audio experience for Cambodian customers.

## How It Works

### 1. **Call Guest Button**
Located in the Kitchen Display System, each order card has a "Call Guest" button (ហៅភ្ញៀវ in Khmer mode).

### 2. **Audio Experience**
When you click the "Call Guest" button, the system plays:
1. **Emergency chime sound** (attention-grabbing ding-dong chime) - plays immediately
2. **Khmer voice announcement** (500ms delay) - announces the guest number

### 3. **Khmer Voice Announcement**
The system announces in native Khmer:
- **With buzzer number**: `សូមអញ្ជើញភ្ញៀវលេខ [number] មកទទួលភេសជ្ជៈ`
  - Translation: "Attention guest number [number], please come to pick up your beverage"
  
- **Without buzzer number**: `សូមអញ្ជើញភ្ញៀវមកទទួលភេសជ្ជៈ`
  - Translation: "Attention guest, please come to pick up your beverage"

### 4. **English Fallback**
When the system is in English mode, it announces:
- **With buzzer number**: "Attention guest number [number], your order is ready for pickup!"
- **Without buzzer number**: "Attention guest, your order is ready for pickup!"

## Technical Implementation

### Sound Service Integration
- Uses `soundService.playEmergencyAlarmSound('CHIME')` for the attention chime
- Uses `soundService.speakKhmerPhrase()` for Khmer voice synthesis
- Falls back to Web Speech API (`window.speechSynthesis`) for English announcements

### Audio Timing
- **Chime**: Plays immediately when button is clicked
- **Voice**: Delayed 500ms to let the chime finish
- This creates a natural "ding-dong → announcement" experience

### Language Detection
- Automatically uses Khmer or English based on the `isKhmer` context
- Khmer mode uses native Khmer text-to-speech
- English mode uses browser's built-in English TTS with `lang='en-US'`

## Browser Compatibility
- Works in all modern browsers (Chrome, Firefox, Safari, Edge)
- Uses Web Speech API for voice synthesis
- Falls back gracefully if browser doesn't support TTS

## User Experience
1. Barista marks order as complete
2. Barista clicks "Call Guest" (ហៅភ្ញៀវ) button
3. Store speakers play attention chime
4. Khmer voice announces guest number
5. Toast notification confirms the announcement was played
6. Guest hears their number and comes to counter

## Sound Settings
Users can control:
- **Sound Enable/Disable**: Toggle all sound effects
- **Khmer Voice Enable/Disable**: Toggle Khmer voice announcements specifically
- Settings are saved in browser `localStorage`

## Example Scenarios

### Scenario 1: Dine-in with Buzzer #42
- Button text: "ហៅ 42"
- Chime: "Ding-dong-ding-dong!"
- Voice: "សូមអញ្ជើញភ្ញៀវលេខ 42 មកទទួលភេសជ្ជៈ"

### Scenario 2: Takeaway without Buzzer
- Button text: "ហៅភ្ញៀវ"
- Chime: "Ding-dong-ding-dong!"
- Voice: "សូមអញ្ជើញភ្ញៀវមកទទួលភេសជ្ជៈ"

### Scenario 3: Online Delivery Order
- Button text: "Call Guest"
- Chime: "Ding-dong-ding-dong!"
- Voice: "Attention guest, your order is ready for pickup!"

## Code Location
- **Component**: `frontend/src/components/orders/KitchenDisplaySystem.jsx`
- **Function**: `handleCallCustomer(order)`
- **Sound Service**: `frontend/src/services/soundService.js`
- **Khmer Audio Data**: `frontend/src/services/khmerAudioData.js`

## Deployment
✅ **Committed**: Git commit `8bd0bbd`
✅ **Pushed**: Successfully pushed to GitHub repository
🚀 **Ready**: Feature is ready for Render deployment

## Next Steps
To use this feature on your deployed Render server:
1. Deploy the latest code to Render
2. Open the Kitchen Display System (KDS)
3. Click "Call Guest" button when order is ready
4. Khmer voice will announce the guest number!

---

**Last Updated**: December 21, 2026  
**Commit**: 8bd0bbd - Add Khmer voice announcement for Call Guest button
