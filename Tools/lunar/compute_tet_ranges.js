/*
 * Compute the required Tet theme ranges (lunar 25/12 through lunar 5/1)
 * for the supported Gregorian years (2023-2030), in Asia/Ho_Chi_Minh (UTC+7).
 *
 * Usage: node Tools/lunar/compute_tet_ranges.js
 */

'use strict';

const { convertSolar2Lunar, convertLunar2Solar } = require('./amlich');

const TZ = 7; // Asia/Ho_Chi_Minh (UTC+7, no DST)

function pad(n) {
    return String(n).padStart(2, '0');
}

function fmt(d) {
    return `${d.year}-${pad(d.month)}-${pad(d.day)}`;
}

function addDays(d, days) {
    // Civil-date addition via Julian Day Number through the lunar module helpers.
    const { jdFromDate, jdToDate } = require('./amlich');
    return jdToDate(jdFromDate(d.day, d.month, d.year) + days);
}

// Gregorian year of the Tet period.
for (let year = 2023; year <= 2030; year++) {
    // Find Lunar New Year (lunar 1/1 of lunar year == year).
    // Scan January-February of the Gregorian year for lunar day 1, month 1.
    let tet = null;
    for (let m = 1; m <= 2 && !tet; m++) {
        for (let d = 1; d <= 29 && !tet; d++) {
            const l = convertSolar2Lunar(d, m, year, TZ);
            if (l.lunarDay === 1 && l.lunarMonth === 1 && l.lunarYear === year) {
                tet = { year, month: m, day: d };
            }
        }
    }
    if (!tet) {
        throw new Error(`No Tet date found for ${year}`);
    }

    // Lunar day 5 of month 1 = Tet + 4 days.
    const end = addDays(tet, 4);

    // Lunar day 25 of month 12 of the previous lunar year.
    // Day 1 of month 12 is either 5 or 6 days before Tet.
    let start = null;
    for (let back = 5; back <= 6; back++) {
        const c = addDays(tet, -back);
        const l = convertSolar2Lunar(c.day, c.month, c.year, TZ);
        if (l.lunarDay === 25 && l.lunarMonth === 12) {
            start = c;
            break;
        }
    }
    if (!start) {
        throw new Error(`No lunar 25/12 found for Tet ${year}`);
    }

    // Cross-check with the inverse conversion.
    const startL = convertSolar2Lunar(start.day, start.month, start.year, TZ);
    const endL = convertSolar2Lunar(end.day, end.month, end.year, TZ);
    const startInv = convertLunar2Solar(25, 12, startL.lunarYear, false, TZ);
    const endInv = convertLunar2Solar(5, 1, endL.lunarYear, false, TZ);
    if (fmt(startInv) !== fmt(start) || fmt(endInv) !== fmt(end)) {
        throw new Error(`Inverse conversion mismatch for ${year}`);
    }

    console.log(
        `${year}: ${fmt(start)} (lunar ${startL.lunarDay}/${startL.lunarMonth}/${startL.lunarYear})` +
        ` -> ${fmt(end)} (lunar ${endL.lunarDay}/${endL.lunarMonth}/${endL.lunarYear})` +
        `  [Tet ${fmt(tet)}]`
    );
}
