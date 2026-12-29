# IMPLEMENTATION_STATUS.md

## Current Phase: PHASE 14 — BUILD & TEST (Codemagic build reaches BaseBin/MachOMerger; Xcode 27 iOS 15.0 deployment-target fix applied, waiting for Codemagic verification)

## Progress Summary
- [x] PHASE 0 — PROJECT AUDIT
- [x] PHASE 1 — ASSET RESEARCH & COLLECTION
- [x] PHASE 2 — DESIGN SYSTEM
- [x] PHASE 3 — NORMAL THEME
- [x] PHASE 4 — CHRISTMAS THEME
- [x] PHASE 5 — VIETNAMESE TẾT THEME
- [x] PHASE 6 — AUTOMATIC SEASONAL THEME ENGINE (Verified after correction: Tet ranges now match lunar 25/12 through lunar 5/1 inclusive; tests pass)
- [x] PHASE 6.1 — HIGH FINDINGS, SEASONAL EFFECT LIFECYCLE, AND WeLoveJB FRONTEND BRANDING (Static tests pass; Xcode build not available on Windows)
- [x] PHASE 7 — LIQUID GLASS COMPONENT SYSTEM (Static tests pass; Xcode build not available on Windows)
- [x] PHASE 8 — ANIMATION ENGINE (Static tests pass; Xcode build not available on Windows)
- [x] PHASE 8.1 — COMPLETE ANIMATION ENGINE (Static tests pass; Xcode build not available on Windows)
- [x] PHASE 9 — JAILBREAK FUNCTIONALITY INTEGRATION (Static tests pass; Xcode build not available on Windows)
- [x] PHASE 10 — IOS COMPATIBILITY (Static tests pass; Xcode build not available on Windows)
- [x] PHASE 11 — SETTINGS REDESIGN (Static tests pass; Xcode build not available on Windows)
- [x] PHASE 12 — RESPONSIVE UI & ACCESSIBILITY (Static tests pass; Xcode build not available on Windows)
- [x] PHASE 13 — PERFORMANCE & STABILITY (Static tests pass; Xcode build not available on Windows)
- [x] PHASE 14 — BUILD & TEST (Pushed to GitHub `master`; CI runs 1 and 2 cancelled because no hosted macOS runner was acquired; compile/link/runtime still not verified)
- [ ] PHASE 15 — FINAL REPORT

## Phase 6 Correction — Tet Date Range (2026-12-27)

### Requirement
Tet theme must be active from lunar 25/12 through lunar 5/1, inclusive, in Asia/Ho_Chi_Minh (UTC+7).

### Corrections made
- `TetChecker.m`: corrected ranges and changed comparison to inclusive calendar-day keys in Asia/Ho_Chi_Minh (the previous midnight-`NSDate` comparison excluded the end day after 00:00). Fixed wrong boundaries:
  - 2026 start: 2026-02-11 -> 2026-02-12
  - 2027 start: 2027-01-31 -> 2027-02-01
  - 2028 start: 2028-01-20 -> 2028-01-21
  - 2029 start: 2029-02-07 -> 2029-02-08
  - 2030 end: 2030-02-07 -> 2030-02-06
  - (The committed version also had a wrong pattern `{year, ..., 1, 5}` and 2026-02-16; working tree had partial fixes that were still wrong at the boundaries above.)
- `DOThemeManager.h/.m`: added `+automaticThemeKeyForDate:`; Christmas (Dec 15-31) is checked first, Tet second; calendar uses Asia/Ho_Chi_Minh. Added missing `#import "TetChecker.h"`.
- `Application/Dopamine.xcodeproj/project.pbxproj`: added `TetChecker.h` / `TetChecker.m` file references, group entries and `TetChecker.m` to Sources.
- Added verification tools:
  - `Tools/lunar/amlich.js` — Vietnamese lunar conversion (UTC+7), Hồ Ngọc Đức algorithm.
  - `Tools/lunar/compute_tet_ranges.js` — recomputes the ranges.
  - `Tools/tests/test_tet_checker.js` — parses the real `TetRanges` table from `TetChecker.m`, verifies every boundary, inclusive checks, required cases and Christmas priority.

### Complete updated date table (Gregorian, Asia/Ho_Chi_Minh, inclusive)
| Tet year | Lunar start | Gregorian start | Lunar end | Gregorian end | Tet (lunar 1/1) |
|---|---|---|---|---|---|
| 2023 | 25/12/2022 | 2023-01-16 | 05/01/2023 | 2023-01-26 | 2023-01-22 |
| 2024 | 25/12/2023 | 2024-02-04 | 05/01/2024 | 2024-02-14 | 2024-02-10 |
| 2025 | 25/12/2024 | 2025-01-24 | 05/01/2025 | 2025-02-02 | 2025-01-29 |
| 2026 | 25/12/2025 | 2026-02-12 | 05/01/2026 | 2026-02-21 | 2026-02-17 |
| 2027 | 25/12/2026 | 2027-02-01 | 05/01/2027 | 2027-02-10 | 2027-02-06 |
| 2028 | 25/12/2027 | 2028-01-21 | 05/01/2028 | 2028-01-30 | 2028-01-26 |
| 2029 | 25/12/2028 | 2029-02-08 | 05/01/2029 | 2029-02-17 | 2029-02-13 |
| 2030 | 25/12/2029 | 2030-01-28 | 05/01/2030 | 2030-02-06 | 2030-02-02 |

### Verification sources (UTC+7)
- lichamviet.com: 2024-02-04 = 25/12, 2024-02-14 = 5/1; 2025-01-24 = 25/12; 2026-02-11 = 24/12, 2026-02-12 = 25/12, 2026-02-21 = 5/1; 2027-01-31 = 24/12; 2028-01-20 = 24/12, 2028-01-30 = 5/1.
- thientue.vn: 25 Tết 2023 = 2023-01-16; 25 Tết 2029 = 2029-02-08; Mùng 5 Tết 2029 = 2029-02-17; 25 Tết 2030 = 2030-01-28 (tháng Chạp 2029 thiếu, 29 ngày); Tết 2029 = 2029-02-13.
- xemamlich.uhm.vn / agereckoner.com: Tết 2030 = 2030-02-02 (Vietnam UTC+7; China 2030-02-03); Tết 2027-2029 dates match.
- Additional Vietnamese calendar sites (hocluat.vn, xemlicham.com, lichngaytot.com) confirm 2023-01-16 = 25/12/2022 and 2023-01-22 = 1/1/2023.

### Test run
Command: `node Tools/tests/test_tet_checker.js`
Result: exit 0 — **112 passed, 0 failed**.
Covered:
- Table matches expected verified values for all 8 years.
- Lunar 24/12 = Normal; 25/12 = Tet; 30/12 = Tet where the month has 30 days (2023-01-21, 2024-02-09); month-29 years verified with 29/12 = Tet (2025-2028, 2030; 2026 has no 30/12 because month 12/2025 is thiếu).
- Lunar 1/1 = Tet; 5/1 = Tet; 6/1 = Normal.
- Both boundaries inclusive at 00:00:00 and 23:59:59 Asia/Ho_Chi_Minh.
- 2026 required cases: 2026-02-11 Normal, 2026-02-12 Tet, 2026-02-16 Tet (29/12, no 30/12), 2026-02-17 Tet, 2026-02-21 Tet, 2026-02-22 Normal.
- Christmas priority: Dec 14 Normal, Dec 15/25/31 Christmas, forced overlap (Tet + Dec 25/31) gives Christmas; no real Tet date overlaps Dec 15-31 in supported years.

### Limitations / not verified
- This host is Windows; no Xcode, clang/ObjC toolchain, iOS simulator or device. `TetChecker.m`/`DOThemeManager.m` were NOT compiled or run as Objective-C. Tests are a Node mirror that parses the real table from `TetChecker.m` and mirrors the ObjC calendar-day comparison.
- `project.pbxproj` was edited by hand and was not validated by Xcode. The `xcodebuild` command failed with `xcodebuild: command not found` (exit 127).

## Phase 6 Finalization — Xcode Project Integration Audit (2026-12-27)

### Project structure verified
- Dopamine uses traditional `PBXGroup` entries (UI, UI/Themes, etc.). Only `ClearSword` uses `PBXFileSystemSynchronizedRootGroup`.
- Added missing file references, group membership, build file links and Sources entries for:
  - `DODesignSystem.h/.m` (UI group)
  - `DOLiquidGlassView.h/.m` (UI group)
  - `DOSnowEffectView.h/.m` (Themes group)
  - `DOTetEffectView.h/.m` (Themes group)
- `DOThemeManager.h/.m` and `TetChecker.h/.m` verified present in Themes group, with Sources entries for their `.m` files. No duplicate Sources entries.
- Added `Tools/tests/verify_xcode_project.js`; result: all checks passed.
- Confirmed every Dopamine app `.m` file is in the Dopamine Sources phase. Exploit `.m` files (ClearSword, DarkSword, Titan, badRecovery, kfd, multicast_bytecopy, weightBufs) and palera1n belong to their own targets.

### Objective-C source fixes made during integration
- `DOHeaderView.m`: removed duplicated method-closing block (syntax error) and added `#import "DODesignSystem.h"`.
- `DOJailbreakButton.m`: added `#import "DODesignSystem.h"`.
- `DOMainViewController.m`: added `#import "DOSnowEffectView.h"` and `#import "DOTetEffectView.h"`.
- `DOLiquidGlassView.m`: fixed init order and replaced `insertSubview:belowSubview:` misuse with `insertSubview:atIndex:`; reuse blur view in `setTheme:` instead of adding a new one.
- `TetChecker.m`: declared private `+vietnamGregorianCalendar` in a class extension.

### Objective-C source audit (TetChecker / DOThemeManager)
- Timezone: both use Asia/Ho_Chi_Minh with UTC+7 fallback. Correct.
- Date boundaries: YYYYMMDD calendar-day comparison in `TetChecker` makes start/end inclusive. Correct.
- Imports: `DOThemeManager.m` imports `TetChecker.h`; `DOThemeManager.h` gets UIKit via `DOTheme.h`. Correct.
- ARC/memory: project has `CLANG_ENABLE_OBJC_ARC = YES`; no manual retain/release or retain cycles in these files.
- Availability: `calendarWithIdentifier:`, `NSCalendarIdentifierGregorian`, `timeZoneWithName:`, `timeZoneForSecondsFromGMT:` are all available on iOS 15.
- Duplicate symbols: `TetRanges` is static; no duplicate definitions found.

### Build status
- Actual build command attempted: `cd Application && xcodebuild -scheme Dopamine -destination 'generic/platform=iOS' CODE_SIGN_IDENTITY="" CODE_SIGNING_REQUIRED=NO build`
- Output: `/usr/bin/bash: line 1: xcodebuild: command not found`; exit 127. No Objective-C compilation was possible on this Windows host.
- Node tests: `node Tools/tests/test_tet_checker.js` -> 112 passed, 0 failed; `node Tools/tests/verify_xcode_project.js` -> all checks passed.

## Phase 3, 4, 5 Implementation
- Created `DODesignSystem` with theme-specific colors and spacing.
- Implemented `DOLiquidGlassView` with blur, border, and depth effects.
- Created `DOSnowEffectView` (Christmas) and `DOTetEffectView` (Tet) with particle systems.
- Updated `DOMainViewController` to use liquid glass background and seasonal effects.
- Integrated provided seasonal logos (`welovejbnormal.png`, etc.).
- Applied theme colors: Normal (Black/Silver), Christmas (Blue/White), Tet (Red/Gold).
- Added glass effect to header and jailbreak button.
- Added background blur effect for all themes.

## Phase 6.1 — High Findings, Seasonal Effect Lifecycle, WeLoveJB Branding (2026-12-27)

### 1. Manual theme selection (High)
- Root cause: `enabledTheme` called `updateThemeAutomatically` whenever `manualThemeSelection` was false, and Settings wrote only `theme` without setting the manual flag.
- Fix: `DOThemeManager.h/.m` now defines `DOAutoThemeSelectionKey` (`"auto"`), `selectThemeKey:`, and `themeSelectionKey`. Explicit Normal/Christmas/Tet (or any theme key) stores `theme` and sets `manualThemeSelection = YES`; Auto sets `manualThemeSelection = NO` and runs automatic seasonal selection. Only two preference keys are used: `theme` and `manualThemeSelection`.
- Compatibility: if `manualThemeSelection` is absent and a stored custom theme (not default/christmas/tet) exists, it is treated as manual so old user choices survive.
- `DOSettingsController.m`: Theme picker includes `Auto` (`Theme_Auto`) first; uses dedicated `readThemeSelection:` / `setThemeSelection:specifier:`; theme relaunch check uses `isEqualToString:` instead of pointer comparison.
- Added `Theme_Auto` to `en.lproj/Localizable.strings` and `vi.lproj/Localizable.strings`.
- Before: user-selected theme was overwritten on next `enabledTheme`. After: manual theme stays until the user selects Auto.

### 2. Seasonal asset lookup (High)
- Root cause: `Themes.plist` used file names (`welovejbnormal.png`, etc.) while the asset catalog imagesets are `WeloveJB_Normal`, `WeloveJB_Christmas`, `WeloveJB_Tet`; other themes also had `.jpg` extensions.
- Fix: `Themes.plist` now uses asset catalog names (`WeloveJB_Normal`, `WeloveJB_Christmas`, `WeloveJB_Tet`, `Background_ElleKit/Blue/Red/Purple`). `DOTheme.m` resolves images via `resolvedImageNamed:` (asset name first, then legacy extension-stripped name), keeps blur behavior, and guards nil background/overlay in `generateBootLogo`.
- Verified navigation background (`DONavigationController.m`) uses `[theme image]` and the boot logo uses the same resolved image.
- No image assets were duplicated or deleted in this step; `DopamineLogo` and `Dopamine` internal asset names were preserved (the header now draws WeLoveJB at runtime).

