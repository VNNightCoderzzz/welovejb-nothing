/*
 * Tests for TetChecker.m and the automatic seasonal theme rule.
 *
 * This host is Windows, so Objective-C/Foundation cannot be compiled here.
 * This test:
 *   1. Parses the actual TetRanges table from TetChecker.m.
 *   2. Verifies every boundary against the verified Vietnamese lunar algorithm
 *      (Asia/Ho_Chi_Minh, UTC+7) and the expected date table.
 *   3. Mirrors TetChecker's calendar-day comparison (inclusive on both ends).
 *   4. Mirrors DOThemeManager's automatic theme selection, including
 *      Christmas priority.
 *
 * Run: node Tools/tests/test_tet_checker.js
 */

'use strict';

const fs = require('fs');
const path = require('path');
const { convertSolar2Lunar, jdFromDate, jdToDate } = require('../lunar/amlich');

const TZ = 7; // Asia/Ho_Chi_Minh (UTC+7, no DST)
const TET_CHECKER_PATH = path.join(__dirname, '..', '..', 'Application', 'Dopamine', 'UI', 'Themes', 'TetChecker.m');

// Individually verified against Vietnamese lunar calendar sources (UTC+7).
// 2024-2028: lichamviet.com day pages; 2023: thientue.vn / hocluat.vn / xemlicham.com;
// 2029-2030: thientue.vn (25 Tet, 5 Tet 2029), xemamlich.uhm.vn / agereckoner.com (Tet 2030).
const EXPECTED = [
    { year: 2023, startMonth: 1, startDay: 16, endMonth: 1, endDay: 26 },
    { year: 2024, startMonth: 2, startDay: 4,  endMonth: 2, endDay: 14 },
    { year: 2025, startMonth: 1, startDay: 24, endMonth: 2, endDay: 2  },
    { year: 2026, startMonth: 2, startDay: 12, endMonth: 2, endDay: 21 },
    { year: 2027, startMonth: 2, startDay: 1,  endMonth: 2, endDay: 10 },
    { year: 2028, startMonth: 1, startDay: 21, endMonth: 1, endDay: 30 },
    { year: 2029, startMonth: 2, startDay: 8,  endMonth: 2, endDay: 17 },
    { year: 2030, startMonth: 1, startDay: 28, endMonth: 2, endDay: 6  },
];

let passed = 0;
let failed = 0;

function check(condition, label) {
    if (condition) {
        passed++;
        console.log(`PASS  ${label}`);
    } else {
        failed++;
        console.log(`FAIL  ${label}`);
    }
}

function pad(n) {
    return String(n).padStart(2, '0');
}

function fmt(d) {
    return `${d.year}-${pad(d.month)}-${pad(d.day)}`;
}

function addDays(d, days) {
    return jdToDate(jdFromDate(d.day, d.month, d.year) + days);
}

// Create a JS Date that represents the given Asia/Ho_Chi_Minh local time.
function vnDate(y, m, d, hh = 0, mm = 0, ss = 0) {
    return new Date(Date.UTC(y, m - 1, d, hh - TZ, mm, ss));
}

// Calendar day in Asia/Ho_Chi_Minh, mirroring NSCalendar with that time zone.
function vnCalendarDay(date) {
    const shifted = new Date(date.getTime() + TZ * 60 * 60 * 1000);
    return {
        year: shifted.getUTCFullYear(),
        month: shifted.getUTCMonth() + 1,
        day: shifted.getUTCDate(),
    };
}

function dayKey(date) {
    const d = vnCalendarDay(date);
    return d.year * 10000 + d.month * 100 + d.day;
}

function parseTetRangesFromSource() {
    const source = fs.readFileSync(TET_CHECKER_PATH, 'utf8');
    const start = source.indexOf('static const TetRange TetRanges[]');
    if (start < 0) {
        throw new Error('TetRanges table not found in TetChecker.m');
    }
    const end = source.indexOf('};', start);
    const block = source.slice(start, end);
    const re = /\{\s*(\d{4})\s*,\s*(\d{1,2})\s*,\s*(\d{1,2})\s*,\s*(\d{1,2})\s*,\s*(\d{1,2})\s*\}/g;
    const ranges = [];
    let m;
    while ((m = re.exec(block)) !== null) {
        ranges.push({
            year: Number(m[1]),
            startMonth: Number(m[2]),
            startDay: Number(m[3]),
            endMonth: Number(m[4]),
            endDay: Number(m[5]),
        });
    }
    return ranges;
}

// Mirror of +[TetChecker dateIsInTet:] after the fix:
// convert the NSDate to its calendar day in Asia/Ho_Chi_Minh, then compare
// inclusive YYYYMMDD keys.
function mirrorDateIsInTet(date, ranges) {
    const key = dayKey(date);
    const year = vnCalendarDay(date).year;
    for (const r of ranges) {
        if (r.year !== year) continue;
        const startKey = r.year * 10000 + r.startMonth * 100 + r.startDay;
        const endKey = r.year * 10000 + r.endMonth * 100 + r.endDay;
        if (key >= startKey && key <= endKey) return true;
    }
    return false;
}

