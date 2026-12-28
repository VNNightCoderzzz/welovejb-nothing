/*
 * Static checks for Phase 8.1: Complete animation engine.
 *
 * Objective-C cannot run on this Windows host, so this test checks source
 * structure, lifecycle wiring, accessibility and performance limits.
 *
 * Run: node Tools/tests/test_animation_complete.js
 */

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const UI = path.join(ROOT, 'Application', 'Dopamine', 'UI');

const read = (...p) => fs.readFileSync(path.join(UI, ...p), 'utf8');
const designH = read('DODesignSystem.h');
const designM = read('DODesignSystem.m');
const glassH = read('DOLiquidGlassView.h');
const glassM = read('DOLiquidGlassView.m');
const mainVc = read('DOMainViewController.m');
const snowH = read('Themes', 'DOSnowEffectView.h');
const snowM = read('Themes', 'DOSnowEffectView.m');
const tetH = read('Themes', 'DOTetEffectView.h');
const tetM = read('Themes', 'DOTetEffectView.m');
const loadingH = read('Log', 'Indicator', 'DOLoadingIndicator.h');
const loadingM = read('Log', 'Indicator', 'DOLoadingIndicator.m');
const helixH = read('Log', 'Indicator', 'DODoubleHelixIndicator.h');
const helixM = read('Log', 'Indicator', 'DODoubleHelixIndicator.m');
const circleH = read('Update', 'DOUpdateCircleView.h');
const circleM = read('Update', 'DOUpdateCircleView.m');
const downloadM = read('Update', 'DODownloadViewController.m');

