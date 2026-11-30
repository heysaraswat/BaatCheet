import { PaletteIcon } from "lucide-react";
import { THEME_OPTIONS } from "../lib/themes.js";

const ThemeSelector = ({ theme, onThemeChange }) => (
  <div className="dropdown dropdown-end">
    <button type="button" tabIndex={0} className="btn btn-ghost btn-circle btn-sm" aria-label="Choose theme">
      <PaletteIcon className="size-5" />
    </button>
    <ul tabIndex={0} className="menu dropdown-content z-[60] mt-2 max-h-80 w-56 flex-nowrap overflow-y-auto rounded-2xl border border-base-content/10 bg-base-200 p-2 shadow-2xl">
      {THEME_OPTIONS.map((option) => (
        <li key={option.name}>
          <button
            type="button"
            className={`rounded-full ${theme === option.name ? "active" : ""}`}
            onClick={() => onThemeChange(option.name)}
            aria-pressed={theme === option.name}
          >
            <PaletteIcon className="size-4" />
            <span>{option.label}</span>
            <span className="ml-auto flex gap-1" aria-hidden="true">
              {option.colors.map((color) => (
                <span key={color} className="size-2 rounded-full" style={{ backgroundColor: color }} />
              ))}
            </span>
          </button>
        </li>
      ))}
    </ul>
  </div>
);

export default ThemeSelector;
