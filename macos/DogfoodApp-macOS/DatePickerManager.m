#import <AppKit/AppKit.h>
#import <React/RCTViewManager.h>

@interface DogfoodDatePickerView : NSView <NSPopoverDelegate>

@property(nonatomic, copy) NSString *value;
@property(nonatomic, copy) NSString *minimumDate;
@property(nonatomic, copy) NSString *maximumDate;
@property(nonatomic, copy) NSString *placeholder;
@property(nonatomic, copy) NSString *fieldLabel;
@property(nonatomic, copy) RCTBubblingEventBlock onChange;

@end

@implementation DogfoodDatePickerView {
  NSButton *_button;
  NSImageView *_calendarImage;
  NSDatePicker *_datePicker;
  NSPopover *_popover;
  NSDateFormatter *_isoFormatter;
  NSDateFormatter *_displayFormatter;
  NSDate *_selectedDate;
  NSString *_displayText;
  NSColor *_displayColor;
}

- (instancetype)initWithFrame:(NSRect)frame
{
  if (self = [super initWithFrame:frame]) {
    _isoFormatter = [NSDateFormatter new];
    _isoFormatter.calendar = [[NSCalendar alloc] initWithCalendarIdentifier:NSCalendarIdentifierGregorian];
    _isoFormatter.locale = [[NSLocale alloc] initWithLocaleIdentifier:@"en_US_POSIX"];
    _isoFormatter.timeZone = NSTimeZone.localTimeZone;
    _isoFormatter.dateFormat = @"yyyy-MM-dd";

    _displayFormatter = [NSDateFormatter new];
    _displayFormatter.dateStyle = NSDateFormatterMediumStyle;
    _displayFormatter.timeStyle = NSDateFormatterNoStyle;

    _displayText = @"YYYY-MM-DD";
    _displayColor = [NSColor colorWithSRGBRed:0.435 green:0.416 blue:0.502 alpha:1];

    _calendarImage = [[NSImageView alloc] initWithFrame:NSZeroRect];
    _calendarImage.image = [NSImage imageWithSystemSymbolName:@"calendar" accessibilityDescription:@"Calendar"];
    _calendarImage.contentTintColor = NSColor.controlAccentColor;
    [self addSubview:_calendarImage];

    _button = [NSButton buttonWithTitle:@"" target:self action:@selector(showCalendar:)];
    _button.bordered = NO;
    _button.transparent = YES;
    [self addSubview:_button];

    _datePicker = [[NSDatePicker alloc] initWithFrame:NSZeroRect];
    _datePicker.datePickerStyle = NSDatePickerStyleClockAndCalendar;
    _datePicker.datePickerMode = NSDatePickerModeSingle;
    _datePicker.datePickerElements = NSDatePickerElementFlagYearMonthDay;
    _datePicker.target = self;
    _datePicker.action = @selector(dateChanged:);

    NSViewController *controller = [NSViewController new];
    NSSize pickerSize = NSMakeSize(148, 150);
    NSSize contentSize = NSMakeSize(172, 174);
    controller.view = [[NSView alloc] initWithFrame:(NSRect){NSZeroPoint, contentSize}];
    _datePicker.frame = NSMakeRect(12, 12, pickerSize.width, pickerSize.height);
    [controller.view addSubview:_datePicker];

    _popover = [NSPopover new];
    _popover.behavior = NSPopoverBehaviorTransient;
    _popover.contentSize = controller.view.frame.size;
    _popover.contentViewController = controller;
    _popover.delegate = self;
  }
  return self;
}

- (BOOL)isFlipped
{
  return YES;
}

- (void)layout
{
  [super layout];
  _calendarImage.frame = NSMakeRect(MAX(13, NSWidth(self.bounds) - 31), (NSHeight(self.bounds) - 18) / 2, 18, 18);
  _button.frame = self.bounds;
}

