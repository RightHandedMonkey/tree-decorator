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
    public class Ornament : Microsoft.Xna.Framework.DrawableGameComponent
    {
        protected Texture2D texture;
        protected Rectangle spriteRectangle;
        protected Vector2 position;
        //protected int Yspeed;
        //protected int Xspeed;
        protected Random random;

        //width and height constants for textures
        protected static Vector2[] sizes = new Vector2[] { new Vector2(30, 30), new Vector2(30, 30),
            new Vector2(22, 23), new Vector2(30, 30), new Vector2(30, 30), new Vector2(30, 30), new Vector2(30, 30), new Vector2(30, 30),
            new Vector2(30, 30), new Vector2(30, 30), new Vector2(30, 30), new Vector2(30, 30), new Vector2(30, 30), new Vector2(30, 30), new Vector2(30, 30), new Vector2(30, 30),
            new Vector2(30, 30), new Vector2(30, 30), new Vector2(30, 30), new Vector2(30, 30), new Vector2(30, 30) };
        protected int orn_num = 0;
        protected static int orn_list_size = sizes.Length;
        public const int ORN_CELL_SIZE = 30;
        protected const int ORN_CELLS_PER_LINE = 8;
        public static int next_orn_num = 0;


        //public Rectangle GetRect() { return spriteRectangle; }
        //public Vector2 GetPosition() { return position; }
        //

        public Ornament(Game game, ref Texture2D theTexture, Vector2 new_pos) //int orn_number, 
            : base(game)
        {
            this.orn_num = Ornament.next_orn_num;
            texture = theTexture;
            position = new Vector2();
            //source rectangle from the collection in the file.
            int row = (int)(Math.Floor((double)(orn_num / ORN_CELLS_PER_LINE)));
            int y = (int)row * ORN_CELL_SIZE; //(int)(Math.Floor((double)(orn_num / ORN_CELLS_PER_LINE)) * ORN_CELL_SIZE);
            int x = (int)(orn_num - row*ORN_CELLS_PER_LINE)*ORN_CELL_SIZE;
            if (orn_num > 7) {
                int i;
            }
            spriteRectangle = new Rectangle(x, y,
                (int)GetSize().X, (int)GetSize().Y);
            random = new Random(this.GetHashCode());
            //PutInStartPosition();
            position.X = new_pos.X;
            position.Y = new_pos.Y;
            //increment next one

        }

        //updates orn number so it goes up by one and resets when overrange
        public static void IncrementNumber() {
            //this.orn_num = Ornament.next_orn_num;
            Ornament.next_orn_num++;
            if (Ornament.next_orn_num >= Ornament.orn_list_size)
                Ornament.next_orn_num = 0; //reset
        }

        ///<summary>
        ///Setup initial position
        ///</summary>
       // public void PutInStartPosition()
       // {
       //     position.X = random.Next(Game.Window.ClientBounds.Width - (int)GetSize().X);
       //     position.Y = 0;
       //     Yspeed = 1 + random.Next(9);
       //     Xspeed = random.Next(3) - 1;
       // }

        /// <summary>
        /// draws the component
        /// </summary>
        public override void Draw(GameTime gameTime) {
            SpriteBatch sBatch =  (SpriteBatch) Game.Services.GetService(typeof(SpriteBatch));
            sBatch.Begin();
            sBatch.Draw(texture, position, spriteRectangle, Color.White);
            sBatch.End();
            base.Draw(gameTime);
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
            // Check if meteor is not still visible
            //if ((position.Y >= Game.Window.ClientBounds.Height) ||
            //    (position.X >= Game.Window.ClientBounds.Width) ||
            //    (position.X <= 0))
            //{
            //    PutInStartPosition();
            //}
            ////move it
            //position.Y += Yspeed;
            //position.X += Xspeed;
            base.Update(gameTime);
        }

        public bool CheckCollision(Rectangle rect)
        {
            Rectangle spriterect = new Rectangle(
                (int) position.X, 
                (int) position.Y, 
                (int) GetSize().X, 
                (int) GetSize().Y);
            return spriterect.Intersects(rect);
        }

        public Vector2 GetSize() {
            return new Vector2(sizes[orn_num].X, sizes[orn_num].Y); 
        }
    }
}