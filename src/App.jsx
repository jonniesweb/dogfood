import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  Animated,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import DateField from './DateField';
import poppyFace from './poppy-face.png';
import {calculateAge, calculateFood, calculateTravelPlan} from './calculations';
import storage from './storage';

const COLORS = {
  ink: '#272343',
  muted: '#6F6A80',
  primary: '#6552D0',
  primaryDark: '#4E3DB4',
  primarySoft: '#EEEAFE',
  surface: '#FFFEFF',
  border: '#DDD8EC',
  background: '#F3F0FC',
  backgroundAccent: '#E7F4FF',
  danger: '#B42318',
};

const POPPY_FACES = [
  {top: '5%', left: '5%', size: 150, opacity: 0.16, duration: 12000},
  {top: '12%', left: '76%', size: 190, opacity: 0.13, duration: 17000},
  {top: '35%', left: '2%', size: 180, opacity: 0.12, duration: 15000},
  {top: '43%', left: '80%', size: 145, opacity: 0.17, duration: 13000},
  {top: '66%', left: '8%', size: 200, opacity: 0.11, duration: 19000},
  {top: '72%', left: '72%', size: 175, opacity: 0.14, duration: 16000},
  {top: '88%', left: '28%', size: 140, opacity: 0.13, duration: 14000},
  {top: '92%', left: '82%', size: 185, opacity: 0.1, duration: 18000},
];

function usePersistentState(key, defaultValue) {
  const [value, setValue] = useState(defaultValue);
  const hydrated = useRef(false);

  useEffect(() => {
    let active = true;

    storage
      .getItem(key)
      .then(savedValue => {
        if (active && savedValue !== null) {
          setValue(savedValue);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) {
          hydrated.current = true;
        }
      });

    return () => {
      active = false;
    };
  }, [key]);

  useEffect(() => {
    if (hydrated.current) {
      storage.setItem(key, String(value)).catch(() => {});
    }
  }, [key, value]);

  return [value, setValue];
}

function FloatingPoppy({face, index}) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(progress, {
        toValue: 1,
        duration: face.duration,
        useNativeDriver: false,
      }),
    );
    animation.start();
    return () => animation.stop();
  }, [face.duration, progress]);

  const rotation = progress.interpolate({
    inputRange: [0, 1],
    outputRange: index % 2 === 0 ? ['0deg', '360deg'] : ['360deg', '0deg'],
  });
  const drift = progress.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [-12, 14, -12],
  });

  return (
    <Animated.View
      style={[
        styles.poppy,
        {
          top: face.top,
          left: face.left,
          opacity: face.opacity,
          transform: [{translateY: drift}, {rotate: rotation}],
        },
      ]}>
      <Image
        accessibilityIgnoresInvertColors
        source={poppyFace}
        style={{width: face.size, height: face.size}}
      />
    </Animated.View>
  );
}

function AnimatedPoppyBackground() {
  return (
    <View pointerEvents="none" style={styles.background}>
      <View style={styles.backgroundAccent} />
      {POPPY_FACES.map((face, index) => (
        <FloatingPoppy face={face} index={index} key={`${face.top}-${face.left}`} />
      ))}
    </View>
  );
}

function FieldLabel({children}) {
  return <Text style={styles.fieldLabel}>{children}</Text>;
}

function Choice({checked, label, onPress}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{checked}}
      onPress={onPress}
      style={({pressed}) => [
        styles.choice,
        checked && styles.choiceSelected,
        pressed && styles.choicePressed,
      ]}>
      <View style={[styles.radioOuter, checked && styles.radioOuterSelected]}>
        {checked && <View style={styles.radioInner} />}
      </View>
      <Text style={[styles.choiceText, checked && styles.choiceTextSelected]}>{label}</Text>
    </Pressable>
  );
}

function Metric({label, value, detail, style}) {
  return (
    <View style={[styles.metric, style]}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricValue}>{value}</Text>
      {detail ? <Text style={styles.metricDetail}>{detail}</Text> : null}
    </View>
  );
}

