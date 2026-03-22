import { TextInput, TextInputProps } from "react-native";

export function CineInput(props: TextInputProps) {
  return (
    <TextInput
      placeholderTextColor="#A1A1AA"
      className="bg-cinescope-card border border-cinescope-border rounded-sm px-4 py-3 text-white"
      {...props}
    />
  );
}
