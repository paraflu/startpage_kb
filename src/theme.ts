import themesSource from './styles/themes.scss?raw';
import { dom } from './dom';

export const THEME_STORAGE_KEY = 'skb_theme';
const DEFAULT_THEME = 'default-dark';

/** Theme keys discovered from the stylesheet's [data-theme="..."] selectors. */
export function getAvailableThemes(): string[] {
    const themes = new Set<string>();
    for (const match of themesSource.matchAll(/\[data-theme="([^"]+)"\]/g)) themes.add(match[1]);
    return Array.from(themes);
}

/** Human-readable label, e.g. "default-dark" -> "Default Dark". */
export function themeLabel(theme: string): string {
    return theme.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}

export function populateThemeSelect(): void {
    dom.themeSelect.innerHTML = '';
    for (const t of getAvailableThemes()) {
        const opt = document.createElement('option');
        opt.value = t;
        opt.textContent = themeLabel(t);
        dom.themeSelect.appendChild(opt);
    }
}

/** Apply and persist a theme. `onApply` lets the caller reset dependent caches (e.g. matrix colours). */
export function applyTheme(theme: string, onApply?: () => void): void {
    document.documentElement.setAttribute('data-theme', theme);
    onApply?.();
    localStorage.setItem(THEME_STORAGE_KEY, theme);
    dom.themeSelect.value = theme;
}

/** Load the saved theme, falling back to the default when missing or unknown. */
export function loadTheme(onApply?: () => void): void {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    const valid = getAvailableThemes();
    applyTheme(saved && valid.includes(saved) ? saved : DEFAULT_THEME, onApply);
}
