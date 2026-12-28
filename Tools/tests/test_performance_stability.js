/*
 * Static checks for Phase 13: Performance & Stability.
 *
 * Objective-C cannot run on this Windows host, so this test checks source
 * structure for the confirmed Phase 13 fixes. It does not measure CPU, GPU
 * or memory and does not replace device profiling.
 *
 * Run: node Tools/tests/test_performance_stability.js
 */

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const APP = path.join(ROOT, 'Application', 'Dopamine');
const UI = path.join(APP, 'UI');

const read = (...p) => fs.readFileSync(path.join(UI, ...p), 'utf8');
const designH = read('DODesignSystem.h');
const designM = read('DODesignSystem.m');
const glassM = read('DOLiquidGlassView.m');
const headerM = read('DOHeaderView.m');
const jailbreakH = read('DOJailbreakButton.h');
const jailbreakM = read('DOJailbreakButton.m');
const mainVc = read('DOMainViewController.m');
const circleM = read('Update', 'DOUpdateCircleView.m');
const downloadM = read('Update', 'DODownloadViewController.m');
const lyricsItemM = read('Log', 'DOLyricsLogItemView.m');
const navM = read('DONavigationController.m');
const appSwitchM = read('PkgManagers', 'DOAppSwitch.m');
const creditsM = read('Settings', 'Specifiers', 'DOCreditsCell.m');
const scaleM = read('Transition', 'DOModalTransitionScale.m');
const loadingM = read('Log', 'Indicator', 'DOLoadingIndicator.m');
const helixM = read('Log', 'Indicator', 'DODoubleHelixIndicator.m');
const settingsM = read('Settings', 'DOSettingsController.m');
const listCtrlM = read('Settings', 'PSLists', 'DOPSListController.m');
const listItemsM = read('Settings', 'PSLists', 'DOPSListItemsController.m');
const infoM = read('Settings', 'Specifiers', 'DOGlassInfoCell.m');
const lessons = read('Themes', 'DOSnowEffectView.m') + read('Themes', 'DOTetEffectView.m');

