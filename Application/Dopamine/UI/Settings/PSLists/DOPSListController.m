//
//  DOPSListController.m
//  Dopamine
//
//  Created by tomt000 on 26/01/2024.
//

#import "DOPSListController.h"
#import "DOThemeManager.h"
#import "DOLiquidGlassView.h"
#import "DODesignSystem.h"

@interface DOPSListController ()

@end

@implementation DOPSListController

- (void)viewDidLoad {
    [super viewDidLoad];
    
    [_table setSeparatorColor:[UIColor clearColor]];
    [_table setBackgroundColor:[UIColor clearColor]];
    [DOPSListController setupViewControllerStyle:self];
}

+ (void)setupViewControllerStyle:(UIViewController*)vc
{
    DOTheme *theme = [[DOThemeManager sharedInstance] enabledTheme];
    
    vc.overrideUserInterfaceStyle = UIUserInterfaceStyleDark;
    vc.view.backgroundColor = theme.windowColor;
    vc.view.layer.cornerRadius = 16;
    vc.view.layer.masksToBounds = YES;
    vc.view.layer.cornerCurve = kCACornerCurveContinuous;

    // One shared Liquid Glass panel behind the settings content.
    // Background style uses blur only (no border, shadow or tint) to avoid heavy rendering.
    NSInteger const glassPanelTag = 0x574C4A42; // 'WLJB'
    if (vc.view && [vc.view viewWithTag:glassPanelTag] == nil) {
        DOLiquidGlassView *glassView = [[DOLiquidGlassView alloc] initWithFrame:vc.view.bounds theme:theme.key style:DOLiquidGlassStyleBackground];
        glassView.tag = glassPanelTag;
        glassView.userInteractionEnabled = NO;
        glassView.isAccessibilityElement = NO;
        glassView.accessibilityElementsHidden = YES;
        glassView.autoresizingMask = UIViewAutoresizingFlexibleWidth | UIViewAutoresizingFlexibleHeight;
        [vc.view insertSubview:glassView atIndex:0];
    }
    
    if (@available(iOS 19.0, *)) {
        // Apple broke the method below by reimplementing some Preferences.framework classes in SwiftUI 🤮
        // Now onTintColor is only implemented when the cell is initialized but gets reset to the stock color when the cell is reused
        // I tried hard to fix it but failed in the end, so we will need to just use the stock tint color on iOS 26.0+
    }
    else {
        [UISwitch appearanceWhenContainedInInstancesOfClasses:@[[vc class]]].onTintColor = [UIColor colorWithRed: 71.0/255.0 green: 169.0/255.0 blue: 135.0/255.0 alpha: 1.0];
    }
}

- (void)tableView:(UITableView *)tableView willDisplayCell:(UITableViewCell *)cell forRowAtIndexPath:(NSIndexPath *)indexPath {
    cell.backgroundColor = [UIColor clearColor];
}

- (void)viewDidLayoutSubviews {
    [super viewDidLayoutSubviews];
    UIEdgeInsets safeInsets = self.view.safeAreaInsets;
    CGFloat width = self.view.bounds.size.width - 24 - safeInsets.left - safeInsets.right;
    CGFloat height = self.view.bounds.size.height - 10 - safeInsets.top - safeInsets.bottom;
    CGRect tableFrame = CGRectMake(12 + safeInsets.left, 5 + safeInsets.top, MAX(0.0, width), MAX(0.0, height));
    if (!CGRectEqualToRect(_table.frame, tableFrame)) {
        _table.frame = tableFrame;
    }
}

#pragma mark - Status Bar

- (UIStatusBarStyle)preferredStatusBarStyle
{
    return UIStatusBarStyleLightContent;
}


@end
