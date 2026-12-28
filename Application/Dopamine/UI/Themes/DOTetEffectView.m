//
//  DOTetEffectView.m
//  Dopamine
//
//  Created by opencode on 12/27/2026.
//

#import "DOTetEffectView.h"
#import "DODesignSystem.h"

@implementation DOTetEffectView {
    CAEmitterLayer *petalEmitter;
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
        [self setupPetalEmitter];
    }
    return self;
}

- (void)setupPetalEmitter {
    petalEmitter = [CAEmitterLayer layer];
    petalEmitter.birthRate = 0.0;
    petalEmitter.emitterPosition = CGPointMake(self.bounds.size.width / 2.0, -50);
    petalEmitter.emitterSize = CGSizeMake(self.bounds.size.width * 2, 0);
    petalEmitter.emitterShape = kCAEmitterLayerLine;
    
    CAEmitterCell *petal = [CAEmitterCell emitterCell];
    petal.birthRate = 6.0;
    petal.lifetime = 15.0;
    petal.velocity = 40.0;
    petal.velocityRange = 20.0;
    petal.emissionLongitude = M_PI;
    petal.emissionRange = M_PI_2;
    petal.spin = 1.0;
    petal.spinRange = 2.0;
    petal.scale = 0.2;
    petal.scaleRange = 0.1;
    
    // Create a simple flower petal particle (Yellow Apricot Blossom color).
    // UIGraphicsImageRenderer is iOS 10+; the old image-context API is deprecated in iOS 17.
    UIGraphicsImageRenderer *renderer = [[UIGraphicsImageRenderer alloc] initWithSize:CGSizeMake(20, 20)];
    UIImage *image = [renderer imageWithActions:^(UIGraphicsImageRendererContext *rendererContext) {
        UIBezierPath *path = [UIBezierPath bezierPathWithOvalInRect:CGRectMake(2, 5, 16, 10)];
        [[UIColor colorWithRed:1.0 green:0.84 blue:0.0 alpha:0.8] setFill];
        [path fill];
    }];
    
    petal.contents = (__bridge id)image.CGImage;
    petalEmitter.emitterCells = @[petal];
    // CAEmitterLayer has no preferredFrameRateRange property on iOS 15-18.
    // The system default frame rate is used.

    [self.layer addSublayer:petalEmitter];
}

- (void)layoutSubviews {
    [super layoutSubviews];
    petalEmitter.emitterPosition = CGPointMake(self.bounds.size.width / 2.0, -50);
    petalEmitter.emitterSize = CGSizeMake(self.bounds.size.width * 2, 0);
}

- (void)startEffect {
    // Reduce Motion: no particles. The theme colors still show.
    if ([DODesignSystem isReduceMotionEnabled]) {
        _running = NO;
        petalEmitter.birthRate = 0.0;
        return;
    }
    if (![DODesignSystem isAnimationsEnabled] || ![DODesignSystem isSeasonalEffectsEnabled]) {
        _running = NO;
        petalEmitter.birthRate = 0.0;
        return;
    }
    _running = YES;
    _paused = NO;
    petalEmitter.speed = 1.0;
    petalEmitter.birthRate = 1.0;
}

- (void)stopEffect {
    _running = NO;
    _paused = NO;
    petalEmitter.birthRate = 0.0;
}

- (void)pauseAnimation {
    if (!_running || _paused) {
        return;
    }
    _paused = YES;
    petalEmitter.speed = 0.0;
}

- (void)resumeAnimation {
    if (!_running || !_paused) {
        return;
    }
    _paused = NO;
    petalEmitter.speed = 1.0;
}

@end
