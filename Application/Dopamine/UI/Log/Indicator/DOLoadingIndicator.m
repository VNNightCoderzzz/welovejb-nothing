//
//  DOLoadingIndicator.m
//  Dopamine
//
//  Created by tomt000 on 18/01/2024.
//

#import "DOLoadingIndicator.h"
#import "DODesignSystem.h"

@interface DOLoadingIndicator ()

@property (nonatomic, strong) UIImageView *imageView;
@property (nonatomic, assign) BOOL shouldAnimate;

@end

@implementation DOLoadingIndicator

-(id)init {
    if (self = [super init]) {
        _shouldAnimate = YES;
        self.isAccessibilityElement = NO;
        self.accessibilityElementsHidden = YES;

        UIImage *image = [UIImage imageNamed:@"Loading"];
        self.imageView = [[UIImageView alloc] initWithImage:image];
        self.imageView.translatesAutoresizingMaskIntoConstraints = NO;
        [self addSubview:self.imageView];
        [NSLayoutConstraint activateConstraints:@[
            [self.imageView.leadingAnchor constraintEqualToAnchor:self.leadingAnchor],
            [self.imageView.trailingAnchor constraintEqualToAnchor:self.trailingAnchor],
            [self.imageView.topAnchor constraintEqualToAnchor:self.topAnchor],
            [self.imageView.bottomAnchor constraintEqualToAnchor:self.bottomAnchor],
        ]];

        NSNotificationCenter *center = [NSNotificationCenter defaultCenter];
        [center addObserver:self selector:@selector(handleAnimationStateChanged:) name:UIAccessibilityReduceMotionStatusDidChangeNotification object:nil];
        [center addObserver:self selector:@selector(handleAnimationStateChanged:) name:DOAnimationPreferencesDidChangeNotification object:nil];
        [center addObserver:self selector:@selector(handleAnimationStateChanged:) name:UIApplicationDidEnterBackgroundNotification object:nil];
        [center addObserver:self selector:@selector(handleAnimationStateChanged:) name:UIApplicationWillEnterForegroundNotification object:nil];

        [self updateAnimation];
    }
    return self;
}

- (void)dealloc {
    [[NSNotificationCenter defaultCenter] removeObserver:self];
}

- (void)startAnimating {
    self.shouldAnimate = YES;
    [self updateAnimation];
}

- (void)stopAnimating {
    self.shouldAnimate = NO;
    [self updateAnimation];
}

- (void)handleAnimationStateChanged:(NSNotification *)notification {
    if (![NSThread isMainThread]) {
        __weak typeof(self) weakSelf = self;
        dispatch_async(dispatch_get_main_queue(), ^{
            [weakSelf updateAnimation];
        });
        return;
    }
    [self updateAnimation];
}

- (void)updateAnimation {
    if (![NSThread isMainThread]) {
        __weak typeof(self) weakSelf = self;
        dispatch_async(dispatch_get_main_queue(), ^{
            [weakSelf updateAnimation];
        });
        return;
    }

    BOOL isBackground = [UIApplication sharedApplication].applicationState == UIApplicationStateBackground;
    BOOL shouldSpin = self.shouldAnimate && !isBackground && ![DODesignSystem isReduceMotionEnabled] && [DODesignSystem isAnimationsEnabled];

    if (shouldSpin) {
        if ([self.imageView.layer animationForKey:@"rotationAnimation"] != nil) {
            return;
        }
        CABasicAnimation *animation = [CABasicAnimation animationWithKeyPath:@"transform.rotation.z"];
        animation.fromValue = @0.0;
        animation.toValue = @(2 * M_PI);
        animation.duration = 1.0;
        animation.repeatCount = INFINITY;
        animation.preferredFrameRateRange = [DODesignSystem preferredFrameRateRange];
        [self.imageView.layer addAnimation:animation forKey:@"rotationAnimation"];
    } else {
        // Non-motion alternative: a static indicator icon.
        [self.imageView.layer removeAnimationForKey:@"rotationAnimation"];
        self.imageView.transform = CGAffineTransformIdentity;
    }
}

@end
