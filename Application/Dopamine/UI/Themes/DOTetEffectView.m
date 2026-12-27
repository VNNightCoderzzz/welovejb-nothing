//
//  DOTetEffectView.m
//  Dopamine
//
//  Created by opencode on 12/27/2026.
//

#import "DOTetEffectView.h"

@implementation DOTetEffectView {
    CAEmitterLayer *petalEmitter;
}

- (instancetype)initWithFrame:(CGRect)frame {
    self = [super initWithFrame:frame];
    if (self) {
        [self setupPetalEmitter];
    }
    return self;
}

- (void)setupPetalEmitter {
    petalEmitter = [CAEmitterLayer layer];
    petalEmitter.emitterPosition = CGPointMake(self.bounds.size.width / 2.0, -50);
    petalEmitter.emitterSize = CGSizeMake(self.bounds.size.width * 2, 0);
    petalEmitter.emitterShape = kCAEmitterLayerLine;
    
    CAEmitterCell *petal = [CAEmitterCell emitterCell];
    petal.birthRate = 8.0;
    petal.lifetime = 15.0;
    petal.velocity = 40.0;
    petal.velocityRange = 20.0;
    petal.emissionLongitude = M_PI;
    petal.emissionRange = M_PI_2;
    petal.spin = 1.0;
    petal.spinRange = 2.0;
    petal.scale = 0.2;
    petal.scaleRange = 0.1;
    
    // Create a simple flower petal particle (Yellow Apricot Blossom color)
    UIGraphicsBeginImageContextWithOptions(CGSizeMake(20, 20), NO, 0.0);
    UIBezierPath *path = [UIBezierPath bezierPathWithOvalInRect:CGRectMake(2, 5, 16, 10)];
    [[UIColor colorWithRed:1.0 green:0.84 blue:0.0 alpha:0.8] setFill];
    [path fill];
    UIImage *image = UIGraphicsGetImageFromCurrentImageContext();
    UIGraphicsEndImageContext();
    
    petal.contents = (__bridge id)image.CGImage;
    petalEmitter.emitterCells = @[petal];
    
    [self.layer addSublayer:petalEmitter];
}

- (void)layoutSubviews {
    [super layoutSubviews];
    petalEmitter.emitterPosition = CGPointMake(self.bounds.size.width / 2.0, -50);
}

- (void)startEffect {
    petalEmitter.birthRate = 1.0;
}

- (void)stopEffect {
    petalEmitter.birthRate = 0.0;
}

@end