let passed = 0;
let failed = 0;
function check(ok, label) {
    if (ok) passed++;
    else failed++;
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}`);
}

console.log('Phase 8.1 complete animation engine tests\n');

// ---------------------------------------------------------------
// 1. Theme transitions
// ---------------------------------------------------------------
console.log('--- Theme transitions ---');

check(glassH.includes('- (void)setTheme:(NSString *)theme animated:(BOOL)animated;'),
    'Glass view exposes an animated theme setter');
check(/setTheme:\(NSString \*\)theme \{[\s\S]*?\[self setTheme:theme animated:YES\];/.test(glassM),
    'setTheme: uses the animated transition by default');
check(glassM.includes('[DODesignSystem animateCrossDissolveForView:self duration:0.35 changes:^{') &&
      glassM.includes('self.window'),
    'Glass view cross-fades only when it is on screen');
check(designH.includes('+ (void)animateCrossDissolveForView:(nullable UIView *)view duration:(NSTimeInterval)duration changes:(void (^)(void))changes;') &&
      /animateCrossDissolveForView:[\s\S]*?if \(!view \|\| \[self isReduceMotionEnabled\]\) \{[\s\S]*?changes\(\);/.test(designM),
    'Cross-dissolve helper falls back to an instant change for Reduce Motion');
check(mainVc.includes('[_backgroundGlassView setTheme:currentTheme];'),
    'Main screen still updates the background glass theme');
check(!/manualThemeSelection|selectThemeKey:|enabledTheme.*=/.test(mainVc),
    'Theme selection logic is not changed by the animation code');

// ---------------------------------------------------------------
// 2. Card appearance
// ---------------------------------------------------------------
console.log('\n--- Card appearance ---');

check(designH.includes('+ (void)animateEntranceForView:(nullable UIView *)view delay:(NSTimeInterval)delay;') &&
      /animateEntranceForView:\(UIView \*\)view delay:\(NSTimeInterval\)delay \{[\s\S]*?if \(\[self isReduceMotionEnabled\]\) \{[\s\S]*?view\.alpha = 1\.0;[\s\S]*?return;[\s\S]*?CGAffineTransformMakeTranslation\(0\.0, 12\.0\)/.test(designM),
    'Entrance helper uses a small 12pt offset and skips motion for Reduce Motion');
check(mainVc.includes('[DODesignSystem animateEntranceForView:headerView delay:0.0];') &&
      mainVc.includes('[DODesignSystem animateEntranceForView:actionView delay:0.06];') &&
      mainVc.includes('[DODesignSystem animateEntranceForView:self.jailbreakBtn delay:0.12];'),
    'Header, action card and jailbreak button use staggered entrances');
check(!/animateEntranceForView:[\s\S]{0,400}layoutIfNeeded/.test(mainVc),
    'Entrances do not add layout passes');
check(mainVc.includes('[DODesignSystem animateEntranceForView:actionView delay:0.06];') &&
      !/actionView[\s\S]{0,80}constraint(?:EqualTo|GreaterThanOrEqual)/.test(mainVc.split('animateEntranceForView:actionView')[1].slice(0, 200)),
    'Entrances do not change constraints');

// ---------------------------------------------------------------
// 3. Loading and progress
// ---------------------------------------------------------------
console.log('\n--- Loading and progress ---');

check(loadingH.includes('- (void)startAnimating;') && loadingH.includes('- (void)stopAnimating;') &&
      helixH.includes('- (void)startAnimating;') && helixH.includes('- (void)stopAnimating;'),
    'Loading indicators expose start and stop methods');
check(loadingM.includes('preferredFrameRateRange = [DODesignSystem preferredFrameRateRange];') &&
      helixM.includes('preferredFrameRateRange = [DODesignSystem preferredFrameRateRange];'),
    'Loading animations use the shared frame-rate range');
check(loadingM.includes('[DODesignSystem isReduceMotionEnabled]') &&
      /removeAnimationForKey:@"rotationAnimation"[\s\S]*?CGAffineTransformIdentity;/.test(loadingM),
    'Loading indicator stops spinning and stays static for Reduce Motion');
check(/removeAnimationForKey:@"animation"[\s\S]*?if \(!running\) \{\s*return;\s*\}/.test(helixM) &&
      helixM.includes('[DODesignSystem isReduceMotionEnabled]'),
    'Double helix clears animations and keeps base positions for Reduce Motion');
check(!helixM.includes('addAnimation') || (helixM.match(/addAnimation/g) || []).length === 1,
    'Double helix adds animation in one place only');
check(circleH.includes('- (void)setProgress:(float)progress animated:(BOOL)animated;'),
    'Progress circle exposes an animated setter');
check(/setProgress:\(float\)progress animated:\(BOOL\)animated \{[\s\S]*?progress = MAX\(0\.0f, MIN\(1\.0f, progress\)\);[\s\S]*?CABasicAnimation \*animation = \[CABasicAnimation animationWithKeyPath:@"path"\];[\s\S]*?preferredFrameRateRange/.test(circleM),
    'Progress circle animates the path from the old to the new real value');
check(circleM.includes('[DODesignSystem isReduceMotionEnabled]') &&
      circleM.includes('Keep real progress values'),
    'Progress animation respects Reduce Motion and keeps real values');
check(downloadM.includes('[strongSelf.circleView setProgress:smoothed animated:YES];') &&
      downloadM.includes('// Use the real download progress value.') &&
      downloadM.includes('downloadTask.countOfBytesReceived / (float) downloadTask.countOfBytesExpectedToReceive'),
    'Download keeps real byte progress and uses smooth updates');
check(downloadM.includes('progressTimer') && /dealloc \{[\s\S]*?\[self\.progressTimer invalidate\];/.test(downloadM) &&
      downloadM.includes('__weak typeof(self) weakSelf = self;'),
    'Download timer is weak and invalidated in dealloc');
check(/if \(\[DODesignSystem isReduceMotionEnabled\]\) \{[\s\S]*?no pulse animation/.test(downloadM),
    'Installing pulse has a Reduce Motion alternative');

// ---------------------------------------------------------------
// 4. Seasonal effects
// ---------------------------------------------------------------
console.log('\n--- Seasonal effects ---');

check(snowH.includes('- (void)pauseAnimation;') && snowH.includes('- (void)resumeAnimation;') &&
      tetH.includes('- (void)pauseAnimation;') && tetH.includes('- (void)resumeAnimation;'),
    'Seasonal effect views expose pause and resume');
check(/stopSnowing \{[\s\S]*?snowEmitter\.birthRate = 0\.0;[\s\S]*?pauseAnimation \{[\s\S]*?_paused = YES;[\s\S]*?snowEmitter\.speed = 0\.0;[\s\S]*?resumeAnimation \{[\s\S]*?_paused = NO;[\s\S]*?snowEmitter\.speed = 1\.0;/.test(snowM),
    'Snow pauses and resumes through the emitter speed');
check(/stopEffect \{[\s\S]*?petalEmitter\.birthRate = 0\.0;[\s\S]*?pauseAnimation \{[\s\S]*?_paused = YES;[\s\S]*?petalEmitter\.speed = 0\.0;[\s\S]*?resumeAnimation \{[\s\S]*?_paused = NO;[\s\S]*?petalEmitter\.speed = 1\.0;/.test(tetM),
    'Tet petals pause and resume through the emitter speed');
check(/startSnowing \{[\s\S]*?if \(\[DODesignSystem isReduceMotionEnabled\]\) \{[\s\S]*?birthRate = 0\.0;[\s\S]*?return;/.test(snowM) &&
      /startEffect \{[\s\S]*?if \(\[DODesignSystem isReduceMotionEnabled\]\) \{[\s\S]*?birthRate = 0\.0;[\s\S]*?return;/.test(tetM),
    'Seasonal effects do not start when Reduce Motion is on');
check(mainVc.includes('BOOLEAN') === false &&
      mainVc.includes('BOOL reduceMotion = [DODesignSystem isReduceMotionEnabled];') &&
      mainVc.includes('[currentTheme isEqualToString:@"christmas"] && !reduceMotion') &&
      mainVc.includes('[currentTheme isEqualToString:@"tet"] && !reduceMotion'),
    'Main screen does not create seasonal views when Reduce Motion is on');
check(mainVc.includes('if (wantsSnow && !self.snowEffectView)') &&
      mainVc.includes('if (wantsTet && !self.tetEffectView)') &&
      mainVc.includes('[self.snowEffectView stopSnowing];') &&
      mainVc.includes('[self.tetEffectView stopEffect];'),
    'Existing duplicate prevention and cleanup stay in place');
check(/pauseSeasonalEffects \{[\s\S]*?\[self\.snowEffectView pauseAnimation\];[\s\S]*?\[self\.tetEffectView pauseAnimation\];/.test(mainVc) &&
      /resumeSeasonalEffects \{[\s\S]*?\[self\.snowEffectView resumeAnimation\];[\s\S]*?\[self\.tetEffectView resumeAnimation\];/.test(mainVc),
    'Main screen pauses and resumes seasonal effects');

// ---------------------------------------------------------------
// 5. Background and lifecycle
// ---------------------------------------------------------------
console.log('\n--- Background and lifecycle ---');

check(mainVc.includes('UIApplicationDidEnterBackgroundNotification') &&
      mainVc.includes('UIApplicationWillEnterForegroundNotification') &&
      mainVc.includes('handleAppDidEnterBackground:') &&
      mainVc.includes('handleAppWillEnterForeground:'),
    'Main screen listens for app background and foreground');
check(/dealloc \{[\s\S]*?removeObserver:self[\s\S]*?stopSnowing[\s\S]*?stopEffect/.test(mainVc),
    'Main screen removes observers and stops effects in dealloc');
check(loadingM.includes('UIApplicationDidEnterBackgroundNotification') &&
      loadingM.includes('UIApplicationWillEnterForegroundNotification') &&
      loadingM.includes('applicationState == UIApplicationStateBackground') &&
      /dealloc \{[\s\S]*?removeObserver:self/.test(loadingM),
    'Loading indicator pauses in background and cleans up observers');
check(helixM.includes('applicationState == UIApplicationStateBackground') &&
      /dealloc \{[\s\S]*?removeObserver:self/.test(helixM),
    'Double helix pauses in background and cleans up observers');

// ---------------------------------------------------------------
// 6. Accessibility
// ---------------------------------------------------------------
console.log('\n--- Accessibility ---');

check(designM.includes('UIAccessibilityIsReduceMotionEnabled()') &&
      /\+ \(BOOL\)isReduceMotionEnabled \{[\s\S]*?return UIAccessibilityIsReduceMotionEnabled\(\);/.test(designM),
    'Design system reads the Reduce Motion setting');
check(/animateWithSpringDuration:\(NSTimeInterval\)duration[\s\S]*?if \(\[self isReduceMotionEnabled\]\) \{[\s\S]*?performWithoutAnimation:animations\];/.test(designM),
    'Spring helper applies changes without animation for Reduce Motion');
check(/setView:\(UIView \*\)view pressed:\(BOOL\)pressed \{[\s\S]*?if \(\[self isReduceMotionEnabled\]\) \{[\s\S]*?view\.transform = transform;[\s\S]*?return;/.test(designM),
    'Press feedback changes state without animation for Reduce Motion');
check(mainVc.includes('UIAccessibilityReduceMotionStatusDidChangeNotification') &&
      mainVc.includes('handleReduceMotionChanged:'),
    'Main screen updates effects when Reduce Motion changes');
check(loadingM.includes('UIAccessibilityReduceMotionStatusDidChangeNotification') &&
      helixM.includes('UIAccessibilityReduceMotionStatusDidChangeNotification'),
    'Loading animations react to Reduce Motion changes');

// ---------------------------------------------------------------
// 7. Performance
// ---------------------------------------------------------------
console.log('\n--- Performance ---');

check(/snowflake\.birthRate = 12\.0;/.test(snowM) && /petal\.birthRate = 6\.0;/.test(tetM),
    'Particle birth rates are limited (snow 12, petals 6)');
check(!/snowEmitter\.preferredFrameRateRange/.test(snowM) &&
      !/petalEmitter\.preferredFrameRateRange/.test(tetM) &&
      loadingM.includes('animation.preferredFrameRateRange = [DODesignSystem preferredFrameRateRange];'),
    'CAAnimation uses the shared frame-rate range; emitter layers do not set an unavailable property');
check(/return CAFrameRateRangeMake\(60, 120, 60\);/.test(designM) &&
      !/CAFrameRateRangeMake\(120/.test(designM),
    'Frame-rate range allows ProMotion without a 120 FPS requirement');
check(!/preferredFrameRateRange = CAFrameRateRangeMake\(120/.test(designM + mainVc + snowM + tetM + loadingM + helixM + circleM),
    'No file requires 120 FPS');
check(circleM.includes('fabsf(progress - oldProgress) >= 0.005f'),
    'Progress animation skips tiny updates to avoid extra rendering');
check(downloadM.includes('(1.0/30.0)') && !downloadM.includes('(1.0/60.0)'),
    'Download progress updates at 30 Hz instead of 60 Hz');

console.log(`\nSummary: ${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
