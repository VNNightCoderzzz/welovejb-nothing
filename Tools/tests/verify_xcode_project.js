/*
 * Verifies that the Phase 1-6 Objective-C files are integrated into the
 * Dopamine target in Application/Dopamine.xcodeproj/project.pbxproj.
 *
 * Run: node Tools/tests/verify_xcode_project.js
 */

'use strict';

const fs = require('fs');
const path = require('path');

const PBXPROJ = path.join(__dirname, '..', '..', 'Application', 'Dopamine.xcodeproj', 'project.pbxproj');
const source = fs.readFileSync(PBXPROJ, 'utf8');

function section(beginMarker, endMarker) {
    const start = source.indexOf(beginMarker);
    const end = source.indexOf(endMarker, start);
    if (start < 0 || end < 0) throw new Error(`Section not found: ${beginMarker}`);
    return source.slice(start, end);
}

const buildFileSection = section('/* Begin PBXBuildFile section */', '/* End PBXBuildFile section */');
const fileRefSection = section('/* Begin PBXFileReference section */', '/* End PBXFileReference section */');
const groupSection = section('/* Begin PBXGroup section */', '/* End PBXGroup section */');
const sourcesSection = section('/* Begin PBXSourcesBuildPhase section */', '/* End PBXSourcesBuildPhase section */');

const UI_GROUP_START = groupSection.indexOf('042479672B66916B0082581B /* UI */ = {');
const UI_GROUP = groupSection.slice(UI_GROUP_START, groupSection.indexOf('};', UI_GROUP_START));
const THEMES_GROUP_START = groupSection.indexOf('04DD0B412B7CBE100055DE4F /* Themes */ = {');
const THEMES_GROUP = groupSection.slice(THEMES_GROUP_START, groupSection.indexOf('};', THEMES_GROUP_START));

const DOPAMINE_SOURCES_START = sourcesSection.indexOf('8C7198112ABF0E82003C6658 /* Sources */ = {');
const DOPAMINE_SOURCES = sourcesSection.slice(DOPAMINE_SOURCES_START, sourcesSection.indexOf('};', DOPAMINE_SOURCES_START));

// Phase 1-6 Objective-C files created or updated in the redesign.
const FILES = [
    { name: 'DODesignSystem.h', group: 'UI' },
    { name: 'DODesignSystem.m', group: 'UI' },
    { name: 'DOLiquidGlassView.h', group: 'UI' },
    { name: 'DOLiquidGlassView.m', group: 'UI' },
    { name: 'DOSnowEffectView.h', group: 'Themes' },
    { name: 'DOSnowEffectView.m', group: 'Themes' },
    { name: 'DOTetEffectView.h', group: 'Themes' },
    { name: 'DOTetEffectView.m', group: 'Themes' },
    { name: 'DOThemeManager.h', group: 'Themes' },
    { name: 'DOThemeManager.m', group: 'Themes' },
    { name: 'TetChecker.h', group: 'Themes' },
    { name: 'TetChecker.m', group: 'Themes' },
];

let failed = 0;
function check(ok, label) {
    if (!ok) failed++;
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}`);
}

console.log('Phase 1-6 Xcode project integration audit (Dopamine target)\n');

for (const f of FILES) {
    const isSource = f.name.endsWith('.m');
    const refRe = new RegExp(`([0-9A-F]{24}) /\\* ${f.name.replace('.', '\\.')} \\*/ = \\{isa = PBXFileReference;`);
    const refMatch = fileRefSection.match(refRe);
    check(!!refMatch, `${f.name}: PBXFileReference exists`);
    const refId = refMatch ? refMatch[1] : null;

    const group = f.group === 'UI' ? UI_GROUP : THEMES_GROUP;
    check(refId && group.includes(`${refId} /* ${f.name} */`), `${f.name}: in ${f.group} PBXGroup`);

    if (isSource) {
        const buildRe = new RegExp(`([0-9A-F]{24}) /\\* ${f.name.replace('.', '\\.')} in Sources \\*/ = \\{isa = PBXBuildFile; fileRef = ([0-9A-F]{24})`);
        const buildMatch = buildFileSection.match(buildRe);
        check(!!buildMatch && buildMatch[2] === refId, `${f.name}: PBXBuildFile links to file reference`);
        const buildId = buildMatch ? buildMatch[1] : null;
        const occurrences = (DOPAMINE_SOURCES.match(new RegExp(`${f.name.replace('.', '\\.')} in Sources`, 'g')) || []).length;
        check(!!buildId && DOPAMINE_SOURCES.includes(`${buildId} /* ${f.name} in Sources */`),
            `${f.name}: in Dopamine Sources build phase`);
        check(occurrences === 1, `${f.name}: exactly one Sources entry (found ${occurrences})`);
    } else {
        const buildCount = (buildFileSection.match(new RegExp(`/\\* ${f.name.replace('.', '\\.')} in Sources \\*/`, 'g')) || []).length;
        check(buildCount === 0, `${f.name}: header has no Sources build entry`);
    }
}

// Ensure the target is the app target and uses traditional groups for these files.
const dopamineTarget = source.slice(source.indexOf('8C7198142ABF0E82003C6658 /* Dopamine */ = {'));
check(dopamineTarget.startsWith('8C7198142ABF0E82003C6658 /* Dopamine */ = {') &&
      dopamineTarget.includes('8C7198112ABF0E82003C6658 /* Sources */'),
    'Dopamine target uses Sources phase 8C7198112ABF0E82003C6658');
check(!/DODesignSystem|DOLiquidGlassView|DOSnowEffectView|DOTetEffectView/.test(
    source.slice(source.indexOf('/* Begin PBXFileSystemSynchronizedRootGroup section */'),
                 source.indexOf('/* End PBXFileSystemSynchronizedRootGroup section */'))),
    'Phase 1-6 UI files are not in a synchronized filesystem group');

// Check IDs are not duplicated in the Sources phase.
const sourcesInPhase = DOPAMINE_SOURCES.match(/[0-9A-F]{24} \/\* .* in Sources \*\//g) || [];
const sourceDupes = sourcesInPhase.filter((v, i, a) => a.indexOf(v) !== i);
check(sourceDupes.length === 0, `No duplicate Sources entries (found ${sourceDupes.length})`);

console.log(`\nSummary: ${failed === 0 ? 'all checks passed' : failed + ' check(s) failed'}`);
process.exit(failed === 0 ? 0 : 1);
