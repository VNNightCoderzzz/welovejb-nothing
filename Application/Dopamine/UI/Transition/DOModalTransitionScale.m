//
//  DOModalTransitionScale.m
//  Dopamine
//
//  Created by tomt000 on 08/01/2024.
//

#import "DOModalTransitionScale.h"
#import "DODesignSystem.h"

@interface DOModalTransitionScale ()

@property (nonatomic, assign) BOOL forwards;

@end

@implementation DOModalTransitionScale

- (id)initForwards:(BOOL)forwards {
    self = [super init];
    if (self) {
        _forwards = forwards;
    }
    return self;
}

- (NSTimeInterval)transitionDuration:(nullable id<UIViewControllerContextTransitioning>)transitionContext {
    return 0.5;
}

- (void)animateTransition:(id<UIViewControllerContextTransitioning>)transitionContext {
    UIViewController *toViewController = [transitionContext viewControllerForKey:UITransitionContextToViewControllerKey];
    UIViewController *fromViewController = [transitionContext viewControllerForKey:UITransitionContextFromViewControllerKey];

    [[transitionContext containerView] addSubview:toViewController.view];

    float scaleIn = _forwards ? 0.7 : 0.9;
    float scaleOut = _forwards ? 0.9 : 0.7;

    toViewController.view.alpha = 0;
    toViewController.view.transform = CGAffineTransformScale(CGAffineTransformIdentity, scaleIn, scaleIn);

    if ([DODesignSystem isAnimationsEnabled] && ![DODesignSystem isReduceMotionEnabled]) {
        [UIView animateWithDuration:0.2 animations:^{
            fromViewController.view.alpha = 0;
        }];
    } else {
        fromViewController.view.alpha = 0;
    }
    
    [DODesignSystem animateWithSpringDuration:0.6 animations:^{
        toViewController.view.alpha = 1;
        toViewController.view.transform = CGAffineTransformIdentity;
        fromViewController.view.transform = CGAffineTransformScale(CGAffineTransformIdentity, scaleOut, scaleOut);
    } completion:^(BOOL finished) {
        fromViewController.view.transform = CGAffineTransformIdentity;
        [transitionContext completeTransition:!transitionContext.transitionWasCancelled];
    }];
}

@end
