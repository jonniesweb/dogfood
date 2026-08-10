import React, {useMemo, useState} from 'react';
import {Modal, Pressable, StyleSheet, Text, View} from 'react-native';
import dayjs from 'dayjs';

import {
  calendarDays,
  formatIsoDate,
  initialCalendarMonth,
  isDateDisabled,
  monthHasSelectableDate,
  parseIsoDate,
} from './calendar';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function NavigationButton({accessibilityLabel, disabled, label, onPress}) {
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{disabled}}
      disabled={disabled}
      onPress={onPress}
      style={({pressed}) => [styles.navigationButton, disabled && styles.disabled, pressed && styles.pressed]}
    >
      <Text style={styles.navigationButtonText}>{label}</Text>
    </Pressable>
  );
}

export default function DateField({
  accessibilityLabel,
  maximumDate,
  minimumDate,
  onChangeText,
  placeholder,
  style,
  value,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [visibleMonth, setVisibleMonth] = useState(() => initialCalendarMonth(value, minimumDate, maximumDate));
  const selectedDate = parseIsoDate(value);
  const days = useMemo(() => calendarDays(visibleMonth), [visibleMonth]);

  const openCalendar = () => {
    setVisibleMonth(initialCalendarMonth(value, minimumDate, maximumDate));
    setIsOpen(true);
  };

  const selectDate = date => {
    onChangeText(formatIsoDate(date));
    setIsOpen(false);
  };

  const shiftMonth = amount => setVisibleMonth(current => current.add(amount, 'month'));
  const previousYear = visibleMonth.subtract(1, 'year');
  const previousMonth = visibleMonth.subtract(1, 'month');
  const nextMonth = visibleMonth.add(1, 'month');
  const nextYear = visibleMonth.add(1, 'year');
  const today = dayjs().startOf('day');

  return (
    <>
      <Pressable
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="button"
        accessibilityValue={{text: value || 'No date selected'}}
        onPress={openCalendar}
        style={({pressed}) => [style, styles.field, pressed && styles.fieldPressed]}
      >
        <Text style={[styles.fieldText, !value && styles.placeholder]}>{value || placeholder}</Text>
        <Text accessibilityElementsHidden importantForAccessibility="no" style={styles.calendarIcon}>
          ▾
        </Text>
      </Pressable>

      <Modal animationType="fade" onRequestClose={() => setIsOpen(false)} transparent visible={isOpen}>
        <View style={styles.modalRoot}>
          <Pressable
            accessibilityLabel="Close calendar"
            onPress={() => setIsOpen(false)}
            style={StyleSheet.absoluteFill}
          />
          <View accessibilityViewIsModal style={styles.calendarCard}>
            <View style={styles.header}>
              <View style={styles.navigationGroup}>
                <NavigationButton
                  accessibilityLabel="Previous year"
                  disabled={!monthHasSelectableDate(previousYear, minimumDate, maximumDate)}
                  label="‹‹"
                  onPress={() => shiftMonth(-12)}
                />
                <NavigationButton
                  accessibilityLabel="Previous month"
                  disabled={!monthHasSelectableDate(previousMonth, minimumDate, maximumDate)}
                  label="‹"
                  onPress={() => shiftMonth(-1)}
                />
              </View>
              <Text accessibilityRole="header" style={styles.monthTitle}>
                {visibleMonth.format('MMMM YYYY')}
              </Text>
              <View style={styles.navigationGroup}>
                <NavigationButton
                  accessibilityLabel="Next month"
                  disabled={!monthHasSelectableDate(nextMonth, minimumDate, maximumDate)}
                  label="›"
                  onPress={() => shiftMonth(1)}
                />
                <NavigationButton
                  accessibilityLabel="Next year"
                  disabled={!monthHasSelectableDate(nextYear, minimumDate, maximumDate)}
                  label="››"
                  onPress={() => shiftMonth(12)}
                />
              </View>
            </View>

            <View style={styles.weekRow}>
              {WEEKDAYS.map(weekday => (
                <Text key={weekday} style={styles.weekday}>
                  {weekday}
                </Text>
              ))}
            </View>

            <View style={styles.daysGrid}>
              {days.map(date => {
                const isoDate = formatIsoDate(date);
                const disabled = isDateDisabled(date, minimumDate, maximumDate);
                const isSelected = selectedDate?.isSame(date, 'day');
                const isCurrentMonth = date.month() === visibleMonth.month();
                const isToday = date.isSame(today, 'day');

                return (
                  <Pressable
                    accessibilityLabel={`Choose ${date.format('MMMM D, YYYY')}`}
                    accessibilityRole="button"
                    accessibilityState={{
                      disabled,
                      selected: Boolean(isSelected),
                    }}
                    disabled={disabled}
                    key={isoDate}
                    onPress={() => selectDate(date)}
                    style={({pressed}) => [
                      styles.dayButton,
                      isToday && styles.todayButton,
                      isSelected && styles.selectedDayButton,
                      disabled && styles.disabled,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayText,
                        !isCurrentMonth && styles.adjacentMonthText,
                        isToday && styles.todayText,
                        isSelected && styles.selectedDayText,
                      ]}
                    >
                      {date.date()}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.footer}>
              {value ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    onChangeText('');
                    setIsOpen(false);
                  }}
                  style={({pressed}) => [styles.footerButton, pressed && styles.pressed]}
                >
                  <Text style={styles.footerButtonText}>Clear</Text>
                </Pressable>
              ) : (
                <View />
              )}
              <View style={styles.footerActions}>
                {!isDateDisabled(today, minimumDate, maximumDate) ? (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => selectDate(today)}
                    style={({pressed}) => [styles.footerButton, pressed && styles.pressed]}
                  >
                    <Text style={styles.footerButtonText}>Today</Text>
                  </Pressable>
                ) : null}
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setIsOpen(false)}
                  style={({pressed}) => [styles.doneButton, pressed && styles.pressed]}
                >
                  <Text style={styles.doneButtonText}>Cancel</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fieldPressed: {borderColor: '#7657C8', backgroundColor: '#F5F0FF'},
  fieldText: {color: '#262338', fontSize: 15},
  placeholder: {color: '#777085'},
  calendarIcon: {
    marginLeft: 12,
    color: '#7657C8',
    fontSize: 16,
    fontWeight: '800',
  },
  modalRoot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: 'rgba(31, 27, 47, 0.42)',
  },
  calendarCard: {
    width: 372,
    maxWidth: '100%',
    padding: 18,
    borderWidth: 1,
    borderColor: '#DED7EF',
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    shadowColor: '#1F1B2F',
    shadowOffset: {width: 0, height: 12},
    shadowOpacity: 0.2,
    shadowRadius: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  navigationGroup: {flexDirection: 'row', gap: 4},
  navigationButton: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: '#F0EBFA',
  },
  navigationButtonText: {
    color: '#5E43A8',
    fontSize: 18,
    lineHeight: 21,
    fontWeight: '800',
  },
  monthTitle: {
    flex: 1,
    color: '#262338',
    fontSize: 16,
    textAlign: 'center',
    fontWeight: '800',
  },
  weekRow: {flexDirection: 'row', marginTop: 18, marginBottom: 5},
  weekday: {
    flex: 1,
    color: '#777085',
    fontSize: 11,
    textAlign: 'center',
    fontWeight: '700',
  },
  daysGrid: {flexDirection: 'row', flexWrap: 'wrap'},
  dayButton: {
    width: '14.2857%',
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
    borderRadius: 10,
  },
  dayText: {color: '#262338', fontSize: 13, fontWeight: '600'},
  adjacentMonthText: {color: '#AAA3B9'},
  todayButton: {borderColor: '#B8A8E4'},
  todayText: {color: '#5E43A8', fontWeight: '800'},
  selectedDayButton: {borderColor: '#7657C8', backgroundColor: '#7657C8'},
  selectedDayText: {color: '#FFFFFF', fontWeight: '800'},
  disabled: {opacity: 0.28},
  pressed: {opacity: 0.66},
  footer: {
    minHeight: 34,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#ECE7F5',
  },
  footerActions: {flexDirection: 'row', gap: 8},
  footerButton: {
    minHeight: 32,
    justifyContent: 'center',
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  footerButtonText: {color: '#5E43A8', fontSize: 12, fontWeight: '700'},
  doneButton: {
    minHeight: 32,
    justifyContent: 'center',
    paddingHorizontal: 13,
    borderRadius: 8,
    backgroundColor: '#7657C8',
  },
  doneButtonText: {color: '#FFFFFF', fontSize: 12, fontWeight: '800'},
});
