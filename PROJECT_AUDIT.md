# PHASE 0 — PROJECT AUDIT REPORT
Dopamine (roothide Bootstrap) — welovejb-roothide-3.x
Audit date: 2026-12-27

---

## 1. Repository Structure

```
welovejb-roothide-3.x/
├── Application/                  # Main jailbreak app (Xcode project)
│   ├── Dopamine.xcodeproj/
│   └── Dopamine/
│       ├── App Delegates/        # DOAppDelegate, DOSceneDelegate
│       ├── Assets.xcassets/      # Asset catalog (backgrounds, icons, logos)
│       ├── Exploits/             # Exploit bundles (kfd, dmaFail, Titan, ...)
│       ├── Extensions/           # ObjC categories (UIImage+Blur, NSString+Version...)
│       ├── Headers/              # Preferences framework headers (PSListController etc.)
│       ├── Jailbreak/            # Backend logic (DOJailbreaker, DOBootstrapper, ...)
│       ├── Resources/            # Bootstraps, debs, licenses
│       ├── UI/                   # All UI code (Objective-C, UIKit)
│       └── *.lproj/              # 25+ localizations incl. vi.lproj
├── BaseBin/                      # jailbreakd, jbctl, hooks (C, NOT part of UI redesign)
├── Packages/                     # RootlessBootstrap packages
├── Standalone/                   # (disabled in Makefile)
├── welovejbnormal.png            # User asset — 1254×1254 PNG (opaque)
├── welovejbchristmas.png         # User asset — 1254×1254 PNG (opaque)
└── welovejbtet.png               # User asset — 1254×1254 PNG (opaque)
```

## 2. UI Technology Stack

- **Language:** Objective-C (100% of UI code). No Swift in app target (Swift only `SWIFT_EMIT_LOC_STRINGS` for packages).
- **Framework:** UIKit only. **No SwiftUI anywhere.**
- **Layout:** Pure Auto Layout (NSLayoutConstraint), UIStackView.
- **Rendering:** Core Animation (CALayer, CAShapeLayer), private `CAFilter variableBlur` for progressive blur, `UIVisualEffectView` subclass.
- **Settings UI:** Reuses Apple's **Preferences.framework** (`PSListController`-based `DOPSListController`) with custom cells (DOHeaderCell, DOButtonCell, DOCreditsCell).
- **App lifecycle:** UIScene-based (DOSceneDelegate), forced dark interface (`overrideUserInterfaceStyle = UIUserInterfaceStyleDark`).

## 3. Existing Theme System (KEY for redesign)

- `UI/Themes/DOTheme.h/.m` — theme model: name, icon (alt app icon), key, background image, actionMenuColor, windowColor, blur radius, titleShadow.
- `UI/Themes/DOThemeManager.h/.m` — singleton; loads `Themes.plist` (5 themes: Dopamine/green, ElleKit, Deep Blue Sky, Blood Sky, Desert Dusk); `enabledTheme` reads preference `"theme"`.
- `UI/Themes/Themes.plist` — data-driven theme definitions (images come from `Assets.xcassets/Background/`).
- Background rendered as blurred `UIImageView` at zPosition -1 behind whole nav stack (`DONavigationController setupBackground`).
- Theme change currently requires **app relaunch** (`[DOSceneDelegate relaunch]` in DOSettingsController.viewWillAppear) + alternate icon change.
- `DOTheme generateBootLogo` composes `DopamineLogo` over background image — used by jailbreakd for boot logo (must keep working).

## 4. Screens & UI Inventory