### 3. Seasonal effect lifecycle (Medium)
- Root cause: `DOMainViewController` created local effect views without storing, starting, stopping or removing them.
- Fix: `DOMainViewController.m` stores `snowEffectView` and `tetEffectView`, uses `updateThemeEffects` on the main thread, starts snow only for `christmas` and Tet only for `tet`, removes/stops inactive effects, prevents duplicates, sets overlays `userInteractionEnabled = NO`, refreshes in `viewWillAppear`, and stops both in `dealloc`. No timers or retain cycles added.
- `DOSnowEffectView.m` / `DOTetEffectView.m`: emitters start at `birthRate = 0.0`; start/stop methods toggle between `1.0` and `0.0`; views are non-interactive with clear background.

### 4. WeLoveJB frontend branding rename
- App display name: `INFOPLIST_KEY_CFBundleDisplayName = WeLoveJB` in both app target build configurations; photo-library permission text updated.
- UI text updated: header wordmark (`DOMainViewController.m`), Credits title (`DOCreditsViewController.m`, `Credits.plist`), License tab label (`DOLicenseViewController.m`), and user-facing Localizable.strings values in 14 locales (keys such as `Duplicate_Apps_Error_Dopamine_App` kept unchanged; only values changed).
- Internal names kept: bundle identifier `com.opa334.Dopamine`, preference domain `com.opa334.Dopamine.plist`, internal target/project names, backend classes, exploit components, Localizable keys, and asset names (`DopamineLogo`, `Dopamine`, `WeloveJB_*`).
- Protected backend files were not modified. Remaining user-facing Dopamine text inside protected files: `DOJailbreaker.m:72` (kernelcache error) and `DOBootstrapper.m:1192` (bootstrap error). Remaining internal references: `DOEnvironmentManager.m:533` error domain, preference/bundle paths, comments, GitHub release URLs, and repository docs/Makefile.

### Tests executed
- `node Tools/tests/test_tet_checker.js` -> exit 0, **112 passed, 0 failed**.
- `node Tools/tests/verify_xcode_project.js` -> exit 0, **all checks passed**.
- `node Tools/tests/test_theme_integration.js` (new) -> exit 0, **55 passed, 0 failed**.
- `node Tools/tests/verify_branding.js` (new) -> exit 0, **14 passed, 0 failed**.
- `node Tools/lunar/compute_tet_ranges.js` -> exit 0; ranges match.
- `git diff --check` -> exit 0.

### Limitations / not verified
- Windows host has no Xcode/clang/iOS runtime. Objective-C was not compiled or run. `xcodebuild` is still unavailable (`xcodebuild: command not found`).
- `project.pbxproj` was hand-edited and not validated by Xcode.
- `test_theme_integration.js` uses static checks and a JS model mirror of `DOThemeManager`; it does not run Objective-C. UI/effect appearance was not viewed.
- The header now draws `WeLoveJB` at runtime with a system font because no WeLoveJB wordmark asset exists; existing `WeloveJB_*` and `DopamineLogo` assets were preserved.
- Phase 7 was not started.

## Phase 6 Final Static Audit (2026-12-27)

### Scope checked
- Complete working-tree diff (9 modified files, 5 deleted PNG copies, 4 untracked Tools files).
- No jailbreak backend files were modified: `DOJailbreaker`, `DOEnvironmentManager`, `DOBootstrapper`, `DOPreferenceManager`, Exploits and BaseBin have no diff.
- Static review of UI/theme sources, project config, and theme selection/effect lifecycle.

### Findings
- **High — Manual theme selection is overwritten:** `DOThemeManager.m:70-78` calls `updateThemeAutomatically` whenever `manualThemeSelection` is false; the fallback is false (`:84`) and `setManualThemeSelection:` (`:87-90`) has no caller. The Settings theme picker writes only `theme` (`DOSettingsController.m:371-378`), so a selected theme is replaced by the automatic/default key on the next `enabledTheme` call.
- **High — Seasonal asset names do not match asset catalog names:** `Themes.plist:11,27,43` uses `welovejbnormal.png`, `welovejbchristmas.png`, `welovejbtet.png`, but the asset catalog image sets are `WeloveJB_Normal`, `WeloveJB_Christmas`, `WeloveJB_Tet`. `DOTheme.m:44` loads by those names, so the default/Christmas/Tet background image can resolve to nil; `DONavigationController.m:43` then shows no background image and `DOTheme.m:48-70` can produce no boot logo.
- **Medium — Seasonal effect views are never stored or cleaned up:** `DOMainViewController.m:52-61` creates local `DOSnowEffectView` / `DOTetEffectView` instances, never calls `startSnowing` / `startEffect`, and never removes/stops them on theme change. The start/stop methods are also unused (`DOSnowEffectView.m:60-66`, `DOTetEffectView.m:59-65`). No duplicate views are created in one `viewDidLoad`, and there are no timers or retain cycles.
- **Medium — Seasonal theme colors are not applied:** `DODesignSystem` Christmas/Tet color helpers are unused. `DOHeaderView.m:59-68` and `DOJailbreakButton.m:21-30` apply the liquid-glass style only for the `default` key; Christmas/Tet have transparent `actionMenuColor` in `Themes.plist`, so those controls lose their background.
- **Low — `DOLiquidGlassView setTheme:` is unused:** declared/implemented at `DOLiquidGlassView.m:112-125` but has no caller.
- **Low — Tet table covers 2023-2030 only:** dates outside the table return Normal (`TetChecker.m:37-92`).
- **Low — Pre-existing preference thread-safety risk:** background boot-logo update (`DOJailbreaker.m:679` -> `DOUIManager.m:329-332`) can call `enabledTheme`/`updateThemeAutomatically`, which reads/writes the unsynchronized preference dictionary (`DOPreferenceManager.m:38-60`).

### Deleted files
- `Assets/Christmas/welovejbchristmas.png`, `Assets/Logos/welovejbnormal.png`, `welovejbchristmas.png`, `welovejbnormal.png`, `welovejbtet.png` are deleted in the working tree. All have identical blob hashes to the copies in `Application/Dopamine/Assets.xcassets/WeloveJB_*`. They were not referenced by the project file.

### Tests executed
- `node Tools/tests/test_tet_checker.js` -> exit 0, **112 passed, 0 failed**.
- `node Tools/tests/verify_xcode_project.js` -> exit 0, **all checks passed**.
- `node Tools/lunar/compute_tet_ranges.js` -> exit 0; ranges match.
- `git diff --check` -> exit 0; no whitespace errors.
- Extra PBX check: 734 defined object IDs, 0 duplicate IDs; 791 `{` / 791 `}`; all root `Application/Dopamine/*.m` files are in the Dopamine Sources phase; no duplicate Sources entries.
- Objective-C compilation not run: `xcodebuild` missing on this Windows host (`command not found`, exit 127).

## Phase 6.1 — Final Verification Review (2026-12-27)

### Reviewed
- Full working-tree `git diff` for Phase 6/6.1 files; protected backend files (`DOJailbreaker`, `DOEnvironmentManager`, `DOBootstrapper`, `DOPreferenceManager`, Exploits, BaseBin) have no diff.
- `DOThemeManager.h/.m`, `DOSettingsController.m`, `DOPSListItemsController.m`: Auto/manual selection, legacy fallback (`manualThemeSelection` absent + custom key = manual), only `theme` and `manualThemeSelection` stored, `auto` never written to `theme`.
- `Themes.plist`, `DOTheme.m`, asset catalog `Contents.json`: all 7 image names and 4 icon names match asset catalog sets; navigation background uses `[theme image]` (`DONavigationController.m:44`); `generateBootLogo` returns nil when background is missing and skips nil overlay (`DOTheme.m:71-99`); boot logo caller at `DOUIManager.m:331`.
- `DOMainViewController.m:72-131`, `:303-307`: `updateThemeEffects` main-thread guard, one stored view per effect, stop/remove on theme change, no duplicate emitters, `viewWillAppear` refresh, `dealloc` stop. `DOSnowEffectView.m`/`DOTetEffectView.m`: emitters start at 0, start/stop toggle, non-interactive.
- Branding: `Localizable.strings` active values have no Dopamine (26 files); display name, permission text, header wordmark, Credits, License tab updated; remaining Dopamine literals in UI are comments, internal asset names (`DopamineLogo`), and GitHub URLs.

### Remaining findings
- Low: protected backend strings still show Dopamine through `error.localizedDescription` (`DOJailbreaker.m:72`, `DOBootstrapper.m:1192`; displayed at `DOMainViewController.m:359,363`). The UI can map these by error domain/code or display text without changing backend behavior; not implemented here.
- Low: `Theme_Auto` exists only in `en` and `vi`; other locales may show the raw key.
- Low: `DOTheme resolvedImageNamed:` strips file extensions only; old lowercase names (`welovejbnormal.png`) do not map to `WeloveJB_Normal`. Current `Themes.plist` uses the correct names.
- Low (pre-existing, outside 6.1 scope): seasonal color helpers unused, `DOLiquidGlassView setTheme:` unused, Tet table covers 2023-2030 only, preference dictionary thread-safety.

### Tests executed
- `node Tools/tests/test_tet_checker.js` -> exit 0, 112 passed, 0 failed.
- `node Tools/tests/verify_xcode_project.js` -> exit 0, all checks passed.
- `node Tools/tests/test_theme_integration.js` -> exit 0, 55 passed, 0 failed.
- `node Tools/tests/verify_branding.js` -> exit 0, 14 passed, 0 failed.
- `node Tools/lunar/compute_tet_ranges.js` -> exit 0.
- `git diff --check` -> exit 0.

### Status
- Phase 6.1 source changes are implementation-complete for the requested scope.
- Objective-C compilation and iOS runtime remain unverified (Windows host, no Xcode). Phase 7 was not started.


## Phase 7 — Liquid Glass Component System (2026-12-27)

### Implemented
- `DODesignSystem.h/.m`: added `DOLiquidGlassStyle` (Background, Card, Button), theme-key resolution (`isSeasonalThemeKey:`, background/accent/glass tint/border/glow/shadow colors, blur style, corner radius per style), and theme-aware glass helpers. Seasonal color helpers are now used.
- `DOLiquidGlassView.h/.m`: reusable glass surface with style support, `SystemUltraThinMaterialDark` blur, theme tint, inner glow, refraction gradient, 0.5pt border, drop shadow, main-thread `setTheme:`/`setStyle:`, and layout updates. Background style has no radius, border, shadow, tint or refraction. Overlay views are non-interactive.
- `DOMainViewController.m`: background glass uses `DOLiquidGlassStyleBackground`; `updateThemeEffects` calls `setTheme:` so the background stays in sync.
- `DOHeaderView.m` and `DOJailbreakButton.m`: liquid glass now applies to all three seasonal themes (`default`, `christmas`, `tet`) through the design system. Custom themes keep their old menu color style.
- `DONavigationController.m`: fallback view color comes from `[DODesignSystem backgroundColorForThemeKey:]`.
- No new files were added to the Xcode project. No protected backend files were changed. iOS 15-safe APIs only.

### Tests executed
- `node Tools/tests/test_liquid_glass.js` (new) -> exit 0, 34 passed, 0 failed.
- `node Tools/tests/test_tet_checker.js` -> exit 0, 112 passed, 0 failed.
- `node Tools/tests/verify_xcode_project.js` -> exit 0, all checks passed.
- `node Tools/tests/test_theme_integration.js` -> exit 0, 55 passed, 0 failed.
- `node Tools/tests/verify_branding.js` -> exit 0, 14 passed, 0 failed.
- `node Tools/lunar/compute_tet_ranges.js` -> exit 0.
- `git diff --check` -> exit 0.

### Limitations / not verified
- Objective-C was not compiled or run. `xcodebuild` is not available on this Windows host.
- Glass appearance (blur, tint, reflection, shadow) was not viewed on a device.
- Phase 8 was not started.


## Phase 8 — Animation Engine (2026-12-27)

### Implemented
- `DODesignSystem.h/.m`: animation tokens from `PHASE_2_DESIGN_SYSTEM.md` (`springDamping` 0.8, `springVelocity` 0.5, `pressScale` 0.96, `springDuration` 0.5, `quickDuration` 0.2). Added `animateWithSpring:`, `animateWithSpring:completion:`, `animateWithSpringDuration:animations:completion:` (nil-safe, ease-in-out, allows user interaction) and `setView:pressed:` (scale 0.96 or 1.0).
- `DOActionMenuButton.m`: press feedback on touch down (scale to 0.96) and release on touch up inside/outside, cancel and drag exit. This covers menu rows and the jailbreak button's inner button.
- `DOJailbreakButton.m`, `DOMainViewController.m`, `DOActionMenuView.m`, `DOModalTransitionPush.m`, `DOModalTransitionScale.m`: existing inline spring animations now use the shared helper. Durations and completion handlers are unchanged.
- No new Objective-C files were added to the Xcode project. No protected backend files were changed. iOS 15-safe APIs only.

