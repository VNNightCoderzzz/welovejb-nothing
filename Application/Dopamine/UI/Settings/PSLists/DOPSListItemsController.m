//
//  DOPSListItemsController.m
//  Dopamine
//
//  Created by tomt000 on 26/01/2024.
//

#import "DOPSListItemsController.h"
#import "DOPSListController.h"
#import "DODesignSystem.h"
#import "DOUIManager.h"
#import "DOGlobalAppearance.h"

@interface DOPSListItemsController ()

@end

@implementation DOPSListItemsController

- (void)viewDidLoad {
    [super viewDidLoad];
    
    [_table setSeparatorColor:[UIColor clearColor]];
    [_table setBackgroundColor:[UIColor clearColor]];
    [DOPSListController setupViewControllerStyle: self];
    
    _table.tableHeaderView = [DOPSListItemsController makeHeader: ((PSSpecifier*)self.specifier).name withTarget:self];
}

+ (CGFloat)headerHeight
{
    UIFont *titleFont = [DODesignSystem scaledFontForTextStyle:UIFontTextStyleHeadline weight:UIFontWeightMedium maximumPointSize:28];
    return MAX(70.0, ceil(titleFont.lineHeight) + 44.0);
}

+ (UIView *)makeHeader:(NSString *)title withTarget:(id)target
{
    UIView *header = [[UIView alloc] initWithFrame:CGRectMake(0, 0, 0, [self headerHeight])];

    UILabel *label = [[UILabel alloc] initWithFrame:CGRectMake(0, 0, 0, 60)];
    label.text = title;
    label.font = [DODesignSystem scaledFontForTextStyle:UIFontTextStyleHeadline weight:UIFontWeightMedium maximumPointSize:28];
    label.adjustsFontForContentSizeCategory = YES;
    label.numberOfLines = 0;
    label.lineBreakMode = NSLineBreakByWordWrapping;
    label.textColor = [UIColor whiteColor];
    label.textAlignment = NSTextAlignmentCenter;
    label.translatesAutoresizingMaskIntoConstraints = NO;
    [header addSubview:label];

    UIView *border = [[UIView alloc] init];
    border.translatesAutoresizingMaskIntoConstraints = NO;
    border.backgroundColor = [UIColor colorWithWhite:1.0 alpha:0.1];
    [header addSubview:border];

    UIImage *backImage = [UIImage systemImageNamed:@"chevron.left" withConfiguration:[UIImageSymbolConfiguration configurationWithPointSize:20 weight:UIImageSymbolWeightMedium]];
    backImage = [backImage imageWithRenderingMode:UIImageRenderingModeAlwaysTemplate];
    UIButton *backButton = [UIButton buttonWithType:UIButtonTypeCustom];
    [backButton setImage:backImage forState:UIControlStateNormal];
    [backButton setTintColor:[UIColor colorWithWhite:1.0 alpha:0.75]];
    backButton.accessibilityLabel = DOLocalizedString(@"Button_Back");
    backButton.accessibilityTraits = UIAccessibilityTraitButton;
    [backButton addTarget:target action:@selector(dismiss) forControlEvents:UIControlEventTouchUpInside];
    backButton.translatesAutoresizingMaskIntoConstraints = NO;
    [header addSubview:backButton];

    NSLayoutConstraint *centerLabelConstraint = [label.centerXAnchor constraintEqualToAnchor:header.centerXAnchor];
    centerLabelConstraint.priority = UILayoutPriorityDefaultHigh;
    [NSLayoutConstraint activateConstraints:@[
        [label.leadingAnchor constraintGreaterThanOrEqualToAnchor:backButton.trailingAnchor constant:4],
        [label.trailingAnchor constraintLessThanOrEqualToAnchor:header.trailingAnchor constant:-12],
        [label.topAnchor constraintEqualToAnchor:header.topAnchor constant:8],
        [label.bottomAnchor constraintEqualToAnchor:border.topAnchor constant:-4],
        centerLabelConstraint
    ]];

    [NSLayoutConstraint activateConstraints:@[
        [border.leadingAnchor constraintEqualToAnchor:header.leadingAnchor constant:20],
        [border.trailingAnchor constraintEqualToAnchor:header.trailingAnchor constant:-20],
        [border.bottomAnchor constraintEqualToAnchor:header.bottomAnchor constant:-12],
        [border.heightAnchor constraintEqualToConstant:1]
    ]];

    [NSLayoutConstraint activateConstraints:@[
        [backButton.leadingAnchor constraintEqualToAnchor:header.leadingAnchor constant:4],
        [backButton.centerYAnchor constraintEqualToAnchor:header.centerYAnchor],
        [backButton.widthAnchor constraintEqualToConstant:UI_MIN_TOUCH_TARGET],
        [backButton.heightAnchor constraintEqualToConstant:UI_MIN_TOUCH_TARGET]
    ]];

    return header;
}

- (void)dismiss {
    [self.navigationController popViewControllerAnimated:YES];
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
