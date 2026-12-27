//
//  DOLiquidGlassView.m
//  Dopamine
//
//  Created by opencode on 12/27/2026.
//

#import "DOLiquidGlassView.h"
#import "DODesignSystem.h"

@interface DOLiquidGlassView ()

@property (nonatomic, strong) UIVisualEffectView *blurView;
@property (nonatomic, strong) UIView *reflectionView;
@property (nonatomic, strong) CALayer *innerGlowLayer;

@end

@implementation DOLiquidGlassView

- (instancetype)initWithFrame:(CGRect)frame withTheme:(NSString *)theme {
    self = [super initWithFrame:frame];
    if (self) {
        _theme = theme;
        [self setupView];
    }
    return self;
}

- (instancetype)initWithCoder:(NSCoder *)coder withTheme:(NSString *)theme {
    self = [super initWithCoder:coder];
    if (self) {
        _theme = theme;
        [self setupView];
    }
    return self;
}

- (void)setupView {
    self.backgroundColor = [UIColor clearColor];
    self.translatesAutoresizingMaskIntoConstraints = NO;

    // Setup blur effect based on theme
    [self setupBlurEffect];

    // Setup inner glow layer
    [self setupInnerGlow];

    // Setup reflection overlay
    [self setupReflection];

    // Apply liquid glass effect
    [DODesignSystem applyLiquidGlassEffectToView:self];
}

- (void)setupBlurEffect {
    UIBlurEffectStyle blurStyle;

    if ([_theme isEqualToString:@"christmas"]) {
        blurStyle = UIBlurEffectStyleExtraLight;
    } else if ([_theme isEqualToString:@"tet"]) {
        blurStyle = UIBlurEffectStyleLight;
    } else {
        blurStyle = UIBlurEffectStyleDark;
    }

    UIBlurEffect *blurEffect = [UIBlurEffect effectWithStyle:blurStyle];
    _blurView = [[UIVisualEffectView alloc] initWithEffect:blurEffect];
    _blurView.frame = self.bounds;
    _blurView.autoresizingMask = UIViewAutoresizingFlexibleWidth | UIViewAutoresizingFlexibleHeight;
    _blurView.layer.masksToBounds = YES;
    [self insertSubview:_blurView belowSubview:self.innerGlowLayer];
}

- (void)setupInnerGlow {
    _innerGlowLayer = [CALayer layer];
    _innerGlowLayer.frame = CGRectInset(self.bounds, 1, 1);
    _innerGlowLayer.cornerRadius = [DODesignSystem cornerRadiusMedium];
    _innerGlowLayer.masksToBounds = YES;
    [self.layer addSublayer:_innerGlowLayer];
    [self updateInnerGlowColor];
}

- (void)updateInnerGlowColor {
    UIColor *glowColor;

    if ([_theme isEqualToString:@"christmas"]) {
        glowColor = [UIColor colorWithWhite:1.0 alpha:0.15];
    } else if ([_theme isEqualToString:@"tet"]) {
        glowColor = [UIColor colorWithWhite:1.0 alpha:0.05];
    } else {
        glowColor = [UIColor colorWithWhite:1.0 alpha:0.1];
    }

    _innerGlowLayer.backgroundColor = glowColor.CGColor;
}

- (void)setupReflection {
    _reflectionView = [[UIView alloc] initWithFrame:self.bounds];
    _reflectionView.autoresizingMask = UIViewAutoresizingFlexibleWidth | UIViewAutoresizingFlexibleHeight;
    _reflectionView.alpha = 0.3;
    [self insertSubview:_reflectionView aboveSubview:_blurView];
}

- (void)setTheme:(NSString *)theme {
    if ([_theme isEqualToString:theme]) return;

    _theme = theme;

    // Update blur effect
    [self setupBlurEffect];

    // Update inner glow
    [self updateInnerGlowColor];

    // Update reflection
    [self updateReflectionColor];
}

- (void)updateReflectionColor {
    CGFloat alpha;

    if ([_theme isEqualToString:@"christmas"]) {
        alpha = 0.4;
    } else if ([_theme isEqualToString:@"tet"]) {
        alpha = 0.2;
    } else {
        alpha = 0.15;
    }

    _reflectionView.backgroundColor = [UIColor colorWithWhite:1.0 alpha:alpha];
}

- (void)layoutSubviews {
    [super layoutSubviews];

    // Update blur view frame
    _blurView.frame = self.bounds;

    // Update inner glow frame
    _innerGlowLayer.frame = CGRectInset(self.bounds, 1, 1);

    // Update reflection frame
    _reflectionView.frame = self.bounds;
}

@end
