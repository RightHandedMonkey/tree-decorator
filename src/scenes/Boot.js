import { Scene } from 'phaser';

export class Boot extends Scene
{
    constructor ()
    {
        super('Boot');
    }

    preload ()
    {
        //  The Boot Scene is typically used to load in any assets you require for your Preloader, such as a game logo or background.
        //  The smaller the file size of the assets, the better, as the Boot Scene itself has no preloader.

        this.load.image('preloader', 'assets/preloader.png');
    }

    create ()
    {
        //  A global value to store the highscore in
        this.registry.set('highscore', 0);

        // this.scene.start('Preloader');

        this.add.text(400, 300, 'Press any button, key or click to start', {
            font: '28px sans-serif', color: '#ffffff'
        }).setOrigin(0.5);

        //  Wait for input so browsers allow the music to play
        let started = false;
        const start = () => {
            if (started) return;
            started = true;
            this.scene.start('Preloader');
        };

        this.input.once('pointerdown', start);
        this.input.keyboard.once('keydown', start);
        //  Browsers reveal a gamepad on its first button press, and Phaser drops that press's 'down' event
        this.input.gamepad.once('connected', start);
        this.input.gamepad.once('down', start);
    }
}
