//  Pause menu (save / load / reset), drawn as HTML over the canvas so text stays sharp on a TV.
//  Works with a gamepad (stick or D-pad, A, B, Start), keyboard (arrows, Enter, Esc), mouse and touch.
import { addSave, listSaves } from '../saves';

const A = 0, B = 1, START = 9, UP = 12, DOWN = 13, LEFT = 14, RIGHT = 15;
const DIRS = { [UP]: [0, -1], [DOWN]: [0, 1], [LEFT]: [-1, 0], [RIGHT]: [1, 0] };
const KEYS = { ArrowUp: UP, ArrowDown: DOWN, ArrowLeft: LEFT, ArrowRight: RIGHT, Enter: A, ' ': A, Escape: B, Backspace: B };
const REPEAT_FIRST = 400, REPEAT_NEXT = 140; // ms, while a direction is held

//  A page can only close its own window when it runs as an app: the Steam launcher opens ?app, and
//  an installed PWA is standalone. In a normal browser tab there is no Quit.
const canQuit = new URLSearchParams(window.location.search).has('app')
    || window.matchMedia('(display-mode: standalone)').matches;

const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
};

const formatDate = (ms) => new Date(ms).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

//  Buttons held on any gamepad, with the left stick counted as the D-pad
const heldButtons = () => {
    const held = new Set();
    for (const pad of navigator.getGamepads?.() ?? []) {
        if (!pad) continue;
        pad.buttons.forEach((b, i) => b.pressed && held.add(i));
        const [x = 0, y = 0] = pad.axes;
        if (Math.max(Math.abs(x), Math.abs(y)) > 0.5) {
            held.add(Math.abs(x) > Math.abs(y) ? (x < 0 ? LEFT : RIGHT) : (y < 0 ? UP : DOWN));
        }
    }
    return held;
};

export class Menu {
    //  tree: { isDirty(), markSaved(), capture(), apply(save), reset(), onOpen(), onClose() }
    constructor(tree) {
        this.tree = tree;
        this.isOpen = false;
        this.urls = [];

        this.openButton = el('button', 'menu-button', '☰ Menu');
        this.openButton.title = 'Menu (Start or Esc)';
        this.openButton.tabIndex = -1;
        this.openButton.addEventListener('click', () => this.open());

        this.overlay = el('div', 'menu-overlay');
        this.overlay.hidden = true;
        this.panel = el('div', 'menu-panel');
        this.overlay.append(this.panel);

        //  Phaser listens on window too: don't let presses on the menu paint the tree
        for (const node of [this.openButton, this.overlay]) {
            for (const type of ['mousedown', 'touchstart']) {
                node.addEventListener(type, (e) => e.stopPropagation(), { passive: true });
            }
        }
        document.body.append(this.openButton, this.overlay);

        this.onKeyDown = this.onKeyDown.bind(this);
        this.poll = this.poll.bind(this);
    }

    open() {
        if (this.isOpen) return;
        this.isOpen = true;
        this.busy = false;
        this.tree.onOpen();
        this.openButton.hidden = true;
        this.overlay.hidden = false;
        window.addEventListener('keydown', this.onKeyDown, true);
        this.held = heldButtons(); // ignore whatever is still held from opening the menu
        this.showMain();
        requestAnimationFrame(this.poll);
    }

    close() {
        this.overlay.hidden = true;
        this.openButton.hidden = false;
        this.back = null;
        this.setPanel();
        window.removeEventListener('keydown', this.onKeyDown, true);
        //  poll() hands control back once every button is released
    }

    //  ---- Views ----

    setPanel(title, ...content) {
        this.urls.forEach((url) => URL.revokeObjectURL(url));
        this.urls = [];
        this.panel.replaceChildren(...(title ? [el('h1', '', title), ...content] : []));
    }

    button(label, action, className = '') {
        const node = el('button', className, label);
        node.addEventListener('click', () => !this.busy && action());
        node.addEventListener('mousemove', () => document.activeElement !== node && node.focus());
        return node;
    }

    showMain(message = '', focusLabel = 'Resume') {
        const items = [
            this.button('Resume', () => this.close()),
            this.button('Save', () => this.save()),
            this.button('Load', () => this.showLoad()),
            this.button('Reset', () => this.reset())
        ];
        if (canQuit) items.push(this.button('Quit', () => this.quit()));
        const list = el('div', 'menu-list');
        list.append(...items);
        const status = el('p', 'menu-status', message);
        status.setAttribute('role', 'status');
        this.setPanel('Tree Decorator', list, status);
        this.back = () => this.close();
        items.find((item) => item.textContent === focusLabel).focus();
    }

    showConfirm(question, yesLabel, onYes, onNo) {
        const no = this.button('Cancel', onNo);
        const row = el('div', 'menu-row');
        row.append(this.button(yesLabel, onYes), no);
        this.setPanel(question, row);
        this.back = onNo;
        no.focus();
    }

