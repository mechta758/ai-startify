import { TextInput, View } from 'react-native';
import { GraduationCap, Palette, Scissors, ShoppingBag, Stethoscope, Utensils } from 'lucide-react-native';
import { fonts, radius, useTheme } from '@/theme';
import { Caption } from './ui';

export const SPHERE_ICONS = { education: GraduationCap, medicine: Stethoscope, services: Scissors, retail: ShoppingBag, food: Utensils, design: Palette } as const;

export function Field({ label, value, onChangeText, placeholder, multiline }: { label: string; value: string; onChangeText: (v: string) => void; placeholder?: string; multiline?: boolean }) {
  const { c } = useTheme();
  return (
    <View style={{ gap: 6 }}>
      <Caption>{label}</Caption>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={c.textMuted}
        multiline={multiline}
        style={{ minHeight: multiline ? 96 : 48, borderWidth: 1, borderColor: c.border, borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 12, fontFamily: fonts.body, fontSize: 16, color: c.text, backgroundColor: c.surface, textAlignVertical: multiline ? 'top' : 'center' }}
      />
    </View>
  );
}

