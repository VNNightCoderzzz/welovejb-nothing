/*
 * Static and model tests for Phase 6.1 theme integration:
 *   1. Manual vs automatic theme preference flow.
 *   2. Theme image names against the asset catalog.
 *   3. Seasonal effect view lifecycle.
 *
 * Objective-C cannot run on this Windows host, so ObjC behavior is checked
 * against source text and a small JS model that mirrors DOThemeManager.
 *
 * Run: node Tools/tests/test_theme_integration.js
 */

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const APP = path.join(ROOT, 'Application', 'Dopamine');
const THEME_MANAGER_M = path.join(APP, 'UI', 'Themes', 'DOThemeManager.m');
const THEME_MANAGER_H = path.join(APP, 'UI', 'Themes', 'DOThemeManager.h');
const SETTINGS_M = path.join(APP, 'UI', 'Settings', 'DOSettingsController.m');
const THEME_M = path.join(APP, 'UI', 'Themes', 'DOTheme.m');
const THEMES_PLIST = path.join(APP, 'UI', 'Themes', 'Themes.plist');
const NAV_M = path.join(APP, 'UI', 'DONavigationController.m');
const MAIN_VC_M = path.join(APP, 'UI', 'DOMainViewController.m');
const SNOW_M = path.join(APP, 'UI', 'Themes', 'DOSnowEffectView.m');
const TET_M = path.join(APP, 'UI', 'Themes', 'DOTetEffectView.m');
const ASSETS = path.join(APP, 'Assets.xcassets');

const themeManagerM = fs.readFileSync(THEME_MANAGER_M, 'utf8');
const themeManagerH = fs.readFileSync(THEME_MANAGER_H, 'utf8');
const settingsM = fs.readFileSync(SETTINGS_M, 'utf8');
const themeM = fs.readFileSync(THEME_M, 'utf8');
const themesPlist = fs.readFileSync(THEMES_PLIST, 'utf8');
const navM = fs.readFileSync(NAV_M, 'utf8');
const mainVcM = fs.readFileSync(MAIN_VC_M, 'utf8');
const snowM = fs.readFileSync(SNOW_M, 'utf8');
const tetM = fs.readFileSync(TET_M, 'utf8');

