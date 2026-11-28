import { Image } from 'react-native';
import { iconSources, type IconName } from './icon-sources';
import { sizes, useTheme } from './theme';

export { iconSources, type IconName } from './icon-sources';

/** Decorative only: the owning button/row supplies its accessible name. */
export function Icon({
  name,
  size = sizes.icon,
  color,
}: {
  name: IconName;
  size?: number;
  color?: string;
}) {
  const c = useTheme();
  return (
    <Image
      source={iconSources[name]}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no"
      resizeMode="contain"
      style={{ width: size, height: size, tintColor: color ?? c.textSecondary }}
    />
  );
}
