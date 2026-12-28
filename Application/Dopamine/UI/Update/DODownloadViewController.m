//
//  DODownloadViewController.m
//  Dopamine
//
//  Created by tomt000 on 07/02/2024.
//

#import "DODownloadViewController.h"
#import "DOUpdateCircleView.h"
#import "DOUIManager.h"
#import "DODesignSystem.h"
#import "DOGlobalAppearance.h"

@interface DODownloadViewController ()

@property (strong, nonatomic) DOUpdateCircleView *circleView;
@property (strong, nonatomic) NSTimer *progressTimer;
@property (nonatomic, assign) BOOL installing;
@property (strong, nonatomic) NSString *urlString;
@property (copy, nonatomic) void (^downloadCallback)(NSURL *file);

@property (nonatomic, retain) UILabel *titleLabel;
@property (nonatomic, retain) UILabel *descriptionLabel;

@end

@implementation DODownloadViewController

- (id)initWithUrl:(NSString *)urlString callback:(void (^)(NSURL *file))callback {
    self = [super init];
    if (self) {
        self.urlString = urlString;
        self.downloadCallback = callback;
    }
    return self;
}

- (void)viewDidLoad {
    [super viewDidLoad];

    UIStackView *stackView = [[UIStackView alloc] init];
    stackView.axis = UILayoutConstraintAxisVertical;
    stackView.alignment = UIStackViewAlignmentCenter;
    stackView.distribution = UIStackViewDistributionEqualSpacing;
    stackView.spacing = 10;
    stackView.translatesAutoresizingMaskIntoConstraints = NO;

    self.titleLabel = [[UILabel alloc] init];
    self.titleLabel.text = DOLocalizedString(@"Update_Status_Downloading");
    self.titleLabel.font = [DODesignSystem scaledFontForTextStyle:UIFontTextStyleTitle2 weight:UIFontWeightMedium maximumPointSize:36];
    self.titleLabel.adjustsFontForContentSizeCategory = YES;
    self.titleLabel.numberOfLines = 0;
    self.titleLabel.textAlignment = NSTextAlignmentCenter;
    self.titleLabel.textColor = [UIColor colorWithWhite:1.0 alpha:1.0];

    self.descriptionLabel = [[UILabel alloc] init];
    self.descriptionLabel.text = DOLocalizedString(@"Update_Status_Subtitle_Please_Wait");
    self.descriptionLabel.font = [DODesignSystem scaledFontForTextStyle:UIFontTextStyleBody weight:UIFontWeightRegular maximumPointSize:28];
    self.descriptionLabel.adjustsFontForContentSizeCategory = YES;
    self.descriptionLabel.textColor = [UIColor colorWithWhite:1.0 alpha:0.5];
    self.descriptionLabel.textAlignment = NSTextAlignmentCenter;
    self.descriptionLabel.numberOfLines = 0;

    self.circleView = [[DOUpdateCircleView alloc] initWithFrame:CGRectNull];
    self.circleView.translatesAutoresizingMaskIntoConstraints = NO;

    UIView *spacer = [[UIView alloc] init];
    spacer.translatesAutoresizingMaskIntoConstraints = NO;

    [stackView addArrangedSubview:self.titleLabel];
    [stackView addArrangedSubview:self.descriptionLabel];
    [stackView addArrangedSubview:spacer];
    [stackView addArrangedSubview:self.circleView];

    CGFloat circleSize = [DOGlobalAppearance isHomeButtonDevice] ? 120.0 : 150.0;
    [NSLayoutConstraint activateConstraints:@[
        [self.circleView.widthAnchor constraintEqualToConstant:circleSize],
        [self.circleView.heightAnchor constraintEqualToConstant:circleSize],
        [spacer.heightAnchor constraintEqualToConstant:20],
        [self.titleLabel.widthAnchor constraintLessThanOrEqualToAnchor:stackView.widthAnchor],
        [self.descriptionLabel.widthAnchor constraintLessThanOrEqualToAnchor:stackView.widthAnchor]
    ]];

    [self.view addSubview:stackView];

    [NSLayoutConstraint activateConstraints:@[
        [stackView.centerXAnchor constraintEqualToAnchor:self.view.centerXAnchor],
        [stackView.centerYAnchor constraintEqualToAnchor:self.view.centerYAnchor],
        [stackView.leadingAnchor constraintEqualToAnchor:self.view.safeAreaLayoutGuide.leadingAnchor constant:20],
        [stackView.trailingAnchor constraintEqualToAnchor:self.view.safeAreaLayoutGuide.trailingAnchor constant:-20]
    ]];

    NSNotificationCenter *center = [NSNotificationCenter defaultCenter];
    [center addObserver:self selector:@selector(handleAppDidEnterBackground:) name:UIApplicationDidEnterBackgroundNotification object:nil];
    [center addObserver:self selector:@selector(handleAppWillEnterForeground:) name:UIApplicationWillEnterForegroundNotification object:nil];
    [center addObserver:self selector:@selector(handleAnimationPreferencesChanged:) name:DOAnimationPreferencesDidChangeNotification object:nil];
    [center addObserver:self selector:@selector(handleAnimationPreferencesChanged:) name:UIAccessibilityReduceMotionStatusDidChangeNotification object:nil];

    [self startDownload];
}

