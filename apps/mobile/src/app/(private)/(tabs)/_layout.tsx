import { NativeTabs } from 'expo-router/native-tabs';
import { useTheme } from '../../../ui';
import { tabs } from '../../../navigation/tabs';
import { iconSources } from '../../../ui/Icon';

const androidIcons = {
  home: iconSources.home,
  tasks: iconSources.tasks,
  boards: iconSources.boards,
  inbox: iconSources.inbox,
};

export default function TabsLayout() {
  const c = useTheme();
  return (
    <NativeTabs
      tintColor={c.primary}
      iconColor={{ default: c.textSecondary, selected: c.primary }}
      labelStyle={{
        default: { color: c.textSecondary, fontSize: 12, fontWeight: '500' },
        selected: { color: c.primary, fontSize: 12, fontWeight: '500' },
      }}
      backgroundColor={c.surface}
      labelVisibilityMode="labeled"
      indicatorColor={c.primaryTint}
      minimizeBehavior="never"
    >
      {tabs.map(({ name, label, sf, selectedSf }) => (
        <NativeTabs.Trigger key={name} name={name}>
          <NativeTabs.Trigger.Label>{label}</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon
            sf={{ default: sf, selected: selectedSf }}
            src={androidIcons[name]}
          />
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}