- (void)drawRect:(NSRect)dirtyRect
{
  [super drawRect:dirtyRect];
  NSMutableParagraphStyle *paragraphStyle = [NSMutableParagraphStyle new];
  paragraphStyle.lineBreakMode = NSLineBreakByTruncatingTail;
  [_displayText drawInRect:NSMakeRect(13, (NSHeight(self.bounds) - 20) / 2, MAX(0, NSWidth(self.bounds) - 52), 20)
            withAttributes:@{
              NSFontAttributeName : [NSFont systemFontOfSize:15],
              NSForegroundColorAttributeName : _displayColor,
              NSParagraphStyleAttributeName : paragraphStyle,
            }];
}

- (NSDate *)dateFromString:(NSString *)value
{
  if (value.length != 10) {
    return nil;
  }
  return [_isoFormatter dateFromString:value];
}

- (NSDate *)clampedDate:(NSDate *)date
{
  NSDate *candidate = date ?: [NSDate date];
  if (_datePicker.minDate && [candidate compare:_datePicker.minDate] == NSOrderedAscending) {
    candidate = _datePicker.minDate;
  }
  if (_datePicker.maxDate && [candidate compare:_datePicker.maxDate] == NSOrderedDescending) {
    candidate = _datePicker.maxDate;
  }
  return candidate;
}

- (void)refreshButton
{
  NSString *title = _selectedDate ? [_displayFormatter stringFromDate:_selectedDate] : (_placeholder ?: @"YYYY-MM-DD");
  _displayText = title;
  _displayColor = _selectedDate ? [NSColor colorWithSRGBRed:0.153 green:0.137 blue:0.263 alpha:1]
                                  : [NSColor colorWithSRGBRed:0.435 green:0.416 blue:0.502 alpha:1];
  [self setNeedsDisplay:YES];
  _button.accessibilityLabel = _fieldLabel ?: @"Date";
  _button.accessibilityValue = _selectedDate ? title : @"No date selected";
}

- (void)setValue:(NSString *)value
{
  _value = [value copy];
  _selectedDate = [self dateFromString:value];
  _datePicker.dateValue = [self clampedDate:_selectedDate];
  [self refreshButton];
}

- (void)setMinimumDate:(NSString *)minimumDate
{
  _minimumDate = [minimumDate copy];
  _datePicker.minDate = [self dateFromString:minimumDate];
  _datePicker.dateValue = [self clampedDate:_selectedDate];
}

- (void)setMaximumDate:(NSString *)maximumDate
{
  _maximumDate = [maximumDate copy];
  _datePicker.maxDate = [self dateFromString:maximumDate];
  _datePicker.dateValue = [self clampedDate:_selectedDate];
}

- (void)setPlaceholder:(NSString *)placeholder
{
  _placeholder = [placeholder copy];
  [self refreshButton];
}

- (void)setFieldLabel:(NSString *)fieldLabel
{
  _fieldLabel = [fieldLabel copy];
  [self refreshButton];
}

- (void)showCalendar:(id)sender
{
  _datePicker.dateValue = [self clampedDate:_selectedDate];
  [_popover showRelativeToRect:_button.bounds ofView:_button preferredEdge:NSRectEdgeMaxY];
}

- (void)dateChanged:(NSDatePicker *)sender
{
  _selectedDate = sender.dateValue;
  _value = [_isoFormatter stringFromDate:_selectedDate];
  [self refreshButton];
  if (_onChange) {
    _onChange(@{@"value" : _value});
  }
  [_popover close];
}

@end

@interface DatePickerManager : RCTViewManager
@end

@implementation DatePickerManager

RCT_EXPORT_MODULE(DatePicker)

+ (BOOL)requiresMainQueueSetup
{
  return YES;
}

- (NSView *)view
{
  return [DogfoodDatePickerView new];
}

RCT_EXPORT_VIEW_PROPERTY(value, NSString)
RCT_EXPORT_VIEW_PROPERTY(minimumDate, NSString)
RCT_EXPORT_VIEW_PROPERTY(maximumDate, NSString)
RCT_EXPORT_VIEW_PROPERTY(placeholder, NSString)
RCT_EXPORT_VIEW_PROPERTY(fieldLabel, NSString)
RCT_EXPORT_VIEW_PROPERTY(onChange, RCTBubblingEventBlock)

@end