- (void)startDownload {
    NSURL *url = [NSURL URLWithString:self.urlString];
    if (!url) {
        NSLog(@"Invalid URL");
        return;
    }

    NSURLSession *session = [NSURLSession sharedSession];
    NSURLSessionDownloadTask *downloadTask = [session downloadTaskWithURL:url completionHandler:^(NSURL *location, NSURLResponse *response, NSError *error) {
        if (error) {
            NSLog(@"Download error: %@", error.localizedDescription);
            // Stop the progress timer when the task ends, even on failure.
            dispatch_async(dispatch_get_main_queue(), ^{
                [self stopProgressTimer];
            });
            return;
        }

        NSArray *paths = NSSearchPathForDirectoriesInDomains(NSDocumentDirectory, NSUserDomainMask, YES);
        NSString *documentsDirectory = [paths objectAtIndex:0];
        NSString *destinationPath = [documentsDirectory stringByAppendingPathComponent:[location lastPathComponent]];
        NSURL *destinationURL = [NSURL fileURLWithPath:destinationPath];

        NSError *fileError;
        [[NSFileManager defaultManager] moveItemAtURL:location toURL:destinationURL error:&fileError];
        if (fileError) {
            NSLog(@"File moving error: %@", fileError.localizedDescription);
            dispatch_async(dispatch_get_main_queue(), ^{
                [self stopProgressTimer];
            });
            return;
        }

        dispatch_async(dispatch_get_main_queue(), ^{
            [self stopProgressTimer];
            if (self.downloadCallback) {
                self.downloadCallback(destinationURL);
                [self startBlinking];
            }
        });
    }];

    [downloadTask resume];

    [self trackDownloadProgress:downloadTask];
}

- (void)trackDownloadProgress:(NSURLSessionDownloadTask *)downloadTask {
    // Update at 30 Hz and let the circle animate path changes smoothly.
    __weak typeof(self) weakSelf = self;
    self.progressTimer = [NSTimer scheduledTimerWithTimeInterval:(1.0/30.0) repeats:YES block:^(NSTimer * _Nonnull timer) {
        DODownloadViewController *strongSelf = weakSelf;
        if (!strongSelf) {
            [timer invalidate];
            return;
        }
        if (strongSelf.circleView.progress >= 0.99) {
            [timer invalidate];
            strongSelf.progressTimer = nil;
            [strongSelf.circleView setProgress:1.0 animated:YES];
            return;
        }

        if (downloadTask.countOfBytesExpectedToReceive > 0) {
            // Use the real download progress value.
            float progress = (float) downloadTask.countOfBytesReceived / (float) downloadTask.countOfBytesExpectedToReceive;
            if (strongSelf.circleView.progress < progress) {
                float smoothed = strongSelf.circleView.progress + (progress - strongSelf.circleView.progress) * 0.25;
                [strongSelf.circleView setProgress:smoothed animated:YES];
            }
        }
    }];
}

- (void)startBlinking {
    self.titleLabel.text = DOLocalizedString(@"Update_Status_Installing");
    self.descriptionLabel.text = DOLocalizedString(@"Update_Status_Subtitle_Restart_Soon");
    // VoiceOver must announce the Installing state, not Downloading.
    self.circleView.accessibilityLabel = DOLocalizedString(@"Update_Status_Installing");
    self.installing = YES;
    [self updateInstallingPulse];
}

- (void)updateInstallingPulse {
    if (!self.installing) {
        return;
    }
    if (![NSThread isMainThread]) {
        __weak typeof(self) weakSelf = self;
        dispatch_async(dispatch_get_main_queue(), ^{
            [weakSelf updateInstallingPulse];
        });
        return;
    }
    if (![DODesignSystem isAnimationsEnabled]) {
        // Animations are off in Settings: no pulse animation.
        [self stopInstallingPulse];
        return;
    }
    if ([DODesignSystem isReduceMotionEnabled]) {
        // Non-motion alternative: no pulse animation.
        [self stopInstallingPulse];
        return;
    }
    if ([UIApplication sharedApplication].applicationState == UIApplicationStateBackground) {
        // Do not run the pulse while the app is in the background.
        [self stopInstallingPulse];
        return;
    }
    if ([self.circleView.layer animationForKey:@"pulseAnimation"] != nil) {
        // A pulse is already running: never add a duplicate animation.
        return;
    }

    CABasicAnimation *pulse = [CABasicAnimation animationWithKeyPath:@"opacity"];
    pulse.fromValue = @1.0;
    pulse.toValue = @0.7;
    pulse.duration = 0.5;
    pulse.autoreverses = YES;
    pulse.repeatCount = INFINITY;
    pulse.timingFunction = [CAMediaTimingFunction functionWithName:kCAMediaTimingFunctionEaseInEaseOut];
    [self.circleView.layer addAnimation:pulse forKey:@"pulseAnimation"];
}

- (void)stopInstallingPulse {
    [self.circleView.layer removeAnimationForKey:@"pulseAnimation"];
    self.circleView.alpha = 1.0;
}

- (void)handleAppDidEnterBackground:(NSNotification *)notification {
    [self stopInstallingPulse];
}

- (void)handleAppWillEnterForeground:(NSNotification *)notification {
    [self updateInstallingPulse];
}

- (void)handleAnimationPreferencesChanged:(NSNotification *)notification {
    [self updateInstallingPulse];
}

- (void)stopProgressTimer {
    [self.progressTimer invalidate];
    self.progressTimer = nil;
}

- (void)dealloc {
    [[NSNotificationCenter defaultCenter] removeObserver:self];
    [self.progressTimer invalidate];
    self.progressTimer = nil;
}

#pragma mark - Status Bar

- (UIStatusBarStyle)preferredStatusBarStyle
{
    return UIStatusBarStyleLightContent;
}


@end
