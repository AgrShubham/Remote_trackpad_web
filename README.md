<div align="center">

# 🖱️ Remote Trackpad Pro
### Turn any Smartphone or Tablet into a MacBook-Grade Glass Trackpad, Pro Dual-Layout Gamepad & Physical Mechanical Keyboard for your PC.

[![Python](https://img.shields.io/badge/Python-3.9%2B-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![Flask](https://img.shields.io/badge/Flask-2.x-000000?style=for-the-badge&logo=flask&logoColor=white)](https://flask.palletsprojects.com/)
[![Socket.IO](https://img.shields.io/badge/Socket.io-4.x-010101?style=for-the-badge&logo=socket.io&logoColor=white)](https://socket.io/)
[![Platform](https://img.shields.io/badge/Platform-Windows%20%7C%20Linux%20%7C%20macOS-blue?style=for-the-badge&logo=windows&logoColor=white)](#)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](#)

<br/>

![Remote Trackpad Pro Banner](assets/banner.jpg)

</div>

---

## 🌟 Highlights

**Remote Trackpad Pro** is an open-source wireless peripheral server that transforms your mobile browser into a high-precision, MacBook-grade glass trackpad, a dual-layout console gamepad, and an authentic physical mechanical keyboard for your computer.

- **Matte Monochrome Mobile-Aligned UI**: Redesigned to match the Remote Mouse Pro mobile app ([DESIGN_PRINCIPLES.md](DESIGN_PRINCIPLES.md)) with **Obsidian Dark** and **Studio Light** themes (defaulting to system theme), a Home Hub Bento Grid, and a floating BottomDock.
- **Zero Client Installations**: Runs entirely inside your mobile browser (Chrome, Safari, Edge, Samsung Internet). No apps or APKs to download.
- **Zero Kernel Drivers**: Directly commands user-space OS inputs via `pynput` with zero anti-cheat conflicts.
- **100% Offline & Private**: Works strictly over your local Wi-Fi network (LAN). Zero cloud telemetry or external dependencies.
- **Independent Acoustic & Haptic Engine**: Bundled `.wav` click and mechanical key audio (`mouseSoundEnabled` & `keyboardSoundEnabled`) paired with `navigator.vibrate` haptic feedback.

> 📖 **Looking for full technical specifications, mathematical models, and network schemas?** Check out the comprehensive [PROJECT_DETAILS.md](PROJECT_DETAILS.md).

---

## ✨ Features

### 1. Home Hub, BottomDock & Settings
- **Native-Minimal Splash**: Centered app logo (`108×108`) with clean fade-in/out.
- **Hero Connection Card**: Live Socket.IO status (`ONLINE • SOCKET.IO`), real-time latency pill (`<1ms` / `Xms`), host name, LAN `IP:PORT`, and `Reconnect` action.
- **6-Card Control Decks Bento Grid**: Launch `Touchpad`, `Keyboard`, `Gamepad`, `Media`, `Presentation`, or `Macros`.
- **Quick System Tools Strip**: One-tap `Lock PC` (`Win+L`), `Desktop` (`Win+D`), `Tasks` (`Win+Tab`), and `Mute`.
- **Settings**: Theme Mode (`System` / `Dark` / `Light`), independent Mouse & Keyboard click sounds, Vibration toggle, Cursor Sensitivity & Scroll Speed sliders, Default Launch Surface, and Reset Preferences.

---

### 🖱️ 2. Precision Touchpad
- **Matte Dotted Touch Surface**: Clean monochrome surface with 1-finger cursor movement, tap-to-click, 2-finger tap for Right Click, 2-finger scroll, and double-tap & hold drag lock (`DRAGGING` pill).
- **Bottom Action Strip**: Dedicated `Left Click`, `M` (Middle Click), and `Right Click` buttons, plus a quick `Keyboard` toggle in the header.
- **Dedicated Fullscreen Mode**: Expands edge-to-edge with a floating `Exit Fullscreen` pill.

<div align="center">
  <table>
    <tr>
      <td align="center" width="50%">
        <img src="assets/Trackpad%20.png" width="280" alt="Trackpad Standard View" style="border-radius: 16px; box-shadow: 0 8px 24px rgba(0,0,0,0.5);" /><br/><br/>
        <b>Standard Trackpad View</b><br/>
        <sub>Speed slider, status pill & integrated click zones</sub>
      </td>
      <td align="center" width="50%">
        <img src="assets/Trackpad%20fullscreen.png" width="280" alt="Trackpad Fullscreen View" style="border-radius: 16px; box-shadow: 0 8px 24px rgba(0,0,0,0.5);" /><br/><br/>
        <b>Edge-to-Edge Fullscreen</b><br/>
        <sub>Flush edge-to-edge glass touch surface</sub>
      </td>
    </tr>
  </table>
</div>

---

### 🎮 2. Dual-Layout Pro Gamepad Console
A complete, driverless handheld controller designed for PC gaming with pixel-perfect dual layouts:

- **Layout 1: Asymmetric (Xbox Style)**:
  - Top-Left: Clover Petal 4-Way D-Pad.
  - Bottom-Left: Concentric Left Stick (WASD).
  - Top-Right: Concentric Right Stick (Camera Look / Mouse Aim).
  - Bottom-Right: ABXY Diamond with Force Touch neon lighting.
  - Shoulder & Bumpers: `LT`, `LB`, `RT`, `RB`, `LS`, `RS`.
- **Layout 2: Symmetric (PlayStation Style)**:
  - Top-Left: `LT` & `LB` shoulder buttons.
  - Mid-Left: Clover Petal 4-Way D-Pad.
  - Bottom: Symmetrical side-by-side concentric dual-thumbsticks.
  - Top-Right: `RT` & `RB` shoulder buttons.
  - Mid-Right: ABXY Diamond, `LS`, and `RS`.
- **Concentric Dual-Thumbsticks**:
  - Smooth 360° virtual stick with inner deadzone filtering.
  - 8-directional angular octant mapping (`W`, `A`, `S`, `D`, diagonals).
  - **Outer Sprint Ring**: Pushing the stick past the 82% outer boundary triggers sprint (`Shift`) with a dual-burst haptic vibration (`[35ms, 25ms, 45ms]`).
- **Dynamic Button Text Engine**:
  - Tap the status pill to cycle between:
    1. **Controller Names**: `A`, `B`, `X`, `Y`, `LB`, `LT`, etc.
    2. **In-Game Actions**: `JUMP`, `CROUCH`, `FIRE`, `AIM`, `RELOAD`, `USE`, `SPRINT`, `MELEE`.
    3. **PC Key Bindings**: `SPACE`, `C`, `M1`, `M2`, `R`, `E`, `SHIFT`, `V`.
  - **Live Customization Modal**: Long-press (750ms) any button to open an in-app modal to rename the label and rebind its PC key on the fly (saved in `localStorage`).
- **Gyroscope Motion Steering & Aiming**:
  - Tap the center `( 📱 )` icon to toggle motion steering in racing games or motion aiming in shooters.
- **Edge-to-Edge Fullscreen Fitting**:
  - Dynamically scales using responsive `vmin` units to fill 100% of any smartphone display (16:9, 19.5:9, 21:9) with zero letterboxing.

<div align="center">
  <table>
    <tr>
      <td align="center" width="50%">
        <img src="assets/Gamepad%20layout%201.png" width="460" alt="Gamepad Layout 1 (Asymmetric)" style="border-radius: 14px; box-shadow: 0 8px 24px rgba(0,0,0,0.5);" /><br/><br/>
        <b>Layout 1: Asymmetric (Xbox Style)</b><br/>
        <sub>Top D-Pad, lower Left Stick, upper Right Stick & ABXY diamond</sub>
      </td>
      <td align="center" width="50%">
        <img src="assets/Gmepad%20layout%202.png" width="460" alt="Gamepad Layout 2 (Symmetric)" style="border-radius: 14px; box-shadow: 0 8px 24px rgba(0,0,0,0.5);" /><br/><br/>
        <b>Layout 2: Symmetric (PlayStation Style)</b><br/>
        <sub>Dual lower thumbsticks, top shoulder triggers & clover D-Pad</sub>
      </td>
    </tr>
  </table>
</div>

---

### ⌨️ 3. Gboard-Style Keyboard & Mini-Trackpad
- **5-Row QWERTY Layout**: Optional Number Row (`1–0`), `?123` symbol layer, `Shift`, sticky modifiers (`Ctrl`, `Alt`, `Win`), `Esc`, and `Tab` utility ribbon.
- **Upper Mini-Trackpad**: Integrated cursor/tap surface above the keys.
- **Keyboard Preferences Modal (⚙)**: Toggle Number Row, Upper Mini-Trackpad, and Key Height (`Compact 38px` / `Normal 44px` / `Tall 50px`).
- **Tactile `.wav` Key Audio**: Real key/enter/spacebar `.wav` samples controlled independently by `Keyboard Click Sounds`.

---

### 🎵 4. Media, Presentation & Macros
- **Media Remote**: Inverted high-contrast Play/Pause disc, Prev/Next, and Volume `−` / Mute / `+` using crisp monochrome SVGs.
- **Presentation**: Rehearsal timer (`Start` / `Pause` / `Reset`), Prev/Next Slide, Start Slideshow (`F5`), Black Screen (`B`), and Exit (`Esc`).
- **Macros & Shortcuts**: Categorized Windows System, Browser Navigation, and Editing & Clipboard shortcuts executed via Socket.IO `shortcut` combos.

---

## 📱 Live Mobile Previews

<div align="center">

### 🖱️ Touchpad & Media Controls (Portrait)

<table>
  <tr>
    <td align="center" width="33%">
      <img src="assets/Trackpad%20.png" width="260" alt="Trackpad Standard View" style="border-radius: 14px; box-shadow: 0 8px 24px rgba(0,0,0,0.5);" /><br/><br/>
      <b>MacBook Glass Trackpad</b><br/>
      <sub>Speed slider, status header & integrated click zones</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/Trackpad%20fullscreen.png" width="260" alt="Trackpad Fullscreen View" style="border-radius: 14px; box-shadow: 0 8px 24px rgba(0,0,0,0.5);" /><br/><br/>
      <b>Edge-to-Edge Fullscreen</b><br/>
      <sub>Flush edge-to-edge touch surface</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/media%20control.png" width="260" alt="Media Controls" style="border-radius: 14px; box-shadow: 0 8px 24px rgba(0,0,0,0.5);" /><br/><br/>
      <b>Media & Volume Controls</b><br/>
      <sub>Instant playback & master volume control</sub>
    </td>
  </tr>
</table>

<br/>

### 🎮 Dual-Layout Pro Gamepad (Landscape)

<table>
  <tr>
    <td align="center" width="50%">
      <img src="assets/Gamepad%20layout%201.png" width="460" alt="Gamepad Layout 1 (Asymmetric)" style="border-radius: 14px; box-shadow: 0 8px 24px rgba(0,0,0,0.5);" /><br/><br/>
      <b>Layout 1: Asymmetric (Xbox Style)</b><br/>
      <sub>Top D-Pad, lower Left Stick, upper Right Stick & ABXY diamond</sub>
    </td>
    <td align="center" width="50%">
      <img src="assets/Gmepad%20layout%202.png" width="460" alt="Gamepad Layout 2 (Symmetric)" style="border-radius: 14px; box-shadow: 0 8px 24px rgba(0,0,0,0.5);" /><br/><br/>
      <b>Layout 2: Symmetric (PlayStation Style)</b><br/>
      <sub>Dual lower thumbsticks, top shoulder triggers & clover D-Pad</sub>
    </td>
  </tr>
</table>

<br/>

### ⌨️ Physical Mechanical Keyboard Console (Landscape)

<p align="center">
  <img src="assets/Keyboard%20control.png" width="880" alt="Mechanical Keyboard Console" style="border-radius: 16px; box-shadow: 0 10px 30px rgba(0,0,0,0.6); max-width: 100%;" /><br/>
  <b>Authentic 80% / TKL Mechanical Deck with Cherry MX Switch Acoustics & Haptic Actuation</b>
</p>

</div>

---

## 🎮 Gestures Cheat Sheet

| Gesture | Action | Feedback |
| :--- | :--- | :--- |
| **1-Finger Drag** | Move Mouse Cursor (velocity ballistics) | Real-time motion |
| **1-Finger Tap** | Left Click | 30ms mechanical click |
| **1-Finger Double Tap** | Double Click | Double click haptic |
| **1-Finger Long Press (>500ms)** | Right Click (Context Menu) | Dual-pulse vibration |
| **Double Tap & Hold** | Drag Lock (Window / Selection drag) | 45ms lock sensation |
| **2-Finger Drag** | Natural Vertical & Horizontal Scroll | Continuous scroll |
| **2-Finger Flick** | Inertial Momentum Glide (decay stop) | Physics momentum |
| **2-Finger Tap** | Secondary (Right) Click | Dual-pulse vibration |
| **Bottom Left Zone** | Left Click / Thumb-and-Glide | 30ms crisp click |
| **Bottom Right Zone** | Right Click | Dual-pulse vibration |
| **Gamepad Thumbstick** | 8-Directional WASD Movement | 22ms on touch/release |
| **Gamepad Sprint Ring** | Push stick past 82% radius (Shift/Sprint) | Dual-burst `[35ms, 25ms, 45ms]` |
| **Mechanical Key Press** | Types letter / number on PC | Cherry MX click + 28ms haptic |
| **Spacebar Press** | Sends Space to PC | Hollow stabilizer thud + 36ms haptic |

---

## 🏗️ Architecture

```mermaid
graph LR
    subgraph MobileDevice ["📱 Mobile Phone / Tablet"]
        UI["Web Browser Client"]
        Trackpad["MacBook Glass Trackpad"]
        Gamepad["Dual-Layout Gamepad"]
        Keyboard["Mechanical Keyboard"]
        Haptics["Haptics & Audio Synthesizer"]
        Trackpad --> UI
        Gamepad --> UI
        Keyboard --> UI
        UI --> Haptics
    end

    subgraph LocalNetwork ["📶 Local Wi-Fi (LAN)"]
        WS["WebSocket / Socket.IO (Port 5000)"]
    end

    subgraph HostPC ["💻 Host PC (Python Server)"]
        Server["Flask + Flask-SocketIO"]
        Subpixel["Subpixel Accumulator"]
        Pynput["pynput (Mouse & Keyboard)"]
        OS["Windows / Mac / Linux OS"]
        
        Server --> Subpixel
        Subpixel --> Pynput
        Pynput --> OS
    end

    UI <-->|Low Latency Event Stream| WS
    WS <-->|Sub-5ms Execution| Server
```

---

## 🚀 Quick Start

### 1. Prerequisites
- Python 3.9 or higher installed on your computer.
- Both your computer and phone connected to the **same local Wi-Fi network** (or phone hotspot).

### 2. Clone the Repository
```powershell
git clone https://github.com/AgrShubham/remote_mouse.git
cd remote_mouse
```

### 3. Install Dependencies
```powershell
pip install Flask Flask-SocketIO pynput
```

### 4. Start the Server
```powershell
python server.py
```
The server will print your active LAN IP address:
```text
 * Running on all addresses (0.0.0.0)
 * Running on http://127.0.0.1:5000
 * Running on http://192.168.x.x:5000
```

### 5. Connect from your Phone
1. Open any mobile browser (Chrome, Safari, Edge, etc.).
2. Navigate to:
   ```text
   http://<YOUR_PC_IP>:5000
   ```
3. The interface loads instantly with **`Connected ✔`** status!

---

## 🛠️ Configuration & Settings

- **Sensitivity & Scroll Sliders**: Adjust trackpad sensitivity (`0.5×–3.0×`) and scroll speed (`0.4×–2.5×`) in Settings.
- **Port**: Default is `5000`. Override via the `PORT` environment variable (e.g., `$env:PORT = "5005"; python server.py`).
- **Gamepad Move, Resize & Rebind**: Tap `Edit` in Gamepad to drag controls, scale (`0.65×–1.50×`), or rebind shoulder/trigger inputs (persisted in `localStorage`).

---

## ❓ Troubleshooting

<details>
<summary><b>Page is not loading on my phone?</b></summary>

1. **Verify same Wi-Fi**: Make sure your phone is not using mobile data and is connected to the same Wi-Fi router or hotspot as your PC.
2. **Check Windows Firewall**:
   - Allow Python through Windows Defender Firewall when prompted, or create an inbound rule for TCP port `5000`.
   - In PowerShell (Admin):
     ```powershell
     New-NetFirewallRule -DisplayName "Remote Mouse Port 5000" -Direction Inbound -LocalPort 5000 -Protocol TCP -Action Allow
     ```
3. **Verify Local IP**: Run `ipconfig` in PowerShell to ensure your IPv4 address hasn't changed.
</details>

<details>
<summary><b>Haptics / Vibration not working on iOS?</b></summary>

- Apple Safari disables `navigator.vibrate` on web pages.
- **Our Solution**: The app automatically synthesizes real-time acoustic mechanical switch clicks and micro-transient pulses via the Web Audio API, giving immediate physical feedback on iOS devices!
</details>

---

## 🗺️ Roadmap
- [x] Matte Monochrome Mobile-Aligned UI (Obsidian Dark & Studio Light themes)
- [x] Home Hub, Floating BottomDock, Presentation Timer, and Macros / Shortcuts Deck
- [x] Customizable Gamepad Studio (`Move & Resize` floating HUD + Rebind Modal)
- [x] Gboard-Style Keyboard with Mini-Trackpad, Preferences Modal & `.wav` Click Audio
- [ ] QR Code Terminal Display for Instant Phone Pairing

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

<div align="center">
  <sub>Crafted with passion for seamless remote productivity and gaming.</sub>
</div>
