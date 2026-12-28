//
//  DODesignSystem.h
//  Dopamine
//
//  Created by opencode on 12/27/2026.
//

#import <UIKit/UIKit.h>

FOUNDATION_EXPORT NSString * const DOAnimationsPreferenceKey;
FOUNDATION_EXPORT NSString * const DOSeasonalEffectsPreferenceKey;
FOUNDATION_EXPORT NSNotificationName const DOAnimationPreferencesDidChangeNotification;

NS_ASSUME_NONNULL_BEGIN

typedef NS_ENUM(NSInteger, DOLiquidGlassStyle) {
    DOLiquidGlassStyleBackground = 0,
    DOLiquidGlassStyleCard,
    DOLiquidGlassStyleButton,
};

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

// Theme resolution
+ (BOOL)isSeasonalThemeKey:(nullable NSString *)themeKey;
+ (UIColor *)backgroundColorForThemeKey:(nullable NSString *)themeKey;
+ (UIColor *)accentColorForThemeKey:(nullable NSString *)themeKey;
+ (UIColor *)glassTintColorForThemeKey:(nullable NSString *)themeKey;
+ (UIColor *)glassBorderColorForThemeKey:(nullable NSString *)themeKey;
+ (UIColor *)glassGlowColorForThemeKey:(nullable NSString *)themeKey;
+ (UIColor *)glassShadowColorForThemeKey:(nullable NSString *)themeKey;
+ (UIBlurEffectStyle)blurEffectStyleForThemeKey:(nullable NSString *)themeKey;
+ (CGFloat)cornerRadiusForStyle:(DOLiquidGlassStyle)style;

// Glass Helpers
+ (void)applyLiquidGlassEffectToView:(UIView *)view;
+ (void)applyLiquidGlassEffectToView:(UIView *)view themeKey:(nullable NSString *)themeKey;
+ (void)applyLiquidGlassEffectToView:(UIView *)view themeKey:(nullable NSString *)themeKey style:(DOLiquidGlassStyle)style;
+ (void)applyGlassBorderToLayer:(CALayer *)layer;
+ (void)applyGlassBorderToLayer:(CALayer *)layer themeKey:(nullable NSString *)themeKey;
+ (void)updateGlassShadowPathForView:(nullable UIView *)view;

// Animation tokens (PHASE_2: damping 0.8, velocity 0.5, press scale 0.96)
+ (CGFloat)springDamping;
+ (CGFloat)springVelocity;
+ (CGFloat)pressScale;
+ (NSTimeInterval)springDuration;
+ (NSTimeInterval)quickDuration;

// Animation helpers
+ (void)animateWithSpring:(void (^)(void))animations;
+ (void)animateWithSpring:(void (^)(void))animations completion:(nullable void (^)(BOOL finished))completion;
+ (void)animateWithSpringDuration:(NSTimeInterval)duration animations:(void (^)(void))animations completion:(nullable void (^)(BOOL finished))completion;
+ (void)setView:(UIView *)view pressed:(BOOL)pressed;

// Accessibility & performance
+ (BOOL)isReduceMotionEnabled;
+ (BOOL)isAnimationsEnabled;
+ (BOOL)isSeasonalEffectsEnabled;
+ (void)setAnimationsEnabled:(BOOL)enabled;
+ (void)setSeasonalEffectsEnabled:(BOOL)enabled;
+ (CAFrameRateRange)preferredFrameRateRange;

// Dynamic Type (Phase 12)
+ (UIFont *)scaledFontForTextStyle:(UIFontTextStyle)textStyle weight:(UIFontWeight)weight;
+ (UIFont *)scaledFontForTextStyle:(UIFontTextStyle)textStyle weight:(UIFontWeight)weight maximumPointSize:(CGFloat)maximumPointSize;
+ (UIFont *)scaledMonospacedFontForTextStyle:(UIFontTextStyle)textStyle weight:(UIFontWeight)weight maximumPointSize:(CGFloat)maximumPointSize;
+ (CGFloat)scaledValueForTextStyle:(UIFontTextStyle)textStyle baseValue:(CGFloat)value;

// Animation helpers (Phase 8.1)
+ (void)animateCrossDissolveForView:(nullable UIView *)view duration:(NSTimeInterval)duration changes:(void (^)(void))changes;
+ (void)animateEntranceForView:(nullable UIView *)view delay:(NSTimeInterval)delay;

@end

NS_ASSUME_NONNULL_END
