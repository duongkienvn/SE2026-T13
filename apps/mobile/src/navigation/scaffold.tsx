import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader, Button, Icon, spacing, typography, useTheme } from '../ui';
import { destinationPath } from './routes';

export function TabHeader({
  search,
  avatar,
  title,
}: {
  search: boolean;
  title?: string;
  avatar?: ReactNode;
}) {
  const router = useRouter();
  const colors = useTheme();
  return (
    <AppHeader
      title={title}
      trailing={
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Button
            label={search ? 'Search' : 'Settings'}
            variant="icon"
            onPress={() =>
              router.push(
                destinationPath({
                  kind: 'screen',
                  screen: search ? 'search' : 'settings',
                }),
              )
            }
            icon={<Icon name={search ? 'search' : 'settings'} />}
          />
          <Button
            label="Account settings"
            variant="icon"
            onPress={() =>
              router.push(
                destinationPath({ kind: 'screen', screen: 'settings' }),
              )
            }
            icon={
              <View
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                  backgroundColor: colors.primaryTint,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {avatar ?? <Icon name="account" />}
              </View>
            }
          />
        </View>
      }
    />
  );
}

/** Route owners replace these data-free surfaces when their features are implemented. */
export function Scaffold({
  title,
  tab = false,
  tabAction = 'search',
  header = false,
  message = 'This feature is coming soon.',
}: {
  title: string;
  tab?: boolean;
  tabAction?: 'search' | 'settings';
  header?: boolean;
  message?: string;
}) {
  const c = useTheme();
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: c.background }}
      edges={
        header
          ? ['left', 'right', 'bottom']
          : ['top', 'left', 'right', 'bottom']
      }
    >
      <ScrollView
        contentContainerStyle={{ padding: spacing.xl, gap: spacing.xxl }}
      >
        {tab && <TabHeader search={tabAction === 'search'} />}
        <Text
          accessibilityRole="header"
          style={[typography.title, { color: c.text }]}
        >
          {title}
        </Text>
        <Text style={[typography.body, { color: c.textSecondary }]}>
          {message}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
