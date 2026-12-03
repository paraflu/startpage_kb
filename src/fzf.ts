import { fuzzyHistory } from './search';

export interface HistoryPickerElements {
    overlay: HTMLElement;
    filter: HTMLInputElement;
    results: HTMLElement;
    cmd: HTMLInputElement;
}

export interface HistoryPicker {
    open(): void;
    close(): void;
}

/**
 * Fuzzy history picker (Ctrl+R), fzf-style.
 * `getHistory` returns the current command history; `onSelect` receives the chosen command.
 */
export function createHistoryPicker(
    els: HistoryPickerElements,
    getHistory: () => string[],
    onSelect: (value: string) => void,
): HistoryPicker {
    let items: string[] = [];
    let index = 0;

    function render(): void {
        items = fuzzyHistory(els.filter.value, getHistory());
        index = Math.min(index, Math.max(0, items.length - 1));
        els.results.replaceChildren();
        items.forEach((value, i) => {
            const item = document.createElement('button');
            item.type = 'button';
            item.className = `history-result${i === index ? ' active' : ''}`;
            item.textContent = value;
            item.addEventListener('click', () => choose(value));
            els.results.appendChild(item);
        });
    }

    function close(): void {
        els.overlay.hidden = true;
        els.cmd.focus();
    }

    function choose(value: string): void {
        els.overlay.hidden = true;
        onSelect(value);
        els.cmd.focus();
    }

    function open(): void {
        els.filter.value = els.cmd.value;
        index = 0;
        els.overlay.hidden = false;
        render();
        els.filter.focus();
    }

    els.filter.addEventListener('input', () => { index = 0; render(); });
    els.filter.addEventListener('keydown', (e: KeyboardEvent) => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            index = Math.max(0, Math.min(items.length - 1, index + (e.key === 'ArrowDown' ? 1 : -1)));
            render();
        } else if (e.key === 'Enter' && items.length) {
            e.preventDefault();
            choose(items[index]);
        } else if (e.key === 'Escape') {
            e.preventDefault();
            close();
        }
    });
    els.overlay.addEventListener('click', (e: MouseEvent) => {
        if (e.target === els.overlay) close();
    });

    return { open, close };
}
