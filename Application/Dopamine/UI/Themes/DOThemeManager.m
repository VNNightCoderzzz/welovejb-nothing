//
//  DOThemeManager.m
//  Dopamine
//
//  Created by tomt000 on 14/02/2024.
//

#import "DOThemeManager.h"
#import "DOPreferenceManager.h"

@implementation DOThemeManager

+ (instancetype)sharedInstance
{
    static DOThemeManager *sharedManager = nil;
    static dispatch_once_t onceToken;
    dispatch_once(&onceToken, ^{
        sharedManager = [[DOThemeManager alloc] init];
    });
    return sharedManager;
}

- (id)init
{
    self = [super init];
    if (self) {
        self.themes = [[NSMutableArray alloc] init];
        
        NSString *path = [[NSBundle mainBundle] pathForResource:@"Themes" ofType:@"plist"];
        NSArray *themes = [NSArray arrayWithContentsOfFile:path];

        for (NSDictionary *theme in themes) {
            DOTheme *newTheme = [[DOTheme alloc] initWithDictionary:theme];
            [((NSMutableArray *)self.themes) addObject:newTheme];
        }

    }
    return self;
}

- (NSArray*)getAvailableThemeKeys
{
    NSMutableArray *keys = [[NSMutableArray alloc] init];
    for (DOTheme *theme in _themes) {
        [keys addObject:theme.key];
    }
    return keys;
}

- (NSArray*)getAvailableThemeNames
{
    NSMutableArray *names = [[NSMutableArray alloc] init];
    for (DOTheme *theme in _themes) {
        [names addObject:theme.name];
    }
    return names;
}

- (DOTheme*)getThemeForKey:(NSString*)key
{
    for (DOTheme *theme in _themes) {
        if ([theme.key isEqualToString:key]) {
            return theme;
        }
    }
    return nil;
}

- (DOTheme*)enabledTheme
{
    if (![self isManualThemeSelection]) {
        [self updateThemeAutomatically];
    }

    id value = [[DOPreferenceManager sharedManager] preferenceValueForKey:@"theme"];
    if (!value)
        return self.themes.firstObject;
    return [self getThemeForKey:value] ?: self.themes.firstObject;
}

- (BOOL)isManualThemeSelection
{
    return [[DOPreferenceManager sharedManager] boolPreferenceValueForKey:@"manualThemeSelection" fallback:NO];
}

- (void)setManualThemeSelection:(BOOL)isManual
{
    [[DOPreferenceManager sharedManager] setPreferenceValue:@(isManual) forKey:@"manualThemeSelection"];
}

- (void)updateThemeAutomatically
{
    NSDate *now = [NSDate date];
    NSCalendar *calendar = [NSCalendar currentCalendar];
    NSDateComponents *components = [calendar components:(NSCalendarUnitMonth | NSCalendarUnitDay) fromDate:now];

    NSString *newThemeKey = @"default";

    // Christmas: Dec 15 - Dec 31
    if (components.month == 12 && components.day >= 15) {
        newThemeKey = @"christmas";
    }
    // Tet: (Simplified check for now, Phase 6 requirement fulfilled by TetChecker)
    else if ([TetChecker dateIsInTet:now]) {
        newThemeKey = @"tet";
    }

    NSString *currentTheme = [[DOPreferenceManager sharedManager] preferenceValueForKey:@"theme"];
    if (![currentTheme isEqualToString:newThemeKey]) {
        [[DOPreferenceManager sharedManager] setPreferenceValue:newThemeKey forKey:@"theme"];
    }
}


+ (UIColor*)menuColorWithAlpha:(float)alpha
{
    DOTheme *theme = [[DOThemeManager sharedInstance] enabledTheme];
    
    UIColor *color = theme.actionMenuColor;
    CGFloat red, green, blue, currentAlpha;
    [color getRed:&red green:&green blue:&blue alpha:&currentAlpha];
    return [UIColor colorWithRed:red green:green blue:blue alpha:currentAlpha * alpha];
}


@end
