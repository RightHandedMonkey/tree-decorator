import { TreeScene } from './scenes/TreeScene';
import { Boot } from './scenes/Boot';
import { Game } from 'phaser'; // Keeping the original import style
import { Preloader } from './scenes/Preloader';

//  Phaser 3.80 crashes on scene shutdown when a gamepad isn't in slot 0 (empty slots are undefined)
const gamepadProto = Phaser.Input.Gamepad.GamepadPlugin.prototype;
const stopListeners = gamepadProto.stopListeners;
gamepadProto.stopListeners = function () {
    const pads = this.gamepads;
    this.gamepads = pads.filter(Boolean);
    stopListeners.call(this);
    this.gamepads = pads;
};

//  Find out more information about the Game Config at: https://newdocs.phaser.io/docs/3.70.0/Phaser.Types.Core.GameConfig
const config = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    parent: 'game-container',
    backgroundColor: '#028af8',
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 }, // No gravity for this game
            debug: false
        }
    },
    input: {
        gamepad: true
    },
    scene: [
        Boot,
        Preloader,
        TreeScene
    ]
};

export default new Game(config);
