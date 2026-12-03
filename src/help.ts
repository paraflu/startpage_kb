import { dom } from './dom';

/** Help overlay (?). Opening it closes the config overlay; closing it refocuses the input. */
export function toggleHelp(): void {
    dom.help.hidden = !dom.help.hidden;
    if (!dom.help.hidden) dom.config.hidden = true;
    else dom.cmd.focus();
}

export function bindHelp(): void {
    dom.help.addEventListener('click', (e: MouseEvent) => {
        if (e.target === dom.help) toggleHelp();
    });
}
