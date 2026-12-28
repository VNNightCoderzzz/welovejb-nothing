//
//  TetChecker.m
//  Dopamine
//
//  Created by opencode on 12/27/2026.
//

#import "TetChecker.h"

typedef struct {
    int year;       // Gregorian year that contains the Tet period
    int startMonth;
    int startDay;
    int endMonth;
    int endDay;
} TetRange;

// Vietnamese Tet theme period, inclusive:
//   lunar 25th day of month 12 (previous lunar year)
//   through lunar 5th day of month 1.
// All dates are Gregorian dates in Asia/Ho_Chi_Minh (UTC+7).
//
// Verified against Vietnamese lunar calendar sources (UTC+7):
//   2023: lunar 25/12/2022 = 2023-01-16, lunar 5/1/2023  = 2023-01-26 (Tet 2023-01-22)
//   2024: lunar 25/12/2023 = 2024-02-04, lunar 5/1/2024  = 2024-02-14 (Tet 2024-02-10)
//   2025: lunar 25/12/2024 = 2025-01-24, lunar 5/1/2025  = 2025-02-02 (Tet 2025-01-29)
//   2026: lunar 25/12/2025 = 2026-02-12, lunar 5/1/2026  = 2026-02-21 (Tet 2026-02-17)
//   2027: lunar 25/12/2026 = 2027-02-01, lunar 5/1/2027  = 2027-02-10 (Tet 2027-02-06)
//   2028: lunar 25/12/2027 = 2028-01-21, lunar 5/1/2028  = 2028-01-30 (Tet 2028-01-26)
//   2029: lunar 25/12/2028 = 2029-02-08, lunar 5/1/2029  = 2029-02-17 (Tet 2029-02-13)
//   2030: lunar 25/12/2029 = 2030-01-28, lunar 5/1/2030  = 2030-02-06 (Tet 2030-02-02)
//
// Sources:
//   - lichamviet.com day/month pages (UTC+7): 2024-02-04 = 25/12, 2024-02-14 = 5/1,
//     2025-01-24 = 25/12, 2026-02-11 = 24/12, 2026-02-12 = 25/12, 2026-02-21 = 5/1,
//     2027-01-31 = 24/12, 2028-01-20 = 24/12, 2028-01-30 = 5/1
//   - thientue.vn: 25 Tet 2023 = 2023-01-16, 25 Tet 2029 = 2029-02-08,
//     5 Tet 2029 = 2029-02-17, 25 Tet 2030 = 2030-01-28
//   - xemamlich.uhm.vn / agereckoner.com: Tet 2030 = 2030-02-02 (Vietnam UTC+7)
//
// Add new years here (and to Tools/tests/test_tet_checker.js expected table)
// when a new lunar year is verified.
static const TetRange TetRanges[] = {
    {2023, 1, 16, 1, 26},
    {2024, 2, 4,  2, 14},
    {2025, 1, 24, 2, 2},
    {2026, 2, 12, 2, 21},
    {2027, 2, 1,  2, 10},
    {2028, 1, 21, 1, 30},
    {2029, 2, 8,  2, 17},
    {2030, 1, 28, 2, 6}
};

static const size_t TetRangesCount = sizeof(TetRanges) / sizeof(TetRanges[0]);

@interface TetChecker ()
+ (NSCalendar *)vietnamGregorianCalendar;
@end

@implementation TetChecker

+ (NSCalendar *)vietnamGregorianCalendar
{
    NSCalendar *greg = [NSCalendar calendarWithIdentifier:NSCalendarIdentifierGregorian];
    NSTimeZone *tz = [NSTimeZone timeZoneWithName:@"Asia/Ho_Chi_Minh"];
    if (!tz) {
        // Asia/Ho_Chi_Minh is UTC+7 all year (no DST).
        tz = [NSTimeZone timeZoneForSecondsFromGMT:7 * 60 * 60];
    }
    [greg setTimeZone:tz];
    return greg;
}

+ (BOOL)dateIsInTet:(NSDate *)date
{
    if (!date) {
        return NO;
    }

    NSCalendar *greg = [self vietnamGregorianCalendar];
    NSDateComponents *comp = [greg components:(NSCalendarUnitYear | NSCalendarUnitMonth | NSCalendarUnitDay)
                                     fromDate:date];
    int queryYear = (int)comp.year;
    int queryKey = queryYear * 10000 + (int)comp.month * 100 + (int)comp.day;

    for (size_t i = 0; i < TetRangesCount; ++i) {
        TetRange r = TetRanges[i];
        if (r.year != queryYear) {
            continue;
        }

        int startKey = r.year * 10000 + r.startMonth * 100 + r.startDay;
        int endKey = r.year * 10000 + r.endMonth * 100 + r.endDay;

        // Inclusive of both the start day and the end day in Vietnam time.
        if (queryKey >= startKey && queryKey <= endKey) {
            return YES;
        }
    }
    return NO;
}

@end
