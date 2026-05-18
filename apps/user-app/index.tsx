import "@expo/metro-runtime";
import "@/services/notification/bg";
import { AppRegistry } from "react-native";
import { App } from "expo-router/build/qualified-entry";
import { IncomingCallRoot } from "@/call/root";
import { CallStorage } from "./call";

AppRegistry.registerComponent("incoming-call", () => IncomingCallRoot);
AppRegistry.registerComponent("main", () => App);

console.log(CallStorage.get());
