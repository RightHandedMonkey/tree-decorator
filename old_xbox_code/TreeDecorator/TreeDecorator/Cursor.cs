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


namespace TreeDecorator
{
    /// <summary>
    /// This is a game component that implements IUpdateable.
    /// </summary>
    public class Cursor : Microsoft.Xna.Framework.DrawableGameComponent
    {
        protected Texture2D texture;
        protected Rectangle spriteRectangle;
        public Vector2 position;

        //width and height of sprite in texture
        protected const int CURSORWIDTH = 36;
        protected const int CURSORHEIGHT = 39;
        protected const float SAFEPERCENT = 0.05f;
        //screen area
        protected Rectangle screenBounds;

        public PlayerIndex index = PlayerIndex.One;

        public Cursor(Game game, ref Texture2D theTexture, Vector2 screenSize)
            : base(game)
        {
            // TODO: Construct any child components here
            texture = theTexture;
            position = new Vector2();
            //create source rectangle, where the sprite is located
            spriteRectangle = new Rectangle(0, 0, CURSORWIDTH, CURSORHEIGHT);
            #if XBOX360
                //on 360 be careful about tv "safe" area
                screenBounds = new Rectangle(
                    (int)(screenSize.X * SAFEPERCENT),
                    (int)(screenSize.Y * SAFEPERCENT),
                    (int)screenSize.X -
                    (int)(screenSize.X * SAFEPERCENT),
                    (int)screenSize.Y -
                    (int)(screenSize.Y * SAFEPERCENT)
                );
/*                screenBounds = new Rectangle(
                    (int)(Game.Window.ClientBounds.Width * 0.03f),
                    (int)(Game.Window.ClientBounds.Height * 0.03f),
                    Game.Window.ClientBounds.Width -
                    (int)(Game.Window.ClientBounds.Width * 0.03f),
                    Game.Window.ClientBounds.Height -
                    (int)(Game.Window.ClientBounds.Height * 0.03f)
                );
*/            
            #else
                //for PC
                screenBounds = new Rectangle(0,0,Game.Window.ClientBounds.Width,
                    Game.Window.ClientBounds.Height);
            #endif
        }



        /// <summary>
        /// Put ship in starting postition
        /// </summary>
        public void PutInStartPosition()
        {
            position.X = screenBounds.Width / 2;
            position.Y = screenBounds.Height -CURSORHEIGHT;

        }

        /// <summary>
        /// Allows the game component to perform any initialization it needs to before starting
        /// to run.  This is where it can query for any required services and load content.
        /// </summary>
        public override void Initialize()
        {
            // TODO: Add your initialization code here

            base.Initialize();
        }

        /// <summary>
        /// Allows the game component to update itself.
        /// </summary>
        /// <param name="gameTime">Provides a snapshot of timing values.</param>
        public override void Update(GameTime gameTime)
        {
            // move ship via xbox controller
            GamePadState gamepadstatus = GamePad.GetState(index);
            position.Y += (int) ((gamepadstatus.ThumbSticks.Left.Y*1)*-2);
            position.X += (int) ((gamepadstatus.ThumbSticks.Left.X*1)*2);

            //move ship via keyboard
            KeyboardState keyboard = Keyboard.GetState();
            if (keyboard.IsKeyDown(Keys.Up))
            {
                position.Y -= 3;
            }
            if (keyboard.IsKeyDown(Keys.Down))
            {
                position.Y += 3;
            }
            if (keyboard.IsKeyDown(Keys.Left))
            {
                position.X -= 3;
            }
            if (keyboard.IsKeyDown(Keys.Right))
            {
                position.X += 3;
            }

            //keep ship inside the screen.
            if (position.X < screenBounds.Left)
            {
                position.X = screenBounds.Left;
            }
            if (position.Y < screenBounds.Top)
            {
                position.Y = screenBounds.Top;
            }
            if (position.X > screenBounds.Width - CURSORWIDTH)
            {
                position.X = screenBounds.Width - CURSORWIDTH;
            }
            if (position.Y > screenBounds.Height - CURSORHEIGHT)
            {
                position.Y = screenBounds.Height - CURSORHEIGHT;
            }
            base.Update(gameTime);
        }

        ///<summary>
        ///Draw ship sprite
        ///</summary>
        public void Draw(GameTime gameTime)
        {
            SpriteBatch sBatch = (SpriteBatch)Game.Services.GetService(typeof(SpriteBatch));
            //draw ship 
//            if (index == PlayerIndex.One)
                sBatch.Draw(texture, position, spriteRectangle, Color.White);
//            else 
//                sBatch.Draw(texture, position, spriteRectangle, Color.White, float(180*2*Math.PI), Vector2.Zero, null, 0);
            base.Draw(gameTime);
        }

        public Rectangle getBounds()
        {
            return new Rectangle((int)position.X, (int)position.Y, CURSORWIDTH, CURSORHEIGHT);
        }

    }
}