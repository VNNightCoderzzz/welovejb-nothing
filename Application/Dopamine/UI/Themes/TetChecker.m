//
//  TetChecker.m
//  Dopamine
//
//  Created by opencode on 12/27/2026.
//

#import "TetChecker.h"

typedef struct {
    int year;
    int startMonth;
    int startDay;
    int endMonth;
    int endDay;
} TetRange;

static const TetRange TetRanges[] = {
    {2023,  1, 21, 1, 5},
    {2024,  2, 9,  1, 5},
    {2025,  1, 29, 1, 5},
    {2026,  2, 16, 1, 5},
    {2027,  2, 5,  1, 5},
    {2028,  1, 25, 1, 5},
    {2029,  2, 13, 1, 5},
    {2030,  2, 2,  1, 5}
};

static const size_t TetRangesCount = sizeof(TetRanges) / sizeof(TetRanges[0]);

@implementation TetChecker

+ (BOOL)dateIsInTet:(NSDate *)date
{
    NSCalendar *greg = [NSCalendar calendarWithIdentifier:NSCalendarIdentifierGregorian];
    [greg setTimeZone:[NSTimeZone timeZoneWithName:@"Asia/Ho_Chi_Minh"]];
    NSDateComponents *comp = [greg components:NSCalendarUnitYear fromDate:date];
    int queryYear = (int)comp.year;

    for (size_t i = 0; i < TetRangesCount; ++i) {
        TetRange r = TetRanges[i];
        if (r.year != queryYear && r.year != queryYear - 1) {
            continue;
        }

        int startYear = (r.startMonth == 12) ? (r.year - 1) : r.year;
        
        NSDateComponents *startComp = [[NSDateComponents alloc] init];
        startComp.year = startYear;
        startComp.month = r.startMonth;
        startComp.day = r.startDay;
        NSDate *start = [greg dateFromComponents:startComp];

        NSDateComponents *endComp = [[NSDateComponents alloc] init];
        endComp.year = r.year;
        endComp.month = r.endMonth;
        endComp.day = r.endDay;
        NSDate *end = [greg dateFromComponents:endComp];

        if (([date compare:start] != NSOrderedAscending) &&
            ([date compare:end]   != NSOrderedDescending)) {
            return YES;
        }
    }
    return NO;
}

@end
