//
//  DOLiquidGlassView.h
//  Dopamine
//
//  Created by opencode on 12/27/2026.
//

#import <UIKit/UIKit.h>
#import "DODesignSystem.h"

NS_ASSUME_NONNULL_BEGIN

@interface DOLiquidGlassView : UIView

- (instancetype)initWithFrame:(CGRect)frame withTheme:(NSString *)theme;
- (instancetype)initWithFrame:(CGRect)frame theme:(NSString *)theme style:(DOLiquidGlassStyle)style;
- (instancetype)initWithCoder:(NSCoder *)coder withTheme:(NSString *)theme;

@property (nonatomic, copy) NSString *theme;
@property (nonatomic, assign) DOLiquidGlassStyle style;
@property (nonatomic, assign) BOOL refractionEnabled;

- (void)setTheme:(NSString *)theme animated:(BOOL)animated;

@end

NS_ASSUME_NONNULL_END
