import type { ReactNode } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import logo from '../../../assets/brand/kanvexa-logo-v1.png';
import { Button, Icon, radius, spacing, typography, useTheme } from '../../ui';

export function AuthText({
  children,
  error = false,
}: {
  children: ReactNode;
  error?: boolean;
}) {
  const c = useTheme();
  return (
    <Text
      accessibilityLiveRegion="polite"
      style={[
        typography.caption,
        { color: error ? c.danger : c.textSecondary },
      ]}
    >
      {children}
    </Text>
  );
}
export function AuthLink({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Button
      variant="link"
      label={label}
      onPress={onPress}
      disabled={disabled}
    />
  );
}
export function AuthIcon({
  kind,
}: {
  kind: 'mail' | 'lock' | 'person' | 'check';
}) {
  return <Icon name={kind === 'person' ? 'account' : kind} size={20} />;
}

export function AuthFrame({
  title,
  subtitle,
  children,
  back,
  illustration = false,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  back?: () => void;
  illustration?: boolean;
}) {
  const c = useTheme();
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: c.background }}
      edges={['top', 'bottom', 'left', 'right']}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
          contentContainerStyle={styles.scroll}
        >
          <View style={styles.content}>
            {back && (
              <View style={{ alignSelf: 'flex-start' }}>
                <Button variant="link" label="Back" onPress={back} />
              </View>
            )}
            <View style={styles.brand}>
              <Image
                source={logo}
                accessibilityLabel="Kanvexa logo"
                resizeMode="contain"
                style={{ width: 32, height: 32 }}
              />
            </View>
            {illustration && (
              <View
                accessible={false}
                style={{
                  alignSelf: 'center',
                  width: 64,
                  height: 64,
                  borderRadius: radius.card,
                  backgroundColor: c.primaryTint,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon name="mail" size={24} color={c.primary} />
              </View>
            )}
            <View style={{ gap: spacing.xs }}>
              <Text
                accessibilityRole="header"
                style={[typography.title, { color: c.text }]}
              >
                {title}
              </Text>
              <Text style={[typography.caption, { color: c.textSecondary }]}>
                {subtitle}
              </Text>
            </View>
            {children}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  scroll: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.huge,
  },
  content: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    gap: spacing.md,
  },
  brand: {
    alignItems: 'center',
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
});