### Tests executed
- `node Tools/tests/test_animation_engine.js` (new) -> exit 0, 27 passed, 0 failed.
- `node Tools/tests/test_liquid_glass.js` -> exit 0 (34 passed).
- `node Tools/tests/test_theme_integration.js` -> exit 0 (55 passed).
- `node Tools/tests/test_tet_checker.js` -> exit 0 (112 passed).
- `node Tools/tests/verify_branding.js` -> exit 0 (14 passed).
- `node Tools/tests/verify_xcode_project.js` -> exit 0.
- `git diff --check` -> exit 0.

### Limitations / not verified
- Objective-C was not compiled or run. `xcodebuild` is not available on this Windows host.
- Press animation feel and spring timing were not viewed on a device.
- Phase 9 was not started.


## Phase 8.1 — Complete Animation Engine (2026-12-27)

### 1. Theme transitions
- `DOLiquidGlassView.h/.m`: added `setTheme:animated:`; `setTheme:` now cross-fades when the view is on screen. It returns early when the theme is the same. `DOMainViewController` keeps the same `setTheme:` call and theme selection code is unchanged.
- `DODesignSystem`: `animateCrossDissolveForView:duration:changes:` falls back to an instant change for Reduce Motion.

### 2. Card appearance
- `DODesignSystem animateEntranceForView:delay:`: small fade plus 12pt offset with the shared spring. No layout changes or extra layout passes.
- `DOMainViewController`: staggered entrances for header (0.0s), action card (0.06s) and jailbreak button (0.12s).

### 3. Loading and progress
- `DOLoadingIndicator.h/.m`: `startAnimating` / `stopAnimating`, one animation key, static icon for Reduce Motion, paused in background.
- `DODoubleHelixIndicator.h/.m`: dots are created once; animations are cleared and re-added in one place; base positions are the Reduce Motion alternative; paused in background.
- `DOUpdateCircleView.h/.m`: `setProgress:animated:` clamps to 0...1, keeps the real value, and animates the path from the old path to the new path. No animation for Reduce Motion or for changes below 0.005.
- `DODownloadViewController.m`: still reads real `countOfBytesReceived / countOfBytesExpectedToReceive`; timer is 30 Hz, uses a weak self, is stored and invalidated in `dealloc`; installing pulse is skipped for Reduce Motion. Jailbreak progress callbacks and log views are unchanged.

### 4. Seasonal effects
- `DOSnowEffectView.h/.m`, `DOTetEffectView.h/.m`: `pauseAnimation` / `resumeAnimation` toggle emitter speed; start/stop toggle birth rate; start does nothing when Reduce Motion is on. Birth rates are limited to 12 (snow) and 6 (petals).
- `DOMainViewController`: seasonal views are not created under Reduce Motion; existing duplicate guards and cleanup stay. App background pauses and foreground resumes both effects. Reduce Motion change refreshes effects.

### 5. Background and lifecycle
- `DOMainViewController.m`: observes background, foreground and Reduce Motion notifications; removes observers and stops effects in `dealloc`.
- `DOLoadingIndicator.m`, `DODoubleHelixIndicator.m`: observe the same notifications, pause in background, and remove observers in `dealloc`.

### 6. Accessibility
- `DODesignSystem isReduceMotionEnabled` reads `UIAccessibilityIsReduceMotionEnabled()`. The spring helper applies changes without animation, press feedback changes size without animation, entrances show content at once, and cross-fades are instant.
- Main screen, loading indicators and effect views listen for `UIAccessibilityReduceMotionStatusDidChangeNotification`.

### 7. Performance
- `DODesignSystem preferredFrameRateRange` returns `CAFrameRateRangeMake(60, 120, 60)`: 60 FPS preferred, ProMotion up to 120 FPS allowed, no 120 FPS requirement. Used on emitters, loading animations and progress path animation.
- Particle birth rates reduced; progress path animation skipped for tiny changes; download progress timer reduced from 60 Hz to 30 Hz.

### 8. Testing
- Added `Tools/tests/test_animation_complete.js` (43 checks).
- Updated one old assertion in `Tools/tests/test_theme_integration.js` to match the new `startSnowing` with Reduce Motion guard; the behavior check is the same.
- Test results (all exit 0): `test_animation_complete.js` 43 passed; `test_animation_engine.js` 27 passed; `test_liquid_glass.js` 34 passed; `test_theme_integration.js` 55 passed; `test_tet_checker.js` 112 passed; `verify_branding.js` 14 passed; `verify_xcode_project.js` all checks passed; `git diff --check` clean.
- Reviewed `git diff`: protected backend folders (`Jailbreak`, `Exploits`, `BaseBin`) have no changes.

### Limitations / not verified
- Objective-C was not compiled or run. `xcodebuild` is not available on this Windows host.
- Animation timing, Reduce Motion behavior, background pause/resume and ProMotion rendering were not viewed on a device or simulator.
- `CAFrameRateRange` and `preferredFrameRateRange` need iOS 15 or later; the project target is iOS 15.0, so no availability guard was added.
- `DOLiquidGlassView` theme cross-fade uses `UIView transitionWithView:` on the whole glass view; performance on low-end devices is not measured.
- The double helix indicator in `DOJailbreakButton setupTitle` is still created without a stored reference; its animation state is managed inside the view. It is not removed separately when the log ends.
- Phase 9 was not started.


## Phase 9 — Jailbreak Functionality Integration (2026-12-27)

### Architecture reviewed
- `DOJailbreaker runWithError:didRemoveJailbreak:showLogs:` runs on a high-priority background queue from `DOMainViewController startJailbreak`, started after `DOUIManager startLogCapture`. Results return to the main queue.
- Real log and progress callbacks go through `DOUIManager sendLog:debug:update:` -> `showLog:` / `updateLog:` -> `DOLyricsLogView` or `DODebugLogView`. `completeJailbreak` -> `didComplete`.
- Bootstrap download progress uses real byte counts in `DOBootstrapper` with `update:YES`.
- Exploit selection is stored by `DOSettingsController` under `selectedKernelExploit`, `selectedPACBypass`, `selectedPPLBypass`, read by `DOExploitManager` and `DOJailbreaker`.
- Package manager selection uses `PkgManagers.plist`, `enabledPkgManagers`, `DOPkgManagerPickerView`, and `DOEnvironmentManager reinstallPackageManagers` / `DOBootstrapper installPackageManagers`.
- Mutex (`DOJailbreakButton lockMutex` / `unlockMutex`) and `didExpand` guard the expand and run sequence. The picker path unlocks the mutex after Continue.

### Integration adapters implemented (UI layer only)
1. `DOMainViewController.m`
   - Added `jailbreakStarted` state and an early return in the jailbreak button action. Extra taps can no longer call `expandButton:` or `startJailbreak` again. The flag is set after the other-jailbreak check so a blocked alert does not lock out a later tap. The flag stays set for the process because the backend run is one-shot.
   - Added `displayMessageForError:` adapter. It keeps the real `NSError` object and log record, and only replaces `Dopamine` with `WeLoveJB` in the message shown to the user (crash log title and error alert).
2. `DOJailbreakButton.m`
   - Added a one-shot guard in the package manager picker callback. A second callback cannot remove the view or unlock the mutex twice.

### Existing functionality preserved (verified by static checks)
- Jailbreak execution and background queue; log capture; mutex around the run.
- Success path: `completeJailbreak` then `fadeToBlack` and `jailbreaker finalize`.
- Failure path with logs: real error added to the log record and crash log screen shown. Failure without logs: alert shown. Remove-jailbreak result: its own alert.
- Contiguous mapping workaround flow.
- Real progress only: bootstrap byte-count updates and `updateLog:`; no fabricated progress in the main screen.
- Exploit selection keys and picker controllers.
- Settings actions and switches: refresh apps, change mobile password, reinstall package managers, remove jailbreak, tweak injection, iDownload, app JIT, jetsam multiplier, dyld patch, theme, boot logo.
- Package manager picker, validation and reinstall; bootstrap install of enabled managers.
- Device information, version string, menu delegate methods, Credits version text.

### Files changed in Phase 9
- `Application/Dopamine/UI/DOMainViewController.m`
- `Application/Dopamine/UI/DOJailbreakButton.m`
- `Tools/tests/test_jailbreak_integration.js` (new static test)
- `IMPLEMENTATION_STATUS.md`
- No protected backend files changed: `Application/Dopamine/Jailbreak`, `Application/Dopamine/Exploits`, `BaseBin` have no diff.

### Tests executed
- `node Tools/tests/test_jailbreak_integration.js` (new) -> exit 0, **44 passed, 0 failed**.
- `node Tools/tests/test_animation_complete.js` -> exit 0 (43 passed).
- `node Tools/tests/test_animation_engine.js` -> exit 0 (27 passed).
- `node Tools/tests/test_liquid_glass.js` -> exit 0 (34 passed).
- `node Tools/tests/test_theme_integration.js` -> exit 0 (55 passed).
- `node Tools/tests/test_tet_checker.js` -> exit 0 (112 passed).
- `node Tools/tests/verify_branding.js` -> exit 0 (14 passed).
- `node Tools/tests/verify_xcode_project.js` -> exit 0 (all checks passed).
- `node Tools/lunar/compute_tet_ranges.js` -> exit 0.
- `git diff --check` -> exit 0.
- Reviewed complete diff: no changes in protected backend folders.

### Build status
- Objective-C compilation not performed. `xcodebuild` is not available on this Windows host.
- No Xcode project changes were needed in Phase 9.

### Unverified behavior / remaining limitations
- Jailbreak run, exploit loading, bootstrap installation, respring and error paths were not executed on a device or simulator.
- Cancellation is not supported by the backend; the UI keeps the existing behavior (error alert or crash log screen, then app exit/reboot).
- The picker path still waits on the mutex until Continue is tapped; if the user never continues, the jailbreak does not start. This matches the original flow.
- `jailbreakStarted` stays set for the process lifetime. Retry requires relaunch, which matches the one-shot backend design.
- Error text mapping only replaces the word `Dopamine` in the displayed message. Raw error objects, logs and backend strings are unchanged.
- `DOJailbreaker.m:72` and `DOBootstrapper.m:1192` are protected files and still contain `Dopamine` in source; the UI adapter handles the visible text.
- Phase 10 was not started.


## Phase 10 — iOS Compatibility (2026-12-27)

### State found at recovery
- Git branch `master`, latest commit `21dc278` ("Initial checkpoint for Phase 6"). All Phases 2-9 work is uncommitted in the working tree.
- `IMPLEMENTATION_STATUS.md` said Phase 10 was not started. An untracked `Tools/tests/test_ios_compatibility.js` existed (prepared with the Phase 8.1/9 files) and failed 1 of 49 checks because it assumed no `[UIScreen mainScreen]` use anywhere in `DOMainViewController.m`. No Phase 10 source changes existed.
- Protected backend folders (`Application/Dopamine/Jailbreak`, `Application/Dopamine/Exploits`, `BaseBin`) have no changes.

### Audit scope
All Objective-C code from Phases 2-9 (modified files from `git diff --name-only -- Application/Dopamine/UI`), project build settings, Info.plist, framework linkage, and rootless/RootHide paths.

### Findings — Requires code change (fixed in Phase 10)
1. **Deprecated `UIGraphicsBeginImageContextWithOptions` on iOS 17+** (Apple marks it deprecated; it can crash with zero size). Used in new Phase 3 views `DOSnowEffectView.m` and `DOTetEffectView.m`, in `DOTheme.m` `generateBootLogo`, and in pre-existing `DOSettingsController.m` boot-logo picking (in a Phase 6.1 modified file). Replaced all four with `UIGraphicsImageRenderer` (iOS 10+), matching the deployment target. `DOTheme.m` and the Settings picker now return/exit safely when the image size is zero. The Settings rerender keeps the original 1.0 scale and non-opaque output; the theme boot logo keeps the background image scale.
2. **Unguarded `CGPathRetain` on a possibly NULL path** in `DOUpdateCircleView.m` `setProgress:animated:` (path is NULL before first layout). Now guarded with a ternary and released only when non-NULL.
3. **Phase 10 static test bug**: the check rejected any `[UIScreen mainScreen]` use in `DOMainViewController.m`, but the only use is the pre-existing `fadeToBlack` display corner-radius lookup (`valueForKey:@"_displayCornerRadius"`), not layout bounds. Check corrected; added checks for mainScreen bounds layout, deprecated image-context APIs, `UIGraphicsImageRenderer` use, the `CGPathRetain` guard, and hardcoded rootful paths.

