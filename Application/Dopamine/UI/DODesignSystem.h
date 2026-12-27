//
//  DODesignSystem.h
//  Dopamine
//
//  Created by opencode on 12/27/2026.
//

#import <UIKit/UIKit.h>

NS_ASSUME_NONNULL_BEGIN

@interface DODesignSystem : NSObject

// Spacing
+ (CGFloat)padding;
+ (CGFloat)compactPadding;
+ (CGFloat)cornerRadiusLarge;
+ (CGFloat)cornerRadiusMedium;

// Colors - Normal
+ (UIColor *)normalBackgroundColor;
+ (UIColor *)normalAccentColor;
+ (UIColor *)normalGlassColor;

// Colors - Christmas
+ (UIColor *)christmasBackgroundColor;
+ (UIColor *)christmasAccentColor;
+ (UIColor *)christmasGlassColor;

// Colors - Tet
+ (UIColor *)tetBackgroundColor;
+ (UIColor *)tetAccentColor;
+ (UIColor *)tetGlassColor;

// Glass Helpers
+ (void)applyLiquidGlassEffectToView:(UIView *)view;
+ (void)applyGlassBorderToLayer:(CALayer *)layer;

@end

NS_ASSUME_NONNULL_END
