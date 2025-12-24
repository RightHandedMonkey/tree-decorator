using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Audio;
using Microsoft.Xna.Framework.Content;
using Microsoft.Xna.Framework.GamerServices;
using Microsoft.Xna.Framework.Graphics;
using Microsoft.Xna.Framework.Input;
using Microsoft.Xna.Framework.Media;
using Microsoft.Xna.Framework.Net;
using Microsoft.Xna.Framework.Storage;


namespace TreeDecorator {
    /// <summary>
    /// This is the main type for your game
    /// </summary>
    public class Game1 : Microsoft.Xna.Framework.Game {
        string garString = "";

        Boolean garlandEnabled = true; //level 1
        Boolean ornamentEnabled = true; //level 2
        Boolean presentsEnabled = false; //level 3
        Boolean starEnabled = false; //level 4
        Boolean showDebug = false;

        GraphicsDeviceManager graphics;
        GraphicsDevice device;
        SpriteBatch spriteBatch;
        SpriteBatch backgroundBatch;
        //MediaPlayer mediaPlayer;
        //game setup
        private Cursor player1;
        private Boolean[] pressed_pad = new Boolean[6]; //a=0, b=1, x=2, y=3
        private Boolean[] pressed_key = new Boolean[6]; //a=0, b=1, x=2, y=3
        //game setup
        private Cursor player2;
        private Boolean[] p2_pressed_pad = new Boolean[6]; //a=0, b=1, x=2, y=3
        //private Boolean[] p2_pressed_key = new Boolean[6]; //a=0, b=1, x=2, y=3
        //music
        Song [] mysong;  //initilize the song object

        private Texture2D backgroundTexture;
        private Texture2D cursorTexture;
        private Texture2D ornamentTexture;
        private Texture2D garlandTexture;
        private Texture2D workingTexture; //renderTarget copied here

        private RenderTarget2D renderTarget;

        private SpriteFont gameFont;

        private GamePadState gamepadstatus;
        private KeyboardState keyboard;
        
        Video video;
        VideoPlayer player;

        //Tracking counts
        int ornament_count = 0;
        int garland_count = 0;
        bool doonce = true;    
        int currentSong=0;
        //Text display
        const int START_X = 40;
        const int START_Y = 40;
        const int INCREMENT_Y = 15;

        //end game setup
        public Game1() {
            graphics = new GraphicsDeviceManager(this);
            Content.RootDirectory = "Content";
        }

        /// <summary>
        /// Allows the game to perform any initialization it needs to before starting to run.
        /// This is where it can query for any required services and load any non-graphic
        /// related content.  Calling base.Initialize will enumerate through any components
        /// and initialize them as well.
        /// </summary>
        protected override void Initialize() {
            // TODO: Add your initialization logic here
            //start playing songs
            //MediaPlayer.Play(mysong[0]);
            Random rand = new Random();
            currentSong = rand.Next(8); //start at random song
            base.Initialize();
            MediaPlayer.IsRepeating = false;
        }

        /// <summary>
        /// LoadContent will be called once per game and is the place to load
        /// all of your content.
        /// </summary>
        protected override void LoadContent() {
            device = graphics.GraphicsDevice;
            mysong = new Song[8];
            mysong[0] = Content.Load<Song>("Bethlehem");
            mysong[1] = Content.Load<Song>("Dance Of The Sugar Plum Fairies");
            mysong[2] = Content.Load<Song>("Jesu");
            mysong[3] = Content.Load<Song>("Jingle Bells");
            mysong[4] = Content.Load<Song>("Oh Xmas");
            mysong[5] = Content.Load<Song>("Silent Night");
            mysong[6] = Content.Load<Song>("We Wish You");
            mysong[7] = Content.Load<Song>("What Child is This");
            //load font
            gameFont = Content.Load<SpriteFont>("font");
            // Create a new SpriteBatch, which can be used to draw textures.
            spriteBatch = new SpriteBatch(GraphicsDevice);
            Services.AddService(typeof(SpriteBatch), spriteBatch);
            // TODO: use this.Content to load your game content here
            backgroundTexture = Content.Load<Texture2D>("TreeDecoratorBack");
            cursorTexture = Content.Load<Texture2D>("xmas cursor");
            ornamentTexture = Content.Load<Texture2D>("Ornaments");
            garlandTexture = Content.Load<Texture2D>("gold angel hair");
            //video = Content.Load<Video>("Yule_Log");
            player = new VideoPlayer();  
            
            //Render target
            PresentationParameters pp = GraphicsDevice.PresentationParameters;
            renderTarget = new RenderTarget2D(GraphicsDevice, pp.BackBufferWidth, pp.BackBufferHeight, 1, GraphicsDevice.DisplayMode.Format);
            RestoreWorkingBackground();

         }

