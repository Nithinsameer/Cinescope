import { StyleSheet, TextInput, TextInputProps } from "react-native";

export function CineInput(props: TextInputProps) {
  return (
    <TextInput
      placeholderTextColor="#A1A1AA"
      style={styles.input}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: "#121212",
    borderWidth: 1,
    borderColor: "#27272A",
    borderRadius: 4,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: "#ffffff",
  },
});
