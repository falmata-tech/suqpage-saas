import {usePublicScrollInset} from './public-scroll-inset';
import LoadingBar from "./LoadingBar";
import {File,Paths} from 'expo-file-system';
import {randomUUID} from 'expo-crypto';
import {preparePrivateImage,type PrivateImageResource} from './private-image';
import { storefrontAccent } from "../../../lib/storefront-accent";
import { PLATFORM_BRAND } from "../../../lib/brand";
import React from "react";
import {
  View,
  Text,
  Pressable,
  TextInput,
  ScrollView,
  Image,
  ActivityIndicator,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions,
  type TextInputProps,
  Alert,
  type TextProps,
} from "react-native";
import { openLink } from "./open-link";
import { descriptionLinks } from "./link-policy";
export { openLink } from "./open-link";
import Svg, { Path, SvgUri } from "react-native-svg";
import { isStaticSeedSvg } from "./static-svg";
import { useApp, mediaUrl, API, auth } from "./runtime";
export const colors = {
  ink: "#22282b",
  muted: "#5e6e75",
  brand: "#c43a00",
  soft: "#fff1e9",
  line: "#dbe2e3",
  background: "#f7f9f8",
  white: "#fff",
};
export function Icon({
  name,
  size = 22,
  color = colors.ink,
}: {
  name: string;
  size?: number;
  color?: string;
}) {
  const paths: Record<string, string> = {
    sliders: "M4 7h16 M4 17h16 M8 4v6 M16 14v6",
    back: "m15 5-7 7 7 7 M8 12h13",
    "arrow-right": "m13 5 7 7-7 7 M20 12H3",
    down: "m5 9 7 7 7-7",
    up: "M12 19V5 M5 12l7-7 7 7",
    menu: "M4 5h16 M4 12h16 M4 19h16",
    grid: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
    list: "M8 6h13 M8 12h13 M8 18h13 M3 6h.01 M3 12h.01 M3 18h.01",
    globe: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M2 12h20 M12 2c-5 5-5 15 0 20 M12 2c5 5 5 15 0 20",
    package: "m3 7 9-5 9 5v10l-9 5-9-5V7 M3 7l9 5 9-5 M12 12v10 M7 4l10 5",
    tag: "M3 3h8l10 10-8 8L3 11V3 M7 7h.01",
    pin: "M12 22s8-8 8-13a8 8 0 1 0-16 0c0 5 8 13 8 13 M15 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
    panel: "M3 3h18v18H3z M8 3v18 M12 9l3 3-3 3",
    minus: "M4 12h16",
    target:
      "M12 2v4 M12 18v4 M2 12h4 M18 12h4 M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0",
    play: "m9 5 11 7-11 7V5",
    pause: "M8 5v14 M16 5v14",
    search: "m21 21-5-5 M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0",
    map: "m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6 M9 3v15 M15 6v15",
    star: "m12 3 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1 3-6",
    user: "M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M4 22v-3a8 8 0 0 1 16 0v3",
    info: "M12 11v6 M12 7v1 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0",
    truck: "M1 3h14v13H1V3 M15 8h4l3 4v4h-7 M8 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0 M20 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0",
    chat: "M21 11a9 9 0 0 1-9 9H3l2-4a9 9 0 1 1 16-5",
    send: "M22 2 11 13 M22 2 15 22 11 13 2 9 22 2",
    bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9 M10 21h4',
    headphones: 'M3 14h3v7H3z M18 14h3v7h-3z M3 14v-3a9 9 0 0 1 18 0v3',
    eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12 M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
    arrow: "m8 4 8 8-8 8",
    check: "m4 12 5 5L20 5",
    shield: "M12 3 4 6v6c0 5 8 9 8 9s8-4 8-9V6l-8-3 M8 12l3 3 5-6",
    plus: "M12 4v16 M4 12h16",
    close: "m5 5 14 14 M19 5 5 19",
    shop: "M4 9v12h16V9 M2 9l3-7h14l3 7H2 M9 21v-8h6v8",
  };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d={paths[name] || paths.arrow}
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
export function Brand() {
  const {width}=useWindowDimensions();
  const height=width<350?32:34;
  return (
    <View style={s.row}>
      <Image
        source={require("../assets/africmade-wordmark.png")}
        accessibilityLabel={PLATFORM_BRAND.name}
        resizeMode="contain"
        style={{ width: height * PLATFORM_BRAND.wordmark.width / PLATFORM_BRAND.wordmark.height, height }}
      />
    </View>
  );
}
export function Copy({
  children,
  muted = false,
  big = false,
  heading = false,
  selectable = false,
}: {
  children: React.ReactNode;
  muted?: boolean;
  big?: boolean;
  heading?: boolean;
  selectable?: boolean;
}) {
  return (
    <Text
      selectable={selectable}
      accessibilityRole={heading ? "header" : undefined}
      style={{
        color: muted ? colors.muted : colors.ink,
        fontSize: big ? 24 : 16,
        fontWeight: big ? "700" : "400",
        lineHeight: big ? 31 : 24,
      }}
    >
      {children}
    </Text>
  );
}
export function Button({
  accentColor,
  label,
  onPress,
  secondary = false,
  disabled = false,
  icon,
  wrapLabel=false,
}: {
  accentColor?: string;
  label: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
  icon?: string;
  wrapLabel?:boolean;
}) {
  const accent = storefrontAccent(accentColor);
  const textColor = accent ? secondary ? accent.ink : accent.on : secondary ? colors.ink : "white";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        secondary ? s.secondary : null,
        accent ? { backgroundColor: secondary ? "white" : accent.accent, borderColor: accent.edge, borderWidth: 1 } : null,
        { opacity: disabled ? 0.45 : pressed ? 0.8 : 1 },
      ]}
    >
      {icon ? <Icon name={icon} color={textColor} /> : null}
      <Text style={[s.buttonText, { color: textColor },wrapLabel?{flexShrink:1}:null]}>
        {label}
      </Text>
    </Pressable>
  );
}
export function Chip({
  label,
  onPress,
  selected = false,
  minHeight = 42,
}: {
  label: string;
  onPress: () => void;
  selected?: boolean;
  minHeight?: number;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      aria-pressed={selected}
      onPress={onPress}
      style={[
        s.chip,
        {minHeight},
        selected && { backgroundColor: colors.soft, borderColor: colors.brand },
      ]}
    >
      <Text
        style={{
          color: selected ? colors.brand : colors.ink,
          fontWeight: selected ? "700" : "500",
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
export function Field({ label, hideLabel=false, ...props }: TextInputProps & { label: string; hideLabel?:boolean }) {
  return (
    <View style={{ gap: 6 }}>
      {!hideLabel&&<Text style={{ fontWeight: "600", color: colors.ink, fontSize: 14 }}>
        {label}
      </Text>}
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.muted}
        style={[
          s.input,
          props.multiline && { minHeight: 105, textAlignVertical: "top" },
        ]}
        {...props}
      />
    </View>
  );
}
export function Screen({
  children,
  scroll = true,
}: {
  children: React.ReactNode;
  scroll?: boolean;
}) {
  const bottomInset=usePublicScrollInset();
  return (
    <KeyboardAvoidingView
      style={s.fill}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {scroll ? (
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[s.screen,{paddingBottom:Math.max(36,bottomInset)}]}
        >
          {children}
        </ScrollView>
      ) : (
        children
      )}
    </KeyboardAvoidingView>
  );
}
export function Card({ children }: { children: React.ReactNode }) {
  return <View style={s.card}>{children}</View>;
}
export function Status({
  loading,
  refreshing,
  error,
  retry,
}: {
  loading?: boolean;
  refreshing?: boolean;
  error?: string;
  retry?: () => void;
}) {
  const { t } = useApp();
  if (refreshing) return <Text accessibilityRole="text" accessibilityLiveRegion="polite" style={{fontSize:12,lineHeight:18,color:colors.muted}}>{t('Loading…')}</Text>;
  if (loading) return <LoadingBar color={colors.brand} track={colors.soft}/>;
  return error ? (
    <Card>
      <Text accessibilityRole="alert" style={{ color: "#992d11" }}>
        {t(error)}
      </Text>
      {retry && <Button label={t("Try again")} onPress={retry} secondary />}
    </Card>
  ) : null;
}
const ignoreStaticSvgError = () => {};
export function Photo({
  refPath,
  height = 180,
  privateImage = false,
  blurRadius = 0,
  fit = "cover",
}: {
  refPath: string;
  height?: number;
  privateImage?: boolean;
  blurRadius?: number;
  fit?: "cover" | "contain";
}) {
  const { session } = useApp();
  const privateRef =
    privateImage &&
    (refPath.startsWith("/api/page-drafts/") ||
      refPath.startsWith("/media/product-private-"));
  const [source, setSource] = React.useState<string | null>(null);
  React.useEffect(() => {
    let active = true;
    let resource:PrivateImageResource|null=null;
    const controller=new AbortController();
    const timeout=privateRef&&session?setTimeout(()=>controller.abort(),20000):undefined;
    setSource(null);
    if (privateRef && session)void(async()=>{
      const current=await auth?.auth.getSession();
      if(!active||!current?.data.session)return;
      const response=await fetch(`${API}/api/mobile/v1/owner/media?ref=${encodeURIComponent(refPath)}`,{headers:{Authorization:`Bearer ${current.data.session.access_token}`},signal:controller.signal});
      resource=await preparePrivateImage(response,image=>{
        if(Platform.OS==='web'){
          const uri=URL.createObjectURL(new Blob([new Uint8Array(image.bytes)],{type:response.headers.get('content-type')||'image/png'}));
          return {uri,dispose:()=>URL.revokeObjectURL(uri)};
        }
        const local=new File(Paths.cache,`suqpage-private-${randomUUID()}.${image.extension}`);
        try{local.write(image.bytes);}catch(error){if(local.exists)local.delete();throw error;}
        return {uri:local.uri,dispose:()=>{if(local.exists)local.delete();}};
      },()=>active);
      if(resource&&active)setSource(resource.uri);
      else if(resource){resource.dispose();resource=null;}
    })().catch(()=>{if(active)console.warn('Private image unavailable');}).finally(()=>clearTimeout(timeout));
    return () => {
      active = false;
      controller.abort();clearTimeout(timeout);
      try{resource?.dispose();}catch{console.warn('Private image cleanup failed');}
    };
  }, [refPath, privateRef, session?.access_token]);
  if (Platform.OS !== "web" && isStaticSeedSvg(refPath))
    return (
      <View style={{ height, width: "100%", borderRadius: 6, overflow: "hidden", backgroundColor: colors.line }}>
        <SvgUri
          key={refPath}
          uri={mediaUrl(refPath)}
          width="100%"
          height={height}
          preserveAspectRatio="xMidYMid meet"
          onError={ignoreStaticSvgError}
          fallback={<View style={{ height, alignItems: "center", justifyContent: "center" }}><Icon name="shop" size={40} /></View>}
        />
      </View>
    );
  if (!refPath || (privateRef && !source))
    return (
      <View
        style={{
          height,
          backgroundColor: colors.soft,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Icon name="shop" size={40} />
      </View>
    );
  return (
    <Image
      key={source || refPath}
      blurRadius={blurRadius}
      accessibilityIgnoresInvertColors
      source={{
        uri: source || mediaUrl(refPath),
      }}
      style={{
        height,
        width: "100%",
        borderRadius: 6,
        backgroundColor: colors.line,
      }}
      resizeMode={fit}
    />
  );
}
/** Safe default for taps without a screen-specific error handler. */
export function useOpenLink() {
  const { t } = useApp();
  return async (url: string) => {
    try { await openLink(url); return true; }
    catch {
      if (Platform.OS === "web") globalThis.alert(t("Could not open link"));
      else Alert.alert(t("Could not open link"), t("Try again"), [{ text: t("Close") }]);
      return false;
    }
  };
}
export function LinkedText({ children, style, ...props }: Omit<TextProps, "children"> & { children: string }) {
  const open = useOpenLink();
  return <Text {...props} style={[{ fontSize: 16, lineHeight: 24, color: colors.ink }, style]}>
    {descriptionLinks(children).map((part, index) => part.url
      ? <Text key={index} accessibilityRole="link" onPress={() => void open(part.url!)} style={{ color: colors.brand, textDecorationLine: "underline" }}>{part.text}</Text>
      : part.text)}
  </Text>;
}
export const s = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.background },
  screen: {
    padding: 18,
    gap: 18,
    paddingBottom: 36,
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
  },
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  card: {
    padding: 16,
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 8,
    gap: 12,
  },
  button: {
    minHeight: 48,
    backgroundColor: colors.brand,
    borderRadius: 7,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  secondary: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: colors.line,
  },
  buttonText: { fontSize: 15, fontWeight: "700", textAlign: "center" },
  chip: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 24,
    paddingVertical: 10,
    paddingHorizontal: 15,
    minHeight: 42,
    justifyContent: "center",
    backgroundColor: "white",
  },
  input: {
    borderWidth: 1,
    borderColor: "#bac8cb",
    borderRadius: 10,
    padding: 12,
    minHeight: 48,
    fontSize: 16,
    color: colors.ink,
    backgroundColor: "white",
  },
  link: { color: colors.brand, fontSize: 16, fontWeight: "600" },
});
