import { Palette } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTheme, type ThemePreset } from "@/components/theme-provider";

const presetOptions: Array<{
  value: ThemePreset;
  label: string;
}> = [
  { value: "neutral", label: "Neutral" },
  { value: "stone", label: "Stone" },
  { value: "zinc", label: "Zinc" },
  { value: "mauve", label: "Mauve" },
  { value: "olive", label: "Olive" },
  { value: "mist", label: "Mist" },
  { value: "taupe", label: "Taupe" }
];

export function ThemePresetSelector() {
  const { preset, setPreset } = useTheme();

  return (
    <Select value={preset} onValueChange={(value) => setPreset(value as ThemePreset)}>
      <SelectTrigger className="w-[160px] gap-2">
        <Palette className="size-4 text-muted-foreground" />
        <SelectValue placeholder="Color" />
      </SelectTrigger>
      <SelectContent align="end">
        {presetOptions.map(({ value, label }) => (
          <SelectItem key={value} value={value}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
