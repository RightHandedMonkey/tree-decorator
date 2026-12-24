
import { Scene } from 'phaser';
import { Menu } from '../ui/Menu';

export class TreeScene extends Scene {
    constructor() {
        super('TreeScene');
    }

    create() {
        // Settings
        this.garlandSize = 7;
        this.ornamentSize = 30;
        this.ornamentIndex = 0;
        this.maxOrnaments = 21; // Based on C# array size
        this.ornaments = [];
        this.dirty = false; // decorated since the last save, load or reset

        // Backdrop
        const backdrop = this.add.image(400, 300, 'backdrop');
        backdrop.setDepth(-20);

        // Add Blur to backdrop (Phaser 3.60+)
        if (backdrop.preFX) {
            backdrop.preFX.addBlur(8); // Strong blur
        }

        // Background (Tree)
        const bg = this.add.image(400, 300, 'tree_background');
        bg.setDepth(-10);

        // Render Texture for Garland (Permanent drawing layer)
        // Reset to simple screen-space alignment (0,0) coverage for 800x600
        this.garlandLayer = this.add.renderTexture(0, 0, 800, 600);
        this.garlandLayer.setOrigin(0, 0);

        // Helper sprite for drawing garland pieces
        this.garlandBrush = this.make.image({ key: 'garland' }, false);
        this.garlandBrush.setOrigin(0, 0);
        // Removed scaling to prevent cursor offset drift

        // Cursor
        this.cursorSprite = this.add.image(400, 300, 'cursor');
        this.cursorSprite.setOrigin(0, 0); // Align tip to mouse position
        this.cursorSprite.setDepth(100); // Always on top

        // Hide default system cursor
        this.input.setDefaultCursor('none');

        // Inputs
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keyG = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.G);
        this.keyO = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.O);
        this.keyD = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);

        // Mouse input for interaction
        this.input.on('pointermove', (pointer) => {
            this.cursorSprite.x = pointer.x;
            this.cursorSprite.y = pointer.y;
        });

        this.input.on('pointerdown', (pointer) => {
            if (pointer.leftButtonDown()) {
                // Left mouse can paint garland
            }
            if (pointer.rightButtonDown()) {
                this.addOrnament(pointer.x, pointer.y);
            }
        });

        // Prevent context menu on right click
        this.input.mouse.disableContextMenu();

        // Music
        this.songs = [
            'song1', 'song2', 'song3', 'song4', 'song5', 'song6', 'song7', 'song8'
        ];
        this.currentSongIndex = Phaser.Math.Between(0, this.songs.length - 1);
        this.playNextSong();

        // Gamepad Support
        if (this.input.gamepad.total === 0) {
            this.input.gamepad.once('connected', (pad) => {
                this.pad = pad;
                this.setupGamepadListeners();
            });
        } else {
            this.pad = this.input.gamepad.getAll()[0];
            this.setupGamepadListeners();
        }

        // Debug Text
        this.debugText = this.add.text(10, 10, '', { font: '16px Courier', fill: '#00ff00' });
        this.debugText.setVisible(false);

        // Menu (Start button, Esc or the on-screen button)
        this.menu = new Menu({
            isDirty: () => this.dirty,
            markSaved: () => { this.dirty = false; },
            capture: () => this.captureTree(),
            apply: (save) => this.applyTree(save),
            reset: () => this.resetTree(),
            onOpen: () => {
                this.cursorSprite.setVisible(false);
                this.scene.pause();
            },
            onClose: () => {
                this.input.keyboard.resetKeys(); // keys released while paused would still count as held
                this.cursorSprite.setVisible(true);
                this.scene.resume();
            }
        });
        this.input.keyboard.on('keydown-ESC', (event) => {
            if (!event.repeat) this.menu.open();
        });
    }

    setupGamepadListeners() {
        if (!this.pad) return;

        // Discrete actions (Ornaments, Debug)
        this.pad.on('down', (index, value, button) => {
            // Button B (Index 1) for Ornaments
            if (index === 1) {
                this.ornamentIndex = (this.ornamentIndex + 1) % this.maxOrnaments;
                this.addOrnament(this.cursorSprite.x, this.cursorSprite.y);
            }
            // Start (Index 9) for the menu
            if (index === 9) {
                this.menu.open();
            }
            // D-Pad Down (Index 13) for Debug
            if (index === 13) {
                this.debugText.setVisible(!this.debugText.visible);
            }
        });
    }

    playNextSong() {
        if (this.currentSound) {
            this.currentSound.stop();
        }

        const songKey = this.songs[this.currentSongIndex];
        this.currentSound = this.sound.add(songKey);

        this.currentSound.once('complete', () => {
            this.currentSongIndex = (this.currentSongIndex + 1) % this.songs.length;
            this.playNextSong();
        });

        this.currentSound.play();
    }

    update() {
        // Cursor Movement via Keyboard
        const speed = 5;
        if (this.cursors.left.isDown) this.cursorSprite.x -= speed;
        if (this.cursors.right.isDown) this.cursorSprite.x += speed;
        if (this.cursors.up.isDown) this.cursorSprite.y -= speed;
        if (this.cursors.down.isDown) this.cursorSprite.y += speed;

        // Gamepad Movement & Garland
        if (this.pad) {
            const axisH = this.pad.leftStick.x;
            const axisV = this.pad.leftStick.y;

            if (Math.abs(axisH) > 0.1) {
                this.cursorSprite.x += axisH * speed;
            }
            if (Math.abs(axisV) > 0.1) {
                this.cursorSprite.y += axisV * speed;
            }

            // Button A (Index 0) for Garland
            if (this.pad.buttons[0].pressed) {
                this.addGarland(this.cursorSprite.x, this.cursorSprite.y);
            }
        }

        // Bounds
        this.cursorSprite.x = Phaser.Math.Clamp(this.cursorSprite.x, 0, 800);
        this.cursorSprite.y = Phaser.Math.Clamp(this.cursorSprite.y, 0, 600);

        // Garland Painting (G key or Left Mouse Hold)
        // Ensure we only paint if it's the Primary button (Left Click), not Secondary (Right Click)
        if (this.keyG.isDown || (this.input.activePointer.isDown && this.input.activePointer.primaryDown)) {
            this.addGarland(this.cursorSprite.x, this.cursorSprite.y);
        }

        // Ornament (O Key)
        if (Phaser.Input.Keyboard.JustDown(this.keyO)) {
            this.ornamentIndex = (this.ornamentIndex + 1) % this.maxOrnaments;
            this.addOrnament(this.cursorSprite.x, this.cursorSprite.y);
        }

        // Debug Toggle
        if (Phaser.Input.Keyboard.JustDown(this.keyD)) {
            this.debugText.setVisible(!this.debugText.visible);
        }

        if (this.debugText.visible) {
            this.debugText.setText(`
                X: ${Math.round(this.cursorSprite.x)}
                Y: ${Math.round(this.cursorSprite.y)}
                Song: ${this.currentSongIndex}
                Orn Index: ${this.ornamentIndex}
            `);
        }
    }

    addGarland(x, y) {
        // Center the brush on the cursor (tip)
        const drawX = x - (this.garlandSize / 2);
        const drawY = y - (this.garlandSize / 2);

        // Standard Reveal Logic (No Scaling, No Offsets)
        // Texture matches screen size (800x600)

        this.garlandBrush.setPosition(0, 0);
        this.garlandBrush.setCrop(drawX, drawY, this.garlandSize, this.garlandSize);

        // Draw it to the layer
        this.garlandLayer.draw(this.garlandBrush);
        this.dirty = true;
    }

    addOrnament(x, y, frame = this.ornamentIndex) {
        const orn = this.add.image(x, y, 'ornaments', frame);
        orn.setOrigin(0.5, 0.5);
        this.ornaments.push({ x, y, frame, image: orn });
        this.dirty = true;
    }

    resetTree() {
        this.garlandLayer.clear();
        this.ornaments.forEach(({ image }) => image.destroy());
        this.ornaments = [];
        this.dirty = false;
    }

    // Everything a save needs: garland as a PNG, ornament positions, and a small preview picture
    async captureTree() {
        const toBlob = (image, width, height, type, quality) => new Promise((resolve, reject) => {
            if (!image) return reject(new Error('could not capture the picture'));
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            canvas.getContext('2d').drawImage(image, 0, 0, width, height);
            canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('could not encode the picture'))), type, quality);
        });

        const debugVisible = this.debugText.visible;
        this.debugText.setVisible(false);
        const screen = await new Promise((resolve) => this.game.renderer.snapshot(resolve));
        this.debugText.setVisible(debugVisible);
        const garland = await new Promise((resolve) => this.garlandLayer.snapshot(resolve));

        return {
            preview: await toBlob(screen, 400, 300, 'image/jpeg', 0.85),
            garland: await toBlob(garland, 800, 600, 'image/png'),
            ornaments: this.ornaments.map(({ x, y, frame }) => ({ x, y, frame }))
        };
    }

    async applyTree(save) {
        // Decode first, so a bad save leaves the current tree alone
        const url = URL.createObjectURL(save.garland);
        const image = new Image();
        image.src = url;
        try {
            await image.decode();
        } finally {
            URL.revokeObjectURL(url);
        }

        this.resetTree();
        this.textures.addImage('saved-garland', image);
        const stamp = this.make.image({ key: 'saved-garland' }, false).setOrigin(0, 0);
        this.garlandLayer.draw(stamp);
        stamp.destroy();
        this.textures.remove('saved-garland');
        save.ornaments.forEach(({ x, y, frame }) => this.addOrnament(x, y, frame));
        this.dirty = false;
    }
}
