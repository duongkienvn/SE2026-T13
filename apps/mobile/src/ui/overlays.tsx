import { useEffect, useState, type ReactNode } from 'react';
import {
  AccessibilityInfo,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from './Icon';
import { Button } from './controls';
import { density, radius, spacing, typography, useTheme } from './theme';

export function Overlay({
  visible,
  onDismiss,
  title,
  children,
  footer,
  placement = 'center',
  dismissible = true,
  dismissLabel = 'Dismiss',
  respectReducedMotion = true,
  showHandle = false,
}: {
  visible: boolean;
  onDismiss: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  placement?: 'center' | 'bottom';
  dismissible?: boolean;
  dismissLabel?: string;
  respectReducedMotion?: boolean;
  showHandle?: boolean;
}) {
  const c = useTheme();
  const [reduceMotion, setReduceMotion] = useState(true);
  useEffect(() => {
    if (!respectReducedMotion) return;
    let active = true;
    let receivedEvent = false;
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      (value) => {
        receivedEvent = true;
        setReduceMotion(value);
      },
    );
    void AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => {
        if (active && !receivedEvent) setReduceMotion(value);
      })
      .catch(() => undefined);
    return () => {
      active = false;
      subscription.remove();
    };
  }, [respectReducedMotion]);
  return (
    <Modal
      visible={visible}
      transparent
      animationType={respectReducedMotion && reduceMotion ? 'none' : 'fade'}
      onRequestClose={() => {
        if (dismissible) onDismiss();
      }}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1, backgroundColor: c.overlay }}
        accessibilityViewIsModal
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={dismissLabel}
          disabled={!dismissible}
          onPress={dismissible ? onDismiss : undefined}
          style={{ flex: 1 }}
        />
        <View
          style={{
            maxHeight: '85%',
            justifyContent: 'flex-end',
            marginHorizontal: placement === 'center' ? spacing.lg : 0,
          }}
        >
          <SafeAreaView
            edges={['bottom']}
            style={{
              backgroundColor: c.surfaceRaised,
              width: '100%',
              maxWidth: placement === 'center' ? density.overlayMax : undefined,
              alignSelf: 'center',
              borderTopLeftRadius: radius.surface,
              borderTopRightRadius: radius.surface,
              ...(footer ? { flexShrink: 1 } : {}),
              ...(placement === 'center'
                ? {
                    marginBottom: spacing.xxl,
                    borderRadius: radius.surface,
                  }
                : {}),
            }}
          >
            {showHandle && (
              <View
                accessibilityElementsHidden
                importantForAccessibility="no"
                style={{
                  alignSelf: 'center',
                  width: 36,
                  height: 4,
                  marginTop: spacing.md,
                  borderRadius: radius.pill,
                  backgroundColor: c.controlBorder,
                }}
              />
            )}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: spacing.sm,
                paddingHorizontal: spacing.lg,
                paddingTop: spacing.sm,
              }}
            >
              <Text
                accessibilityRole="header"
                style={[
                  typography.section,
                  { color: c.text, flex: 1, minWidth: 120 },
                ]}
              >
                {title}
              </Text>
              {dismissible && (
                <Button
                  variant="icon"
                  label={`Close ${title}`}
                  icon={<Icon name="close" />}
                  onPress={onDismiss}
                />
              )}
            </View>
            <ScrollView
              keyboardShouldPersistTaps="handled"
              style={footer ? { flexShrink: 1 } : undefined}
              contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}
            >
              {children}
            </ScrollView>
            {footer && (
              <View
                style={{
                  paddingHorizontal: spacing.lg,
                  paddingVertical: spacing.sm,
                  borderTopWidth: 0.5,
                  borderTopColor: c.border,
                }}
              >
                {footer}
              </View>
            )}
          </SafeAreaView>
        </View>
        {placement === 'center' && (
          <Pressable
            accessible={false}
            disabled={!dismissible}
            onPress={dismissible ? onDismiss : undefined}
            style={{ flex: 1 }}
          />
        )}
      </KeyboardAvoidingView>
    </Modal>
  );
}
export function BottomSheet(
  props: Omit<Parameters<typeof Overlay>[0], 'placement'>,
) {
  return <Overlay showHandle {...props} placement="bottom" />;
}
export function Dialog(
  props: Omit<Parameters<typeof Overlay>[0], 'placement'>,
) {
  return <Overlay {...props} placement="center" />;
}
export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
  destructive,
  loading,
  confirmDisabled,
  dismissLabel,
}: {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  destructive?: boolean;
  loading?: boolean;
  confirmDisabled?: boolean;
  dismissLabel?: string;
}) {
  const c = useTheme();
  return (
    <Dialog
      visible={visible}
      title={title}
      onDismiss={onCancel}
      dismissible={!loading}
      dismissLabel={dismissLabel}
    >
      <Text style={[typography.body, { color: c.textSecondary }]}>
        {message}
      </Text>
      <Button
        label={confirmLabel}
        onPress={onConfirm}
        variant={destructive ? 'destructive' : 'primary'}
        loading={loading}
        disabled={confirmDisabled}
      />
      <Button
        label={cancelLabel}
        onPress={onCancel}
        variant="secondary"
        disabled={loading}
      />
    </Dialog>
  );
}
export function UnsavedChangesPrompt({
  visible,
  onDiscard,
  onKeepEditing,
  title = 'Discard changes?',
  message = 'Your unsaved changes will be lost.',
  discardLabel = 'Discard',
  keepEditingLabel = 'Keep editing',
  dismissLabel,
}: {
  visible: boolean;
  onDiscard: () => void;
  onKeepEditing: () => void;
  title?: string;
  message?: string;
  discardLabel?: string;
  keepEditingLabel?: string;
  dismissLabel?: string;
}) {
  return (
    <ConfirmDialog
      visible={visible}
      title={title}
      message={message}
      confirmLabel={discardLabel}
      cancelLabel={keepEditingLabel}
      dismissLabel={dismissLabel}
      destructive
      onConfirm={onDiscard}
      onCancel={onKeepEditing}
    />
  );
}
export function Snackbar({
  message,
  action,
}: {
  message: string;
  action?: ReactNode;
}) {
  const c = useTheme();
  return (
    <View
      accessibilityLiveRegion="polite"
      style={{
        backgroundColor: c.surfaceSoft,
        borderColor: c.border,
        borderRadius: radius.control,
        padding: spacing.md,
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: spacing.md,
      }}
    >
      <Text
        style={[typography.body, { color: c.text, flex: 1, minWidth: 120 }]}
      >
        {message}
      </Text>
      {action}
    </View>
  );
}
