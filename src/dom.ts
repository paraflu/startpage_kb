/** Typed DOM lookup: throws if an element the app depends on is missing. */
export function byId<T extends HTMLElement = HTMLElement>(id: string): T {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing DOM element: #${id}`);
    return el as T;
}

export const dom = {
    cmd: byId<HTMLInputElement>('cmd'),
    inputWrapper: byId('input-wrapper'),
    output: byId('output-log'),
    suggestions: byId('suggestions'),
    help: byId('help-overlay'),
    config: byId('config-overlay'),
    aliasList: byId('alias-list'),
    aliasKey: byId<HTMLInputElement>('alias-key'),
    aliasUrl: byId<HTMLInputElement>('alias-url'),
    aliasSave: byId<HTMLButtonElement>('alias-save'),
    aliasExport: byId<HTMLButtonElement>('alias-export'),
    aliasImport: byId<HTMLButtonElement>('alias-import'),
    aliasImportFile: byId<HTMLInputElement>('alias-import-file'),
    configClose: byId<HTMLButtonElement>('config-close'),
    clock: byId('clock'),
    weather: byId('weather-display'),
    gitlabInstance: byId<HTMLInputElement>('gitlab-instance'),
    historyOverlay: byId('history-overlay'),
    historyFilter: byId<HTMLInputElement>('history-filter'),
    historyResults: byId('history-results'),
    hintBar: byId('hint-bar'),
    themeSelect: byId<HTMLSelectElement>('theme-select'),
};
