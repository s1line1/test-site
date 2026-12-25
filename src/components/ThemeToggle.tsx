import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Check, Monitor, Moon, Sun } from "lucide-react";
import { useLocale } from "@/lib/locale";
import type { UiCopy } from "@/content/types";
import { useTheme } from "@/lib/theme";

function currentIcon(theme: string | undefined, ui: UiCopy) {
  if (theme === "light") return { icon: <Sun size={16} aria-hidden="true" />, label: ui.themeLight };
  if (theme === "dark") return { icon: <Moon size={16} aria-hidden="true" />, label: ui.themeDark };
  return { icon: <Monitor size={16} aria-hidden="true" />, label: ui.themeSystem };
}

export function ThemeToggle() {
  const { content } = useLocale();
  const { ui } = content;
  const { theme, setTheme } = useTheme();
  const { icon, label } = currentIcon(theme, ui);

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          className="icon-button theme-trigger"
          aria-label={`${ui.themeLabel}: ${label}`}
        >
          {icon}
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content className="theme-menu" sideOffset={8} align="end">
          <DropdownMenu.Label className="theme-menu__label">
            {ui.themeLabel}
          </DropdownMenu.Label>
          <DropdownMenu.RadioGroup value={theme ?? "system"} onValueChange={setTheme}>
            {[
              { value: "light", label: ui.themeLight, icon: <Sun size={15} aria-hidden="true" /> },
              { value: "dark", label: ui.themeDark, icon: <Moon size={15} aria-hidden="true" /> },
              { value: "system", label: ui.themeSystem, icon: <Monitor size={15} aria-hidden="true" /> },
            ].map((option) => (
              <DropdownMenu.RadioItem
                key={option.value}
                value={option.value}
                className="theme-menu__item"
              >
                <span className="theme-menu__icon">{option.icon}</span>
                <span>{option.label}</span>
                <DropdownMenu.ItemIndicator className="theme-menu__indicator">
                  <Check size={14} aria-hidden="true" />
                </DropdownMenu.ItemIndicator>
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