        protected void RestoreWorkingBackground() {
            //activate draw method on this texture
            GraphicsDevice.SetRenderTarget(0, renderTarget);
            GraphicsDevice.Clear(Color.Lavender);
            backgroundBatch = new SpriteBatch(GraphicsDevice);
            backgroundBatch.Begin();
            backgroundBatch.Draw(backgroundTexture, new Rectangle(
                0, 0,
                backgroundTexture.Width,
                backgroundTexture.Height),
                Color.LightGray); //754, 967
            backgroundBatch.End();
            device.SetRenderTarget(0, null);
            workingTexture = renderTarget.GetTexture();

        }

        protected void AddGarland(Vector2 newPos) {
            newPos.X -= (int)Garland.ORN_CELL_SIZE / 2;
            Garland gar = new Garland(this, ref garlandTexture, newPos);
            GraphicsDevice.SetRenderTarget(0, renderTarget);
            //GraphicsDevice.Clear(Color.White);
            backgroundBatch = new SpriteBatch(GraphicsDevice);
            backgroundBatch.Begin();
            backgroundBatch.Draw(workingTexture, new Rectangle(
                0, 0,
                workingTexture.Width,
                workingTexture.Height),
                Color.White); //754, 967
            backgroundBatch.Draw(garlandTexture, gar.position, gar.GetRect(), Color.White);
            garString = gar.ToString();
            backgroundBatch.End();

            device.SetRenderTarget(0, null);
            workingTexture = renderTarget.GetTexture();
         
        }

        /// <summary>
        /// UnloadContent will be called once per game and is the place to unload
        /// all content.
        /// </summary>
        protected override void UnloadContent() {
            // TODO: Unload any non ContentManager content here
        }

        /// <summary>
        /// Allows the game to run logic such as updating the world,
        /// checking for collisions, gathering input, and playing audio.
        /// </summary>
        /// <param name="gameTime">Provides a snapshot of timing values.</param>
        protected override void Update(GameTime gameTime) {
            //gamepadstatus = GamePad.GetState(PlayerIndex.One);
            if (player1 == null)
                Start(ref player1);
            if (player2 == null) {
                Start(ref player2);
                player2.index = PlayerIndex.Two;
            }
            HandleUserInput(PlayerIndex.One, player1, pressed_pad, true); //handle keyboard
            HandleUserInput(PlayerIndex.Two, player2, p2_pressed_pad, false); //do not handle keyboard

            //Music control
            if(MediaPlayer.State != MediaState.Playing) {  
                if(doonce) {  
                    doonce = false;  
                    currentSong++;  
                    if(currentSong > (mysong.Length - 1) ) { 
                        currentSong = 0;  
                    }  
                    MediaPlayer.Play(mysong[currentSong]);  
                }  
            }  
            if(MediaPlayer.State == MediaState.Playing) {  
                doonce = true;  
            } 
            base.Update(gameTime);
        }

        protected void HandleUserInput(PlayerIndex p, Cursor player, bool [] pressed, bool handleKeyboard) {
            keyboard = Keyboard.GetState();
            
            // Allows the game to exit
            if (GamePad.GetState(p).Buttons.Back == ButtonState.Pressed ||
                    (keyboard.IsKeyDown(Keys.Escape) && handleKeyboard))
                this.Exit();


            if ( (GamePad.GetState(p).Buttons.A == ButtonState.Pressed || (keyboard.IsKeyDown(Keys.A)&& handleKeyboard ))){
                this.AddGarland(new Vector2(player.position.X, player.position.Y));

            }

            if ( (GamePad.GetState(p).Buttons.B == ButtonState.Pressed &&
                !pressed[1])|| ((keyboard.IsKeyDown(Keys.B) && handleKeyboard) && !pressed_key[1])) {
                Ornament.IncrementNumber(); //go to next ornament
                Vector2 newPos = new Vector2(player.position.X, player.position.Y);
                newPos.X -= (int)Ornament.ORN_CELL_SIZE / 2;
                Ornament orn = new Ornament(this, ref ornamentTexture, newPos );
                ornament_count++;
                Components.Add(orn);
                pressed[1] = GamePad.GetState(p).Buttons.B == ButtonState.Pressed;
                if (handleKeyboard)
                    pressed_key[1] = keyboard.IsKeyDown(Keys.B);
            }
            //check for debug mode
            if (
                (GamePad.GetState(p).DPad.Down == ButtonState.Pressed && !pressed[1] ) 
                || ((keyboard.IsKeyDown(Keys.D) && handleKeyboard) && !pressed_key[1])) {
                    pressed[1] = GamePad.GetState(p).DPad.Down == ButtonState.Pressed;
                    pressed_key[1] = keyboard.IsKeyDown(Keys.D);
                    showDebug = !showDebug;
            }
            //reset recorded keys
            if (
                (GamePad.GetState(p).Buttons.B == ButtonState.Released && pressed[1] == true) 
                || ((keyboard.IsKeyUp(Keys.B) && handleKeyboard) && pressed_key[1] == true)) {
                    pressed[1] = GamePad.GetState(p).Buttons.B != ButtonState.Released;
                    if (handleKeyboard)
                        pressed_key[1] = !keyboard.IsKeyUp(Keys.B);
            }
           if (
                (GamePad.GetState(p).Buttons.B == ButtonState.Released && pressed[1] == true) 
                || ((keyboard.IsKeyUp(Keys.B)&& handleKeyboard) && pressed_key[1] == true)) {
                    pressed[1] = GamePad.GetState(p).Buttons.B != ButtonState.Released;
                    if (handleKeyboard)
                        pressed_key[1] = !keyboard.IsKeyUp(Keys.B);
            }

        }

