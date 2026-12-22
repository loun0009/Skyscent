import { useEffect, useState } from "react";
import { Image, type ImageStyle, type StyleProp } from "react-native";

// Catalogue images have white backgrounds. Keep the whole bottle visible and
// place it on an intentional neutral surface, rather than stretching or cropping.
export function BottleImage({ uri, label, style }: {
  uri: string | null | undefined;
  label: string;
  style?: StyleProp<ImageStyle>;
}) {
  const [failed, setFailed] = useState(false);
  useEffect(() => { setFailed(false); }, [uri]);
  return (
    <Image
      source={!uri || failed ? require("../../assets/adaptative_logo.png") : { uri }}
      style={style}
      resizeMode="contain"
      onError={() => setFailed(true)}
      accessibilityLabel={label}
    />
  );
}