function SectionTitle({eyebrow, title, description}) {
  return (
    <View style={styles.sectionHeading}>
      {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
      <Text accessibilityRole="header" style={styles.sectionTitle}>
        {title}
      </Text>
      {description ? <Text style={styles.sectionDescription}>{description}</Text> : null}
    </View>
  );
}

export default function App() {
  const [weight, setWeight] = usePersistentState('dogWeight', '10');
  const [birthDate, setBirthDate] = usePersistentState('dogBirthDate', '');
  const [servingsPerDay, setServingsPerDay] = usePersistentState('servingsPerDay', '3');
  const [travelStart, setTravelStart] = usePersistentState('travelStart', '');
  const [travelEnd, setTravelEnd] = usePersistentState('travelEnd', '');
  const [travelMode, setTravelMode] = usePersistentState('travelMode', 'mix');

  const result = useMemo(() => calculateFood(weight, birthDate), [weight, birthDate]);
  const age = useMemo(() => calculateAge(birthDate), [birthDate]);
  const travelPlan = useMemo(
    () => calculateTravelPlan(result, travelStart, travelEnd, travelMode),
    [result, travelEnd, travelMode, travelStart],
  );
  const servings = Number.parseInt(servingsPerDay, 10);

  return (
    <View style={styles.app}>
      <AnimatedPoppyBackground />
      <ScrollView
        contentContainerStyle={styles.page}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={Platform.OS !== 'web'}>
        <View style={styles.card}>
          <View style={styles.hero}>
            <View style={styles.heroIcon}>
              <Image source={poppyFace} style={styles.heroImage} />
            </View>
            <View style={styles.heroCopy}>
              <Text style={styles.eyebrow}>POPPY'S PORTION PLANNER</Text>
              <Text accessibilityRole="header" style={styles.title}>
                Dog Food Calculator
              </Text>
              <Text style={styles.subtitle}>Daily portions and trip totals, in one happy place.</Text>
            </View>
          </View>

          <View style={styles.section}>
            <SectionTitle title="About your dog" />
            <View style={styles.fieldRow}>
              <View style={styles.fieldColumn}>
                <FieldLabel>Weight</FieldLabel>
                <View style={styles.inputWithSuffix}>
                  <TextInput
                    accessibilityLabel="Dog weight in pounds"
                    inputMode="decimal"
                    onChangeText={setWeight}
                    placeholder="Enter weight"
                    placeholderTextColor={COLORS.muted}
                    style={[styles.textInput, styles.suffixedInput]}
                    value={weight}
                  />
                  <Text style={styles.inputSuffix}>lbs</Text>
                </View>
              </View>
              <View style={styles.fieldColumn}>
                <FieldLabel>Birth date</FieldLabel>
                <DateField
                  accessibilityLabel="Dog birth date"
                  maximumDate={new Date().toISOString().slice(0, 10)}
                  onChangeText={setBirthDate}
                  placeholder="YYYY-MM-DD"
                  style={styles.textInput}
                  value={birthDate}
                />
                {age ? (
                  <Text style={styles.fieldHint}>
                    {age.weeks} weeks old ({age.months} months)
                  </Text>
                ) : birthDate ? (
                  <Text style={styles.errorText}>Enter a valid date that is not in the future.</Text>
                ) : null}
              </View>
            </View>

            <FieldLabel>Servings per day</FieldLabel>
            <View accessibilityRole="radiogroup" style={styles.choiceRow}>
              {['2', '3'].map(option => (
                <Choice
                  checked={servingsPerDay === option}
                  key={option}
                  label={`${option} servings`}
                  onPress={() => setServingsPerDay(option)}
                />
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <SectionTitle
              eyebrow="DAILY PLAN"
              title="Portion guide"
              description="Choose one food type, or split the mixed amounts evenly at each meal."
            />
            {result ? (
              <>
                <View style={styles.metricsGrid}>
                  <Metric
                    label="Raw per day"
                    value={`${result.raw.toFixed(0)} g`}
                    detail={`${(result.raw / servings).toFixed(0)} g per serving`}
                  />
                  <Metric
                    label="Kibble per day"
                    value={`${result.kibble.toFixed(0)} g`}
                    detail={`${(result.kibble / servings).toFixed(0)} g per serving`}
                  />
                </View>
                <View style={styles.mixCallout}>
                  <Text style={styles.mixTitle}>50 / 50 mixed serving</Text>
                  <Text style={styles.mixText}>
                    <Text style={styles.strong}>{(result.raw / servings / 2).toFixed(0)} g</Text> raw +{' '}
                    <Text style={styles.strong}>{(result.kibble / servings / 2).toFixed(0)} g</Text> kibble
                  </Text>
                </View>
              </>
            ) : (
              <Text style={styles.emptyText}>Enter a valid weight and birth date to see portions.</Text>
            )}
          </View>

          <View style={[styles.section, styles.lastSection]}>
            <SectionTitle
              eyebrow="TRAVEL PACKING"
              title="Plan the whole trip"
              description="Dates are inclusive, so arrival and departure days are both covered."
            />
            <View style={styles.fieldRow}>
              <View style={styles.fieldColumn}>
                <FieldLabel>Start date</FieldLabel>
                <DateField
                  accessibilityLabel="Travel start date"
                  maximumDate={travelEnd || undefined}
                  onChangeText={setTravelStart}
                  placeholder="YYYY-MM-DD"
                  style={styles.textInput}
                  value={travelStart}
                />
              </View>
              <View style={styles.fieldColumn}>
                <FieldLabel>End date</FieldLabel>
                <DateField
                  accessibilityLabel="Travel end date"
                  minimumDate={travelStart || undefined}
                  onChangeText={setTravelEnd}
                  placeholder="YYYY-MM-DD"
                  style={styles.textInput}
                  value={travelEnd}
                />
              </View>
            </View>

            <FieldLabel>What to pack</FieldLabel>
            <View accessibilityRole="radiogroup" style={styles.choiceRow}>
              <Choice
                checked={travelMode === 'kibble'}
                label="Kibble only"
                onPress={() => setTravelMode('kibble')}
              />
              <Choice
                checked={travelMode === 'mix'}
                label="Mix (50 / 50)"
                onPress={() => setTravelMode('mix')}
              />
            </View>

            {!result ? (
              <Text style={styles.emptyText}>Add your dog's details above to calculate travel amounts.</Text>
            ) : travelPlan?.error ? (
              <Text style={styles.errorText}>{travelPlan.error}</Text>
            ) : travelPlan ? (
              <View style={styles.travelResult}>
                <Text style={styles.travelTitle}>
                  Pack for {travelPlan.days} {travelPlan.days === 1 ? 'day' : 'days'}
                </Text>
                {travelPlan.rawTotal > 0 ? (
                  <Metric
                    style={styles.travelMetric}
                    label="Raw food"
                    value={`${travelPlan.rawTotal.toFixed(0)} g`}
                    detail={`${(travelPlan.rawTotal / 1000).toFixed(2)} kg`}
                  />
                ) : null}
                <Metric
                  style={styles.travelMetric}
                  label="Kibble"
                  value={`${travelPlan.kibbleTotal.toFixed(0)} g`}
                  detail={`${(travelPlan.kibbleTotal / 1000).toFixed(2)} kg / ${travelPlan.kibbleCups.toFixed(1)} cups`}
                />
                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>Total to bring</Text>
                  <Text style={styles.totalValue}>
                    {travelPlan.grandTotal.toFixed(0)} g ({(travelPlan.grandTotal / 1000).toFixed(2)} kg)
                  </Text>
                </View>
              </View>
            ) : null}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  app: {flex: 1, backgroundColor: COLORS.background},
  background: {...StyleSheet.absoluteFillObject, overflow: 'hidden'},
  backgroundAccent: {
    position: 'absolute',
    width: '70%',
    height: '65%',
    top: '-15%',
    right: '-20%',
    borderRadius: 999,
    backgroundColor: COLORS.backgroundAccent,
    opacity: 0.8,
  },
  poppy: {position: 'absolute'},
  page: {flexGrow: 1, alignItems: 'center', paddingHorizontal: 20, paddingVertical: 36},
  card: {
    width: '100%',
    maxWidth: 720,
    overflow: 'hidden',
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.9)',
    backgroundColor: 'rgba(255,254,255,0.96)',
    shadowColor: '#2A1F5E',
    shadowOffset: {width: 0, height: 18},
    shadowOpacity: 0.16,
    shadowRadius: 40,
    elevation: 8,
  },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    paddingHorizontal: 30,
    paddingVertical: 28,
    backgroundColor: COLORS.primarySoft,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  heroIcon: {
    width: 84,
    height: 84,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 24,
    backgroundColor: COLORS.surface,
    transform: [{rotate: '-4deg'}],
    shadowColor: COLORS.primaryDark,
    shadowOffset: {width: 0, height: 7},
    shadowOpacity: 0.14,
    shadowRadius: 14,
  },
  heroImage: {width: 76, height: 76},
  heroCopy: {flex: 1},
  eyebrow: {
    marginBottom: 5,
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.3,
  },
  title: {color: COLORS.ink, fontSize: 30, lineHeight: 35, fontWeight: '800'},
  subtitle: {marginTop: 7, color: COLORS.muted, fontSize: 14, lineHeight: 20},
  section: {paddingHorizontal: 30, paddingVertical: 28, borderBottomWidth: 1, borderBottomColor: COLORS.border},
  lastSection: {borderBottomWidth: 0},
  sectionHeading: {marginBottom: 19},
  sectionTitle: {color: COLORS.ink, fontSize: 20, lineHeight: 26, fontWeight: '800'},
  sectionDescription: {maxWidth: 560, marginTop: 6, color: COLORS.muted, fontSize: 13, lineHeight: 19},
  fieldRow: {flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginBottom: 19},
  fieldColumn: {flexGrow: 1, flexBasis: 240, minWidth: 0},
  fieldLabel: {marginBottom: 8, color: COLORS.ink, fontSize: 13, fontWeight: '700'},
  textInput: {
    width: '100%',
    minHeight: 44,
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 11,
    backgroundColor: COLORS.surface,
    color: COLORS.ink,
    fontSize: 15,
  },
  inputWithSuffix: {position: 'relative', justifyContent: 'center'},
  suffixedInput: {paddingRight: 48},
  inputSuffix: {position: 'absolute', right: 14, color: COLORS.muted, fontSize: 13},
  fieldHint: {marginTop: 6, color: COLORS.muted, fontSize: 11},
  choiceRow: {flexDirection: 'row', flexWrap: 'wrap', gap: 10},
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 40,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 999,
    backgroundColor: COLORS.surface,
  },
  choiceSelected: {borderColor: COLORS.primary, backgroundColor: COLORS.primarySoft},
  choicePressed: {opacity: 0.72},
  radioOuter: {
    width: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.muted,
    borderRadius: 8,
  },
  radioOuterSelected: {borderColor: COLORS.primary},
  radioInner: {width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.primary},
  choiceText: {color: COLORS.ink, fontSize: 13, fontWeight: '600'},
  choiceTextSelected: {color: COLORS.primaryDark},
  metricsGrid: {flexDirection: 'row', flexWrap: 'wrap', gap: 12},
  metric: {
    flexGrow: 1,
    flexBasis: 230,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 15,
    backgroundColor: COLORS.surface,
  },
  metricLabel: {color: COLORS.muted, fontSize: 12, fontWeight: '700'},
  metricValue: {marginTop: 5, color: COLORS.ink, fontSize: 22, fontWeight: '800'},
  metricDetail: {marginTop: 3, color: COLORS.muted, fontSize: 12},
  mixCallout: {marginTop: 12, padding: 16, borderRadius: 15, backgroundColor: COLORS.primarySoft},
  mixTitle: {color: COLORS.primaryDark, fontSize: 12, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.6},
  mixText: {marginTop: 6, color: COLORS.ink, fontSize: 15},
  strong: {fontWeight: '800'},
  emptyText: {paddingVertical: 8, color: COLORS.muted, fontSize: 14, lineHeight: 20},
  errorText: {marginTop: 8, color: COLORS.danger, fontSize: 12, lineHeight: 17},
  travelResult: {marginTop: 20, padding: 18, gap: 10, borderRadius: 18, backgroundColor: '#F7F5FD'},
  travelMetric: {flexGrow: 0, flexBasis: 'auto'},
  travelTitle: {marginBottom: 2, color: COLORS.ink, fontSize: 17, fontWeight: '800'},
  totalRow: {marginTop: 2, paddingTop: 14, borderTopWidth: 1, borderTopColor: COLORS.border},
  totalLabel: {color: COLORS.muted, fontSize: 12, fontWeight: '700'},
  totalValue: {marginTop: 4, color: COLORS.primaryDark, fontSize: 17, fontWeight: '800'},
});
