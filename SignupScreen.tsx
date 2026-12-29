import React, { useState } from "react";
import {
  ActivityIndicator,
  Text,
  TextInput,
  Pressable,
  View,
} from "react-native";
import { passwordChecks } from "./signup";
export default function SignupScreen({
  register,
  onSuccess,
}: {
  register: (email: string, password: string) => Promise<void>;
  onSuccess: () => void;
}) {
  const [email, E] = useState(""),
    [password, P] = useState(""),
    [busy, B] = useState(false),
    [error, M] = useState("");
  async function submit() {
    if (busy) return;
    if (!/^\S+@\S+\.\S+$/.test(email.trim()))
      return M("Enter a valid email address.");
    if (!passwordChecks(password).every(Boolean))
      return M(
        "Use 8 or more characters with an uppercase letter and a special character.",
      );
    M("");
    B(true);
    try {
      await register(email.trim(), password);
      P("");
      onSuccess();
    } catch {
      M("Could not create your account. Please try again.");
    } finally {
      B(false);
    }
  }
  return (
    <View style={{ padding: 24, gap: 18, backgroundColor: "#111" }}>
      <Text style={{ color: "white", fontSize: 26 }}>Create your account</Text>
      <TextInput
        editable={!busy}
        placeholderTextColor="#aaa"
        style={{ color: "white" }}
        placeholder="Email address"
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={E}
      />
      <TextInput
        editable={!busy}
        placeholderTextColor="#aaa"
        style={{ color: "white" }}
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={P}
      />
      {error && (
        <Text accessibilityRole="alert" style={{ color: "salmon" }}>
          {error}
        </Text>
      )}
      <Pressable
        accessibilityRole="button"
        disabled={busy}
        onPress={submit}
        style={{
          backgroundColor: "#47bf70",
          padding: 16,
          borderRadius: 8,
          flexDirection: "row",
          gap: 8,
          justifyContent: "center",
        }}
      >
        {busy && <ActivityIndicator color="black" />}
        <Text style={{ color: "black" }}>
          {busy ? "Creating your account…" : "Sign up"}
        </Text>
      </Pressable>
    </View>
  );
}