| Component | File | Role |
|---|---|---|
| Main screen | UI/DOMainViewController.m | Header (DOHeaderView logo+subtitles), action menu (Settings/Respring/Reboot Userspace/Credits), Jailbreak button, update button |
| Jailbreak button | UI/DOJailbreakButton.m | Expands fullscreen during JB; hosts log view + pkg manager picker + mutex |
| Action menu | UI/ActionMenu/DOActionMenuView.m, DOActionMenuButton.m | Grouped list buttons w/ separators, chevrons, haptic feedback |
| Header | UI/DOHeaderView.m | Logo image + 2 subtitle labels |
| Nav controller | UI/DONavigationController.m | Custom modal transitions (DOModalTransitionPush/Scale), background image, modal back action |
| Logs | UI/Log/DOLyricsLogView.m (Apple-Music-style), DODebugLogView.m (verbose), DOLyricsLogItemView.m, DOProgressiveBlurView.m | JB progress display |
| Indicators | UI/Log/Indicator/DODoubleHelixIndicator.m, DOLoadingIndicator.m | CAKeyframe loading dots |
| Package managers | UI/PkgManagers/DOPkgManagerPickerView(.m + VC), DOAppSwitch | Sileo/Zebra pickers |
| Settings | UI/Settings/DOSettingsController.m (827 lines, PSListController) | Exploits, tweak injection, verbose logs, iDownload, JIT, dyld patch, jetsam, removeJB, theme picker, boot logo, actions |
| Settings lists | UI/Settings/PSLists/* (4 controllers) | Generic + exploit + jetsam pickers |
| Settings cells | UI/Settings/Specifiers/* | DOHeaderCell, DOButtonCell, DOCreditsCell |
| Credits | UI/Settings/DOCreditsViewController.m + Credits.plist | Contributors list |
| License | UI/Settings/DOLicenseViewController.m | License text |
| Update | UI/Update/DOUpdateViewController.m, DOUpdateCircleView.m (CAShapeLayer progress ring), DODownloadViewController.m | In-app update flow |
| Transitions | UI/Transition/DOModalTransitionPush/Scale.m, DOModalBackAction.m | Custom UIViewControllerAnimatedTransitioning |
| Global | UI/DOGlobalAppearance.m | Paddings, button config, subtitle styles, device helpers (isHomeButtonDevice, isRTL, isSmallDevice) |
| Manager | UI/DOUIManager.m | Log capture (dup2 pipe), GitHub release checks, localization fallback, boot logo render |

## 5. Jailbreak Backend Connections (DO NOT TOUCH)

- `Jailbreak/DOJailbreaker.m` (955 lines) — full exploit chain: xpf patchfinding, trustcaches, launchd injection, bootstrap install; calls into libjailbreak, XPF, exploits frameworks.
- `Jailbreak/DOEnvironmentManager` — device info, respring/reboot, jailbreak status via jbclient.
- `Jailbreak/DOBootstrapper` — bootstrap/tar.zst extraction; `Jailbreak/DOPreferenceManager` — plist-backed prefs (`/var/mobile/Library/.../Preferences` via CFPreferences private API).
- `Jailbreak/DOExploitManager/DOExploit` — enumerate/select exploits from Exploits/*.bundle.
- Frontend↔backend touchpoints UI must preserve:
  - `DOMainViewController.startJailbreak` → `DOJailbreaker runWithError:` + mutex lock/unlock flow.
  - `DOJailbreakButton.lockMutex/unlockMutex` (pthread) called from JB thread.
  - `[DOUIManager sharedInstance] sendLog:` (called from background threads), `completeJailbreak`, `startLogCapture` (dup2 on stdout/stderr).
  - `otherJailbreakActived()` check, `exec_cmd_trusted(JBROOT_PATH("/sbin/reboot"))`.
  - Boot logo: `DOUIManager renderBootLogo` → `DOTheme generateBootLogo` (background + DopamineLogo overlay) consumed by jailbreakd.

## 6. Existing Animations

- Spring `UIView animateWithDuration:usingSpringWithDamping:` for button expand, header shift, update button.
- `CAKeyframeAnimation` infinite loop for DoubleHelix/Dot loading indicators.
- Custom navigation transitions (scale/push) via `UIViewControllerAnimatedTransitioning`.
- `fadeToBlack` scale+alpha dismissal on jailbreak completion.
- No particle systems, no Metal, no Lottie currently.

## 7. Deployment Targets & Architectures

- `IPHONEOS_DEPLOYMENT_TARGET = 15.0` (Dopamine app + exploit bundles) — **one exception: `momentarius` target has 26.1** (separate exploit target).
- Build: `xcodebuild -scheme Dopamine -destination generic/platform=iOS`, unsigned (`CODE_SIGNING_REQUIRED=NO`), then ldid ad-hoc; produces `.tipa` (TrollStore) — see `Application/Makefile`.
- Supported ranges (per Dopamine.md): iOS 15.0–18.7.1 arm64e, A12/A13 arm64e incl. 26.x, arm64 15–18.7.1.
- GitHub Actions workflow: `.github/workflows/main.yml` (macOS runner builds tipa).
- No simulator build support in Makefile currently (device generic only). CI uses xcodebuild with the same Makefile path.

## 8. Asset Catalog & Resource Bundles

`Assets.xcassets`:
- `AppIcon.appiconset` (default green) + alternate: `AppIcon_Blue`, `AppIcon_ElleKit`, `AppIcon_Purple`, `AppIcon_Red` (all complete sets incl. notification/small icons).
- `Background/`: Background_Blue/ElleKit/Green/Purple/Red `.jpg` (49KB–932KB).
- `Dopamine.imageset` (header wordmark 1x/2x/3x), `DopamineLogo.imageset` (PDF vector for boot logo).
- `alpha-gradient.imageset` (mask for progressive blur), `Loading.imageset`, `Package Managers/` (Sileo, Zebra icons).
- `Resources/`: bootstraps (tar.zst), debs, many LICENSE files.
- Localizations: en + 24 others incl. `vi.lproj` (Latin-1-ish encoded, contains mojibake already), `zh-Hans`, etc.
- Info.plist: CFBundleIdentifier `com.opa334.Dopamine` → Makefile rewrites to `com.opa334.Dopamine-roothide`; version composed from basebin .version files.

## 9. Build Configurations

- Targets in app project: **Dopamine** (app) + exploit static libs: badRecovery, ClearSword, DarkSword, dmaFail, kfd, momentarius, Titan, weightBufs, multicast_bytecopy.
- Build configs: Debug + Release for each; app Debug/Release deployment target 15.0 (momentarius 26.1).
- Root Makefile orchestrates BaseBin → Packages → Application; `Application/Makefile` builds .app, injects libroothider.dylib, rewrites bundle ID, signs with ldid.
- Bootstrap resources copied via `cp Dopamine/Resources/*.deb`.

## 10. User-Provided Seasonal Assets (verified)

| File | Size | Dimensions | Alpha | Purpose |
|---|---|---|---|---|
| `welovejbnormal.png` | 1,184,845 B | 1254×1254 | none (opaque) | NORMAL theme logo |
| `welovejbchristmas.png` | 1,945,536 B | 1254×1254 | none (opaque) | CHRISTMAS theme logo |
| `welovejbtet.png` | 1,890,929 B | 1254×1254 | none (opaque) | TET theme logo |

⚠️ Note: All three are fully opaque square PNGs (no transparency channel detected). They will be used as provided, per instructions. They currently live in repo root (not in any bundle); they must be copied into the asset catalog for the redesign.

⚠️ Model limitation: I cannot visually inspect images (no image input support). Properties verified programmatically only.

## 11. Constraints & Risks for the Redesign

1. **Everything is Objective-C** — new UI components must be ObjC/CA (no SwiftUI).
2. **Deployment target iOS 15.0** — all new APIs (e.g., `UIVisualEffectView` variants, symbol config) need `@available(iOS 16/17/18, *)` guards. No iOS 26/27 API without fallback. `UIImage(named:)` in main bundle.
3. **Theme change = relaunch today** — auto seasonal switching (Phase 6) must avoid relaunch loops; background/logo/color can be swapped live via ThemeManager notifications, but alternate app icon + boot logo still need existing code paths.
4. **DOTheme API used by**: Settings theme picker (PSList `themeIdentifiers/themeNames`), DOGlobalAppearance (menuColor, windowColor via category at compile time? No — runtime `enabledTheme`), DONavigationController background, DOPSListController window color, DOJailbreakButton bg, DOActionMenuView bg, DOHeaderView titleShadow, boot logo generation. All read `[[DOThemeManager sharedInstance] enabledTheme]` lazily — good for live theming if views re-read on theme change notification.
5. **Preferences key `"theme"`** holds theme key; adding new modes (auto/normal/christmas/tet) needs a new key (e.g. `"themeMode"`) plus `"theme"` for legacy compat.
6. **PSListController-based Settings** — Phase 11 must work within Preferences-style specifiers (custom cells allowed) or a bespoke settings screen.
7. **Build verification limits**: Windows host, no Xcode available. I can run PowerShell static checks only; real build must happen on macOS/GitHub Actions. Phase-by-phase "build" = syntax/reference review + careful API-gating; CI workflow exists for actual builds.
8. **vi.lproj and other localization files** are in legacy encodings (mojibake-prone) — new strings should be added carefully with escapes.
9. Jailbreak flow uses raw `keyWindow`, direct window frame math (DOJailbreakButton.expandButton) — decorations must never sit above the expanding button layer or intercept touches; place particle layers below content or `userInteractionEnabled = NO`.

## 12. Phase 0 Conclusion

Architecture fully mapped. The app is a mature ObjC/UIKit app with a clean separation between `UI/` (frontend) and `Jailbreak/` (backend). The existing theme system is data-driven via `Themes.plist` and is the correct insertion point for Normal/Christmas/Tet themes. No modifications were made to any jailbreak logic during this audit.

**Approved to proceed to Phase 1 (Asset Research & Collection).**
