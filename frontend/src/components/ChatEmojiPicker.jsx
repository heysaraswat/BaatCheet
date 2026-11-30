import { useEffect, useId, useRef, useState } from "react";
import { Smile } from "lucide-react";
import { useMessageInputContext } from "stream-chat-react";

const EMOJIS = [
  "😀", "😃", "😄", "😁", "😆", "😅", "😂", "🙂",
  "😉", "😊", "😍", "🥰", "😎", "🤔", "😢", "😭",
  "😡", "👍", "👎", "👏", "🙌", "🙏", "❤️", "💯",
  "🎉", "🔥", "✨", "👋", "🤝", "💬", "☕", "🌟",
];

const ChatEmojiPicker = () => {
  const [isOpen, setIsOpen] = useState(false);
  const pickerRef = useRef(null);
  const panelId = useId();
  const { insertText, textareaRef } = useMessageInputContext("ChatEmojiPicker");

  useEffect(() => {
    if (!isOpen) return undefined;

    const handlePointerDown = (event) => {
      if (!pickerRef.current?.contains(event.target)) setIsOpen(false);
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handleSelect = (emoji) => {
    insertText(emoji);
    textareaRef.current?.focus();
    setIsOpen(false);
  };

  return (
    <div ref={pickerRef} className="str-chat__message-textarea-emoji-picker relative">
      <button
        type="button"
        className="str-chat__emoji-picker-button rounded-full"
        aria-label="Choose an emoji"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((open) => !open)}
      >
        <Smile className="size-5" />
      </button>
      {isOpen && (
        <div
          id={panelId}
          role="dialog"
          aria-label="Choose an emoji"
          className="absolute bottom-full right-0 z-50 mb-2 w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-base-300 bg-base-100 p-3 shadow-xl"
        >
          <p className="mb-2 text-xs font-semibold text-base-content/70">Choose an emoji</p>
          <div className="grid grid-cols-8 gap-1">
            {EMOJIS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                className="flex aspect-square items-center justify-center rounded-lg text-xl transition-colors hover:bg-base-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                aria-label={emoji}
                onClick={() => handleSelect(emoji)}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatEmojiPicker;
