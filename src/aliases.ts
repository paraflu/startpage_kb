export interface AliasEntry {
    url: string;
    search: boolean;
    nav?: string;
}

export type AliasMap = Record<string, AliasEntry>;

export const STORAGE_GITLAB_INSTANCE = 'skb_gitlab_instance';
const DEFAULT_GITLAB = 'https://gitlab.com';

/** Validated GitLab origin: HTTPS, or HTTP only for localhost. Falls back to gitlab.com. */
export function getGitLabInstance(value?: string | null): string {
    try {
        const url = new URL(value || localStorage.getItem(STORAGE_GITLAB_INSTANCE) || DEFAULT_GITLAB);
        const localhost = url.hostname === 'localhost' || /^127(?:\.\d{1,3}){3}$/.test(url.hostname);
        if ((url.protocol !== 'https:' && !(url.protocol === 'http:' && localhost)) || url.username || url.password) {
            return DEFAULT_GITLAB;
        }
        return url.origin;
    } catch {
        return DEFAULT_GITLAB;
    }
}

export function buildDefaultAliases(gitlab: string): AliasMap {
    return {
        yt: { url: 'https://www.youtube.com/results?search_query=%s', search: true, nav: 'https://www.youtube.com' },
        youtube: { url: 'https://www.youtube.com/results?search_query=%s', search: true, nav: 'https://www.youtube.com' },
        gh: { url: 'https://github.com/search?q=%s', search: true, nav: 'https://github.com' },
        github: { url: 'https://github.com/search?q=%s', search: true, nav: 'https://github.com' },
        gl: { url: `${gitlab}/search?search=%s`, search: true, nav: gitlab },
        gitlab: { url: `${gitlab}/search?search=%s`, search: true, nav: gitlab },
        gm: { url: 'https://mail.google.com', search: false },
        gmail: { url: 'https://mail.google.com', search: false },
        gc: { url: 'https://calendar.google.com', search: false },
        gd: { url: 'https://drive.google.com', search: false },
        drive: { url: 'https://drive.google.com', search: false },
        maps: { url: 'https://www.google.com/maps/search/%s', search: true, nav: 'https://maps.google.com' },
        tw: { url: 'https://twitter.com/search?q=%s', search: true, nav: 'https://twitter.com' },
        twitter: { url: 'https://twitter.com/search?q=%s', search: true, nav: 'https://twitter.com' },
        x: { url: 'https://x.com/search?q=%s', search: true, nav: 'https://x.com' },
        rd: { url: 'https://www.reddit.com/search/?q=%s', search: true, nav: 'https://www.reddit.com' },
        reddit: { url: 'https://www.reddit.com/search/?q=%s', search: true, nav: 'https://www.reddit.com' },
        fb: { url: 'https://www.facebook.com', search: false },
        ig: { url: 'https://www.instagram.com', search: false },
        li: { url: 'https://www.linkedin.com', search: false },
        nf: { url: 'https://www.netflix.com', search: false },
        amz: { url: 'https://www.amazon.com/s?k=%s', search: true, nav: 'https://www.amazon.com' },
        mdn: { url: 'https://developer.mozilla.org/en-US/search?q=%s', search: true, nav: 'https://developer.mozilla.org' },
        npm: { url: 'https://www.npmjs.com/search?q=%s', search: true, nav: 'https://www.npmjs.com' },
        ddg: { url: 'https://duckduckgo.com/?q=%s', search: true, nav: 'https://duckduckgo.com' },
        wiki: { url: 'https://en.wikipedia.org/w/index.php?search=%s', search: true, nav: 'https://en.wikipedia.org' },
    };
}

/** Accepts a plain URL string (legacy) or an entry; returns a normalised entry. */
export function makeAliasEntry(url: string): AliasEntry {
    const search = url.includes('%s');
    return {
        url,
        search,
        nav: search ? url.split('%s')[0].replace(/[?&][^?&=]+=?$/, '') : url,
    };
}

export function normaliseAlias(value: string | AliasEntry): AliasEntry {
    return typeof value === 'string' ? makeAliasEntry(value) : value;
}