### Findings — Confirmed compatible (static source review)
- Deployment target: app and exploit targets keep `IPHONEOS_DEPLOYMENT_TARGET = 15.0`; only the separate `momentarius` target keeps 26.1. No `ARCHS`/`VALID_ARCHS`/`EXCLUDED_ARCHS` override (arm64/arm64e use existing project defaults). `TARGETED_DEVICE_FAMILY = "1,2"` kept. `SDKROOT = iphoneos`, `CLANG_ENABLE_MODULES = YES`, `CLANG_ENABLE_OBJC_ARC = YES` kept.
- No iOS 26-only Liquid Glass APIs (`UIGlassEffect`, `UIGlassContainerEffect`, `UIScrollEdgeEffect`, etc.) in UI sources. Liquid Glass is UIKit `UIVisualEffectView` + `UIBlurEffectStyleSystemUltraThinMaterialDark` (iOS 13+), `CAGradientLayer`, `kCACornerCurveContinuous` (iOS 13+), `UIBezierPath` shadow path. No shader/Metal/CAFilter in `DOLiquidGlassView`.
- `CAFrameRateRange` and `CAAnimation.preferredFrameRateRange` are iOS 15.0+ (matches minimum target; no guard needed). Used only on `CAAnimation` objects (loading, helix, progress), not on `CAEmitterLayer` (no such property). No 120 FPS requirement.
- `UIGraphicsImageRenderer` (iOS 10+), `UIFont systemFontOfSize:weight:` (iOS 8.2+), `NSTimer scheduledTimerWithTimeInterval:repeats:block:` (iOS 10+), `UIImpactFeedbackGenerator` (iOS 10+), `UIAccessibilityIsReduceMotionEnabled` and `UIAccessibilityReduceMotionStatusDidChangeNotification` (iOS 8+), background/foreground notifications (iOS 4+), `CALayer.speed` (iOS 2+), `CAEmitterCell` (iOS 5+).
- iOS 16+ APIs in modified files keep guards: `UITextView textViewUsingTextLayoutManager:` and SF Symbol `shippingbox.and.arrow.backward` use `@available(iOS 16.0, *)` with fallback; `DOPSListController.m` iOS 19+ Preferences workaround keeps its else branch. `UIButtonConfiguration` is iOS 15.0 (matches target).
- Reduce Motion: springs, press feedback, entrances, cross-fades, particle start, loading/helix animations and progress path animation all have non-motion fallbacks. Notification observers are removed in `dealloc` in `DOMainViewController`, `DOLoadingIndicator`, `DODoubleHelixIndicator`.
- Lifecycle: main screen pauses/resumes seasonal effects on background/foreground; no retained effect views or duplicate emitters; `dealloc` stops effects. Indicators pause in background and resume on foreground.
- Download progress: 30 Hz `NSTimer` uses weak self, invalidates on dealloc and when progress reaches ~1.0; progress is real byte counts only.
- Safe areas: main layout uses `keyWindow.safeAreaInsets` (pre-existing) and autoresizing background/effect views; iPad width constraints kept; home indicator API kept.
- Navigation/modal transitions use UIKit custom transitions and shared spring helper; Reduce Motion performs changes without animation.
- Rootless/RootHide: modified UI files add no hardcoded `/var` or `/private` paths; pre-existing `JBROOT_PATH("/sbin/reboot")` and roothide-specific branches kept unchanged.
- Framework linkage: no new framework references needed. New code uses UIKit/Foundation/QuartzCore/CoreGraphics symbols already linked by UIKit with modules enabled; `project.pbxproj` unchanged in Phase 10.
- Protected backend files: no diff.

### Findings — Requires runtime verification (cannot verify on Windows host)
- Actual iOS 15/16/17/18 rendering of blur, glass, shadows, cross-fades and particle emitters.
- `CAFrameRateRange` behavior on 60 Hz and ProMotion devices.
- `keyWindow` and `[UIScreen mainScreen] valueForKey:@"_displayCornerRadius"` behavior on iOS 15-18 (pre-existing; deprecated/private API).
- Background/foreground pause/resume, Reduce Motion change notifications, and rotation/safe-area layout on device.
- Boot logo generation and Settings boot-logo picking with real photos (`UIGraphicsImageRenderer` output, orientation).
- arm64 and arm64e device builds and execution.

### Findings — Unknown due to unavailable environment
- Objective-C compilation for iOS 15-18 SDKs: no Xcode/xcodebuild/clang on this Windows host (`xcodebuild: command not found`, exit 127).
- Linked binary entitlements/SDK version, device jailbreak execution and bootstrap/respring were not tested.

### Files changed in Phase 10
- `Application/Dopamine/UI/Themes/DOSnowEffectView.m`
- `Application/Dopamine/UI/Themes/DOTetEffectView.m`
- `Application/Dopamine/UI/Themes/DOTheme.m`
- `Application/Dopamine/UI/Settings/DOSettingsController.m`
- `Application/Dopamine/UI/Update/DOUpdateCircleView.m`
- `Tools/tests/test_ios_compatibility.js` (untracked; corrected 1 check, added 6 checks)
- `IMPLEMENTATION_STATUS.md`

### Tests executed
- `node Tools/tests/test_ios_compatibility.js` -> exit 0, **55 passed, 0 failed**.
- `node Tools/tests/test_animation_complete.js` -> exit 0, 43 passed, 0 failed.
- `node Tools/tests/test_animation_engine.js` -> exit 0, 27 passed, 0 failed.
- `node Tools/tests/test_jailbreak_integration.js` -> exit 0, 44 passed, 0 failed.
- `node Tools/tests/test_liquid_glass.js` -> exit 0, 34 passed, 0 failed.
- `node Tools/tests/test_tet_checker.js` -> exit 0, 112 passed, 0 failed.
- `node Tools/tests/test_theme_integration.js` -> exit 0, 55 passed, 0 failed.
- `node Tools/tests/verify_branding.js` -> exit 0, 14 passed, 0 failed.
- `node Tools/tests/verify_xcode_project.js` -> exit 0, all checks passed.
- `node Tools/lunar/compute_tet_ranges.js` -> exit 0.
- `git diff --check` -> exit 0.
- `git status --porcelain -- Application/Dopamine/Jailbreak Application/Dopamine/Exploits BaseBin` -> empty (protected folders unchanged).

### Build status
- Objective-C compilation not performed. No Xcode/xcodebuild/iOS SDK on this Windows host.
- `.github/workflows/main.yml` exists (macOS runner, Theos build) but its Checkout step checks out the upstream `roothide/Dopamine-roothide` repository, not this workspace, so it cannot build these uncommitted local changes. No workflow run was triggered.

### Remaining limitations / notes
- Dynamic Type is not implemented: UI fonts are fixed-size (planned for Phase 12).
- Pre-existing private/deprecated APIs remain: `keyWindow`, `_displayCornerRadius` KVC, `_frameForViewController:`, `CAFilter`, `suspend` (only in listed pre-existing sites; untouched).
- Pre-existing `DOProgressiveBlurView.m` and `DOLogCrashViewController.m` were not modified.
- Phase 6/7 notes still apply: glass refraction is a gradient approximation, Tet table covers 2023-2030, `Theme_Auto` only localized in en/vi.
- Not viewed on a device or simulator.

### Next phase
- Phase 11 (Settings Redesign) can begin. Phase 10 code changes are minimal and all static tests pass; Objective-C compilation and device testing remain pending until a macOS/Xcode environment is available.


## Phase 11 — Settings Redesign (2026-12-27)

### Settings architecture (preserved)
- `DOSettingsController` is a `DOPSListController` (Preferences `PSListController` subclass) that builds `PSSpecifier` rows in code. Cells are standard Preferences cells plus custom `DOHeaderCell`, `DOButtonCell`, `DOCreditsCell` and new `DOGlassInfoCell`.
- All persistence uses `DOPreferenceManager` (single plist `Library/Preferences/com.opa334.Dopamine.plist`). No new preference store or `NSUserDefaults` was added. Protected `DOPreferenceManager` was not modified.
- Theme selection stays in `DOThemeManager`: keys `theme` and `manualThemeSelection`; `Auto` is `DOAutoThemeSelectionKey` (`auto`). Settings theme picker keeps its dedicated getter/setter (`readThemeSelection:` / `setThemeSelection:specifier:`) and still delegates to `themeSelectionKey` / `selectThemeKey:`.
- Lists use `DOPSListController setupViewControllerStyle:` for transparent table, dark style, rounded window color and iOS 19+ switch tint workaround.

### Implemented functionality
1. **Theme settings**
   - Existing picker keeps `Auto (Seasonal)` first, then all themes from `Themes.plist` (Normal, Christmas, Vietnamese Tết, ElleKit, Deep Blue Sky, Blood Sky, Desert Dusk).
   - New read-only glass info rows: **Current Theme** (active `enabledTheme` name) and **Selection Mode** (`Automatic (Seasonal)` or `Manual`).
   - Theme section footer explains that Auto follows the season calendar and Manual keeps the selected theme.
   - Info rows refresh in `viewWillAppear:` and after Reduce Motion changes; existing theme change relaunch, alternate icon and boot logo update are unchanged.
   - Manual selection still writes `theme` + `manualThemeSelection = YES` through `selectThemeKey:`; Auto writes `manualThemeSelection = NO` and runs the automatic schedule. Manual choice is not overwritten.
2. **Animation settings**
   - New switch **Animations** (`animationsEnabled`, default YES) stored via `DOPreferenceManager`.
   - Real effect: `DODesignSystem` animation helpers (spring, press feedback, cross-fade, entrance) and loading/helix/progress/download-pulse/seasonal effect code check `[DODesignSystem isAnimationsEnabled]`. When OFF, changes apply without animation.
   - **Reduce Motion** read-only info row shows system Reduce Motion state (`On`/`Off`); footer explains that Reduce Motion disables animations. Settings observes `UIAccessibilityReduceMotionStatusDidChangeNotification` and refreshes (observer removed in `dealloc`).
   - System Reduce Motion integration from Phase 8 is unchanged and still takes priority.
3. **Seasonal settings**
   - New switch **Seasonal Effects** (`seasonalEffectsEnabled`, default YES) stored via `DOPreferenceManager`.
   - Real effect: `DOMainViewController` creates/starts snow and Tết particle views only when animations are enabled, seasonal effects are enabled and Reduce Motion is off. Effect views also check both preferences in `startSnowing` / `startEffect`.
   - **Seasonal Theme Today** row uses `[DOThemeManager automaticThemeKeyForDate:[NSDate date]]`.
   - **Next Scheduled Change** row uses new `[DOThemeManager nextThemeTransitionAfterDate:]`, which scans forward up to 400 days with the real `automaticThemeKeyForDate:` logic (Asia/Ho_Chi_Minh, no network) and shows `From → To` plus the localized month/day date in Vietnam time (for example `Normal → Christmas` / `December 15`). No date is hardcoded.
   - Seasonal footer notes Vietnam time and that manual theme overrides the active theme.
4. **Visual design**
   - `DOPSListController setupViewControllerStyle:` adds one shared `DOLiquidGlassView` panel (background style: blur only, no border/shadow/tint) behind settings content, inserted once by tag, non-interactive, no duplicate rendering per cell.
   - New `DOGlassInfoCell` uses `DODesignSystem` glass tint color, glass border color, `cornerRadiusMedium`, continuous corner curve, title 13pt medium / value 16pt semibold, dynamic height for one or two value lines.
   - `DOButtonCell` now uses `DODesignSystem cornerRadiusMedium` and theme-aware glass border color.
   - All new UI uses iOS 15-safe APIs; no iOS 26-only APIs.

### Preference keys
- New keys (stored in existing `DOPreferenceManager` plist):
  - `animationsEnabled` (NSNumber/Bool, fallback YES) — UI animations.
  - `seasonalEffectsEnabled` (NSNumber/Bool, fallback YES) — seasonal decorations.
- Unchanged keys: `theme`, `manualThemeSelection`, `tweakInjectionEnabled`, `verboseLogsEnabled`, `idownloadEnabled`, `appJITEnabled`, `dyldPatchEnabled`, `jetsamMultiplier`, `removeJailbreakEnabled`, `bootlogoEnabled`, `customBootlogoEnabled`, `selectedKernelExploit`, `selectedPACBypass`, `selectedPPLBypass`, `enabledPkgManagers`.
- Exported constants: `DOAnimationsPreferenceKey`, `DOSeasonalEffectsPreferenceKey` in `DODesignSystem.h/.m`.

### New/updated theme scheduling API
- `DOThemeManager.h/.m`: `+ (nullable NSDictionary<NSString *, id> *)nextThemeTransitionAfterDate:(NSDate *)date;` returns `@{@"date": NSDate, @"themeKey": NSString}` or nil. Uses the same Gregorian calendar + Asia/Ho_Chi_Minh timezone and `automaticThemeKeyForDate:` as automatic selection.

### Localization changes
- Added 21 new keys for English and Vietnamese (plus English fallback in all 26 `Localizable.strings` files): `Section_Animations`, `Section_Seasonal`, `Settings_Animations`, `Settings_Seasonal_Effects`, `Settings_Reduce_Motion`, `State_On`, `State_Off`, `Theme_Current`, `Theme_Mode`, `Theme_Mode_Automatic`, `Theme_Mode_Manual`, `Theme_Normal`, `Theme_Christmas`, `Theme_Tet`, `Theme_Section_Footer`, `Seasonal_Current_Theme`, `Seasonal_Next_Transition`, `Seasonal_Next_None`, `Seasonal_Footer`, `Animation_Footer`, `Animation_Footer_ReduceMotion_On`.
- Added `Theme_Auto` English fallback to locales that lacked it, so the Auto picker row never shows a raw key.
- Existing translations and the existing `Auto (Seasonal)` / `Tự động (Theo mùa)` values are unchanged.
- Pre-existing limitation (not introduced or fixed here): a few older Settings literals from earlier releases have no `en.lproj` entry (`Warning`, `Enable dyld patch`, `Dyld Patch(Spinlock Fix)`, spinlock warning body).

