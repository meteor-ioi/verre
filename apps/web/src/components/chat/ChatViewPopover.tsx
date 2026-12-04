import {
  AlignJustifyIcon,
  AlignLeftIcon,
  Columns2Icon,
  Maximize2Icon,
  MinusIcon,
  MoveHorizontalIcon,
  PlusIcon,
  SlidersHorizontalIcon,
} from "lucide-react";
import { useT } from "~/i18n";
import {
  type ChatTextAlign,
  type ChatWidth,
  DEFAULT_CHAT_LINE_HEIGHT,
  DEFAULT_CHAT_PARAGRAPH_GAP,
  FONT_SCALE_PX,
  type FontStyle,
  resetChatViewPrefs,
  setChatFontSize,
  setChatLineHeight,
  setChatParagraphGap,
  setChatTextAlign,
  setChatWidth,
  setCodeWrap,
  setFontStyle,
  usePrefs,
} from "~/state/prefs";
import { Button } from "../ui/button";
import { Popover, PopoverPopup, PopoverTrigger, Tip } from "../ui/overlay";
import { Switch } from "../ui/primitives";
import { Segmented } from "../ui/segmented";

function StepperSlider({
  label,
  valueText,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  valueText: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium tabular-nums text-foreground">{valueText}</span>
      </div>
      <div className="flex items-center gap-2">
        <Button
          size="icon-xs"
          variant="outline"
          aria-label={`${label} -`}
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, Math.round((value - step) * 100) / 100))}
          className="size-6 shrink-0"
        >
          <MinusIcon className="size-3" />
        </Button>
        <input
          type="range"
          aria-label={label}
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(event) => onChange(Number(event.target.value))}
          className="h-1.5 w-full cursor-pointer accent-primary"
        />
        <Button
          size="icon-xs"
          variant="outline"
          aria-label={`${label} +`}
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, Math.round((value + step) * 100) / 100))}
          className="size-6 shrink-0"
        >
          <PlusIcon className="size-3" />
        </Button>
      </div>
    </div>
  );
}

/** Quick chat-view typography and layout controls mounted in the thread header. */
export function ChatViewPopover() {
  const t = useT();
  const chatWidth = usePrefs((s) => s.chatWidth);
  const fontStyle = usePrefs((s) => s.fontStyle);
  const chatFontSize = usePrefs((s) => s.chatFontSize);
  const chatLineHeight = usePrefs((s) => s.chatLineHeight);
  const chatParagraphGap = usePrefs((s) => s.chatParagraphGap);
  const chatTextAlign = usePrefs((s) => s.chatTextAlign);
  const codeWrap = usePrefs((s) => s.codeWrap);

  const isDefault =
    chatWidth === "standard" &&
    fontStyle === "sans" &&
    chatFontSize === FONT_SCALE_PX.default &&
    chatLineHeight === DEFAULT_CHAT_LINE_HEIGHT &&
    chatParagraphGap === DEFAULT_CHAT_PARAGRAPH_GAP &&
    chatTextAlign === "left" &&
    codeWrap;

  return (
    <Popover>
      <Tip label={t("chatView.title")}>
        <PopoverTrigger render={<Button size="icon-sm" variant="ghost" aria-label={t("chatView.title")} />}>
          <SlidersHorizontalIcon />
        </PopoverTrigger>
      </Tip>
      <PopoverPopup side="bottom" align="end" sideOffset={6} className="w-72 p-3">
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-foreground">{t("chatView.title")}</span>
            <button
              type="button"
              disabled={isDefault}
              onClick={resetChatViewPrefs}
              className="cursor-pointer text-xs text-muted-foreground transition-colors hover:text-foreground disabled:cursor-default disabled:opacity-45"
            >
              {t("chatView.reset")}
            </button>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-muted-foreground">{t("settings.chatWidth")}</span>
              <span className="text-foreground">{t(`settings.chatWidth.${chatWidth}`)}</span>
            </div>
            <Segmented<ChatWidth>
              value={chatWidth}
              onChange={setChatWidth}
              label={t("settings.chatWidth")}
              className="w-full [&_button]:min-w-0 [&_button]:flex-1"
              options={[
                { value: "standard", label: t("settings.chatWidth.standard"), icon: Columns2Icon },
                { value: "wide", label: t("settings.chatWidth.wide"), icon: MoveHorizontalIcon },
                { value: "full", label: t("settings.chatWidth.full"), icon: Maximize2Icon },
              ]}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-xs text-muted-foreground">{t("settings.fontStyle")}</span>
            <Segmented<FontStyle>
              value={fontStyle}
              onChange={setFontStyle}
              label={t("settings.fontStyle")}
              className="w-full [&_button]:min-w-0 [&_button]:flex-1"
              options={[
                { value: "sans", label: t("settings.font.sans") },
                { value: "serif", label: t("settings.font.serif") },
                { value: "mono", label: t("settings.font.mono") },
              ]}
            />
          </div>

          <StepperSlider
            label={t("settings.fontScale")}
            valueText={`${chatFontSize} px`}
            value={chatFontSize}
            min={12}
            max={20}
            step={0.5}
            onChange={setChatFontSize}
          />

          <StepperSlider
            label={t("settings.lineHeight")}
            valueText={chatLineHeight.toFixed(2)}
            value={chatLineHeight}
            min={1.3}
            max={2.0}
            step={0.05}
            onChange={setChatLineHeight}
          />

          <StepperSlider
            label={t("settings.paragraphGap")}
            valueText={`${chatParagraphGap} px`}
            value={chatParagraphGap}
            min={4}
            max={24}
            step={1}
            onChange={setChatParagraphGap}
          />

          <div className="flex flex-col gap-1.5">
            <span className="text-xs text-muted-foreground">{t("settings.textAlign")}</span>
            <Segmented<ChatTextAlign>
              value={chatTextAlign}
              onChange={setChatTextAlign}
              label={t("settings.textAlign")}
              className="w-full [&_button]:min-w-0 [&_button]:flex-1"
              options={[
                { value: "left", label: t("settings.textAlign.left"), icon: AlignLeftIcon },
                { value: "justify", label: t("settings.textAlign.justify"), icon: AlignJustifyIcon },
              ]}
            />
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-border/60 pt-2.5">
            <span className="text-xs text-muted-foreground">{t("settings.codeWrap")}</span>
            <Switch checked={codeWrap} aria-label={t("settings.codeWrap")} onCheckedChange={setCodeWrap} />
          </div>
        </div>
      </PopoverPopup>
    </Popover>
  );
}
