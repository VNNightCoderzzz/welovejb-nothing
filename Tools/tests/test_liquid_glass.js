/*
 * Static checks for Phase 7: Liquid Glass component system.
 *
 * Objective-C cannot run on this Windows host, so this test checks source
 * structure, theme-token coverage, iOS 15-safe API use and caller wiring.
 *
 * Run: node Tools/tests/test_liquid_glass.js
 */

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const APP = path.join(ROOT, 'Application', 'Dopamine');
const UI = path.join(APP, 'UI');

const designH = fs.readFileSync(path.join(UI, 'DODesignSystem.h'), 'utf8');
const designM = fs.readFileSync(path.join(UI, 'DODesignSystem.m'), 'utf8');
const glassH = fs.readFileSync(path.join(UI, 'DOLiquidGlassView.h'), 'utf8');
const glassM = fs.readFileSync(path.join(UI, 'DOLiquidGlassView.m'), 'utf8');
const mainVc = fs.readFileSync(path.join(UI, 'DOMainViewController.m'), 'utf8');
const headerM = fs.readFileSync(path.join(UI, 'DOHeaderView.m'), 'utf8');
const buttonM = fs.readFileSync(path.join(UI, 'DOJailbreakButton.m'), 'utf8');
const navM = fs.readFileSync(path.join(UI, 'DONavigationController.m'), 'utf8');
const themesPlist = fs.readFileSync(path.join(UI, 'Themes', 'Themes.plist'), 'utf8');

