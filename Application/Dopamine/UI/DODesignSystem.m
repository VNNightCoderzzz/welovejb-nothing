//
//  DODesignSystem.m
//  Dopamine
//
//  Created by opencode on 12/27/2026.
//

#import "DODesignSystem.h"

@implementation DODesignSystem

+ (CGFloat)padding { return 20.0; }
+ (CGFloat)compactPadding { return 16.0; }
+ (CGFloat)cornerRadiusLarge { return 24.0; }
+ (CGFloat)cornerRadiusMedium { return 14.0; }

// Normal
+ (UIColor *)normalBackgroundColor { return [UIColor blackColor]; }
+ (UIColor *)normalAccentColor { return [UIColor whiteColor]; }
+ (UIColor *)normalGlassColor { return [UIColor colorWithWhite:0.1 alpha:0.6]; }

// Christmas
+ (UIColor *)christmasBackgroundColor { return [UIColor colorWithRed:0.0 green:0.28 blue:0.67 alpha:1.0]; } // Classic Dopamine Blue
+ (UIColor *)christmasAccentColor { return [UIColor whiteColor]; }
+ (UIColor *)christmasGlassColor { return [UIColor colorWithRed:1.0 green:1.0 blue:1.0 alpha:0.15]; }

// Tet
+ (UIColor *)tetBackgroundColor { return [UIColor colorWithRed:0.83 green:0.0 blue:0.0 alpha:1.0]; } // Traditional Red
+ (UIColor *)tetAccentColor { return [UIColor colorWithRed:1.0 green:0.84 blue:0.0 alpha:1.0]; } // Gold
+ (UIColor *)tetGlassColor { return [UIColor colorWithRed:1.0 green:0.84 blue:0.0 alpha:0.1]; }

+ (void)applyLiquidGlassEffectToView:(UIView *)view {
    view.layer.cornerRadius = [self cornerRadiusMedium];
    view.layer.cornerCurve = kCACornerCurveContinuous;
    view.layer.masksToBounds = YES;
    [self applyGlassBorderToLayer:view.layer];
}

+ (void)applyGlassBorderToLayer:(CALayer *)layer {
    layer.borderWidth = 0.5;
    layer.borderColor = [UIColor colorWithWhite:1.0 alpha:0.2].CGColor;
}

@end
