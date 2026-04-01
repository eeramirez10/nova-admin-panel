import { Check, Monitor, Moon, Sun } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTheme, type Theme } from "@/components/theme-provider";

const themeOptions: Array<{
  value: Theme;
  label: string;
  icon: typeof Sun;
}> = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor }
];

export function ThemeSelector() {
  const { theme, setTheme } = useTheme();

  return (
    <Select value={theme} onValueChange={(value) => setTheme(value as Theme)}>
      <SelectTrigger className="w-[150px] gap-2">
        <SelectValue placeholder="Theme" />
      </SelectTrigger>
      <SelectContent align="end">
        {themeOptions.map(({ value, label, icon: Icon }) => {
          const isActive = theme === value;

          return (
            <SelectItem key={value} value={value}>
              <div className="flex w-full items-center justify-between gap-3">
                <span className="flex items-center gap-2">
                  <Icon className="size-4" />
                  {label}
                </span>
                {isActive ? <Check className="size-4 text-muted-foreground" /> : null}
              </div>
            </SelectItem>
          );
        })}
      </SelectContent>
    </Select>
  );
}