// Mirror of +[DOThemeManager automaticThemeKeyForDate:].
function mirrorScheduledThemeKey(date, isInTet) {
    const d = vnCalendarDay(date);
    if (d.month === 12 && d.day >= 15) {
        return 'christmas';
    }
    if (isInTet) {
        return 'tet';
    }
    return 'default';
}

function gDateFrom(y, m, d) {
    return { year: y, month: m, day: d };
}

function lunarOf(y, m, d) {
    return convertSolar2Lunar(d, m, y, TZ);
}

function main() {
    console.log('Open: ' + TET_CHECKER_PATH);
    console.log('Timezone: Asia/Ho_Chi_Minh (UTC+7)\n');

    const ranges = parseTetRangesFromSource();

    console.log('== Date table from TetChecker.m ==');
    check(ranges.length === EXPECTED.length,
        `table has ${EXPECTED.length} supported years (found ${ranges.length})`);
    for (let i = 0; i < EXPECTED.length; i++) {
        const e = EXPECTED[i];
        const a = ranges[i] || {};
        check(a.year === e.year && a.startMonth === e.startMonth && a.startDay === e.startDay &&
              a.endMonth === e.endMonth && a.endDay === e.endDay,
            `table[${e.year}] = ${fmt({ year: e.year, month: e.startMonth, day: e.startDay })}..${fmt({ year: e.year, month: e.endMonth, day: e.endDay })}`);
    }
    console.log('');

    console.log('== Boundary verification (algorithm + inclusive checks) ==');
    for (const r of EXPECTED) {
        const start = gDateFrom(r.year, r.startMonth, r.startDay);
        const end = gDateFrom(r.year, r.endMonth, r.endDay);
        const dayBefore = addDays(start, -1);
        const dayAfter = addDays(end, 1);

        const startL = lunarOf(start.year, start.month, start.day);
        const endL = lunarOf(end.year, end.month, end.day);
        const beforeL = lunarOf(dayBefore.year, dayBefore.month, dayBefore.day);
        const afterL = lunarOf(dayAfter.year, dayAfter.month, dayAfter.day);

        check(startL.lunarDay === 25 && startL.lunarMonth === 12,
            `[${r.year}] start ${fmt(start)} is lunar 25/12 (got ${startL.lunarDay}/${startL.lunarMonth})`);
        check(endL.lunarDay === 5 && endL.lunarMonth === 1,
            `[${r.year}] end ${fmt(end)} is lunar 5/1 (got ${endL.lunarDay}/${endL.lunarMonth})`);
        check(beforeL.lunarDay === 24 && beforeL.lunarMonth === 12,
            `[${r.year}] day before ${fmt(dayBefore)} is lunar 24/12 (got ${beforeL.lunarDay}/${beforeL.lunarMonth})`);
        check(afterL.lunarDay === 6 && afterL.lunarMonth === 1,
            `[${r.year}] day after ${fmt(dayAfter)} is lunar 6/1 (got ${afterL.lunarDay}/${afterL.lunarMonth})`);

        // Inclusive boundaries at the first and last second of the Vietnam day.
        const startFirst = vnDate(start.year, start.month, start.day, 0, 0, 0);
        const startLast = vnDate(start.year, start.month, start.day, 23, 59, 59);
        const endFirst = vnDate(end.year, end.month, end.day, 0, 0, 0);
        const endLast = vnDate(end.year, end.month, end.day, 23, 59, 59);

        check(mirrorDateIsInTet(startFirst, ranges), `[${r.year}] ${fmt(start)} 00:00:00 VN -> Tet`);
        check(mirrorDateIsInTet(startLast, ranges), `[${r.year}] ${fmt(start)} 23:59:59 VN -> Tet`);
        check(mirrorDateIsInTet(endFirst, ranges), `[${r.year}] ${fmt(end)} 00:00:00 VN -> Tet`);
        check(mirrorDateIsInTet(endLast, ranges), `[${r.year}] ${fmt(end)} 23:59:59 VN -> Tet`);
        check(!mirrorDateIsInTet(vnDate(dayBefore.year, dayBefore.month, dayBefore.day, 23, 59, 59), ranges),
            `[${r.year}] ${fmt(dayBefore)} (lunar 24/12) -> Normal`);
        check(!mirrorDateIsInTet(vnDate(dayAfter.year, dayAfter.month, dayAfter.day, 0, 0, 0), ranges),
            `[${r.year}] ${fmt(dayAfter)} (lunar 6/1) -> Normal`);

        // Lunar December 30 exists only when month 12 has 30 days.
        const candidate30 = addDays(start, 5); // 25 + 5 = 30 if it exists
        const candL = lunarOf(candidate30.year, candidate30.month, candidate30.day);
        if (candL.lunarDay === 30 && candL.lunarMonth === 12) {
            check(mirrorDateIsInTet(vnDate(candidate30.year, candidate30.month, candidate30.day, 12, 0, 0), ranges),
                `[${r.year}] lunar 30/12 (${fmt(candidate30)}) -> Tet`);
        } else {
            const lastDay = addDays(start, 4); // 25 + 4 = 29 when month 12 has 29 days
            const lastL = lunarOf(lastDay.year, lastDay.month, lastDay.day);
            check(lastL.lunarDay === 29 && lastL.lunarMonth === 12 &&
                  mirrorDateIsInTet(vnDate(lastDay.year, lastDay.month, lastDay.day, 12, 0, 0), ranges),
                `[${r.year}] lunar month 12 has 29 days (no day 30); lunar 29/12 (${fmt(lastDay)}) -> Tet`);
        }
    }
    console.log('');

    console.log('== Required cases, year 2026 ==');
    // 2026: lunar 25/12/2025 = 2026-02-12, Tet 2026-02-17, lunar 5/1/2026 = 2026-02-21.
    // Month 12 of 2025 is thieu (29 days), so there is no lunar 30/12 in 2026.
    const cases2026 = [
        { date: vnDate(2026, 2, 11, 12), lunar: '24/12/2025', expectedTet: false, label: 'Lunar Dec 24 -> Normal' },
        { date: vnDate(2026, 2, 12, 12), lunar: '25/12/2025', expectedTet: true,  label: 'Lunar Dec 25 -> Tet' },
        { date: vnDate(2026, 2, 16, 12), lunar: '29/12/2025', expectedTet: true,  label: 'Lunar Dec 29 (last day, no Dec 30) -> Tet' },
        { date: vnDate(2026, 2, 17, 12), lunar: '1/1/2026',   expectedTet: true,  label: 'Lunar Jan 1 -> Tet' },
        { date: vnDate(2026, 2, 21, 12), lunar: '5/1/2026',   expectedTet: true,  label: 'Lunar Jan 5 -> Tet' },
        { date: vnDate(2026, 2, 22, 12), lunar: '6/1/2026',   expectedTet: false, label: 'Lunar Jan 6 -> Normal' },
    ];
    for (const c of cases2026) {
        const l = lunarOf(...(() => {
            const d = vnCalendarDay(c.date);
            return [d.year, d.month, d.day];
        })());
        const actualTet = mirrorDateIsInTet(c.date, ranges);
        check(actualTet === c.expectedTet && `${l.lunarDay}/${l.lunarMonth}/${l.lunarYear}` === c.lunar,
            `2026 ${fmt(vnCalendarDay(c.date))} (lunar ${c.lunar}) ${c.label}`);
    }
    console.log('');

    console.log('== Christmas priority ==');
    const christmasCases = [
        { date: vnDate(2026, 12, 14, 12), expected: 'default',   isInTet: false, label: 'Dec 14 -> Normal' },
        { date: vnDate(2026, 12, 15, 0),  expected: 'christmas', isInTet: false, label: 'Dec 15 00:00 VN -> Christmas' },
        { date: vnDate(2026, 12, 25, 12), expected: 'christmas', isInTet: false, label: 'Dec 25 -> Christmas' },
        { date: vnDate(2026, 12, 31, 23, 59, 59), expected: 'christmas', isInTet: false, label: 'Dec 31 23:59:59 VN -> Christmas' },
        { date: vnDate(2027, 1, 1, 0),    expected: 'default',   isInTet: false, label: 'Jan 1 (not Tet yet) -> Normal' },
        { date: vnDate(2026, 2, 17, 12),  expected: 'tet',       isInTet: true,  label: 'Tet day -> Tet' },
        // Forced overlap check: if a date were both in Tet and Dec 15-31,
        // the Christmas branch must win because it is checked first.
        { date: vnDate(2026, 12, 25, 12), expected: 'christmas', isInTet: true, label: 'Overlap (Tet + Dec 25) -> Christmas priority' },
        { date: vnDate(2026, 12, 31, 12), expected: 'christmas', isInTet: true, label: 'Overlap (Tet + Dec 31) -> Christmas priority' },
    ];
    for (const c of christmasCases) {
        const actual = mirrorScheduledThemeKey(c.date, c.isInTet);
        check(actual === c.expected, `${c.label} (got ${actual})`);
    }
    // Across all supported years, the real Tet period never overlaps Christmas.
    let overlap = false;
    for (const r of EXPECTED) {
        for (let d = jdFromDate(r.startDay, r.startMonth, r.year); d <= jdFromDate(r.endDay, r.endMonth, r.year); d++) {
            const g = jdToDate(d);
            if (g.month === 12 && g.day >= 15) overlap = true;
        }
    }
    check(!overlap, 'No real Tet date overlaps Dec 15-31 in supported years');
    console.log('');

    console.log(`Summary: ${passed} passed, ${failed} failed`);
    process.exit(failed === 0 ? 0 : 1);
}

main();
