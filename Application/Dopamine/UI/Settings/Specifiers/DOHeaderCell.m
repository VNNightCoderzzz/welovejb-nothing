//
//  DOHeaderCell.m
//  Dopamine
//
//  Created by tomt000 on 26/01/2024.
//

#import "DOHeaderCell.h"
#import "DODesignSystem.h"

@interface DOHeaderCell ()
@property (nonatomic, strong) UILabel *titleLabel;
@end

@implementation DOHeaderCell

- (id)initWithSpecifier:(PSSpecifier*)specifier
{
    if (self = [super init])
    {
        UILabel *titleLabel = [[UILabel alloc] init];
        [titleLabel setText:[specifier propertyForKey:@"title"]];
        [titleLabel setFont:[DODesignSystem scaledFontForTextStyle:UIFontTextStyleHeadline weight:UIFontWeightMedium maximumPointSize:28]];
        [titleLabel setAdjustsFontForContentSizeCategory:YES];
        [titleLabel setNumberOfLines:0];
        [titleLabel setLineBreakMode:NSLineBreakByWordWrapping];
        [titleLabel setTextColor:[UIColor whiteColor]];
        titleLabel.translatesAutoresizingMaskIntoConstraints = NO;
        self.titleLabel = titleLabel;
        
        [self.contentView addSubview:titleLabel];

        [NSLayoutConstraint activateConstraints:@[
            [titleLabel.centerYAnchor constraintEqualToAnchor:self.centerYAnchor constant:-3],
            [titleLabel.centerXAnchor constraintEqualToAnchor:self.centerXAnchor],
            [titleLabel.leadingAnchor constraintGreaterThanOrEqualToAnchor:self.leadingAnchor constant:20],
            [titleLabel.trailingAnchor constraintLessThanOrEqualToAnchor:self.trailingAnchor constant:-20]
        ]];

        UIView *border = [[UIView alloc] init];
        border.translatesAutoresizingMaskIntoConstraints = NO;
        border.backgroundColor = [UIColor colorWithWhite:1.0 alpha:0.1];
        [self.contentView addSubview:border];

        [NSLayoutConstraint activateConstraints:@[
            [border.leadingAnchor constraintEqualToAnchor:self.leadingAnchor constant:20],
            [border.trailingAnchor constraintEqualToAnchor:self.trailingAnchor constant:-20],
            [border.bottomAnchor constraintEqualToAnchor:self.bottomAnchor constant:-2],
            [border.heightAnchor constraintEqualToConstant:1]
        ]];
    }
    return self;
}

- (CGFloat)preferredHeightForWidth:(CGFloat)width
{
    return MAX(60.0, ceil(self.titleLabel.font.lineHeight) + 28.0);
}

@end
