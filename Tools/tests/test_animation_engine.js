/*
 * Static checks for Phase 8: Animation engine.
 *
 * Objective-C cannot run on this Windows host, so this test checks source
 * structure, tokens from PHASE_2_DESIGN_SYSTEM.md and caller wiring.
 *
 * Run: node Tools/tests/test_animation_engine.js
 */

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const UI = path.join(ROOT, 'Application', 'Dopamine', 'UI');

const read = (...p) => fs.readFileSync(path.join(UI, ...p), 'utf8');
const designH = read('DODesignSystem.h');
const designM = read('DODesignSystem.m');
const actionButtonM = read('ActionMenu', 'DOActionMenuButton.m');
const actionViewM = read('ActionMenu', 'DOActionMenuView.m');
const jailbreakM = read('DOJailbreakButton.m');
const mainVc = read('DOMainViewController.m');
const pushM = read('Transition', 'DOModalTransitionPush.m');
const scaleM = read('Transition', 'DOModalTransitionScale.m');

let passed = 0;
let failed = 0;
function check(ok, label) {
    if (ok) passed++;
    else failed++;
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}`);
}

console.log('Phase 8 animation engine tests\n');

// ---------------------------------------------------------------
// 1. Tokens and helpers
// ---------------------------------------------------------------
console.log('--- Tokens and helpers ---');

for (const method of [
    'springDamping',
    'springVelocity',
    'pressScale',
    'springDuration',
    'quickDuration',
]) {
    check(new RegExp(`^\\+ \\((?:CGFloat|NSTimeInterval)\\)${method};`, 'm').test(designH),
        `DODesignSystem declares ${method}`);
}

check(/\+ \(CGFloat\)springDamping \{ return 0\.8; \}/.test(designM),
    'Spring damping matches PHASE_2 (0.8)');
check(/\+ \(CGFloat\)springVelocity \{ return 0\.5; \}/.test(designM),
    'Spring velocity matches PHASE_2 (0.5)');
check(/\+ \(CGFloat\)pressScale \{ return 0\.96; \}/.test(designM),
    'Press scale matches PHASE_2 (0.96)');

check(designH.includes('+ (void)animateWithSpring:(void (^)(void))animations;') &&
      designH.includes('+ (void)animateWithSpring:(void (^)(void))animations completion:(nullable void (^)(BOOL finished))completion;') &&
      designH.includes('+ (void)animateWithSpringDuration:(NSTimeInterval)duration animations:(void (^)(void))animations completion:(nullable void (^)(BOOL finished))completion;') &&
      designH.includes('+ (void)setView:(UIView *)view pressed:(BOOL)pressed;'),
    'DODesignSystem exposes spring and press helpers');

check(designM.includes('usingSpringWithDamping:[self springDamping]') &&
      designM.includes('initialSpringVelocity:[self springVelocity]') &&
      designM.includes('options:UIViewAnimationOptionCurveEaseInOut'),
    'Spring helper uses the design-system damping, velocity and easing');
check(/if \(!animations\) \{[\s\S]*?completion\(YES\);[\s\S]*?return;/.test(designM),
    'Spring helper guards a nil animation block');
check(/setView:\(UIView \*\)view pressed:\(BOOL\)pressed \{[\s\S]*?if \(!view\)[\s\S]*?CGAffineTransformMakeScale\(scale, scale\)[\s\S]*?view\.transform = transform;/.test(designM),
    'Press helper scales the view and ignores a nil view');

// ---------------------------------------------------------------
// 2. Press feedback
// ---------------------------------------------------------------
console.log('\n--- Press feedback ---');

check(actionButtonM.includes('#import "DODesignSystem.h"'),
    'Action menu button imports the design system');
check(actionButtonM.includes('action:@selector(buttonTouchDown) forControlEvents:UIControlEventTouchDown]') &&
      actionButtonM.includes('UIControlEventTouchUpInside | UIControlEventTouchUpOutside | UIControlEventTouchCancel | UIControlEventTouchDragExit]'),
    'Buttons start press feedback on touch down and release on all touch-end events');
check(/buttonTouchDown[\s\S]*?\[DODesignSystem setView:self pressed:YES\];/.test(actionButtonM) &&
      /buttonTouchUp[\s\S]*?\[DODesignSystem setView:self pressed:NO\];/.test(actionButtonM),
    'Touch handlers toggle the pressed state');

// ---------------------------------------------------------------
// 3. Caller wiring
// ---------------------------------------------------------------
console.log('\n--- Caller wiring ---');

const files = [
    ['DOJailbreakButton.m', jailbreakM],
    ['DOMainViewController.m', mainVc],
    ['DOActionMenuView.m', actionViewM],
    ['DOModalTransitionPush.m', pushM],
    ['DOModalTransitionScale.m', scaleM],
];
for (const [name, src] of files) {
    check(src.includes('#import "DODesignSystem.h"') &&
          /animateWithSpring(?:Duration:[\d.]+)? animations:\^\{/.test(src),
        `${name} uses the shared spring helper`);
    check(!/usingSpringWithDamping:/.test(src),
        `${name} has no old inline spring call left`);
}
check(mainVc.includes('animateWithSpringDuration:0.75 animations:^{') &&
      mainVc.includes('animateWithSpring:^{\n        [self.updateButton setTransform:CGAffineTransformIdentity];'),
    'Main screen expand, update button and fade use the shared spring');
check(/animateWithSpringDuration:0\.6 animations:\^\{[\s\S]*?completeTransition:/.test(pushM) &&
      /animateWithSpringDuration:0\.6 animations:\^\{[\s\S]*?completeTransition:/.test(scaleM),
    'Modal transitions keep their durations and completion handling');

console.log(`\nSummary: ${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
