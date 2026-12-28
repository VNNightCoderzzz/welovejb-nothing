//
//  DOSnowEffectView.m
//  Dopamine
//
//  Created by opencode on 12/27/2026.
//

#import "DOSnowEffectView.h"
#import "DODesignSystem.h"

@implementation DOSnowEffectView {
    CAEmitterLayer *snowEmitter;
    BOOL _running;
    BOOL _paused;
}

- (instancetype)initWithFrame:(CGRect)frame {
    self = [super initWithFrame:frame];
    if (self) {
        self.userInteractionEnabled = NO;
        self.isAccessibilityElement = NO;
        self.accessibilityElementsHidden = YES;
        self.backgroundColor = [UIColor clearColor];
        [self setupSnowEmitter];
    }
    return self;
}

- (void)setupSnowEmitter {
    snowEmitter = [CAEmitterLayer layer];
    snowEmitter.birthRate = 0.0;
    snowEmitter.emitterPosition = CGPointMake(self.bounds.size.width / 2.0, -50);
    snowEmitter.emitterSize = CGSizeMake(self.bounds.size.width * 2, 0);
    snowEmitter.emitterShape = kCAEmitterLayerLine;
    
    CAEmitterCell *snowflake = [CAEmitterCell emitterCell];
    snowflake.birthRate = 12.0;
    snowflake.lifetime = 12.0;
    snowflake.velocity = 50.0;
    snowflake.velocityRange = 20.0;
    snowflake.emissionLongitude = M_PI;
    snowflake.emissionRange = M_PI_4;
    snowflake.spin = 0.5;
    snowflake.spinRange = 1.0;
    snowflake.scale = 0.15;
    snowflake.scaleRange = 0.1;
    
    // Create a simple circular snowflake particle.
    // UIGraphicsImageRenderer is iOS 10+; the old image-context API is deprecated in iOS 17.
    UIGraphicsImageRenderer *renderer = [[UIGraphicsImageRenderer alloc] initWithSize:CGSizeMake(20, 20)];
    UIImage *image = [renderer imageWithActions:^(UIGraphicsImageRendererContext *rendererContext) {
        UIBezierPath *path = [UIBezierPath bezierPathWithOvalInRect:CGRectMake(0, 0, 20, 20)];
        [[UIColor whiteColor] setFill];
        [path fill];
    }];
    
    snowflake.contents = (__bridge id)image.CGImage;
    snowEmitter.emitterCells = @[snowflake];
    // CAEmitterLayer has no preferredFrameRateRange property on iOS 15-18.
    // The system default frame rate is used.

    [self.layer addSublayer:snowEmitter];
}

- (void)layoutSubviews {
    [super layoutSubviews];
    snowEmitter.emitterPosition = CGPointMake(self.bounds.size.width / 2.0, -50);
    snowEmitter.emitterSize = CGSizeMake(self.bounds.size.width * 2, 0);
}

- (void)startSnowing {
    // Reduce Motion: no particles. The theme colors still show.
    if ([DODesignSystem isReduceMotionEnabled]) {
        _running = NO;
        snowEmitter.birthRate = 0.0;
        return;
    }
    if (![DODesignSystem isAnimationsEnabled] || ![DODesignSystem isSeasonalEffectsEnabled]) {
        _running = NO;
        snowEmitter.birthRate = 0.0;
        return;
    }
    _running = YES;
    _paused = NO;
    snowEmitter.speed = 1.0;
    snowEmitter.birthRate = 1.0;
}

- (void)stopSnowing {
    _running = NO;
    _paused = NO;
    snowEmitter.birthRate = 0.0;
}

- (void)pauseAnimation {
    if (!_running || _paused) {
        return;
    }
    _paused = YES;
    snowEmitter.speed = 0.0;
}

- (void)resumeAnimation {
    if (!_running || !_paused) {
        return;
    }
    _paused = NO;
    snowEmitter.speed = 1.0;
}

@end
