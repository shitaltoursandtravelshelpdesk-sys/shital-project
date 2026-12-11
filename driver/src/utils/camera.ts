import { Alert, Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

/** Alert.alert does nothing on web, so fall back to the browser's alert there. */
const notify = (title: string, msg: string) => {
  if (Platform.OS === 'web') window.alert(title + '\n' + msg);
  else Alert.alert(title, msg);
};

/** Opens the camera (no gallery, so photos are live) and returns the photo URI, or null. */
export const takePhoto = async (): Promise<string | null> => {
  const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.6 };
  try {
    if (Platform.OS === 'web') {
      // Browsers have no camera-permission API here: this opens the device camera on
      // phones, or a file chooser on a laptop (for testing).
      const res = await ImagePicker.launchCameraAsync(opts);
      return !res.canceled && res.assets[0] ? res.assets[0].uri : null;
    }
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      notify('Permission needed', 'Please allow camera access in phone Settings to take a photo.');
      return null;
    }
    const res = await ImagePicker.launchCameraAsync(opts);
    return !res.canceled && res.assets[0] ? res.assets[0].uri : null;
  } catch (e) {
    notify('Camera not available', 'Unable to open the camera. ' + (e instanceof Error ? e.message : ''));
    return null;
  }
};