    async showLoad(focusId) {
        const saves = await this.run(listSaves, 'Could not read the saved trees', 'Load');
        if (!saves) return;
        if (!saves.length) return this.showMain('No saved trees yet', 'Load');

        const grid = el('div', 'menu-saves');
        const cards = saves.map((save) => {
            const card = this.button('', () => this.load(save), 'menu-save');
            const img = el('img');
            img.src = URL.createObjectURL(save.preview);
            img.alt = '';
            const time = el('time', '', formatDate(save.created));
            time.dateTime = new Date(save.created).toISOString();
            card.append(img, time);
            return card;
        });
        grid.append(...cards);
        const urls = cards.map((card) => card.firstChild.src);
        const back = this.button('Back', () => this.showMain('', 'Load'));
        this.setPanel('Load a tree', grid, back);
        this.urls = urls;
        this.back = () => this.showMain('', 'Load');
        cards[Math.max(0, saves.findIndex((save) => save.id === focusId))].focus();
    }

    //  ---- Actions ----

    //  Runs one async action at a time; on failure, says so in the menu and returns undefined
    async run(action, failure, focusLabel) {
        this.busy = true;
        try {
            return await action();
        } catch (err) {
            console.error(failure, err);
            this.showMain(`${failure}: ${err?.message || err}`, focusLabel);
        } finally {
            this.busy = false;
        }
    }

    async save() {
        const created = Date.now();
        const done = await this.run(async () => {
            await addSave({ created, ...await this.tree.capture() });
            this.tree.markSaved();
            return true;
        }, 'Could not save', 'Save');
        if (done) this.showMain(`Saved ${formatDate(created)}`);
    }

    load(save) {
        const apply = async () => {
            const done = await this.run(async () => {
                await this.tree.apply(save);
                return true;
            }, 'Could not load that tree', 'Load');
            if (done) this.close();
        };
        if (!this.tree.isDirty()) return apply();
        this.showConfirm('Replace the current tree? It has unsaved changes.', 'Load', apply, () => this.showLoad(save.id));
    }

    reset() {
        const clear = () => {
            this.tree.reset();
            this.close();
        };
        if (!this.tree.isDirty()) return clear();
        this.showConfirm('Clear the tree? It has unsaved changes.', 'Reset', clear, () => this.showMain('', 'Reset'));
    }

    quit() {
        const exit = () => {
            window.close();
            //  Still here? The browser refused
            setTimeout(() => this.showMain('Close this window to quit', 'Quit'), 1000);
        };
        if (!this.tree.isDirty()) return exit();
        this.showConfirm('Quit? This tree has unsaved changes.', 'Quit', exit, () => this.showMain('', 'Quit'));
    }

    //  ---- Input ----

    press(button) {
        if (this.busy) return;
        if (DIRS[button]) this.move(...DIRS[button]);
        else if (button === A) document.activeElement?.closest?.('.menu-panel button')?.click();
        else if (button === B) this.back?.();
        else if (button === START) this.close();
    }

    //  Focus the nearest button in a direction
    move(dx, dy) {
        const buttons = [...this.panel.querySelectorAll('button')];
        const current = buttons.find((b) => b === document.activeElement);
        if (!current) return buttons[0]?.focus();
        const center = (b) => {
            const r = b.getBoundingClientRect();
            return [r.left + r.width / 2, r.top + r.height / 2];
        };
        const [cx, cy] = center(current);
        let best, bestScore = Infinity;
        for (const b of buttons) {
            const [x, y] = center(b);
            const along = (x - cx) * dx + (y - cy) * dy;
            const across = Math.abs((x - cx) * dy) + Math.abs((y - cy) * dx);
            if (along < 4 || (dx && across > 4)) continue; // left/right stay in the row
            const score = along * 3 + across;
            if (score < bestScore) [best, bestScore] = [b, score];
        }
        best?.focus();
        best?.scrollIntoView({ block: 'nearest' });
    }

    onKeyDown(e) {
        const button = KEYS[e.key];
        if (e.ctrlKey || e.altKey || e.metaKey) return;
        e.stopImmediatePropagation(); // the game's own keys do nothing while the menu is open
        if (button === undefined) return;
        e.preventDefault();
        if (!e.repeat || DIRS[button]) this.press(button);
    }

    poll(now) {
        const held = heldButtons();
        if (this.overlay.hidden) {
            //  Closing: wait for release, so the press that closed the menu doesn't decorate the tree
            if (held.size === 0) {
                this.isOpen = false;
                this.tree.onClose();
                return;
            }
        } else {
            for (const button of held) {
                if (!this.held.has(button)) {
                    this.repeatAt = now + REPEAT_FIRST;
                    this.press(button);
                } else if (DIRS[button] && now >= this.repeatAt) {
                    this.repeatAt = now + REPEAT_NEXT;
                    this.press(button);
                }
            }
            this.held = held;
        }
        requestAnimationFrame(this.poll);
    }
}
