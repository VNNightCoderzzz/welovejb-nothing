//
//  DOUpdateCircleView.m
//  Dopamine
//
//  Created by tomt000 on 06/02/2024.
//

#import "DOUpdateCircleView.h"
#import "DODesignSystem.h"
#import "DOUIManager.h"

@interface DOUpdateCircleView ()

@property (nonatomic, strong) CAShapeLayer *circleLayer;
@property (nonatomic, strong) CAShapeLayer *progressLayer;
@property (nonatomic, strong) UILabel *label;
@property (nonatomic, assign) CGRect cachedCircleBounds;
@property (nonatomic, assign) BOOL hasCachedCirclePath;

@end

@implementation DOUpdateCircleView

- (id)initWithFrame:(CGRect)frame {
    self = [super initWithFrame:frame];
    if (self) {
        [self setup];
    }
    return self;
}

-(void)setup {
    self.backgroundColor = [UIColor clearColor];
    self.isAccessibilityElement = YES;
    self.accessibilityLabel = DOLocalizedString(@"Update_Status_Downloading");
    self.accessibilityTraits = UIAccessibilityTraitUpdatesFrequently;

    self.circleLayer = [CAShapeLayer layer];
    self.circleLayer.fillColor = [UIColor clearColor].CGColor;
    self.circleLayer.strokeColor = [UIColor colorWithWhite:1.0 alpha:0.1].CGColor;
    self.circleLayer.lineWidth = 10.0;

    self.progressLayer = [CAShapeLayer layer];
    self.progressLayer.fillColor = [UIColor clearColor].CGColor;
    self.progressLayer.strokeColor = [UIColor whiteColor].CGColor;
    self.progressLayer.lineWidth = 10.0;
    self.progressLayer.lineCap = kCALineCapRound;

    [self.layer addSublayer:self.circleLayer];
    [self.layer addSublayer:self.progressLayer];
    
    self.label = [[UILabel alloc] initWithFrame:self.bounds];
    self.label.textAlignment = NSTextAlignmentCenter;
    self.label.textColor = [UIColor whiteColor];
    self.label.font = [DODesignSystem scaledFontForTextStyle:UIFontTextStyleTitle1 weight:UIFontWeightMedium maximumPointSize:40];
    self.label.adjustsFontForContentSizeCategory = YES;
    self.label.adjustsFontSizeToFitWidth = YES;
    self.label.minimumScaleFactor = 0.6;
    self.label.isAccessibilityElement = NO;
    self.label.translatesAutoresizingMaskIntoConstraints = NO;

    [self addSubview:self.label];

    [NSLayoutConstraint activateConstraints:@[
        [self.label.centerXAnchor constraintEqualToAnchor:self.centerXAnchor],
        [self.label.centerYAnchor constraintEqualToAnchor:self.centerYAnchor],
        [self.label.widthAnchor constraintEqualToAnchor:self.widthAnchor],
        [self.label.heightAnchor constraintEqualToAnchor:self.heightAnchor]
    ]];
}

- (void)setProgress:(float)progress {
    [self setProgress:progress animated:NO];
}

- (void)setProgress:(float)progress animated:(BOOL)animated {
    // Keep real progress values. Clamp only to the valid range.
    progress = MAX(0.0f, MIN(1.0f, progress));
    float oldProgress = _progress;
    _progress = progress;
    NSString *progressText = [NSString stringWithFormat:@"%d%%", (int)(progress * 100)];
    if (![self.label.text isEqualToString:progressText]) {
        self.label.text = progressText;
    }
    self.accessibilityValue = self.label.text;

    if (fabsf(progress - oldProgress) < 0.0001f && self.progressLayer.path != NULL) {
        // Same value: skip the path rebuild and the animation.
        return;
    }

    BOOL shouldAnimate = animated && ![DODesignSystem isReduceMotionEnabled] && [DODesignSystem isAnimationsEnabled] && fabsf(progress - oldProgress) >= 0.005f;
    if (!shouldAnimate) {
        [self updateCirclePaths];
        return;
    }

    CGPathRef oldPath = self.progressLayer.path ? CGPathRetain(self.progressLayer.path) : NULL;
    [self updateCirclePaths];
    if (oldPath && self.progressLayer.path) {
        CABasicAnimation *animation = [CABasicAnimation animationWithKeyPath:@"path"];
        animation.fromValue = (__bridge id)oldPath;
        animation.toValue = (__bridge id)self.progressLayer.path;
        animation.duration = 0.2;
        animation.timingFunction = [CAMediaTimingFunction functionWithName:kCAMediaTimingFunctionEaseOut];
        animation.preferredFrameRateRange = [DODesignSystem preferredFrameRateRange];
        [self.progressLayer addAnimation:animation forKey:@"progressAnimation"];
    }
    if (oldPath) {
        CGPathRelease(oldPath);
    }
}

- (void)layoutSubviews {
    [super layoutSubviews];
    [self updateCirclePaths];
}

- (void)updateCirclePaths {
    if (CGRectIsEmpty(self.bounds)) {
        return;
    }

    CGPoint center = CGPointMake(CGRectGetMidX(self.bounds), CGRectGetMidY(self.bounds));
    CGFloat radius = MIN(self.bounds.size.width, self.bounds.size.height) / 2 - self.circleLayer.lineWidth / 2;

    CGFloat startAngle = -((float)M_PI / 2);
    CGFloat endAngle = (2 * (float)M_PI) + startAngle;

    // The full circle path only depends on the bounds, so cache it.
    if (!self.hasCachedCirclePath || !CGRectEqualToRect(self.cachedCircleBounds, self.bounds)) {
        UIBezierPath *circlePath = [UIBezierPath bezierPathWithArcCenter:center radius:radius startAngle:startAngle endAngle:endAngle clockwise:YES];
        self.circleLayer.path = circlePath.CGPath;
        self.cachedCircleBounds = self.bounds;
        self.hasCachedCirclePath = YES;
    }

    UIBezierPath *progressPath = [UIBezierPath bezierPathWithArcCenter:center radius:radius startAngle:startAngle endAngle:(endAngle - startAngle) * self.progress + startAngle clockwise:YES];
    self.progressLayer.path = progressPath.CGPath;
}


@end