let passed = 0;
let failed = 0;
function check(ok, label) {
    if (ok) passed++;
    else failed++;
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}`);
}

function walk(dir, out) {
    for (const name of fs.readdirSync(dir)) {
        const full = path.join(dir, name);
        const stat = fs.statSync(full);
        if (stat.isDirectory()) walk(full, out);
        else if (/\.(m|h)$/.test(name)) out.push(full);
    }
    return out;
}

const uiFiles = walk(UI, []);
const uiText = uiFiles.map((f) => fs.readFileSync(f, 'utf8')).join('\n');

console.log('Phase 13 performance & stability tests\n');

// ---------------------------------------------------------------
// 1. Shadow paths and glass rendering
// ---------------------------------------------------------------
console.log('--- Glass rendering ---');

check(designH.includes('+ (void)updateGlassShadowPathForView:(nullable UIView *)view;') &&
      /\+ \(void\)updateGlassShadowPathForView:\(UIView \*\)view \{[\s\S]*?CGRectIsEmpty\(bounds\)[\s\S]*?CGPathGetBoundingBox\(layer\.shadowPath\)[\s\S]*?layer\.shadowPath = \[UIBezierPath bezierPathWithRoundedRect:bounds cornerRadius:layer\.cornerRadius\]\.CGPath;/.test(designM),
    'Shared glass helper creates the shadow path only for valid, changed bounds');
check(/if \(!CGRectIsEmpty\(view\.bounds\)\) \{\s*view\.layer\.shadowPath = \[UIBezierPath/.test(designM) &&
      designM.includes('view.layer.shadowPath = nil;'),
    'Glass helper skips zero-bounds shadow paths and clears stale paths');
check(/layoutSubviews \{[\s\S]*?\[DODesignSystem updateGlassShadowPathForView:self\];/.test(headerM),
    'DOHeaderView updates its shadow path after layout');
check(/layoutSubviews \{[\s\S]*?\[DODesignSystem updateGlassShadowPathForView:self\];/.test(jailbreakM),
    'DOJailbreakButton updates its shadow path after layout');
check(/layoutSubviews \{[\s\S]*?\[DODesignSystem updateGlassShadowPathForView:self\];/.test(glassM) &&
      !glassM.includes('self.layer.shadowPath = [UIBezierPath'),
    'DOLiquidGlassView uses the shared shadow update instead of rebuilding every layout');

check(glassM.includes('@property (nonatomic, assign) UIBlurEffectStyle appliedBlurStyle;') &&
      /UIBlurEffectStyle style = \[DODesignSystem blurEffectStyleForThemeKey:self\.theme\];[\s\S]*?if \(_blurView && _appliedBlurStyle == style\) \{\s*return;/.test(glassM),
    'Glass view reuses the blur view and effect when the style did not change');
check((glassM.match(/initWithEffect:/g) || []).length === 1 &&
      (glassM.match(/\[UIBlurEffect effectWithStyle:/g) || []).length === 1,
    'Glass view creates only one blur view and one blur effect');
check(!infoM.includes('DOLiquidGlassView') &&
      listCtrlM.includes('viewWithTag:glassPanelTag') &&
      (listCtrlM.match(/\[\[DOLiquidGlassView alloc\]/g) || []).length === 1,
    'Settings uses one shared glass panel and no glass view per cell');

// ---------------------------------------------------------------
// 2. Progress circle work reduction
// ---------------------------------------------------------------
console.log('\n--- Progress circle ---');

check(circleM.includes('@property (nonatomic, assign) CGRect cachedCircleBounds;') &&
      circleM.includes('@property (nonatomic, assign) BOOL hasCachedCirclePath;') &&
      /if \(!self\.hasCachedCirclePath \|\| !CGRectEqualToRect\(self\.cachedCircleBounds, self\.bounds\)\) \{/.test(circleM),
    'Circle path is cached and rebuilt only when the bounds change');
check(circleM.includes('if (CGRectIsEmpty(self.bounds)) {') &&
      /updateCirclePaths \{[\s\S]*?if \(CGRectIsEmpty\(self\.bounds\)\) \{\s*return;/.test(circleM),
    'Progress circle creates no paths before valid bounds exist');
check(circleM.includes('if (![self.label.text isEqualToString:progressText]) {') &&
      circleM.includes('if (fabsf(progress - oldProgress) < 0.0001f && self.progressLayer.path != NULL) {'),
    'Progress circle skips unchanged label updates and identical progress values');

// ---------------------------------------------------------------
// 3. Download timer, pulse and accessibility
// ---------------------------------------------------------------
console.log('\n--- Download screen ---');

check(downloadM.includes('self.circleView.accessibilityLabel = DOLocalizedString(@"Update_Status_Installing");'),
    'Progress circle accessibility label changes to Installing');
check(downloadM.includes('CABasicAnimation *pulse = [CABasicAnimation animationWithKeyPath:@"opacity"];') &&
      downloadM.includes('forKey:@"pulseAnimation"') &&
      downloadM.includes('[self.circleView.layer animationForKey:@"pulseAnimation"] != nil') &&
      !downloadM.includes('UIViewAnimationOptionRepeat'),
    'Installing pulse is one keyed animation with a duplicate guard');
check(/stopInstallingPulse \{[\s\S]*?removeAnimationForKey:@"pulseAnimation"[\s\S]*?self\.circleView\.alpha = 1\.0;/.test(downloadM),
    'Installing pulse can be stopped cleanly');
check(downloadM.includes('UIApplicationStateBackground') &&
      /handleAppDidEnterBackground:[\s\S]*?stopInstallingPulse/.test(downloadM) &&
      /handleAnimationPreferencesChanged:[\s\S]*?updateInstallingPulse/.test(downloadM),
    'Installing pulse pauses in the background and follows preference changes');
check(downloadM.includes('UIApplicationDidEnterBackgroundNotification') &&
      downloadM.includes('UIApplicationWillEnterForegroundNotification') &&
      downloadM.includes('DOAnimationPreferencesDidChangeNotification') &&
      downloadM.includes('UIAccessibilityReduceMotionStatusDidChangeNotification') &&
      /dealloc \{[\s\S]*?removeObserver:self/.test(downloadM),
    'Download screen observes lifecycle/preferences and removes all observers in dealloc');
check(downloadM.includes('- (void)stopProgressTimer') &&
      (downloadM.match(/\[self stopProgressTimer\];/g) || []).length >= 3 &&
      /dealloc \{[\s\S]*?\[self\.progressTimer invalidate\];/.test(downloadM),
    'Progress timer stops on download completion, failure and dealloc');

// ---------------------------------------------------------------
// 4. Accessibility bug fixes
// ---------------------------------------------------------------
console.log('\n--- Accessibility bug fixes ---');

check(jailbreakH.includes('@property (nonatomic, weak, nullable) UIView *expandedTopReferenceView;'),
    'Jailbreak button exposes a weak header reference for layout');
check(mainVc.includes('self.jailbreakBtn.expandedTopReferenceView = headerView;') &&
      /expandButton:[\s\S]*?referenceView\.bottomAnchor constant:34\.0/.test(jailbreakM) &&
      !jailbreakM.includes('window.frame.size.height') &&
      !jailbreakM.includes('topPadding'),
    'Expanded jailbreak button anchors below the header instead of using window height');
check(jailbreakM.includes('window.safeAreaLayoutGuide.topAnchor constant:120.0') &&
      /self\.logView\.topAnchor constraintEqualToAnchor:self\.topAnchor/.test(jailbreakM) &&
      /self\.pkgManagerPickerView\.topAnchor constraintEqualToAnchor:self\.topAnchor/.test(jailbreakM),
    'Expanded log and picker use layout anchors with a safe-area fallback');

// ---------------------------------------------------------------
// 5. Lifecycle, observers and timers
// ---------------------------------------------------------------
console.log('\n--- Lifecycle and stability ---');

check(/handleAppWillEnterForeground:[\s\S]*?\[self updateThemeEffects\];[\s\S]*?\[self resumeSeasonalEffects\];/.test(mainVc),
    'Foreground refreshes theme effects to avoid stale UI state');
check((mainVc.match(/if \(self\.navigationController\.topViewController != self\) return;/g) || []).length === 3,
    'Main screen ignores repeated menu taps while a screen is pushed');
check(mainVc.includes('if (self.jailbreakStarted)') &&
      jailbreakM.includes('if (self.didExpand)') &&
      jailbreakM.includes('if (didContinue) {'),
    'Repeated jailbreak and picker actions remain guarded');

check(lyricsItemM.includes('[self.loadingIndicator stopAnimating];') &&
      /completeWithImage:[\s\S]*?stopAnimating[\s\S]*?self\.loadingIndicator\.alpha = 0;/.test(lyricsItemM),
    'Completed log rows stop their loading indicator animation');
check(lyricsItemM.includes('if ([DODesignSystem isAnimationsEnabled] && ![DODesignSystem isReduceMotionEnabled])') &&
      lyricsItemM.includes('UIImpactFeedbackGenerator *generator = self.feedbackGenerator;') &&
      !lyricsItemM.includes('[self.feedbackGenerator impactOccurredWithIntensity:1];'),
    'Log row completion animation respects preferences and does not retain the row');
check(/new \{[\s\S]*?\[DODesignSystem isAnimationsEnabled\] && !\[DODesignSystem isReduceMotionEnabled\]/.test(navM) ||
      /if \(\[DODesignSystem isAnimationsEnabled\] && !\[DODesignSystem isReduceMotionEnabled\]\) \{[\s\S]*?self\.backgroundImageView\.alpha/.test(navM),
    'Navigation background dim follows animation preferences');
check(appSwitchM.includes('-(void)restoreIconAlpha') &&
      /restoreIconAlpha[\s\S]*?\[DODesignSystem isAnimationsEnabled\] && !\[DODesignSystem isReduceMotionEnabled\]/.test(appSwitchM),
    'App switch feedback follows animation preferences');
check(creditsM.includes('- (void)restoreCellAlpha') &&
      /restoreCellAlpha[\s\S]*?\[DODesignSystem isAnimationsEnabled\] && !\[DODesignSystem isReduceMotionEnabled\]/.test(creditsM),
    'Credits row feedback follows animation preferences');
check(/if \(\[DODesignSystem isAnimationsEnabled\] && !\[DODesignSystem isReduceMotionEnabled\]\) \{[\s\S]*?fromViewController\.view\.alpha = 0/.test(scaleM),
    'Scale transition fade follows animation preferences');

check(listCtrlM.includes('if (!CGRectEqualToRect(_table.frame, tableFrame))') &&
      listItemsM.includes('if (!CGRectEqualToRect(_table.frame, tableFrame))'),
    'Settings list controllers skip identical table frame assignments');

check(!uiText.includes('CADisplayLink'),
    'No CADisplayLink was introduced in the UI');
const timerFiles = uiFiles.filter((f) => /NSTimer|scheduledTimer/.test(fs.readFileSync(f, 'utf8')));
check(timerFiles.length === 1 && timerFiles[0].endsWith('DODownloadViewController.m'),
    `Only the download screen owns a timer (${timerFiles.map((f) => path.basename(f)).join(', ') || 'none'})`);
const observerFiles = uiFiles.filter((f) => fs.readFileSync(f, 'utf8').includes('addObserver:self'));
check(observerFiles.every((f) => fs.readFileSync(f, 'utf8').includes('removeObserver:self')),
    'Every UI observer owner removes its observers');
check(!/snowflake\.birthRate = (?!12\.0;)/.test(lessons) && !/petal\.birthRate = (?!6\.0;)/.test(lessons),
    'Seasonal particle birth rates are not increased');

console.log(`\nSummary: ${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
