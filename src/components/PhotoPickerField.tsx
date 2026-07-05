import { Image, type DimensionValue } from 'react-native';
import { Field, Button } from './ui';
import { spacing, radius } from '../theme';
import { pickImage } from '../repo/images';

export function PhotoPickerField({
  label, buttonTitle, uri, onChange, width = '100%', height = 160,
}: {
  label: string; buttonTitle: string; uri?: string; onChange: (uri: string) => void;
  width?: DimensionValue; height?: number;
}) {
  return (
    <Field label={label}>
      {uri ? <Image source={{ uri }} style={{ width, height, borderRadius: radius.md, marginBottom: spacing.sm }} /> : null}
      <Button
        title={buttonTitle}
        variant="ghost"
        onPress={async () => { const picked = await pickImage(); if (picked) onChange(picked); }}
      />
    </Field>
  );
}
