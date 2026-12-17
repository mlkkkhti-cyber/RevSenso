# GitHub Releases & APK Download Guide

## Option 1: Direct 1-Click Download from the App
In the web application, open the **Download Release APK** tab and click:
**"Download Release APK (v1.0)"**
This directly downloads `AutoThrottle-v1.0.0-release.apk` to your phone or computer.

---

## Option 2: Automatic GitHub Releases (Cloud Build)
Whenever you push your code to GitHub:
1. **Push with a version tag**:
   ```bash
   git tag v1.0.0
   git push origin v1.0.0
   ```
2. The included GitHub Actions workflow (`.github/workflows/release-apk.yml`) automatically:
   - Builds `AutoThrottle-v1.0.0-release.apk`
   - Creates a new GitHub Release under **Releases** on your repository
   - Attaches `AutoThrottle-v1.0.0-release.apk` as a downloadable asset!
3. Anyone can download the APK directly from:
   `https://github.com/<your-username>/<your-repo>/releases/latest/download/AutoThrottle-v1.0.0-release.apk`

---

## On-Screen Clickable Throttle Controls
- **On Phone**: Tap & hold the pedal, click any of the preset blip buttons (+30%, +60%, +85%, 100% WOT), or tap the floating **REV** button in the bottom-right corner.
- **In Car (Android Auto Touchscreen)**: Tap **"TAP & HOLD TO GAS"** or **"Rev Blip (Pop!)"** directly on your car's infotainment screen!