let passed = 0;
let failed = 0;
function check(ok, label) {
    if (ok) passed++;
    else failed++;
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}`);
}

console.log('Phase 7 liquid glass component tests\n');

// ---------------------------------------------------------------
// 1. Design tokens
// ---------------------------------------------------------------
console.log('--- Design tokens ---');

check(/typedef NS_ENUM\(NSInteger, DOLiquidGlassStyle\)\s*\{[\s\S]*?DOLiquidGlassStyleBackground = 0[\s\S]*?DOLiquidGlassStyleCard[\s\S]*?DOLiquidGlassStyleButton[\s\S]*?\};/.test(designH),
    'DOLiquidGlassStyle defines Background, Card and Button styles');
check(designH.includes('+ (void)applyLiquidGlassEffectToView:(UIView *)view themeKey:(nullable NSString *)themeKey style:(DOLiquidGlassStyle)style;') &&
      designH.includes('+ (void)applyGlassBorderToLayer:(CALayer *)layer themeKey:(nullable NSString *)themeKey;'),
    'Design system exposes theme-aware glass helpers');

for (const method of [
    'isSeasonalThemeKey:',
    'backgroundColorForThemeKey:',
    'accentColorForThemeKey:',
    'glassTintColorForThemeKey:',
    'glassBorderColorForThemeKey:',
    'glassGlowColorForThemeKey:',
    'glassShadowColorForThemeKey:',
    'blurEffectStyleForThemeKey:',
    'cornerRadiusForStyle:',
]) {
    const escaped = method.replace(':', '\\:');
    check(new RegExp(`^\\+ \\([^)]+\\)${escaped}`, 'm').test(designM),
        `DODesignSystem implements ${method}`);
}

check(designM.includes('[themeKey isEqualToString:@"default"]') &&
      designM.includes('[themeKey isEqualToString:@"christmas"]') &&
      designM.includes('[themeKey isEqualToString:@"tet"]'),
    'Design system resolves default, christmas and tet keys');
check(designM.includes('UIBlurEffectStyleSystemUltraThinMaterialDark'),
    'Blur material uses PHASE_2 spec SystemUltraThinMaterialDark');
check(/DOLiquidGlassStyleBackground:\s*return 0\.0;/.test(designM) &&
      /DOLiquidGlassStyleCard:\s*return \[self cornerRadiusLarge\];/.test(designM) &&
      /DOLiquidGlassStyleButton:[\s\S]*?return \[self cornerRadiusMedium\];/.test(designM),
    'Corner radii follow PHASE_2 (background 0, card 24, button 14)');
check(designM.includes('[self christmasBackgroundColor]') &&
      designM.includes('[self tetBackgroundColor]') &&
      designM.includes('[self normalBackgroundColor]') &&
      designM.includes('[self christmasAccentColor]') &&
      designM.includes('[self tetAccentColor]') &&
      designM.includes('[self normalAccentColor]') &&
      designM.includes('[self christmasGlassColor]') &&
      designM.includes('[self tetGlassColor]') &&
      designM.includes('[self normalGlassColor]'),
    'Seasonal color helpers are used by the theme resolution methods');
check(/view\.layer\.masksToBounds = NO;[\s\S]*?applyGlassBorderToLayer:view\.layer themeKey:themeKey[\s\S]*?view\.layer\.shadowOpacity = 0\.2;/.test(designM),
    'Glass surfaces use a 0.5pt border and a drop shadow');
check(/style == DOLiquidGlassStyleBackground[\s\S]*?masksToBounds = YES[\s\S]*?return;/.test(designM),
    'Background style skips border and shadow');

// ---------------------------------------------------------------
// 2. Reusable glass view
// ---------------------------------------------------------------
console.log('\n--- DOLiquidGlassView ---');

check(glassH.includes('initWithFrame:(CGRect)frame theme:(NSString *)theme style:(DOLiquidGlassStyle)style;') &&
      glassH.includes('@property (nonatomic, assign) DOLiquidGlassStyle style;') &&
      glassH.includes('@property (nonatomic, assign) BOOL refractionEnabled;'),
    'DOLiquidGlassView exposes style and refraction options');

check(glassM.includes('@property (nonatomic, strong) UIVisualEffectView *blurView;') &&
      glassM.includes('@property (nonatomic, strong) UIView *tintView;') &&
      glassM.includes('@property (nonatomic, strong) UIView *glowView;') &&
      glassM.includes('@property (nonatomic, strong) UIView *reflectionView;') &&
      glassM.includes('@property (nonatomic, strong) CAGradientLayer *reflectionLayer;'),
    'Glass view owns blur, tint, inner glow and refraction layers');

check(glassM.includes('[UIBlurEffect effectWithStyle:[DODesignSystem blurEffectStyleForThemeKey:self.theme]]'),
    'Blur effect resolves through the design system');
check(glassM.includes('[DODesignSystem applyLiquidGlassEffectToView:self themeKey:themeKey style:_style]'),
    'Glass view applies the shared liquid glass helper');
check(glassM.includes('[DODesignSystem glassTintColorForThemeKey:themeKey]') &&
      glassM.includes('[DODesignSystem glassGlowColorForThemeKey:themeKey]') &&
      glassM.includes('_reflectionLayer.colors = @['),
    'Glass view applies theme tint, inner glow and refraction gradient');
check(glassM.includes('_blurView.userInteractionEnabled = NO;') &&
      glassM.includes('_tintView.userInteractionEnabled = NO;') &&
      glassM.includes('_glowView.userInteractionEnabled = NO;') &&
      glassM.includes('_reflectionView.userInteractionEnabled = NO;'),
    'All glass overlay views ignore touches');
check(glassM.includes('if (![NSThread isMainThread]) {') &&
      /setTheme:\(NSString \*\)theme[\s\S]*?dispatch_async\(dispatch_get_main_queue\(\), \^\{[\s\S]*?\[weakSelf setTheme:resolvedTheme\];/.test(glassM),
    'setTheme: moves UI updates to the main thread');
check(glassM.includes('_blurView.layer.cornerRadius = radius;') &&
      glassM.includes('_tintView.layer.cornerRadius = radius;') &&
      glassM.includes('_glowView.layer.cornerRadius = MAX(radius - 1.0, 0.0);') &&
      glassM.includes('_reflectionLayer.frame = _reflectionView.bounds;'),
    'layoutSubviews updates radius and layer frames');
check(!/UIGlassEffect|glassEffectWithStyle|iOS 26/.test(designM + glassM),
    'No iOS 26-only glass APIs are used (iOS 15 target)');

// ---------------------------------------------------------------
// 3. Component wiring
// ---------------------------------------------------------------
console.log('\n--- Component wiring ---');

check(mainVc.includes('[[DOLiquidGlassView alloc] initWithFrame:self.view.bounds theme:currentTheme style:DOLiquidGlassStyleBackground]'),
    'Main screen background uses the Background glass style');
check(mainVc.includes('[_backgroundGlassView setTheme:currentTheme];'),
    'Background glass follows the active theme on refresh');
check(/if \(\[DODesignSystem isSeasonalThemeKey:theme\.key\]\) \{\s*\[DODesignSystem applyLiquidGlassEffectToView:self themeKey:theme\.key style:DOLiquidGlassStyleButton\];/.test(headerM),
    'Header uses theme-aware glass for default, christmas and tet');
check(/if \(\[DODesignSystem isSeasonalThemeKey:theme\.key\]\) \{\s*\[DODesignSystem applyLiquidGlassEffectToView:self themeKey:theme\.key style:DOLiquidGlassStyleButton\];/.test(buttonM),
    'Jailbreak button uses theme-aware glass for default, christmas and tet');
check(buttonM.includes('self.layer.cornerRadius = [DODesignSystem cornerRadiusMedium];'),
    'Custom themes keep the menu color and use the design-system radius');
check(navM.includes('#import "DODesignSystem.h"') &&
      navM.includes('self.view.backgroundColor = [DODesignSystem backgroundColorForThemeKey:theme.key];'),
    'Navigation controller uses theme background color as fallback');
check(!headerM.includes('if ([theme.key isEqualToString:@"default"]) {') &&
      !buttonM.includes('if ([theme.key isEqualToString:@"default"]) {'),
    'Seasonal themes no longer fall back to plain styling');

const themeKeys = [...new Set(
    [...themesPlist.matchAll(/<key>key<\/key>\s*<string>([^<]+)<\/string>/g)].map((m) => m[1])
)];
check(['default', 'christmas', 'tet'].every((k) => themeKeys.includes(k)),
    `Themes.plist contains the seasonal keys (${themeKeys.join(', ')})`);

console.log(`\nSummary: ${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
