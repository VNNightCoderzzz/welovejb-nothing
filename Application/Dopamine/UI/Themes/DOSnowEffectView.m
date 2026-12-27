//
//  DOSnowEffectView.m
//  Dopamine
//
//  Created by opencode on 12/27/2026.
//

#import "DOSnowEffectView.h"

@implementation DOSnowEffectView {
    CAEmitterLayer *snowEmitter;
}

- (instancetype)initWithFrame:(CGRect)frame {
    self = [super initWithFrame:frame];
    if (self) {
        [self setupSnowEmitter];
    }
    return self;
}

- (void)setupSnowEmitter {
    snowEmitter = [CAEmitterLayer layer];
    snowEmitter.emitterPosition = CGPointMake(self.bounds.size.width / 2.0, -50);
    snowEmitter.emitterSize = CGSizeMake(self.bounds.size.width * 2, 0);
    snowEmitter.emitterShape = kCAEmitterLayerLine;
    
    CAEmitterCell *snowflake = [CAEmitterCell emitterCell];
    snowflake.birthRate = 20.0;
    snowflake.lifetime = 12.0;
    snowflake.velocity = 50.0;
    snowflake.velocityRange = 20.0;
    snowflake.emissionLongitude = M_PI;
    snowflake.emissionRange = M_PI_4;
    snowflake.spin = 0.5;
    snowflake.spinRange = 1.0;
    snowflake.scale = 0.15;
    snowflake.scaleRange = 0.1;
    
    // Create a simple circular snowflake particle
    UIGraphicsBeginImageContextWithOptions(CGSizeMake(20, 20), NO, 0.0);
    UIBezierPath *path = [UIBezierPath bezierPathWithOvalInRect:CGRectMake(0, 0, 20, 20)];
    [[UIColor whiteColor] setFill];
    [path fill];
    UIImage *image = UIGraphicsGetImageFromCurrentImageContext();
    UIGraphicsEndImageContext();
    
    snowflake.contents = (__bridge id)image.CGImage;
    snowEmitter.emitterCells = @[snowflake];
    
    [self.layer addSublayer:snowEmitter];
}

- (void)layoutSubviews {
    [super layoutSubviews];
    snowEmitter.emitterPosition = CGPointMake(self.bounds.size.width / 2.0, -50);
    snowEmitter.emitterSize = CGSizeMake(self.bounds.size.width * 2, 0);
}

- (void)startSnowing {
    snowEmitter.birthRate = 1.0;
}

- (void)stopSnowing {
    snowEmitter.birthRate = 0.0;
}

@end