### Files changed in Phase 11
- `Application/Dopamine/UI/DODesignSystem.h/.m`
- `Application/Dopamine/UI/Settings/DOSettingsController.m`
- `Application/Dopamine/UI/Settings/PSLists/DOPSListController.m`
- `Application/Dopamine/UI/Settings/Specifiers/DOButtonCell.m`
- `Application/Dopamine/UI/Settings/Specifiers/DOGlassInfoCell.h/.m` (new, untracked)
- `Application/Dopamine/UI/Themes/DOThemeManager.h/.m`
- `Application/Dopamine/UI/DOMainViewController.m`
- `Application/Dopamine/UI/Log/Indicator/DOLoadingIndicator.m`
- `Application/Dopamine/UI/Log/Indicator/DODoubleHelixIndicator.m`
- `Application/Dopamine/UI/Update/DOUpdateCircleView.m`
- `Application/Dopamine/UI/Update/DODownloadViewController.m`
- `Application/Dopamine/UI/Themes/DOSnowEffectView.m`
- `Application/Dopamine/UI/Themes/DOTetEffectView.m`
- `Application/Dopamine.xcodeproj/project.pbxproj` (DOGlassInfoCell.h/.m refs, Specifiers group, Sources entry)
- `Application/Dopamine/*.lproj/Localizable.strings` (26 files)
- `Tools/tests/test_settings_redesign.js` (new, untracked)
- `IMPLEMENTATION_STATUS.md`
- No protected backend files changed (`Jailbreak`, `Exploits`, `BaseBin` status empty).

### Tests executed
- `node Tools/tests/test_settings_redesign.js` (new) -> exit 0, **132 passed, 0 failed**.
- `node Tools/tests/test_ios_compatibility.js` -> exit 0, 55 passed, 0 failed.
- `node Tools/tests/test_animation_complete.js` -> exit 0, 43 passed, 0 failed.
- `node Tools/tests/test_animation_engine.js` -> exit 0, 27 passed, 0 failed.
- `node Tools/tests/test_jailbreak_integration.js` -> exit 0, 44 passed, 0 failed.
- `node Tools/tests/test_liquid_glass.js` -> exit 0, 34 passed, 0 failed.
- `node Tools/tests/test_tet_checker.js` -> exit 0, 112 passed, 0 failed.
- `node Tools/tests/test_theme_integration.js` -> exit 0, 55 passed, 0 failed.
- `node Tools/tests/verify_branding.js` -> exit 0, 14 passed, 0 failed.
- `node Tools/tests/verify_xcode_project.js` -> exit 0, all checks passed.
- `node Tools/lunar/compute_tet_ranges.js` -> exit 0.
- `git diff --check` -> exit 0.
- Protected folders status command -> empty.
- Test coverage includes: Settings specifier wiring, active theme + mode rows, theme persistence via DOThemeManager, animation preference keys/defaults/restart model, Reduce Motion integration, seasonal schedule model (Dec 1 2026 → Christmas Dec 15, Dec 20 2026 → Normal Jan 1, Jan 15 2027 → Tết Feb 1, Feb 5 2027 → Normal Feb 11, Dec 10 2027 → Christmas Dec 15, outside Tet table), localization keys in en/vi and all 26 locale files, DOGlassInfoCell Xcode integration, preserved existing preference keys and setters.

### Build status
- Objective-C compilation not performed. No Xcode/xcodebuild/iOS SDK on this Windows host.
- `.github/workflows/main.yml` checks out the upstream `roothide/Dopamine-roothide` repository, so it cannot build these uncommitted local changes. No workflow run was triggered.

### Remaining limitations / not verified
- Settings UI, glass panel, new cells, switch persistence, theme info rows, next-transition display, Reduce Motion and animation toggles were not viewed or run on a device or simulator.
- `DOGlassInfoCell` relies on Preferences `PSTableCell` behavior (cellClass creation and refresh) that cannot be verified without Xcode/iOS runtime. Initializers follow the existing `DOButtonCell`/`DOHeaderCell` pattern (`[super init]`).
- `nextThemeTransitionAfterDate:` depends on `TetChecker`; years outside the 2023–2030 Tet table have no Tết transition, so the next change falls back to the Christmas/New Year boundary. Tết table limitation remains.
- Theme switch still relaunches the app (existing behavior); new theme info rows refresh after returning/relaunching.
- Pre-existing known issues remain and are not fixed: DOHeaderView/DOJailbreakButton shadowPath may be created with zero bounds at init; Liquid Glass refraction is a gradient approximation; private API behavior unverified; Objective-C compilation and device testing pending.
- Objective-C compilation, linking, runtime and device testing remain pending until a macOS/Xcode environment is available.

### Next phase
- Phase 12 (Responsive UI & Accessibility) can begin after this phase is reviewed. Work stopped at end of Phase 11; Phase 12 was not started.

## Phase 12 — Responsive UI & Accessibility (2026-12-28)

### Scope implemented
- **Dynamic Type**: `DODesignSystem` adds `scaledFontForTextStyle:weight:`, `scaledFontForTextStyle:weight:maximumPointSize:`, `scaledMonospacedFontForTextStyle:weight:maximumPointSize:` and `scaledValueForTextStyle:baseValue:` based on `UIFontMetrics`. Main labels, buttons, settings cells, license text, logs, update/download text and package manager picker use scaled fonts with `adjustsFontForContentSizeCategory = YES` and point-size caps. Long titles wrap (`numberOfLines = 0`) or shrink to fit (`adjustsFontSizeToFitWidth`, `minimumScaleFactor`). Cell and row heights (`DOGlassInfoCell`, `DOHeaderCell`, `DOCreditsCell`, settings header, action menu rows, lyrics rows) grow with the font.
- **Responsive layout**: Main stack uses `safeAreaLayoutGuide` with compressible height (priority 750) and safe-area padding; update button and settings table frames stay inside safe-area insets; license, download and changelog screens use safe-area edges; download circle is 120pt on home-button phones and 150pt otherwise; changelog text has bottom inset so the button does not cover it. Home indicator auto-hide, tablet width constraint and existing private corner-radius lookup are kept. No `UIScreen` bounds are used for layout.
- **VoiceOver**: Logo is a labelled image/header element; jailbreak button has label and hint; glass info cell combines title and value; credits items are button/link elements with hint; settings back button has a localized label; app switch is a button with selected trait and `accessibilityActivate` using the touch toggle path; progress circle uses `UIAccessibilityTraitUpdatesFrequently` and exposes its percentage as `accessibilityValue`. Decorative views (liquid glass, snow/Tết emitters, loading/helix indicators, chevrons, separators, completion icons, settings glass panel) are hidden from VoiceOver.
- **Touch targets**: `UI_MIN_TOUCH_TARGET` (44pt) in `DOGlobalAppearance`; main update button, settings back button, license buttons, update screen button, action menu rows and lyrics rows meet 44pt; settings button rows are 52pt with 4pt insets; credits rows are 52pt; package manager continue button is at least 50pt and scales.
- **Animation preferences and Reduce Motion**: `DODesignSystem` adds `DOAnimationPreferencesDidChangeNotification`, `setAnimationsEnabled:` and `setSeasonalEffectsEnabled:` (persist through `DOPreferenceManager`, then post). Settings switches call these setters. Main screen, loading and helix indicators observe the notification. Seasonal views start only when animations, seasonal effects allow motion and Reduce Motion is off. Download pulse and lyrics log animation honor both preferences.
- **Localization**: added `Button_Back` (en `Back`, vi `Quay lại`) and `Hint_Jailbreak_Button` (en `Starts the jailbreak`, vi `Bắt đầu jailbreak`) to all 26 `Localizable.strings` files. Other 24 locales use English fallback values.

### Files changed (Phase 12)
- `Application/Dopamine/UI/DODesignSystem.h/.m`
- `Application/Dopamine/UI/DOMainViewController.m`
- `Application/Dopamine/UI/DOGlobalAppearance.h/.m`
- `Application/Dopamine/UI/DOHeaderView.m`, `DOJailbreakButton.m`
- `Application/Dopamine/UI/ActionMenu/DOActionMenuButton.m`, `DOActionMenuView.m`
- `Application/Dopamine/UI/DOLiquidGlassView.m`
- `Application/Dopamine/UI/Themes/DOSnowEffectView.m`, `DOTetEffectView.m`
- `Application/Dopamine/UI/Settings/Specifiers/DOGlassInfoCell.m`, `DOHeaderCell.m`, `DOCreditsCell.m` (`DOButtonCell.m` unchanged; its 52pt rows now come from `DOSettingsController.m`)
- `Application/Dopamine/UI/Settings/PSLists/DOPSListController.m`, `DOPSListItemsController.h/.m`
- `Application/Dopamine/UI/Settings/DOLicenseViewController.m`, `DOSettingsController.m`
- `Application/Dopamine/UI/Update/DODownloadViewController.m`, `DOUpdateViewController.m`, `DOUpdateCircleView.m`
- `Application/Dopamine/UI/Log/DODebugLogView.m`, `DOLyricsLogView.m`, `DOLyricsLogItemView.m`, `Indicator/DOLoadingIndicator.m`, `Indicator/DODoubleHelixIndicator.m`
- `Application/Dopamine/UI/PkgManagers/DOAppSwitch.m`, `DOPkgManagerPickerView.m`
- `Application/Dopamine/*.lproj/Localizable.strings` (26 files)
- `Tools/tests/test_ios_compatibility.js` (Dynamic Type check replaces the old fixed-font limitation check)
- `Tools/tests/test_responsive_accessibility.js` (new, untracked)
- `IMPLEMENTATION_STATUS.md`
- `DOProgressiveBlurView.m` and `DOLogCrashViewController.m` were not modified. No protected backend files changed (`Jailbreak`, `Exploits`, `BaseBin` status empty).

### Tests executed
- `node Tools/tests/test_responsive_accessibility.js` (new) -> exit 0, **65 passed, 0 failed**.
- `node Tools/tests/test_ios_compatibility.js` -> exit 0, 55 passed, 0 failed.
- `node Tools/tests/test_animation_complete.js` -> exit 0, 43 passed, 0 failed.
- `node Tools/tests/test_animation_engine.js` -> exit 0, 27 passed, 0 failed.
- `node Tools/tests/test_jailbreak_integration.js` -> exit 0, 44 passed, 0 failed.
- `node Tools/tests/test_liquid_glass.js` -> exit 0, 34 passed, 0 failed.
- `node Tools/tests/test_settings_redesign.js` -> exit 0, 132 passed, 0 failed.
- `node Tools/tests/test_tet_checker.js` -> exit 0, 112 passed, 0 failed.
- `node Tools/tests/test_theme_integration.js` -> exit 0, 55 passed, 0 failed.
- `node Tools/tests/verify_branding.js` -> exit 0, 14 passed, 0 failed.
- `node Tools/tests/verify_xcode_project.js` -> exit 0, all checks passed.
- `node Tools/lunar/compute_tet_ranges.js` -> exit 0.
- `git diff --check` -> exit 0.
- Protected folders status command -> empty.
- Test coverage includes: Dynamic Type helpers and font caps, wrapping/scaling, dynamic heights, VoiceOver labels/traits/hidden decoratives, touch-target clamps, safe-area layouts, animation preference notification wiring, Reduce Motion gating, localization keys in 26 locales and protected-file checks.

### Build status
- Objective-C compilation not performed. No Xcode/xcodebuild/iOS SDK on this Windows host.
- `.github/workflows/main.yml` checks out the upstream `roothide/Dopamine-roothide` repository, so it cannot build these uncommitted local changes. No workflow run was triggered.

### Runtime verification required
- Dynamic Type at default, large and accessibility sizes on small/standard/large iPhones and iPad, portrait and landscape (including notch/Dynamic Island and home indicator areas).
- VoiceOver reading order, labels, hints, traits and activation of app switches, buttons, cells and credits items.
- Layout of glass info cells, settings header/back button, license buttons, download/update screens, package manager picker and lyrics log on device.
- Preference toggles (Animations, Seasonal Effects) and system Reduce Motion changing effects live.
- Touch-target sizes and Tết/Christmas particle behavior in all states above.

### Known limitations / not fixed
- 24 locales use English fallback values for the two new keys; only en and vi are translated.
- Progress circle accessibility label stays `Update_Status_Downloading` after the screen switches to the installing state.
- Unchanged: Tết table covers 2023–2030 only; Liquid Glass refraction is a gradient approximation; `DOHeaderView`/`DOJailbreakButton` may create shadowPath with zero bounds at init; private APIs unverified; Objective-C compilation and device testing pending. `DOJailbreakButton` top padding still uses window height for the home-button offset.
- Inline UI positioning values (for example fixed icon sizes and some paddings) are tuned by source review only, not by device screenshots.

### Next phase
- Phase 13 (Performance & Stability) can begin after this phase is reviewed. Work stopped at end of Phase 12; Phase 13 was not started.

## Phase 13 — Performance & Stability (2026-12-28)

### Recovery and audit scope
- Read the complete `IMPLEMENTATION_STATUS.md`; inspected `git status` (87 tracked files changed, untracked `Tools/` and `DOGlassInfoCell.h/.m`), the existing tests and all UI source files for animation, rendering, effects, images, timers, observers and view lifecycle. No uncommitted work was discarded and no earlier phase was rewritten.
- Protected folders `Application/Dopamine/Jailbreak`, `Application/Dopamine/Exploits` and `BaseBin` have no changes. `DOProgressiveBlurView.m` and `DOLogCrashViewController.m` were not modified.

### Confirmed problems and fixes

