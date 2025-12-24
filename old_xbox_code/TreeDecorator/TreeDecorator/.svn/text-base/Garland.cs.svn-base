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
    /// 
    /// Best bet seems to be to copy selected areas to the background image from "gold angel hair.jpeg"
    /// </summary>
    public class Garland : Microsoft.Xna.Framework.DrawableGameComponent
    {
        protected Texture2D texture;
        protected Rectangle spriteRectangle;
        public Vector2 position;
        //protected int Yspeed;
        //protected int Xspeed;
        protected Random random;

        //width and height constants for textures
        protected static Vector2[] sizes = new Vector2[] { 
            new Vector2(30, 30), new Vector2(30, 30), new Vector2(30, 30), new Vector2(30, 30),new Vector2(30, 30)};
        protected int orn_num = 0;
        protected static int orn_list_size = sizes.Length;
        public const int ORN_CELL_SIZE = 7;//6;//30;
        public const int GAR_COLLISION_SIZE = 5;
        protected const int ORN_CELLS_PER_LINE = 8;
        public static int next_orn_num = 0;

        public override string ToString() { return "Sprite Rect: " + spriteRectangle + ", Position: " + position; }

        public Garland(Game game, ref Texture2D theTexture, Vector2 new_pos) //int orn_number, 
            : base(game)
        {
            //this.orn_num = Math.Min(type_num, orn_list_size -1);
            texture = theTexture;
            position = new Vector2();
            //source rectangle from the collection in the file.
            //spriteRectangle = new Rectangle((int)orn_num*ORN_CELL_SIZE, (int)(Math.Floor((double)(orn_num/ORN_CELLS_PER_LINE))*ORN_CELL_SIZE),
            //    (int)GetSize().X, (int)GetSize().Y);
            spriteRectangle = new Rectangle((int)new_pos.X, (int)new_pos.Y,
                (int)GetSize().X, (int)GetSize().Y);
            random = new Random(this.GetHashCode());
            //PutInStartPosition();
            position.X = new_pos.X;
            position.Y = new_pos.Y;
            //increment next one

        }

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
      //  public override void Initialize()
      //  {
            // TODO: Add your initialization code here
      //      base.Initialize();
      //  }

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
            //Garland collides on a smaller rectangle
            Rectangle spriterect = new Rectangle(
                (int) (position.X+(GetSize().X/2-GAR_COLLISION_SIZE)), 
                (int) (position.Y+(GetSize().Y/2-GAR_COLLISION_SIZE)), 
                (int) (position.X+(GetSize().X/2+GAR_COLLISION_SIZE)), 
                (int) (position.Y+(GetSize().Y/2+GAR_COLLISION_SIZE)) );
            return spriterect.Intersects(rect);
        }

        public Rectangle GetRect() {
            Rectangle rect = new Rectangle((int)position.X, (int)position.Y, (int)GetSize().X, (int)GetSize().Y); 
            return rect;
        }
        public Vector2 GetSize() {
            
            //return new Vector2(sizes[orn_num].X, sizes[orn_num].Y); 
            return new Vector2(ORN_CELL_SIZE, ORN_CELL_SIZE); 
        }
    }
}