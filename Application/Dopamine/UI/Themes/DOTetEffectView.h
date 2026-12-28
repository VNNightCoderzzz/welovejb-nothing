//
//  DOTetEffectView.h
//  Dopamine
//
//  Created by opencode on 12/27/2026.
//

#import <UIKit/UIKit.h>

NS_ASSUME_NONNULL_BEGIN

@interface DOTetEffectView : UIView

- (void)startEffect;
- (void)stopEffect;
- (void)pauseAnimation;
- (void)resumeAnimation;

@end

NS_ASSUME_NONNULL_END