**Rendering / Liquid Glass**
1. **Zero-bounds shadow paths (confirmed known issue).** `applyLiquidGlassEffectToView:` built a `UIBezierPath` shadow from `view.bounds` during init, when bounds are zero for `DOHeaderView`, `DOJailbreakButton` and `DOLiquidGlassView`. The helper now skips zero bounds and clears stale paths; a new `updateGlassShadowPathForView:` builds the path after layout and skips it when the bounds did not change. `DOHeaderView`, `DOJailbreakButton` and `DOLiquidGlassView` call it in `layoutSubviews`. `DOLiquidGlassView` no longer rebuilds its shadow path on every layout pass.
2. **Redundant blur work.** `DOLiquidGlassView` re-created and re-assigned a `UIBlurEffect` on every theme/style refresh even though the blur style is constant. It now stores the applied style and reuses the single blur view and effect. No new blur view is created per theme change; Settings still uses one shared glass panel (no glass view per cell).
3. **Progress circle repeated work.** `DOUpdateCircleView` rebuilt the full circle path and rewrote the label on every update (up to 30 Hz). It now caches the circle path per bounds, skips label writes when the percentage string is unchanged, skips identical progress values, and creates no paths before valid bounds exist.
4. **Settings layout passes.** `DOPSListController` and `DOPSListItemsController` now assign the table frame only when the computed frame changed.

**Animation lifecycle / preferences**
5. **Installing pulse.** `DODownloadViewController` used an unbounded `UIViewAnimationOptionRepeat` animation that could not be stopped by key, ignored background and preference changes, and started without a duplicate guard. It is now a keyed `CABasicAnimation` (`pulseAnimation`) with a duplicate guard and a `stopInstallingPulse` method. It stops in the background and when animations are off or Reduce Motion is on, starts again on foreground or preference change, and the screen observes background, foreground, `DOAnimationPreferencesDidChangeNotification` and `UIAccessibilityReduceMotionStatusDidChangeNotification`. Observers are removed in `dealloc`.
6. **Hidden spinner on completed log rows.** `DOLyricsLogItemView completeWithImage:` set `loadingIndicator.alpha = 0` but left its rotation animation running. It now calls `stopAnimating` (removes the animation) and stops the indicator. The completion animation now respects Animations off and Reduce Motion. `setSuccess` no longer retains the row in its `dispatch_after` block (the generator is captured instead).
7. **Animations ignoring preferences.** Background dim in `DONavigationController`, icon alpha restore in `DOAppSwitch`, row alpha restore in `DOCreditsCell`, the 0.2 s fade in `DOModalTransitionScale`, and button/title/picker alpha fades in `DOJailbreakButton` now use their existing behavior only when animations are on and Reduce Motion is off; otherwise they apply the final state instantly.

**Timers, observers and stability**
8. **Download timer.** The download progress timer now stops on download success, download error, moved-file error, progress >= 0.99 and `dealloc`. It remains the only `NSTimer` in the UI, uses weak self and runs at 30 Hz. No `CADisplayLink` exists in the UI.
9. **Foreground stale UI.** `DOMainViewController handleAppWillEnterForeground:` now calls `updateThemeEffects` before resuming seasonal effects, so theme/effect state cannot stay stale after background.
10. **Repeated taps.** Settings, Credits and the update-available row in `DOMainViewController` now ignore taps when `navigationController.topViewController != self`. Existing jailbreak, picker, respawn/reboot (`fadeToBlack` static guard) and package manager picker one-shot guards remain.
11. **Observer cleanup.** All five UI observer owners (`DOMainViewController`, `DOSettingsController`, `DOLoadingIndicator`, `DODoubleHelixIndicator`, `DODownloadViewController`) remove their observers in `dealloc`.

**Accessibility bug fixes**
12. **Progress circle label.** `DODownloadViewController startBlinking` now sets `circleView.accessibilityLabel` to localized `Update_Status_Installing`, so VoiceOver announces the Installing state and no longer keeps "Downloading".
13. **Jailbreak button expand offset.** `DOJailbreakButton` no longer uses `window.frame.size.height` (or a `topPadding` value) for the expanded position. `DOMainViewController` sets a weak `expandedTopReferenceView` to the header; `expandButton:` anchors the top to the header bottom plus 34pt (with a safe-area fallback if the header is unavailable). The log view and package manager picker anchor their top to the expanded button top, and their bottom/leading/trailing constraints keep the previous window anchors.

### Reviewed and left unchanged (no concrete problem found)
- Seasonal particles: snow `birthRate` 12, lifetime 12 s; Tết petals `birthRate` 6, lifetime 15 s (steady state about 144 and 90 particles). Emitter lifecycle, duplicate-view guards, birth-rate start/stop, speed pause/resume, background pause/foreground resume and preference/Reduce Motion gating are correct; particle counts were not changed to avoid visual loss.
- Loading and helix indicators: one animation per layer key, animations removed for static fallback, background pause and observer cleanup already present.
- Retain cycles: long-lived blocks use weak self where needed; no new retain cycles were found in the UI sources. Seasonal/indicator views own no timers or observers beyond the cleaned-up indicator observers.
- Glass refraction is still a gradient approximation; no shader or Metal optimization is claimed.
- `DOUIManager` log capture threads and release-network `dispatch_once` are pre-existing integration behavior and were not changed.
- `simulateJailbreak` is unused debug code; it still contains an unbounded background loop if called manually (not started by the UI).

### Files changed (Phase 13)
- `Application/Dopamine/UI/DODesignSystem.h/.m` (shadow-path helper, zero-bounds guard, stale-path clearing)
- `Application/Dopamine/UI/DOLiquidGlassView.m` (blur reuse, shared shadow update)
- `Application/Dopamine/UI/DOHeaderView.m`, `DOJailbreakButton.h/.m` (layout-time shadow path; header-anchored expand layout; animation preference gating)
- `Application/Dopamine/UI/Update/DOUpdateCircleView.m` (cached circle path, label/progress skip, bounds guard)
- `Application/Dopamine/UI/Update/DODownloadViewController.m` (Installing accessibility label, keyed pulse lifecycle, observers, timer stop, accessibility)
- `Application/Dopamine/UI/Log/DOLyricsLogItemView.m` (stop hidden spinner, preference gating, no row retention)
- `Application/Dopamine/UI/DONavigationController.m`, `PkgManagers/DOAppSwitch.m`, `Settings/Specifiers/DOCreditsCell.m`, `Transition/DOModalTransitionScale.m` (animation preference gating)
- `Application/Dopamine/UI/DOMainViewController.m` (foreground refresh, repeated-tap guards, header reference for expand)
- `Application/Dopamine/UI/Settings/PSLists/DOPSListController.m`, `DOPSListItemsController.m` (skip identical table frame assignment)
- `Tools/tests/test_performance_stability.js` (new static test, 34 checks)
- `Tools/tests/test_ios_compatibility.js` (bezier shadow-path check now accepts the shared `DODesignSystem` helper)
- `IMPLEMENTATION_STATUS.md`

### Tests executed
- `node Tools/tests/test_performance_stability.js` (new) -> exit 0, **34 passed, 0 failed**.
- `node Tools/tests/test_animation_complete.js` -> exit 0, **43 passed, 0 failed**.
- `node Tools/tests/test_animation_engine.js` -> exit 0, **27 passed, 0 failed**.
- `node Tools/tests/test_ios_compatibility.js` -> exit 0, **55 passed, 0 failed**.
- `node Tools/tests/test_jailbreak_integration.js` -> exit 0, **44 passed, 0 failed**.
- `node Tools/tests/test_liquid_glass.js` -> exit 0, **34 passed, 0 failed**.
- `node Tools/tests/test_responsive_accessibility.js` -> exit 0, **65 passed, 0 failed**.
- `node Tools/tests/test_settings_redesign.js` -> exit 0, **132 passed, 0 failed**.
- `node Tools/tests/test_tet_checker.js` -> exit 0, **112 passed, 0 failed**.
- `node Tools/tests/test_theme_integration.js` -> exit 0, **55 passed, 0 failed**.
- `node Tools/tests/verify_branding.js` -> exit 0, **14 passed, 0 failed**.
- `node Tools/tests/verify_xcode_project.js` -> exit 0, **all checks passed**.
- `node Tools/lunar/compute_tet_ranges.js` -> exit 0.
- `git diff --check` -> exit 0.
- `git status --porcelain -- Application/Dopamine/Jailbreak Application/Dopamine/Exploits BaseBin` -> empty (protected folders unchanged).
- `git diff --shortstat` (Phases 2–13 combined): 87 files changed, 3484 insertions(+), 405 deletions(-).

### Build status
- Objective-C compilation not performed. This Windows host has no Xcode, xcodebuild or iOS SDK. No compilation, linking, simulator or device test was run.
- No Xcode project changes were needed in Phase 13 (no new Objective-C files).

### Unverified behavior and remaining limitations
- No CPU, GPU, frame-rate or memory benchmark was measured; no performance or leak-elimination claim is made.
- Shadow path timing, blur reuse, cached progress drawing, keyed installing pulse, background/foreground pause and resume, Reduce Motion and preference changes, repeated-tap guards, VoiceOver Installing label and the new header-anchored expand layout were not viewed or run on a device or simulator.
- The expand layout now sits 34pt below the header instead of using the old window-height formula. This fits iPhone sizes closely by source calculation, but the exact gap on all devices and orientations (including iPad and Dynamic Type) needs visual verification.
- `DOLyricsLogView` still keeps every log row for the jailbreak session until the view is released; rows are bounded by session log output. Trimming old rows would change the manual stack transform geometry and was not done without device verification.
- Existing limitations remain: Tết table covers 2023–2030 only; Liquid Glass refraction is a gradient approximation; private APIs (`keyWindow`, `_displayCornerRadius`, `_frameForViewController:`, `CAFilter`) are unchanged and unverified; `simulateJailbreak` debug loop remains; Phase 12 limitations (24 English fallback locales, inline positioning values) remain.
- Objective-C compilation and device testing remain pending until a macOS/Xcode environment is available.

### Next phase
- Phase 14 (Build & Test) can begin after this phase is reviewed. Phase 14 was not started.


## Phase 14 — Build & Test (2026-12-28)

### Recovery and checkpoint
- Read the complete `IMPLEMENTATION_STATUS.md`, checked branch `master` at `21dc278`, the 87 changed tracked files, and untracked `DOGlassInfoCell.h/.m` and `Tools/`.
- Found a real blocker: the three WeLoveJB asset catalog PNG files (`Assets.xcassets/WeloveJB_*/welovejb*.png`) and their `Resources/`, `Assets/`, and root copies were deleted in the working tree. All 12 deleted files had identical HEAD blobs. Restored all 12 tracked files so the asset catalog `Contents.json` references resolve.
- Checked the diff against the expected phases, scanned for secrets/keys/signing credentials (none found), and confirmed protected folders (`Application/Dopamine/Jailbreak`, `Application/Dopamine/Exploits`, `BaseBin`) have no diff.
- Created checkpoint commit `cd43306` ("Checkpoint Phases 2-13 UI redesign work before Phase 14 build"; 91 files changed, +6856/-406). It includes all Phase 2-13 source, `DOGlassInfoCell.h/.m`, `Tools/`, and the restored images. No history was rewritten; no remote exists in this repository.
- Updated git-based test checks to compare against the initial commit instead of the working tree, so the checks still run on a clean checkout after commits.

### Repository and build configuration discovered
- Top-level `Makefile` runs `make -C BaseBin`, `make -C Packages`, `make -C Application`.
- `Application/Makefile` runs `xcodebuild -scheme Dopamine -derivedDataPath build -destination 'generic/platform=iOS' CODE_SIGN_IDENTITY="" CODE_SIGNING_REQUIRED=NO` (with `NIGHTLY=1` it adds `GCC_PREPROCESSOR_DEFINITIONS='NIGHTLY=1 COMMIT_HASH=...'`), then ad-hoc signs with `ldid`, packages `Application/Dopamine-roothide-<version>.ipa` and `.tipa`, and keeps the existing deployment target and architectures. There is no shared `.xcscheme` file; `Dopamine` is the Xcode target/scheme in `Application/Dopamine.xcodeproj`.
- App and exploit targets keep `IPHONEOS_DEPLOYMENT_TARGET = 15.0`; only the separate `momentarius` target keeps `26.1`. `TARGETED_DEVICE_FAMILY = "1,2"`. The app project has no `ARCHS`/`VALID_ARCHS` override; BaseBin Makefiles use `-arch arm64 -arch arm64e` (palera1n uses `arm64` only).
- `.gitmodules` lists `BaseBin/ChOma`, `BaseBin/XPF`, `BaseBin/opainject`, `BaseBin/_external/modules/litehook`, and a stale kfd path. The four directories are empty and are not gitlinks in the index, so a plain checkout leaves them empty and the build cannot find them. kfd source is already present at `Application/Dopamine/Exploits/kfd/Exploit/libkfd`.

