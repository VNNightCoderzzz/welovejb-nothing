/*
 * Static check for the WeLoveJB frontend branding rename.
 *
 * Run: node Tools/tests/verify_branding.js
 */

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const APP = path.join(ROOT, 'Application', 'Dopamine');
const PBXPROJ = path.join(ROOT, 'Application', 'Dopamine.xcodeproj', 'project.pbxproj');

let passed = 0;
let failed = 0;
function check(ok, label) {
    if (ok) passed++;
    else failed++;
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}`);
}

console.log('WeLoveJB frontend branding check\n');

const pbxproj = fs.readFileSync(PBXPROJ, 'utf8');
const displayNameCount = (pbxproj.match(/INFOPLIST_KEY_CFBundleDisplayName = WeLoveJB;/g) || []).length;
check(displayNameCount === 2, `App target Debug and Release set display name WeLoveJB (found ${displayNameCount})`);
check(!/INFOPLIST_KEY_NSPhotoLibraryUsageDescription = "Dopamine/.test(pbxproj),
    'Photo library permission text uses WeLoveJB');
check(pbxproj.includes('PRODUCT_BUNDLE_IDENTIFIER = com.opa334.Dopamine;'),
    'Bundle identifier preserved');
check(pbxproj.includes('PRODUCT_NAME = "$(TARGET_NAME)";'),
    'Internal product name preserved');

const mainVc = fs.readFileSync(path.join(APP, 'UI', 'DOMainViewController.m'), 'utf8');
check(!mainVc.includes('[UIImage imageNamed:@"Dopamine"]'),
    'Header no longer uses the Dopamine wordmark asset');
check(mainVc.includes('NSString *text = @"WeLoveJB";'),
    'Header renders the WeLoveJB wordmark');

const creditsVc = fs.readFileSync(path.join(APP, 'UI', 'Settings', 'DOCreditsViewController.m'), 'utf8');
check(creditsVc.includes('@"WeLoveJB %@ - %@"'),
    'Credits header uses WeLoveJB');
const creditsPlist = fs.readFileSync(path.join(APP, 'UI', 'Settings', 'Credits.plist'), 'utf8');
check(creditsPlist.includes('<string>WeLoveJB Settings</string>'),
    'Credits plist title uses WeLoveJB');
const licenseVc = fs.readFileSync(path.join(APP, 'UI', 'Settings', 'DOLicenseViewController.m'), 'utf8');
check(licenseVc.includes('@"name": @"WeLoveJB"'),
    'License tab label uses WeLoveJB');

const stringsDir = APP;
const stringsFiles = fs.readdirSync(stringsDir)
    .filter((name) => name.endsWith('.lproj'))
    .map((name) => path.join(stringsDir, name, 'Localizable.strings'))
    .filter((file) => fs.existsSync(file));

const activeDopamineValues = [];
let totalStrings = 0;
for (const file of stringsFiles) {
    const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const m = line.match(/^\s*"([^"]+)"\s*=\s*"(.*)";\s*$/);
        if (!m) continue;
        totalStrings++;
        if (m[2].includes('Dopamine')) {
            activeDopamineValues.push(`${path.relative(ROOT, file)}:${i + 1} (${m[1]})`);
        }
    }
}
check(activeDopamineValues.length === 0,
    `No active Localizable.strings values contain Dopamine (${stringsFiles.length} files, ${totalStrings} entries)` +
    (activeDopamineValues.length ? '\n  ' + activeDopamineValues.join('\n  ') : ''));

const en = fs.readFileSync(path.join(APP, 'en.lproj', 'Localizable.strings'), 'utf8');
const vi = fs.readFileSync(path.join(APP, 'vi.lproj', 'Localizable.strings'), 'utf8');
check(en.includes('"Theme_Auto" = "Auto (Seasonal)";'), 'English Auto theme label exists');
check(vi.includes('"Theme_Auto" = "Tự động (Theo mùa)";'), 'Vietnamese Auto theme label exists');

// Internal identifiers that must not be renamed.
const prefManager = fs.readFileSync(path.join(APP, 'Jailbreak', 'DOPreferenceManager.m'), 'utf8');
check(prefManager.includes('com.opa334.Dopamine.plist'),
    'Preference domain path preserved');
const theme = fs.readFileSync(path.join(APP, 'UI', 'Themes', 'DOTheme.m'), 'utf8');
check(theme.includes('imageNamed:@"DopamineLogo"'),
    'Internal boot-logo asset name preserved');

console.log(`\nSummary: ${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
