import { useLocale } from "@/lib/locale";

export function LocaleToggle({ inDialog = false }: { inDialog?: boolean }) {
  const { locale, content, setLocale } = useLocale();
  return (
    <div
      className={`locale-toggle ${inDialog ? "locale-toggle--dialog" : ""}`}
      role="group"
      aria-label={content.ui.languageLabel}
    >
      <button
        type="button"
        aria-pressed={locale === "zh"}
        onClick={() => setLocale("zh")}
      >
        中
      </button>
      <button
        type="button"
        aria-pressed={locale === "en"}
        onClick={() => setLocale("en")}
      >
        EN
      </button>
    </div>
  );
}