### GitHub Actions workflow changes (`.github/workflows/main.yml`)
- Checkout now uses `actions/checkout@v4` (`fetch-depth: 0`) on the current repository. Removed `repository: roothide/Dopamine-roothide`.
- Added a `Check out pinned build dependencies` step that clones the upstream 3.x pinned commits into the expected paths: ChOma `7dccded6bc17081c08f5f5cdbd7a4b051543a825`, XPF `9e12b8faa7444f6fe7f699aec6b6c96d151455d3`, opainject `0068566501f3ddd04830f1ef0f1b74a8d1512281`, litehook `4f062946a964575694878130acecb7c990baba38`. Each commit exists (GitHub API returned HTTP 200).
- Kept `macos-latest`, `latest-stable` Xcode, Procursus (`ldid`, make tools), GNU make, Theos with `iPhoneOS16.5.sdk`, trustcache, and libarchive. The pipeline prints `xcodebuild -version`, iOS SDK path/version, and `clang --version` for the build log.
- Removed the two fixed-index `plutil -insert items.4/items.5` commands that edited `Credits.plist`; the current Credits plist has a different layout, so those indices are not valid for adding the builder credit.
- Build step runs `gmake -j$(sysctl -n hw.logicalcpu) NIGHTLY=1 2>&1 | tee build.log` with `pipefail`; compiler/linker errors fail the job and the full log is saved and uploaded as the `build-log` artifact (always).
- Added an architecture step that reads actual `lipo -archs` output: it fails if the built `Dopamine` app binary lacks `arm64` or `arm64e`, and prints architectures for `libjailbreak.dylib`, `libroothider.dylib`, `libchoma.dylib`, `libxpf.dylib`.
- On success, uploads `Application/WeLoveJB-<version>.ipa` and `.tipa` (renamed from the repository Makefile output `Dopamine-roothide-<version>.*`). Workflow YAML parses successfully. It has not been run because this repository has no Git remote.

### Build attempt on this host
- Host environment: Windows (MINGW64_NT-10.0-26300), Node available, no Xcode, no clang, no iOS SDK.
- Exact command attempted: `cd Application && xcodebuild -scheme Dopamine -derivedDataPath build -destination 'generic/platform=iOS' CODE_SIGN_IDENTITY="" CODE_SIGNING_REQUIRED=NO build`
- Result: `/usr/bin/bash: line 1: xcodebuild: command not found` (exit 127). `clang --version` also returned `clang: command not found`.
- Xcode version / SDK version: not available on this host; the workflow records these on a macOS runner.
- Compilation result: not run. No Objective-C file was compiled, so no compile errors were found or reported.
- Linker result: not run. No link errors were found or reported.
- Build artifacts: none produced locally. On a successful workflow run the artifacts are `WeLoveJB-<version>-IPA`, `WeLoveJB-<version>-TIPA`, and `build-log` in the workflow run's artifacts; local build output paths are `Application/build/Build/Products/Debug-iphoneos/Dopamine.app` and `Application/WeLoveJB-<version>.ipa/.tipa`.
- Architecture verification: not verified from compiler/linker output. `arm64` and `arm64e` are only intended by project defaults and Makefile flags. The workflow's `lipo -archs` step will report the real result or fail if the app binary misses either architecture (for example if the runner's Xcode builds arm64 only).
- GitHub Actions run: not started (no remote configured).

### Functional static test audit
All existing static tests pass after the checkpoint and test-baseline update:
- `Tools/tests/test_animation_complete.js`: 43 passed, 0 failed — loading/progress, seasonal effect start/stop, animation preferences, Reduce Motion.
- `Tools/tests/test_animation_engine.js`: 27 passed, 0 failed — spring helper, press feedback, modal transitions.
- `Tools/tests/test_ios_compatibility.js`: 55 passed, 0 failed — deployment target, iOS 15-safe APIs, availability guards, protected files.
- `Tools/tests/test_jailbreak_integration.js`: 44 passed, 0 failed — jailbreak UI callbacks, logs, error paths, package manager selection, device information.
- `Tools/tests/test_liquid_glass.js`: 34 passed, 0 failed — glass component, seasonal theme keys and colors.
- `Tools/tests/test_performance_stability.js`: 34 passed, 0 failed — shadow path/size guards, timers, observers, repeat-tap guards.
- `Tools/tests/test_responsive_accessibility.js`: 65 passed, 0 failed — Dynamic Type, safe areas, VoiceOver metadata, touch targets.
- `Tools/tests/test_settings_redesign.js`: 132 passed, 0 failed — Auto/manual theme switching, settings persistence, animation/seasonal keys, schedule model, localization, Xcode integration.
- `Tools/tests/test_tet_checker.js`: 112 passed, 0 failed — Tết range table, inclusive boundaries, Christmas priority.
- `Tools/tests/test_theme_integration.js`: 55 passed, 0 failed — normal/Christmas/Tết themes, seasonal effects lifecycle, assets.
- `Tools/tests/verify_branding.js`: 14 passed, 0 failed — WeLoveJB branding and preserved internal names.
- `Tools/tests/verify_xcode_project.js`: all checks passed — project integration plus new checks for the three seasonal image files, workflow checkout/build/dependency/architecture checks.
- `node Tools/lunar/compute_tet_ranges.js`: exit 0.
- `git diff --check`: exit 0.
- Protected folder diff: empty.
- These are static source checks and JavaScript mirrors. They do not compile or execute Objective-C.

### Runtime verification
- Not run. This Windows host has no iOS simulator, no physical iOS device, and no jailbreak device.
- Separate status: UI tests — not run; simulator tests — not run; physical-device tests — not run; jailbreak-specific tests — not run.
- Pending on a macOS/iOS environment: launch app, normal/Christmas/Tết themes, Auto/manual theme switching, settings persistence, animation preferences, Reduce Motion, seasonal particles, loading/progress, jailbreak UI flow, package manager picker, device info, VoiceOver, Dynamic Type, iPad layout.

### Release policy
- No release, tag, beta, IPA, or TIPA was published. The build has not been compiled or tested, so no safe/stable claim is made.
- If a later workflow run succeeds, it can be published only as a clearly marked beta/pre-release. Release notes must state: build status, tested iOS versions (none yet), tested architectures (from actual `lipo` output), what was actually tested (none on device), known issues, and unverified features.

### Remaining issues and known limitations (not fixed)
- Objective-C compilation, linking, GitHub Actions run and runtime testing remain unexecuted.
- Tết date table covers 2023-2030 only.
- Liquid Glass refraction is a gradient approximation, not a confirmed custom shader.
- Private API behavior (`keyWindow`, `_displayCornerRadius`, `_frameForViewController:`, `CAFilter`) remains unverified.
- Dynamic Type and VoiceOver have not been viewed on a device.
- The 34pt header gap in the expanded jailbreak layout needs visual verification.
- 24 locales use English fallback for newer keys; `Theme_Auto` is localized only in en/vi.
- The workflow pins upstream dependency commits manually because submodule gitlinks are missing in this repository snapshot. Upstream may move ahead; the pins must be updated deliberately.
- The workflow architecture step can fail if the runner's Xcode does not emit an `arm64e` app slice; treat that as a real result, not a reason to weaken the check.
- No performance or memory measurements were made.

### Files changed in Phase 14
- `.github/workflows/main.yml` (checkout current repo, pinned dependencies, build logging, architecture check, artifacts)
- `BUILD.md` (workflow name and push instruction)
- `Tools/tests/verify_xcode_project.js` (asset file and workflow checks)
- `Tools/tests/test_ios_compatibility.js`, `Tools/tests/test_jailbreak_integration.js`, `Tools/tests/test_responsive_accessibility.js`, `Tools/tests/test_settings_redesign.js` (initial-commit baselines)
- Restored tracked images: `Application/Dopamine/Assets.xcassets/WeloveJB_{Normal,Christmas,Tet}.imageset/*.png`, `Application/Dopamine/Resources/welovejb*.png`, `Assets/{Logos,Christmas,Tet}/welovejb*.png`, root `welovejb*.png`
- `IMPLEMENTATION_STATUS.md`
- No protected backend files changed. Phase 15 was not started.

## Phase 14.1 — Push and Real CI Build Attempt (2026-12-28)

### Git state and remote
- Local branch: `master`; working tree was clean before this section was added.
- Local commits preserved: `21dc278` -> `cd43306` -> `e084775` (no history rewrite, reset, rebase or force-push).
- Added `origin` as `git@github.com:welovejb/welovejb-roothide.git` (SSH authentication confirmed for account `VNNightCoderzzz`).
- Fetched remote: it has only `refs/heads/3.x` at `9617d75` (845 commits, default branch `3.x`). `git merge-base HEAD origin/3.x` returned no base (exit 1): the remote `3.x` history and the local history are unrelated.
- Remote `3.x` was not overwritten. Local `master` was pushed as a new branch: `e084775dd82143252da6a6dcf341e7042692c198` -> `origin/master`. The remote still has `3.x` at `9617d75`. A pull request from `master` to `3.x` was not created.
- No secrets or signing credentials were found in tracked files; no release or beta was published.

### Workflow trigger and configuration
- `.github/workflows/main.yml` is present at pushed commit `e084775` and triggers on `push` to any branch, on `pull_request`, and on `workflow_dispatch`.
- Push created run `52227878515`: https://github.com/welovejb/welovejb-roothide/actions/runs/52227878515 (event `push`, branch `master`, head `e084775`).
- Workflow has no dependency on repository secrets or signing credentials: it uses `CODE_SIGN_IDENTITY=""` and `CODE_SIGNING_REQUIRED=NO` in the Makefile and ad-hoc signs with `ldid`.

### CI run result (run 1)
- Created: `2026-12-28T04:57:23Z`. Completed: `2026-12-28T05:12:25Z`.
- Run conclusion: `failure`. Job `build` (`macos-latest`): `cancelled`, no steps ran, no runner was assigned (`runner_name` empty).
- Check-run annotation: `The job was not acquired by Runner of type hosted even after multiple attempts`.
- Second annotation: `Due to capacity constraints, jobs targeting macOS arm64 runners may experience longer queue times.`
- Objective-C compilation result: not run. No compiler output.
- Linking result: not run. No linker output.
- `.ipa` and `.tipa` creation: not run. No artifacts were uploaded (`build-log`, `WeLoveJB-*-IPA`, `WeLoveJB-*-TIPA` do not exist for this run).
- `lipo -archs` output: not available. The architecture step did not run.
- Build log: none; the job was cancelled before checkout. Log URL: https://github.com/welovejb/welovejb-roothide/actions/runs/52227878515 (no step logs).
- Warnings/errors: only the hosted-runner acquisition failure above. No source compile or link errors were reported because no build started.

### CI retry result (run 2)
- Run 2 was created by pushing status commit `ac19dc258cb106142178ce5052a2a9f3a6240fa4` to `origin/master`.
- Run URL: https://github.com/welovejb/welovejb-roothide/actions/runs/52230279595 (event `push`, branch `master`, head `ac19dc2`).
- Created: `2026-12-28T05:16:42Z`. Completed: `2026-12-28T05:31:44Z` (about 15 minutes in the queue).
- Run conclusion: `failure`. Job `build` (id `161516275902`, `macos-latest`): `cancelled`, `runner_name` empty, no steps ran.
- Check-run annotations (same as run 1): `The job was not acquired by Runner of type hosted even after multiple attempts`, and `Due to capacity constraints, jobs targeting macOS arm64 runners may experience longer queue times.`
- Artifacts for run 2: `total_count = 0` (`build-log`, `WeLoveJB-*-IPA`, `WeLoveJB-*-TIPA` were not produced).
- Job log download: HTTP 403 (the endpoint needs an authenticated token; no token is available here). No step log exists because no step started.
- Objective-C compilation, linking, `.ipa`/`.tipa` creation and `lipo -archs`: not run. No compiler, linker or packaging output was produced for either run.

### CI retry result (run 3)
- Run 3 was created by pushing documentation commit `ca1877c0a24561eccaa6af4f93b113e0462d1f57` to `origin/master`.
- Run URL: https://github.com/welovejb/welovejb-roothide/actions/runs/52295491845 (event `push`, branch `master`, head `ca1877c`).
- Created: `2026-12-28T12:31:18Z`. Completed: `2026-12-28T12:46:20Z` (about 15 minutes in the queue).
- Run conclusion: `failure`. Job `build` (id `161729148518`, `macos-latest`): `cancelled`, `runner_name` empty, no steps ran.
- Check-run annotations: `The job was not acquired by Runner of type hosted even after multiple attempts` and `Due to capacity constraints, jobs targeting macOS arm64 runners may experience longer queue times.`
- Artifacts for run 3: `total_count = 0`.
- No compile, link, packaging, `lipo -archs` or runtime result exists for runs 1, 2 or 3.
- After three identical cancellations, no further retrigger was made from this machine. The CI job can be started again later with `event=push` (any new commit) or with `workflow_dispatch` (needs an authenticated API client or the GitHub web UI).

### CI retry result (run 4)
- Run 4 was created by pushing `838f4f5` to `origin/master` (`ca1877c..838f4f5`).
- Run URL: https://github.com/welovejb/welovejb-roothide/actions/runs/52298991944.
- Created: `2026-12-28T12:52:59Z`. The run page shows `cancelled` and `not acquired` at `13:07Z` (about 15 minutes in the queue again).
- Job `build` did not start. No runner, no steps, no artifacts, no compile or link output.
- Four runs (1-4) have now been cancelled for the same reason. The unauthenticated GitHub API rate limit was reached during this check, so the page HTML was used instead.

### Static tests and checks rerun before CI
All exit 0 on the pushed tree: `test_animation_complete.js` 43 passed, `test_animation_engine.js` 27 passed, `test_ios_compatibility.js` 55 passed, `test_jailbreak_integration.js` 44 passed, `test_liquid_glass.js` 34 passed, `test_performance_stability.js` 34 passed, `test_responsive_accessibility.js` 65 passed, `test_settings_redesign.js` 132 passed, `test_tet_checker.js` 112 passed, `test_theme_integration.js` 55 passed, `verify_branding.js` 14 passed, `verify_xcode_project.js` all checks passed; `node Tools/lunar/compute_tet_ranges.js` exit 0; `git diff --check` exit 0; protected folders `Application/Dopamine/Jailbreak`, `Application/Dopamine/Exploits`, `BaseBin` unchanged from `21dc278`.