let passed = 0;
let failed = 0;
function check(ok, label) {
    if (ok) passed++;
    else failed++;
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}`);
}

function parseThemes(plist) {
    const themes = [];
    const dictRe = /<dict>([\s\S]*?)<\/dict>/g;
    let match;
    while ((match = dictRe.exec(plist)) !== null) {
        const body = match[1];
        const get = (key) => {
            const re = new RegExp(`<key>${key}</key>\\s*<string>([^<]*)</string>`);
            const m = body.match(re);
            return m ? m[1] : null;
        };
        const key = get('key');
        if (!key) continue;
        themes.push({
            key,
            name: get('name'),
            image: get('image'),
            icon: get('icon'),
        });
    }
    return themes;
}

const themes = parseThemes(themesPlist);
const themeKeys = themes.map((t) => t.key);

function listAssetSets() {
    const names = new Set();
    function walk(dir) {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
            const full = path.join(dir, entry.name);
            if (entry.isDirectory()) {
                if (entry.name.endsWith('.imageset') || entry.name.endsWith('.appiconset')) {
                    names.add(entry.name.replace(/\.(imageset|appiconset)$/, ''));
                }
                walk(full);
            }
        }
    }
    walk(ASSETS);
    return names;
}
const assetNames = listAssetSets();

console.log('Phase 6.1 theme integration tests\n');

// ---------------------------------------------------------------
// 1. Manual / automatic theme preference flow
// ---------------------------------------------------------------
console.log('--- Theme preference flow ---');

check(themeManagerH.includes('extern NSString * const DOAutoThemeSelectionKey;'),
    'DOThemeManager.h declares DOAutoThemeSelectionKey');
check(themeManagerH.includes('- (void)selectThemeKey:(NSString *)key;'),
    'DOThemeManager.h declares selectThemeKey:');
check(themeManagerH.includes('- (NSString *)themeSelectionKey;'),
    'DOThemeManager.h declares themeSelectionKey');
check(themeManagerM.includes('NSString * const DOAutoThemeSelectionKey = @"auto";'),
    'DOThemeManager.m defines auto selection key @"auto"');
check(themeManagerM.includes('DOThemePreferenceKey = @"theme"') &&
      themeManagerM.includes('DOManualThemePreferenceKey = @"manualThemeSelection"'),
    'DOThemeManager.m uses one theme key and one manual-selection key');
check(themeManagerM.includes('if (![self isManualThemeSelection]) {\n        [self updateThemeAutomatically];'),
    'enabledTheme only updates automatically in auto mode');
check(/selectThemeKey[\s\S]*?setManualThemeSelection:NO[\s\S]*?updateThemeAutomatically/.test(themeManagerM),
    'selectThemeKey:@"auto" clears manual mode and updates seasonally');
check(/setPreferenceValue:key forKey:DOThemePreferenceKey[\s\S]*?setManualThemeSelection:YES/.test(themeManagerM),
    'selectThemeKey: stores explicit theme and sets manual mode');
check(settingsM.includes('[DOThemeManager sharedInstance] selectThemeKey:value'),
    'Settings setter delegates to selectThemeKey:');
check(settingsM.includes('[[DOThemeManager sharedInstance] themeSelectionKey]'),
    'Settings getter reads themeSelectionKey');
check(settingsM.includes('@[DOAutoThemeSelectionKey] arrayByAddingObjectsFromArray'),
    'Settings theme list includes Auto first');
check(settingsM.includes('@[DOLocalizedString(@"Theme_Auto")] arrayByAddingObjectsFromArray'),
    'Settings theme names include localized Auto first');
check(settingsM.includes('set:@selector(setThemeSelection:specifier:) get:@selector(readThemeSelection:)'),
    'Theme specifier uses dedicated selection getter and setter');
check(!settingsM.includes('if (_lastKnownTheme != [[DOThemeManager sharedInstance] enabledTheme].key)'),
    'Settings no longer compares theme keys by pointer');

// JS model mirroring DOThemeManager.m
function has(prefs, key) {
    return Object.prototype.hasOwnProperty.call(prefs, key);
}

function modelIsManual(prefs) {
    if (has(prefs, 'manualThemeSelection')) {
        return !!prefs.manualThemeSelection;
    }
    const stored = prefs.theme;
    if (stored) {
        return stored !== 'default' && stored !== 'christmas' && stored !== 'tet';
    }
    return false;
}

function modelAutomaticUpdate(prefs, automaticKey) {
    if (!modelIsManual(prefs)) {
        if (prefs.theme !== automaticKey) {
            prefs.theme = automaticKey;
        }
    }
}

function modelEnabledTheme(prefs, automaticKey, validKeys) {
    modelAutomaticUpdate(prefs, automaticKey);
    return validKeys.includes(prefs.theme) ? prefs.theme : validKeys[0];
}

function modelSelectionKey(prefs) {
    if (!modelIsManual(prefs)) return 'auto';
    return prefs.theme || 'auto';
}

function modelSelectThemeKey(prefs, key, automaticKey, validKeys) {
    if (!key || key === 'auto') {
        prefs.manualThemeSelection = false;
        modelAutomaticUpdate(prefs, automaticKey);
        return;
    }
    if (!validKeys.includes(key)) return;
    prefs.theme = key;
    prefs.manualThemeSelection = true;
}

function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
}

check(themeKeys.includes('default') && themeKeys.includes('christmas') && themeKeys.includes('tet'),
    'Model theme keys include default, christmas and tet');

{
    const prefs = {};
    const enabled = modelEnabledTheme(prefs, 'christmas', themeKeys);
    check(enabled === 'christmas' && prefs.manualThemeSelection !== true &&
          modelSelectionKey(prefs) === 'auto',
        'Fresh install: auto selects seasonal theme and picker shows Auto');
}

{
    const prefs = {};
    modelSelectThemeKey(prefs, 'blue', 'christmas', themeKeys);
    check(prefs.theme === 'blue' && prefs.manualThemeSelection === true &&
          modelSelectionKey(prefs) === 'blue',
        'Manual selection stores theme and manual flag');
    check(modelEnabledTheme(prefs, 'christmas', themeKeys) === 'blue' &&
          prefs.theme === 'blue',
        'Manual blue selection is not overwritten by Christmas');
    check(modelEnabledTheme(prefs, 'default', themeKeys) === 'blue',
        'Manual blue selection is not overwritten by Normal season');
}

for (const manualKey of ['default', 'christmas', 'tet']) {
    const prefs = {};
    modelSelectThemeKey(prefs, manualKey, 'default', themeKeys);
    modelEnabledTheme(prefs, 'default', themeKeys);
    check(prefs.theme === manualKey && prefs.manualThemeSelection === true &&
          modelEnabledTheme(prefs, 'tet', themeKeys) === manualKey,
        `Manual ${manualKey} selection survives automatic updates`);
}

{
    const prefs = {};
    modelSelectThemeKey(prefs, 'blue', 'christmas', themeKeys);
    const restarted = clone(prefs);
    check(modelEnabledTheme(restarted, 'tet', themeKeys) === 'blue' &&
          modelSelectionKey(restarted) === 'blue',
        'Manual selection persists after app restart');
}

{
    const prefs = {};
    modelSelectThemeKey(prefs, 'blue', 'christmas', themeKeys);
    modelSelectThemeKey(prefs, 'auto', 'tet', themeKeys);
    check(prefs.manualThemeSelection === false && prefs.theme === 'tet' &&
          modelSelectionKey(prefs) === 'auto',
        'Selecting Auto resumes seasonal selection');
    const restarted = clone(prefs);
    check(modelEnabledTheme(restarted, 'default', themeKeys) === 'default' &&
          restarted.theme === 'default',
        'Auto selection updates across restarts and seasons');
}

{
    const legacyCustom = { theme: 'blue' };
    check(modelIsManual(legacyCustom) === true &&
          modelEnabledTheme(legacyCustom, 'christmas', themeKeys) === 'blue',
        'Legacy custom theme without manual flag is preserved');
    const legacySeasonal = { theme: 'christmas' };
    check(modelIsManual(legacySeasonal) === false &&
          modelEnabledTheme(legacySeasonal, 'default', themeKeys) === 'default',
        'Legacy seasonal theme without manual flag stays automatic');
    const legacyDefault = { theme: 'default' };
    check(modelIsManual(legacyDefault) === false,
        'Legacy default theme without manual flag stays automatic');
}

{
    const prefs = {};
    modelSelectThemeKey(prefs, 'blue', 'christmas', themeKeys);
    modelSelectThemeKey(prefs, 'doesNotExist', 'christmas', themeKeys);
    check(prefs.theme === 'blue' && prefs.manualThemeSelection === true,
        'Unknown theme key is ignored');
}

// ---------------------------------------------------------------
// 2. Seasonal asset lookup
// ---------------------------------------------------------------
console.log('\n--- Seasonal asset lookup ---');

check(themes.length === 7, `Themes.plist parsed ${themes.length} themes (expected 7)`);
check(themes.every((t) => t.name && t.image), 'Every theme has a name and image');
check(themes.every((t) => assetNames.has(t.image)),
    'Every Themes.plist image matches an asset catalog imageset');
check(themes.every((t) => !t.icon || assetNames.has(t.icon)),
    'Every Themes.plist icon matches an asset catalog appiconset');

const byKey = Object.fromEntries(themes.map((t) => [t.key, t]));
check(byKey.default && byKey.default.image === 'WeloveJB_Normal',
    'default theme uses WeloveJB_Normal');
check(byKey.christmas && byKey.christmas.image === 'WeloveJB_Christmas',
    'christmas theme uses WeloveJB_Christmas');
check(byKey.tet && byKey.tet.image === 'WeloveJB_Tet',
    'tet theme uses WeloveJB_Tet');

check(themeM.includes('- (UIImage *)resolvedImageNamed:(NSString *)name'),
    'DOTheme resolves image names through a helper');
check(themeM.includes('[self resolvedImageNamed:self.imageName]') &&
      !themeM.includes('[UIImage imageNamed:self.imageName]'),
    'DOTheme image getter uses the resolver');
check(themeM.includes('stringByDeletingPathExtension'),
    'DOTheme resolver tolerates legacy file extensions');
check(/generateBootLogo[\s\S]*?if \(!backgroundImage\)[\s\S]*?return nil;/.test(themeM),
    'generateBootLogo guards a missing background image');
check(/if \(overlayImage\) \{[\s\S]*?drawInRect:/.test(themeM),
    'generateBootLogo guards a missing overlay image');
check(navM.includes('self.backgroundImageView.image = [theme image];'),
    'Navigation background loads the resolved theme image');

// Fixed literal image names used in app code must exist in the asset catalog.
const imageLiteralRe = /\[UIImage imageNamed:@"([^"]+)"\]/g;
const appSourceFiles = [];
(function collect(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) collect(full);
        else if (/\.(m|h)$/.test(entry.name)) appSourceFiles.push(full);
    }
})(APP);
const missingLiterals = [];
for (const file of appSourceFiles) {
    const text = fs.readFileSync(file, 'utf8');
    let m;
    while ((m = imageLiteralRe.exec(text)) !== null) {
        if (!assetNames.has(m[1])) {
            missingLiterals.push(`${path.relative(ROOT, file)}: ${m[1]}`);
        }
    }
}
check(missingLiterals.length === 0,
    `Fixed UIImage imageNamed literals resolve in asset catalog${missingLiterals.length ? ' -> ' + missingLiterals.join(', ') : ''}`);

// ---------------------------------------------------------------
// 3. Seasonal effect lifecycle
// ---------------------------------------------------------------
console.log('\n--- Seasonal effect lifecycle ---');

check(mainVcM.includes('@property(nonatomic, strong) DOSnowEffectView *snowEffectView;') &&
      mainVcM.includes('@property(nonatomic, strong) DOTetEffectView *tetEffectView;'),
    'DOMainViewController stores both effect views');
check(mainVcM.includes('[self updateThemeEffects];') &&
      !mainVcM.includes('setupThemeEffects'),
    'DOMainViewController uses updateThemeEffects');
check(mainVcM.includes('[NSThread isMainThread]') &&
      mainVcM.includes('dispatch_async(dispatch_get_main_queue()'),
    'updateThemeEffects moves UI work to the main thread');
check(/wantsSnow && !self\.snowEffectView[\s\S]*?startSnowing/.test(mainVcM),
    'Snow view is created once and started only for christmas');
check(/wantsTet && !self\.tetEffectView[\s\S]*?startEffect/.test(mainVcM),
    'Tet view is created once and started only for tet');
check(/if \(!wantsSnow\) \{\s*\[self removeSnowEffectView\];/.test(mainVcM) &&
      /if \(!wantsTet\) \{\s*\[self removeTetEffectView\];/.test(mainVcM),
    'Inactive effects are stopped and removed on theme change');
check(mainVcM.includes('snowView.userInteractionEnabled = NO;') &&
      mainVcM.includes('tetView.userInteractionEnabled = NO;'),
    'Effect overlays are non-interactive');
check(mainVcM.includes('stopSnowing') && mainVcM.includes('removeFromSuperview') &&
      mainVcM.includes('stopEffect'),
    'Effect removal stops animations and removes the view');
check(/viewWillAppear[\s\S]*?\[self updateThemeEffects\];/.test(mainVcM),
    'Theme effects refresh in viewWillAppear');
check(/dealloc \{[\s\S]*?stopSnowing[\s\S]*?stopEffect/.test(mainVcM),
    'dealloc stops both effect animations');
check(snowM.includes('snowEmitter.birthRate = 0.0;') &&
      /startSnowing \{[\s\S]*?birthRate = 1\.0;/.test(snowM) &&
      /stopSnowing \{[\s\S]*?birthRate = 0.0/.test(snowM) &&
      snowM.includes('self.userInteractionEnabled = NO;'),
    'Snow effect starts stopped, toggles birth rate, and is non-interactive');
check(tetM.includes('petalEmitter.birthRate = 0.0;') &&
      /startEffect \{[\s\S]*?birthRate = 1.0/.test(tetM) &&
      /stopEffect \{[\s\S]*?birthRate = 0.0/.test(tetM) &&
      tetM.includes('self.userInteractionEnabled = NO;'),
    'Tet effect starts stopped, toggles birth rate, and is non-interactive');

console.log(`\nSummary: ${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
