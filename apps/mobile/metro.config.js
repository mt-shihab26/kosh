import { getDefaultConfig } from "expo/metro-config";
import { withNativewind } from "nativewind/metro";

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(import.meta.dirname);

export default withNativewind(config, { disableTypeScriptGeneration: true });