### Remaining limitations
- No Objective-C compilation, linking, packaging, architecture check or runtime test has succeeded yet. The build is not verified.
- The CI job needs a hosted macOS runner to be acquired. Four runs (runs 1-4) were cancelled by GitHub for hosted-runner capacity, not by a project error. A macOS runner must become available before any compile evidence can exist.
- `IMPLEMENTATION_STATUS.md` was updated with run 3 results after the last push; this local edit is committed but not pushed, because a push would start another 15-minute queue attempt.
- The local and remote histories are unrelated; pulling or merging `3.x` into `master` (or the reverse) was not attempted and would need a deliberate decision to avoid overwriting remote work.
- Known project limitations from Phase 14 remain: Tết table 2023-2030 only; Liquid Glass refraction is a gradient approximation; private APIs unverified; Dynamic Type/VoiceOver and the 34pt header gap not viewed on device; 24 locales use English fallback for newer keys.
- No release, tag or beta was created. Phase 15 was not started.

## Phase 14.2 — Xcode 27 SwiftPM Deployment Target Fix (MachOMerger) (2026-12-29)

### Root cause
- Codemagic build (Xcode 27.2) reaches `BaseBin/MachOMerger` and fails because some SwiftPM targets use `IPHONEOS_DEPLOYMENT_TARGET = 14.0`. Xcode 27 accepts iOS deployment targets from 15.0 only.
- SwiftPM compiles each package with the deployment target from that package's own `Package.swift` (SE-0236). Two manifests declare iOS 14.0:
  - `BaseBin/MachOMerger/Package.swift`: `.iOS(.v14)`. This sets 14.0 for the `MachOMerger` executable target. `BaseBin/MachOMerger/Makefile` also used `TARGET=arm64-apple-ios14.0` for `--triple` and `-target`.
  - `PatchfinderUtils` (dependency `https://github.com/pinauten/PatchfinderUtils`, pinned in `Package.resolved` to `83647509e12001e8f42b2a5dc46b40977e12098b`): `.iOS(.v14)`. This sets 14.0 for its `CFastFind` and `PatchfinderUtils` targets.
- `SwiftUtils` (`1d37faab...`) and `SwiftMachO` (`cbfb1886...`) declare no `platforms`. SwiftPM gives them the SDK default, which is iOS 15.0 on Xcode 27. They need no change.

### Changes
- `BaseBin/MachOMerger/Package.swift`: `.iOS(.v14)` -> `.iOS(.v15)`; `.macOS(.v11)` unchanged; targets, products and dependencies unchanged; `swift-tools-version: 5.7` unchanged.
- `BaseBin/MachOMerger/Makefile`: iOS `TARGET` is now `arm64-apple-ios15.0`. Before `swift build`, the recipe runs `swift package resolve`, raises only `.iOS(.v14)` (or older) in the resolved `PatchfinderUtils` checkout manifest to `.iOS(.v15)`, and fails the build if any resolved checkout manifest still declares iOS below 15.0. MacOS build (`MACOS=1`) and all compiler/framework flags are unchanged.
- `Tools/tests/test_ios_compatibility.js`: protected-folder check now allows only `BaseBin/MachOMerger/Package.swift` and `BaseBin/MachOMerger/Makefile`; added checks for the iOS 15.0 manifest, Makefile target and PatchfinderUtils patch step.
- `Tools/tests/test_jailbreak_integration.js`, `Tools/tests/test_responsive_accessibility.js`, `Tools/tests/test_settings_redesign.js`: protected-folder checks allow only the two MachOMerger build files.
- SwiftPM is not worked around with a global `-Xswiftc`/`IPHONEOS_DEPLOYMENT_TARGET` override; no dependency source or jailbreak/exploit logic changed.
- `.github/workflows/main.yml` not changed (it uses the repository Makefiles).

### Safety check for iOS 15.0
- `MachOMerger` is a Mach-O merge tool that runs at build time; its sources use Foundation, `SwiftMachO`, `SwiftUtils`, `PatchfinderUtils` and `MachO` headers only. No iOS 14-only API, availability check or behavior was found. Raising a minimum deployment target only removes old-OS support; it does not change runtime behavior on iOS 15+.
- `PatchfinderUtils` is used the same way. Its pinned manifest only declares iOS 14; no conditionally unavailable API is required by MachOMerger.

### Static checks (2026-12-29)
All exit 0: `test_ios_compatibility.js` 59 passed, `test_jailbreak_integration.js` 44 passed, `test_responsive_accessibility.js` 65 passed, `test_settings_redesign.js` 132 passed, plus the other 8 static suites unchanged (all pass); `node Tools/lunar/compute_tet_ranges.js` exit 0; `git diff --check` exit 0.

- `BaseBin/MachOMerger/Makefile` also checks the built executable with `xcrun vtool -show-build` and fails if its `minos` (minimum iOS version) is below 15.0.

### Codemagic verification
- Not yet verified. Swift/Xcode cannot run on this Windows host. `codemagic.yaml` (added on `master` by commit `39108ba`/`31fed26`) runs `gmake -j... NIGHTLY=1`, which uses this MachOMerger Makefile, so the fix applies to Codemagic. The Codemagic API returned HTTP 401 without a token, and no Codemagic API token exists in the environment, so the build result must be read from the Codemagic UI.

### Phase 14.2.1 — Codemagic build 1 log follow-up (2026-12-29)
The first Codemagic build of `7de1276` failed with two causes:

1. `PatchfinderUtils` manifest error: `'v15' is unavailable` in `.iOS(.v15)`.
   - Root cause: `PatchfinderUtils/Package.swift` declares `swift-tools-version:5.3`, and `PackageDescription` only offers `.iOS(.v15)` from tools version 5.5 (note: `'v15' was introduced in PackageDescription 5.5`). The earlier patch changed the version value but not the manifest tools version.
   - Fix in `BaseBin/MachOMerger/Makefile`: after `swift package resolve`, the recipe now also raises `swift-tools-version:5.x` (x <= 4) in the resolved `PatchfinderUtils` checkout to `5.5`, and raises all `.iOS(.v1[0-4])` entries to `.iOS(.v15)` (global flag). No change to `Package.swift` tools version (already 5.7), to dependency source code, or to any compiler flag. macOS build unchanged.

2. `XPF` error: `src/xpf.c:16: fatal error: 'libvfs/vfs.h' file not found`.
   - Root cause: `codemagic.yaml` checks out `https://github.com/opa334/XPF.git` at pinned `9e12b8f` with `git clone --no-checkout` + `checkout --detach` but does not fetch its submodules. XPF's `Makefile` compiles `external/img4lib/**` and includes `external/img4lib/libvfs/vfs.h`, which is a submodule directory and was empty.
   - Fix in `codemagic.yaml`: `checkout_dep` now runs `git -C "$dir" submodule update --init --recursive` after checkout, for all four pinned dependencies (ChOma, XPF, opainject, litehook).

- Local check of the new perl substitution on a copy of the upstream manifest syntax: tools-version line becomes `// swift-tools-version:5.5` and `.iOS(.v14)` becomes `.iOS(.v15)` (verified with local perl).
- Real Codemagic build after this follow-up: not yet verified. It must be checked in the Codemagic UI for commit after this change.

### Phase 14.2.2 — Codemagic build 2 log evidence (2026-12-29)
The Codemagic log for commit `28c5c45` shows these results before it was cut off:

- XPF: submodule checkout worked. `clang ... external/img4lib/libvfs/vfs_enc.c ...` compiled and `ldid -S output/ios/libxpf.dylib` ran. The earlier `'libvfs/vfs.h' file not found` error is gone.
- MachOMerger: `swift package resolve` fetched SwiftUtils `1d37faa`, SwiftMachO `cbfb188` and PatchfinderUtils `8364750`; the Makefile patch and verification step ran; `swift build ... --triple arm64-apple-ios15.0` reported `[146/147] MachOMerger-product` and `Build complete! (14.14 sec)`. The new guard printed `MachOMerger minos=15.0` and `codesign -s - -f --entitlements MachOMerger.entitlements MachOMerger` completed. So the Xcode 27 SwiftPM deployment-target fix is verified in the real build: the resolved PatchfinderUtils manifest builds and the binary minimum iOS version is 15.0.
- `libjailbreak`, `libroothider`, `idownloadd` (xcodebuild archive), `rootlesshooks`, `roothidehooks`, `jailbreakd` and other BaseBin targets compiled in the visible part.
- Full build result: unknown. The pasted log ends before the final `Build WeLoveJB` step result. The build may still be running or may have failed after this point. No `.ipa`/`.tipa` artifact or architecture check output was visible yet.

### Phase 14.2.3 — BaseBin/tar executable bit (2026-12-29)
- Next Codemagic log: all BaseBin targets and `xcodebuild archive` for `idownloadd` succeeded (`** ARCHIVE SUCCEEDED **`), dyldhook dylibs were built and verified, then `BaseBin/Makefile` line 136 failed with `/bin/sh: ./tar: Permission denied`.
- Root cause: `BaseBin/tar` (Mach-O universal binary, x86_64 + arm64) is tracked in Git with mode `100644`, so the checked-out file had no executable bit. The recipe runs `./tar`.
- Fix: set mode `100755` for `BaseBin/tar` in Git (`git update-index --chmod=+x BaseBin/tar`). The file content is unchanged. The protected-folder allowlists in the four static test files now include `BaseBin/tar` for this mode-only change.
- Full build after this fix: not yet verified. It must be checked in the Codemagic build for the next commit.
- Follow-up: the same `./tar: Permission denied` was reported again. `origin/master` already stores `BaseBin/tar` as `100755` at `9b715a8`, so that log was from an earlier commit. `codemagic.yaml` now also runs `chmod +x BaseBin/tar` before `gmake` to protect against a checkout that drops the bit.

### Phase 14.2.4 — Application build: weightBufs exploit.m (2026-12-29)
- Next Codemagic log (commit `0b110ab`): BaseBin completed (including `basebin.tar`), Packages built, and the Application `xcodebuild` reached the exploit targets. The build then failed at `CompileC ... weightBufs.build/.../arm64/exploit.o ... weightBufs/exploit/exploit.m` (`** BUILD FAILED **`, 1 failed compile command). The pasted log does not include the error line itself.
- Analysis: `exploit.m` calls `_kernelrpc_mach_port_allocate_trap` and `_kernelrpc_mach_port_insert_right_trap` in `sr()`, but no header declares them. Clang in Xcode 27 treats an implicit function declaration as an error. No other function used by `exploit.m` lacks a declaration in its headers.
- Change: added only two `extern` prototypes after `#include "exploit.h"` in `Application/Dopamine/Exploits/weightBufs/exploit/exploit.m`:
  `extern kern_return_t _kernelrpc_mach_port_allocate_trap(mach_port_name_t task, mach_port_right_t right, mach_port_name_t *name);`
  `extern kern_return_t _kernelrpc_mach_port_insert_right_trap(mach_port_name_t task, mach_port_name_t name, mach_port_name_t poly, mach_msg_type_name_t polyPoly);`
  No exploit logic, control flow or values changed. The four static test allowlists now include this file.
- Real Codemagic build after this change: not yet verified. If another compile error appears in `exploit.m`, its exact `error:` line is needed.

### Phase 14.2.5 — weightBufs exploit.m, second implicit declaration (2026-12-29)
- Codemagic log for `45ded02`: `exploit.m` still had 1 error (plus 5 warnings, including deprecated `NSString.cString`). The error line was not in the pasted text.
- Analysis: `do_send_ane_request()` calls `prepare_sendRequest()` before its definition, and no header declares it. Clang 21 treats this implicit declaration as an error.
- Change: added one prototype after `#include "exploit.h"`: `H11ANEProgramRequestArgsStruct * prepare_sendRequest(H11ANESharedEventsStruct *ev, u64 program_handle);`. No exploit logic changed.
- Real Codemagic build after this change: not yet verified.

### Phase 14.3 — build fixes reverted at user request (2026-12-29)
- The user chose to build locally on macOS.
- Reverted `BaseBin/MachOMerger/Package.swift`, `BaseBin/MachOMerger/Makefile`, `codemagic.yaml`, `Application/Dopamine/Exploits/weightBufs/exploit/exploit.m`, `BaseBin/tar` mode, and the four test allowlists to the exact state at `4cf857b` (before any build fix in Phase 14.2).
- All 12 static suites pass again. No real build was run after this revert.

### Phase 14.4 — GitHub Actions build fixes re-applied (2026-12-29)
- GitHub Actions log on Xcode 26.6 / iPhoneOS 26.5 SDK failed at `BaseBin/XPF`: `src/xpf.c:16: fatal error: 'libvfs/vfs.h' file not found`.
- Cause: workflow `checkout_dep` cloned pinned dependencies without their submodules, so XPF's `external/img4lib` was missing.
- Fix: `.github/workflows/main.yml` now runs `git -C "$dir" submodule update --init --recursive` in `checkout_dep`.
- Also re-applied the Xcode 26/27 build fixes that the workflow needs: MachOMerger iOS 15.0 deployment target and PatchfinderUtils manifest patch, `BaseBin/tar` executable mode, and the weightBufs `exploit.m` prototypes. Test allowlists restored.
- Real GitHub Actions build after this change: not yet verified.
