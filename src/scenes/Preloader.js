import { Scene } from 'phaser';

export class Preloader extends Scene {
    constructor() {
        super('Preloader');
    }

    init() {
        //  We loaded this image in our Boot Scene, so we can display it here
        this.add.image(512, 384, 'preloader');

        //  A simple progress bar. This is the outline of the bar.
        this.add.rectangle(512, 384, 468, 32).setStrokeStyle(1, 0xffffff);

        //  This is the progress bar itself. It will increase in size from the left based on the % of progress.
        const bar = this.add.rectangle(512 - 230, 384, 4, 28, 0xffffff);

        //  Use the 'progress' event emitted by the LoaderPlugin to update the loading bar
        this.load.on('progress', (progress) => {

            //  Update the progress bar (our bar is 464px wide, so 100% = 464px)
            bar.width = 4 + (460 * progress);

        });
    }

    preload() {
        this.load.setPath('assets');

        this.load.image('tree_background', 'TreeDecoratorBack.png');
        this.load.image('backdrop', 'backdrop.jpg');
        this.load.image('garland', 'gold_angel_hair.png');
        this.load.image('cursor', 'xmas_cursor.png');

        this.load.spritesheet('ornaments', 'Ornaments.png', { frameWidth: 30, frameHeight: 30 });

        this.load.audio('song1', 'Bethlehem.mp3');
        this.load.audio('song2', 'Dance Of The Sugar Plum Fairies.mp3');
        this.load.audio('song3', 'Jesu.mp3');
        this.load.audio('song4', 'Jingle Bells.mp3');
        this.load.audio('song5', 'Oh Xmas.mp3');
        this.load.audio('song6', 'Silent Night.mp3');
        this.load.audio('song7', 'We Wish You.mp3');
        this.load.audio('song8', 'What Child is This.mp3');
    }

    create() {
        this.scene.start('TreeScene');
    }
}
