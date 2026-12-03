import { dom } from './dom';
import { AliasMap, AliasEntry, makeAliasEntry, normaliseAlias } from './aliases';

export interface AliasStore {
    /** User-defined aliases (persisted). */
    user: Record<string, AliasEntry | string>;
    /** Built-in aliases (read-only in the UI). */
    builtin: AliasMap;
    /** Persist user aliases and invalidate the merged cache. */
    save(): void;
    /** Report a user-visible message in the output log. */
    notify(text: string, isError?: boolean): void;
}

export interface ThemeOptions {
    themes: string[];
    current(): string;
    apply(theme: string): void;
}

let editingRow: HTMLElement | null = null;

function escHtml(s: string): string {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Config overlay (Ctrl+K): open/close and the alias list. */
export function createConfig(store: AliasStore, theme: ThemeOptions) {
    function urlOf(value: AliasEntry | string): string {
        return typeof value === 'string' ? value : (value.url || value.nav || '');
    }

    function cancelEdit(row: HTMLElement): void {
        if (!row || !row.classList.contains('editing')) return;
        row.querySelectorAll<HTMLElement>('.alias-edit-input').forEach(el => el.remove());
        const keySpan = row.querySelector<HTMLElement>('.alias-key');
        const urlSpan = row.querySelector<HTMLElement>('.alias-url');
        const delBtn = row.querySelector<HTMLElement>('.alias-del');
        if (keySpan) keySpan.style.display = '';
        if (urlSpan) urlSpan.style.display = '';
        if (delBtn) delBtn.style.display = '';
        row.classList.remove('editing');
        editingRow = null;
        document.removeEventListener('click', handleOutsideClick);
    }

    function handleOutsideClick(e: MouseEvent): void {
        if (!editingRow) return;
        if (editingRow.contains(e.target as Node)) return;
        cancelEdit(editingRow);
    }

    function enterEditMode(row: HTMLElement, key: string, focusTarget: 'key' | 'url'): void {
        if (row.classList.contains('editing')) return;
        if (editingRow) cancelEdit(editingRow);

        const keySpan = row.querySelector<HTMLElement>('.alias-key')!;
        const urlSpan = row.querySelector<HTMLElement>('.alias-url')!;
        const delBtn = row.querySelector<HTMLElement>('.alias-del');
        keySpan.style.display = 'none';
        urlSpan.style.display = 'none';
        if (delBtn) delBtn.style.display = 'none';

        const current = store.user[key];
        const currentUrl = current ? urlOf(current) : '';

        const keyInput = document.createElement('input');
        keyInput.type = 'text';
        keyInput.className = 'alias-edit-input alias-edit-key';
        keyInput.value = key;
        keySpan.insertAdjacentElement('afterend', keyInput);

        const urlInput = document.createElement('input');
        urlInput.type = 'text';
        urlInput.className = 'alias-edit-input alias-edit-url';
        urlInput.value = currentUrl;
        urlSpan.insertAdjacentElement('afterend', urlInput);

        row.classList.add('editing');
        editingRow = row;

        if (focusTarget === 'url') {
            urlInput.focus();
            urlInput.setSelectionRange(0, urlInput.value.length);
        } else {
            keyInput.focus();
            keyInput.select();
        }

        const save = (): void => {
            const newKey = keyInput.value.trim().toLowerCase();
            const newUrl = urlInput.value.trim();
            if (!newKey || !newUrl) {
                cancelEdit(row);
                return;
            }
            delete store.user[key];
            store.user[newKey] = makeAliasEntry(newUrl);
            store.save();
            render();
        };
        const cancel = (): void => cancelEdit(row);

        for (const input of [keyInput, urlInput]) {
            input.addEventListener('keydown', (e: KeyboardEvent) => {
                if (e.key === 'Enter') { e.preventDefault(); save(); }
                else if (e.key === 'Escape') { e.preventDefault(); cancel(); }
            });
        }

        setTimeout(() => document.addEventListener('click', handleOutsideClick), 0);
    }

    function makeAliasRow(key: string, value: AliasEntry | string, isBuiltin: boolean): HTMLElement {
        const url = urlOf(value);
        const row = document.createElement('div');
        row.className = 'alias-row' + (isBuiltin ? ' is-builtin' : '');

        if (isBuiltin) {
            row.innerHTML = `
      <span class="alias-key">${escHtml(key)}</span>
      <span class="alias-url" title="${escHtml(url)}">${escHtml(url)}</span>
    `;
            return row;
        }

        row.innerHTML = `
      <span class="alias-key">${escHtml(key)}</span>
      <span class="alias-url" title="${escHtml(url)}">${escHtml(url)}</span>
      <button class="alias-del" data-key="${escHtml(key)}" aria-label="Delete alias ${escHtml(key)}">✕</button>
    `;

        row.querySelector('.alias-del')!.addEventListener('click', (e: Event) => {
            e.stopPropagation();
            delete store.user[key];
            store.save();
            render();
        });
        row.querySelector('.alias-key')!.addEventListener('dblclick', () => enterEditMode(row, key, 'key'));
        row.querySelector('.alias-url')!.addEventListener('dblclick', () => enterEditMode(row, key, 'url'));
        return row;
    }

    function render(): void {
        dom.aliasList.innerHTML = '';
        const fragment = document.createDocumentFragment();

        const customLabel = document.createElement('div');
        customLabel.className = 'alias-group-label';
        customLabel.textContent = 'CUSTOM';
        fragment.appendChild(customLabel);

        const customKeys = Object.keys(store.user);
        if (customKeys.length === 0) {
            const empty = document.createElement('div');
            empty.style.cssText = 'font-size:.7rem;color:var(--muted);padding:.35rem 0 .5rem';
            empty.textContent = 'No custom aliases yet — add one below.';
            fragment.appendChild(empty);
        } else {
            for (const key of customKeys) fragment.appendChild(makeAliasRow(key, store.user[key], false));
        }

        const builtinLabel = document.createElement('div');
        builtinLabel.className = 'alias-group-label';
        builtinLabel.textContent = 'BUILT-IN';
        fragment.appendChild(builtinLabel);
        for (const [key, value] of Object.entries(store.builtin)) fragment.appendChild(makeAliasRow(key, value, true));

        dom.aliasList.appendChild(fragment);
    }

    function saveAlias(): void {
        const key = dom.aliasKey.value.trim().toLowerCase();
        const url = dom.aliasUrl.value.trim();
        if (!key || key.includes(' ')) return store.notify('Alias key must be a single word without spaces.', true);
        if (!url) return store.notify('Alias URL cannot be empty.', true);
        if (store.builtin[key]) store.notify(`Overriding built-in alias "${key}".`);
        store.user[key] = makeAliasEntry(url);
        store.save();
        dom.aliasKey.value = '';
        dom.aliasUrl.value = '';
        render();
        dom.aliasKey.focus();
    }

    function openConfig(): void {
        dom.config.hidden = false;
        render();
        dom.aliasKey.focus();
    }

    function closeConfig(): void {
        dom.config.hidden = true;
        dom.cmd.focus();
    }

    function populateThemes(): void {
        dom.themeSelect.innerHTML = '';
        for (const t of theme.themes) {
            const opt = document.createElement('option');
            opt.value = t;
            opt.textContent = t.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
            dom.themeSelect.appendChild(opt);
        }
        dom.themeSelect.value = theme.current();
    }

    function bind(): void {
        dom.configClose.addEventListener('click', closeConfig);
        dom.config.addEventListener('click', (e: MouseEvent) => {
            if (e.target === dom.config) closeConfig();
        });
        dom.aliasSave.addEventListener('click', saveAlias);
        for (const input of [dom.aliasKey, dom.aliasUrl]) {
            input.addEventListener('keydown', (e: KeyboardEvent) => {
                if (e.key === 'Enter') saveAlias();
            });
        }
        dom.themeSelect.addEventListener('change', () => theme.apply(dom.themeSelect.value));
        populateThemes();
    }

    return { openConfig, closeConfig, render, bind, isEditing: () => editingRow !== null, cancelEditing: () => editingRow && cancelEdit(editingRow) };
}

/** Import/export of user aliases as JSON. */
export function bindAliasIO(store: AliasStore): void {
    dom.aliasExport.addEventListener('click', () => {
        const data = JSON.stringify({ version: 1, aliases: store.user }, null, 2);
        const link = document.createElement('a');
        link.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
        link.download = `startpage-aliases-${new Date().toISOString().slice(0, 10)}.json`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    });
    dom.aliasImport.addEventListener('click', () => dom.aliasImportFile.click());
    dom.aliasImportFile.addEventListener('change', async () => {
        const file = dom.aliasImportFile.files?.[0];
        dom.aliasImportFile.value = '';
        if (!file) return;
        try {
            const parsed = JSON.parse(await file.text()) as { aliases?: Record<string, string | AliasEntry> } & Record<string, unknown>;
            const incoming = (parsed.aliases ?? parsed) as Record<string, string | AliasEntry>;
            let count = 0;
            for (const [rawKey, value] of Object.entries(incoming)) {
                const key = rawKey.trim().toLowerCase();
                const url = typeof value === 'string' ? value : value?.url;
                if (!key || /\s/.test(key) || !url?.trim()) continue;
                store.user[key] = normaliseAlias(url.trim());
                count++;
            }
            store.save();
            store.notify(`Imported ${count} alias${count === 1 ? '' : 'es'}.`);
        } catch {
            store.notify('Import failed: not a valid aliases JSON file.', true);
        }
    });
}
