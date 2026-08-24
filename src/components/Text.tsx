import { Text as RNText, type TextProps } from "react-native";
const variants = {
  display:
    "font-heading text-[42px] leading-[44px] tracking-[-1.5px] text-ink dark:text-ink-dark",
  title:
    "font-heading text-3xl leading-9 tracking-[-1px] text-ink dark:text-ink-dark",
  subtitle: "font-body text-base leading-7 text-muted dark:text-muted-dark",
  body: "font-body text-base leading-7 text-ink dark:text-ink-dark",
  label: "font-body-semibold text-sm text-ink dark:text-ink-dark",
  micro:
    "font-body-semibold text-[10px] uppercase tracking-[1.8px] text-muted dark:text-muted-dark",
  // Small, sentence-case, muted — matches web's many `text-[10px/xs] muted`
  // helper texts (tile labels, legends, metadata). Distinct from `micro`,
  // which is the uppercase, letter-spaced eyebrow style.
  caption: "font-body-medium text-[11px] leading-4 text-muted dark:text-muted-dark",
  error: "font-body-medium text-sm text-red-600",
} as const;
export function Text({
  variant = "body",
  className = "",
  ...props
}: TextProps & { variant?: keyof typeof variants }) {
  return <RNText className={`${variants[variant]} ${className}`} {...props} />;
}
