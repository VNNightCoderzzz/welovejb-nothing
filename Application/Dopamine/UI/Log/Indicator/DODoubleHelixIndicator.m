//
//  DODoubleHelixIndicator.m
//  Dopamine
//
//  Created by tomt000 on 18/01/2024.
//

#import "DODoubleHelixIndicator.h"
#import "DODesignSystem.h"

@interface DODoubleHelixIndicator ()

@property (nonatomic, strong) NSMutableArray<UIView *> *topDots;
@property (nonatomic, strong) NSMutableArray<UIView *> *bottomDots;
@property (nonatomic, assign) BOOL shouldAnimate;

@end

@implementation DODoubleHelixIndicator

/// Bad remake of the double helix indicator from
/// https://github.com/SwiftfulThinking/SwiftfulLoadingIndicators

-(id)init {
    self = [super initWithFrame:CGRectMake(0, 0, 30, 30)];
    if (self) {
        self.topDots = [NSMutableArray array];
        self.bottomDots = [NSMutableArray array];
        self.shouldAnimate = YES;
        self.isAccessibilityElement = NO;
        self.accessibilityElementsHidden = YES;
        
        int COUNT = 10;
        for (int i = 0; i < COUNT; i++)
        {
            [self createDotForIndex:i top:YES];
        }
        for (int i = 0; i < COUNT; i++)
        {
            [self createDotForIndex:i top:NO];
        }

        NSNotificationCenter *center = [NSNotificationCenter defaultCenter];
        [center addObserver:self selector:@selector(handleAnimationStateChanged:) name:UIAccessibilityReduceMotionStatusDidChangeNotification object:nil];
        [center addObserver:self selector:@selector(handleAnimationStateChanged:) name:DOAnimationPreferencesDidChangeNotification object:nil];
        [center addObserver:self selector:@selector(handleAnimationStateChanged:) name:UIApplicationDidEnterBackgroundNotification object:nil];
        [center addObserver:self selector:@selector(handleAnimationStateChanged:) name:UIApplicationWillEnterForegroundNotification object:nil];

        [self updateAnimation];
    }
    return self;
}

-(void)dealloc {
    [[NSNotificationCenter defaultCenter] removeObserver:self];
}

-(void)createDotForIndex:(int)i top:(BOOL)top {
    int HEIGHT = 8;
    UIView *view = [[UIView alloc] initWithFrame:CGRectMake(i * (2 + 1), top ? HEIGHT : 0, 2, 2)];
    [view setBackgroundColor:[UIColor whiteColor]];
    [view.layer setCornerRadius:1];
    [view setClipsToBounds:YES];
    [self addSubview:view];

    if (top) {
        view.alpha = 0.8;
        [self.topDots addObject:view];
    } else {
        [self.bottomDots addObject:view];
    }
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
    BOOL shouldRun = self.shouldAnimate && !isBackground && ![DODesignSystem isReduceMotionEnabled] && [DODesignSystem isAnimationsEnabled];
    int HEIGHT = 8;

    [self applyAnimationToDots:self.topDots top:YES running:shouldRun height:HEIGHT];
    [self applyAnimationToDots:self.bottomDots top:NO running:shouldRun height:HEIGHT];
}

- (void)applyAnimationToDots:(NSArray<UIView *> *)dots top:(BOOL)top running:(BOOL)running height:(int)HEIGHT {
    [dots enumerateObjectsUsingBlock:^(UIView *view, NSUInteger idx, BOOL *stop) {
        // Always clear first so no duplicate animation stays on a dot.
        [view.layer removeAnimationForKey:@"animation"];

        // Non-motion alternative: dots stay at their base positions.
        if (!running) {
            return;
        }

        CAKeyframeAnimation *animation = [CAKeyframeAnimation animationWithKeyPath:@"transform.translation.y"];
        animation.repeatCount = INFINITY;
        animation.duration = 2.3;
        animation.beginTime = CACurrentMediaTime() + (0.1 * idx);
        animation.keyTimes = @[@0.0, @0.5, @1.0];
        animation.timingFunctions = @[
            [CAMediaTimingFunction functionWithName:kCAMediaTimingFunctionEaseInEaseOut],
            [CAMediaTimingFunction functionWithName:kCAMediaTimingFunctionEaseInEaseOut],
            [CAMediaTimingFunction functionWithName:kCAMediaTimingFunctionEaseInEaseOut]
        ];
        if (top)
            animation.values = @[@0.0, @(HEIGHT * -1), @0.0];
        else
            animation.values = @[@0.0, @(HEIGHT), @0.0];
        animation.preferredFrameRateRange = [DODesignSystem preferredFrameRateRange];
        [view.layer addAnimation:animation forKey:@"animation"];
    }];
}

@end
