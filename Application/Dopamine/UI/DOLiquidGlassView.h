//
//  DOLiquidGlassView.h
//  Dopamine
//
//  Created by opencode on 12/27/2026.
//

#import <UIKit/UIKit.h>

NS_ASSUME_NONNULL_BEGIN

@interface DOLiquidGlassView : UIView

- (instancetype)initWithFrame:(CGRect)frame withTheme:(NSString *)theme;
- (instancetype)initWithCoder:(NSCoder *)coder withTheme:(NSString *)theme;

@property (nonatomic, copy) NSString *theme;

@end

NS_ASSUME_NONNULL_END
