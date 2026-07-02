import * as ImagePicker from 'expo-image-picker';

export async function pickImage(): Promise<string | undefined> {
  const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
  return res.canceled ? undefined : res.assets[0]?.uri;
}