        /// <summary>
        /// This is called when the game should draw itself.
        /// </summary>
        /// <param name="gameTime">Provides a snapshot of timing values.</param>
        protected override void Draw(GameTime gameTime) {
            GraphicsDevice.Clear(Color.CornflowerBlue);
            //sam drawing code

            spriteBatch.Begin();
            //closer to 5% for my tv's safe area
            spriteBatch.Draw(workingTexture, new Rectangle(
                0, 0,
                workingTexture.Width,
                workingTexture.Height),
                Color.LightGray); //754, 967

            if (player1 != null)
                player1.Draw(gameTime);
            if (player2 != null)
                player2.Draw(gameTime);
            // DEBUG INFO
            if (showDebug)
                DebugInfo();
            // END DEBUG INFO
            spriteBatch.End();
            base.Draw(gameTime);

            //end sam drawing
        }

        private void DebugInfo() {
            //spriteBatch.Begin();
            
            spriteBatch.DrawString(gameFont, "Graphics: " + graphics.PreferredBackBufferWidth +", "+graphics.PreferredBackBufferHeight,
                new Vector2(START_X, 30), Color.YellowGreen);
            spriteBatch.DrawString(gameFont, "Media Player: " + MediaPlayer.State+
                ", Do once: "+doonce+", Song# "+currentSong,
                new Vector2(START_X, 45), Color.YellowGreen);
            spriteBatch.DrawString(gameFont, "Ornaments: " + ornament_count,
                new Vector2(START_X, 60), Color.YellowGreen);
            spriteBatch.DrawString(gameFont, "Garland: " + garland_count,
                new Vector2(START_X, 75), Color.YellowGreen);
            spriteBatch.DrawString(gameFont, "Memory Use: " + MediaPlayer.State,
                new Vector2(START_X, 90), Color.YellowGreen);
        }

        private void Start(ref Cursor player) {

            //if (player1 == null) {
            if (player == null) {
                Vector2 v = new Vector2(graphics.PreferredBackBufferWidth, graphics.PreferredBackBufferHeight);
                player = new Cursor(this, ref cursorTexture, v);
                Components.Add(player);
            }

            player.PutInStartPosition();
        }

    }
}


/*
 *    1. public static Texture2D CombineTextures(Texture2D destTexture, Texture2D sourceTexture, Vector2 destSize, Vector2 position, Vector2 sourceSize)  
   2.         {  
   3.               
   4.             RenderTarget2D myTarget = new RenderTarget2D(Game.Instance.GraphicsDevice, ((int)destSize.X), ((int)destSize.Y), 1, destTexture.Format);  
   5.             TorqueEngineComponent.Instance.Game.GraphicsDevice.SetRenderTarget(0, myTarget);  
   6.             TorqueEngineComponent.Instance.Game.GraphicsDevice.Clear(ClearOptions.Target, new Vector4(0f, 0f, 0f, 0f), 0.0f, 0);  
   7.   
   8.             // Blit to the other texture, or so I thought :(  
   9.             SpriteBatch spriteBatch = new SpriteBatch(TorqueEngineComponent.Instance.Game.GraphicsDevice);  
  10.   
  11.             spriteBatch.Begin();  
  12.             spriteBatch.Draw(destTexture, new Rectangle(0, 0, ((int)destSize.X), ((int)destSize.Y)), Color.White);  
  13.             spriteBatch.Draw(sourceTexture, new Rectangle(((int)position.X), ((int)position.Y), ((int)sourceSize.X), ((int)sourceSize.Y)), Color.White);  
  14.             spriteBatch.End();  
  15.   
  16.             TorqueEngineComponent.Instance.Game.GraphicsDevice.SetRenderTarget(0, null);  
  17.   
  18.             return myTarget.GetTexture();  
  19.         }  
 * //usage for above is
 * tempBackgroundTexture = MaterialHelper.CombineTextures(tempBackgroundTexture, MaterialHelper.Instance.GetButtonTexture((ButtonEnum)cardIndex), cardBackground.Size, buttonOffset, buttonSize);  
             (cardBackground.Material as SimpleMaterial).SetTexture(tempBackgroundTexture); 
*/