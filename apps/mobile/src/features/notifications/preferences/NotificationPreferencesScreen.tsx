import { useRouter } from 'expo-router';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSessionSnapshot } from '../../../infrastructure/auth/SessionProvider';
import type { SessionIdentity } from '../../../infrastructure/api/session-client';
import { useDraftNavigation } from '../../../navigation/useDraftNavigation';
import {
  Button,
  ScreenHeader,
  Skeleton,
  UnsavedChangesPrompt,
  spacing,
  typography,
  useTheme,
} from '../../../ui';
import { PreferenceSections } from './PreferenceSections';
import { preferencesError } from './status';
import { usePreferences } from './usePreferences';
import { PushSection } from '../../push/context';

export function NotificationPreferencesScreen() {
  const session = useSessionSnapshot();
  if (session.status !== 'authenticated') return null;
  return (
    <Preferences
      key={session.user.id + ':' + session.generation}
      identity={{ userId: session.user.id, generation: session.generation }}
    />
  );
}
function Preferences({ identity }: { identity: SessionIdentity }) {
  const c = useTheme(),
    router = useRouter(),
    editor = usePreferences(identity);
  const { form, query, mutation } = editor;
  // An observation after an uncertain write is read-only, never a draft baseline.
  const preferences =
    form?.draft ?? (mutation.mustVerify ? query.data : undefined);
  const navigation = useDraftNavigation(editor, '/notification-preferences');
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.background }}>
      <ScrollView
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={{
          padding: spacing.lg,
          gap: spacing.md,
          width: '100%',
          maxWidth: 720,
          alignSelf: 'center',
        }}
        refreshControl={
          <RefreshControl
            refreshing={query.isRefetching}
            onRefresh={() => void editor.refresh()}
            tintColor={c.primary}
          />
        }
      >
        <ScreenHeader
          title="Notification preferences"
          subtitle="Choose which updates you receive."
          leading={
            <Button
              label="Back"
              variant="link"
              disabled={editor.pending}
              onPress={() =>
                router.canGoBack() ? router.back() : router.replace('/inbox')
              }
            />
          }
        />
        {mutation.pending === 'save' && (
          <Text
            accessibilityLiveRegion="polite"
            style={[typography.caption, { color: c.textSecondary }]}
          >
            Saving preferences… Please wait before leaving.
          </Text>
        )}
        {!editor.online && (
          <Text
            accessibilityLiveRegion="polite"
            style={[typography.caption, { color: c.textSecondary }]}
          >
            You’re offline. Your draft is kept; reconnect to load or save
            preferences.
          </Text>
        )}
        {!preferences && !query.isError && (
          <View accessibilityLiveRegion="polite" style={{ gap: spacing.sm }}>
            <Text style={[typography.caption, { color: c.textSecondary }]}>
              Loading notification preferences…
            </Text>
            <Skeleton height={100} />
            <Skeleton height={100} />
          </View>
        )}
        {query.isError && (
          <View style={{ gap: spacing.sm }}>
            <Text
              accessibilityLiveRegion="polite"
              style={[typography.caption, { color: c.textSecondary }]}
            >
              {form
                ? 'Couldn’t refresh preferences. Saved data may be stale; your draft is kept. '
                : ''}
              {preferencesError(query.error)}
            </Text>
            <Button
              label="Retry preferences"
              variant="secondary"
              disabled={!editor.canRefresh}
              onPress={() => void editor.refresh()}
            />
          </View>
        )}
        {!!mutation.error && (
          <Text
            accessibilityLiveRegion="polite"
            style={[typography.caption, { color: c.textSecondary }]}
          >
            {preferencesError(mutation.error, true)}
          </Text>
        )}
        {mutation.mustVerify && (
          <View style={{ gap: spacing.sm }}>
            <Text
              accessibilityLiveRegion="polite"
              style={[typography.caption, { color: c.textSecondary }]}
            >
              Save wasn’t confirmed. This server cannot confirm when that save
              has finished. Further saves are blocked to protect your choices.
              Checking values cannot unlock saving.{' '}
              {form ? 'Your draft is kept.' : 'Reported values are read-only.'}
            </Text>
            <Button
              label="Check server preferences"
              loading={mutation.pending === 'verify'}
              disabled={!editor.canRefresh}
              onPress={() => void editor.refresh()}
            />
          </View>
        )}
        {form?.conflict && (
          <View style={{ gap: spacing.sm }}>
            <Text
              accessibilityLiveRegion="polite"
              style={[typography.caption, { color: c.textSecondary }]}
            >
              Preferences changed — review your choices. Untouched settings now
              reflect the server; your edits are kept.
            </Text>
            <Button
              label="Review and keep my edits"
              variant="secondary"
              disabled={editor.pending || mutation.mustVerify}
              onPress={editor.acknowledge}
            />
            <Button
              label="Reload server values"
              variant="secondary"
              disabled={editor.pending || mutation.mustVerify}
              onPress={editor.cancel}
            />
          </View>
        )}
        {!!editor.notice && (
          <Text
            accessibilityLiveRegion="polite"
            style={[typography.caption, { color: c.textSecondary }]}
          >
            {editor.notice}
          </Text>
        )}
        {preferences && (
          <>
            <PreferenceSections
              draft={preferences}
              emailEnabled={editor.emailEnabled}
              disabled={editor.pending || !editor.online || mutation.mustVerify}
              onEdit={editor.edit}
            />
            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: spacing.sm,
              }}
            >
              <View style={{ flex: 1, minWidth: 120 }}>
                <Button
                  label="Cancel"
                  variant="secondary"
                  disabled={!editor.dirty || editor.pending}
                  onPress={editor.cancel}
                />
              </View>
              <View style={{ flex: 1, minWidth: 160 }}>
                <Button
                  label="Save changes"
                  loading={mutation.pending === 'save'}
                  disabled={!editor.canSave}
                  onPress={() => void editor.save()}
                />
              </View>
            </View>
          </>
        )}
        <PushSection />
        <Button
          label="Quiet hours"
          variant="secondary"
          disabled={editor.dirty || editor.pending}
          onPress={() => router.push('/push-schedule')}
        />
        {editor.dirty && (
          <Text style={[typography.supporting, { color: c.textSecondary }]}>
            Save or cancel notification preference changes before opening quiet
            hours.
          </Text>
        )}
      </ScrollView>
      <UnsavedChangesPrompt
        visible={navigation.prompt}
        onDiscard={navigation.discard}
        onKeepEditing={navigation.keepEditing}
        message="Your notification preference changes have not been saved."
      />
    </SafeAreaView>
  );
}
