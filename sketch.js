let playerX= 180;
let playerY= 320;
let velocityY = 0;
let gravity = 0.5;
let score = 0;
let coinX = 450;
let cloud1X = 100;
let cloud2X = 350;
let lives = 3;
let petalY = [20, 80, 140, 200];
let attackFrames = 0;
let facingRight = true;
let enemyAlive = true;
let enemyX = 480;
let enemyY = 328;
let enemySpeed = 1;
let enemyPositions = [480,220];
enemyPositions[1]=300;





function setup()
{
  createCanvas(600, 400);
  let restartButton = createButton("Restart Game");
  restartButton.mousePressed(restartGame);
}


function draw() 
{
  background(205, 235, 255);
  textAlign(LEFT, BASELINE);
  textFont("sans-serif");
  noStroke();
    // ---------------- SUN ----------------

  // Set the color to soft yellow
  fill(255, 220, 100);

  // Draw the sun in the sky
  circle(520, 80, 70);

  // ---------------- CLOUD 1 ----------------

  // Set the color to white
  fill(255, 255, 255);

  // Draw the first cloud using 3 circles
  circle(cloud1X, 90, 35);
  circle(cloud1X + 20, 75, 35);
  circle(cloud1X + 40, 90, 35);

  // ---------------- CLOUD 2 ----------------

  // Draw the second cloud using 3 circles
  circle(cloud2X, 140, 35);
  circle(cloud2X + 20, 125, 35);
  circle(cloud2X + 40, 140, 35);
  cloud1X = cloud1X + 0.5;
  cloud2X = cloud2X + 1;

  if (cloud1X > width + 40)
  {
    cloud1X = -50;
  }

  if (cloud2X > width + 40) 
  {
    cloud2X = -50;
  }


  // Draw a cherry blossom tree on the left side
  drawTree(35, 275);

  
  // -------- FALLING CHERRY BLOSSOM PETALS --------

  // Choose soft pink for the petals
  fill(255, 170, 205);

  // Repeat these instructions for all four petals
  for (let i = 0; i < petalY.length; i++) {

   
  // Give each petal a starting X position
  // Add a gentle side-to-side movement using sin()
  let petalX = 80 + i * 125 + sin(frameCount * 0.03 + i) * 12;



  // Save the current drawing position and rotation
  push();

  // Move the drawing origin to this petal's position
  translate(petalX, petalY[i]);

  // Rotate the petal slightly (p5.js uses radians by default)
  rotate(PI / 4);

  // Draw our oval around its new origin
  ellipse(0, 0, 8, 14);

  // Restore the previous drawing position and rotation
  pop();


    // Move this petal downward slightly each frame
    petalY[i] = petalY[i] + 0.6;

    // Check whether this petal has fallen below the screen
    if (petalY[i] > height) {

      // Move it back above the screen
      petalY[i] = -10;
    }
  }

  
  fill (120,200,120);
  rect(0,360,width,40);  //for grass

  
  // -------- PLATFORMS --------

  // Choose a lavender-purple color
  fill(183, 138, 212);

  // Draw the first platform
  // X = 65, Y = 285, width = 130, height = 15
  rect(65, 285, 130, 15);

  // Draw the second platform
  // X = 405, Y = 285, width = 125, height = 15
  rect(405, 285, 125, 15);


  
  // obstacle
  fill(230, 75, 90);
  rect(300, 280, 60, 20);


  fill(255,150,190);
  rect(playerX , playerY , 32 , 40); //for player

  
  // Set the color to dark brown for the hair
  fill(85, 55, 75);

  // Draw hair at the top of our character
  rect(playerX + 2, playerY, 28, 8);

  // Set the color to black for the eyes
  fill(30, 30, 30);

  // Draw the left eye
  rect(playerX + 7, playerY + 15, 4, 4);

  // Draw the right eye
  rect(playerX + 21, playerY + 15, 4, 4);

  // Set the color to rosy pink for the cheeks
  fill(255, 95, 135);

  // Draw the left cheek
  rect(playerX + 3, playerY + 23, 6, 3);

  // Draw the right cheek
  rect(playerX + 23, playerY + 23, 6, 3);

  
  // -------- CHARACTER'S BOW --------

  // Set the color to bright pink
  fill(255, 80, 150);

  // Draw the left side of the bow
  rect(playerX + 3, playerY - 4, 7, 7);

  // Draw the right side of the bow
  rect(playerX + 13, playerY - 4, 7, 7);

  // Choose a lighter pink for the bow's center
  fill(255, 215, 225);

  // Draw the knot connecting both sides
  rect(playerX + 10, playerY - 2, 4, 4);


  // -------- CHARACTER'S SMILE --------

  // Set the color to dark brown
  fill(60, 30, 50);

  // Draw the left corner of the smile
  rect(playerX + 12, playerY + 22, 2, 2);

  // Draw the right corner of the smile
  rect(playerX + 19, playerY + 22, 2, 2);

  // Draw the bottom of the smile
  rect(playerX + 14, playerY + 24, 5, 2);


  // -------- PLAYER SWORD ATTACK --------

  // Check whether an attack is currently happening
  if (attackFrames > 0) {

    // Choose silver for our sword
    stroke(220, 230, 240);

    // Make the sword 5 pixels thick
    strokeWeight(5);

    // Change the sword angle during the attack
    let swordTipY;

    // During the first half, raise the sword
    if (attackFrames > 6) {
      swordTipY = playerY - 5;
    } else {
      // During the second half, swing downward
      swordTipY = playerY + 32;
    }

    // Draw the sword on the right or left side
    if (facingRight) {

      // Sword points right
      line(playerX + 30, playerY + 22,
           playerX + 50, swordTipY);

    } else {

      // Sword points left
      line(playerX + 2, playerY + 22,
           playerX - 18, swordTipY);
    }

    // Turn outlines off again
    noStroke();

    // Count down the remaining attack frames
    attackFrames = attackFrames - 1;
  }

  
  // Set the drawing color to golden yellow
  fill(255, 215, 0);

  //coin
  
  // Set the coin color to golden yellow
  fill(255, 215, 0);

  // Draw the coin at the position stored in coinX
  circle(coinX, 340, 16);


  if(keyIsDown(RIGHT_ARROW))
  {
    playerX = playerX + 3;
    facingRight = true;
  }
  if(keyIsDown(LEFT_ARROW))
  {
    playerX = playerX - 3;
    facingRight = false;
  }
  if (playerX < 0)
  {
    playerX = 0;
  }

  if (playerX > width - 32)
  {
    playerX = width - 32;
  }

  

  // -------- JUMPING --------

  // Jump if UP is pressed and the player is on the
  // ground (Y=320) OR a platform (Y=245)
  if (keyIsDown(UP_ARROW) &&
      (playerY === 320 || playerY === 245) &&
      velocityY === 0) {

    // Give the player upward velocity
    velocityY = -10;
  }

  // Remember the player's position before moving
  let previousY = playerY;

  // Move the player vertically
  playerY = playerY + velocityY;

  // Apply gravity
  velocityY = velocityY + gravity;


  // -------- PLATFORM COLLISION --------

  // Check whether the player overlaps platform 1
  let onPlatform1 = playerX + 32 > 65 &&
                    playerX < 195;

  // Check whether the player overlaps platform 2
  let onPlatform2 = playerX + 32 > 405 &&
                    playerX < 530;

  // Check whether the player is falling onto a platform
  if (
    velocityY >= 0 &&

    // Feet were previously above the platform
    previousY + 40 <= 285 &&

    // Feet have now reached the platform
    playerY + 40 >= 285 &&

    // Player overlaps either platform horizontally
    (onPlatform1 || onPlatform2)
  ) {
    // Place the player on top of the platform
    playerY = 245;

    // Stop the player from falling through
    velocityY = 0;
  }


  // -------- GROUND COLLISION --------

  // Prevent the player from falling through the grass
  if (playerY >= 320) {

    // Place the player back on the ground
    playerY = 320;

    // Stop downward movement
    velocityY = 0;
  }

  // Check whether the player overlaps the obstacle
  if (
    playerX + 32 > 300 && playerX < 360 && playerY + 40 > 280 && playerY < 300  ) 
  {
    playerX = 100;
    playerY = 320;
    velocityY = 0;
       score = 0;
  
    // If the player has any lives remaining
    if (lives > 0) 
    {
      lives = lives - 1;
    }
  }
   //coin respawn
 
  if(

    playerX + 32 >= coinX - 8 &&
    playerX <= coinX + 8 &&
    playerY + 40 >= 332 &&
    playerY <= 348
  ) 
  {
    score = score + 1;
    coinX = random(20, width - 20);
  }


  // Only run enemy code while the enemy is alive
  if (enemyAlive)
  {

// -------- ENEMY MOVEMENT --------

// Check whether the enemy is to the right of the player
if (enemyX > playerX) {

  // Move the enemy left, toward the player
  enemyX = enemyX - enemySpeed;

} else if (enemyX < playerX) {

  // Otherwise, move the enemy right
  enemyX = enemyX + enemySpeed;
}
    
  // -------- PLAYER SWORD COLLISION --------

  // Check if our character is currently attacking
  // AND overlaps the enemy vertically
  if (
    attackFrames > 0 &&
    playerY + 40 > enemyY &&
    playerY < enemyY + 32
  ) {

    // Check whether the sword hits an enemy on the right
    if (
      facingRight === true &&
      playerX + 55 > enemyX &&
      playerX + 32 < enemyX + 26
    ) {
      // Defeat the enemy
      enemyAlive = false;
    }

    // Check whether the sword hits an enemy on the left
    if (
      facingRight === false &&
      playerX - 23 < enemyX + 26 &&
      playerX > enemyX
    ) {
      // Defeat the enemy
      enemyAlive = false;
    }
  }
// -------- DRAW ENEMY --------

// Choose a dark purple color for the enemy's body
fill(115, 81, 141);

// Draw the enemy's body
rect(enemyX, enemyY, 26, 32);

// Choose a dark color for the hair
fill(48, 35, 59);

// Draw the enemy's hair
rect(enemyX + 2, enemyY, 22, 8);

// Give the enemy angry red eyes
fill(255, 80, 100);

// Draw the left eye
rect(enemyX + 6, enemyY + 13, 4, 4);

// Draw the right eye
rect(enemyX + 17, enemyY + 13, 4, 4);


// -------- ENEMY SWORD --------

// Set the sword color to silver
stroke(210, 220, 230);

// Make the sword blade 4 pixels thick
strokeWeight(4);

// If the player is on the left, point the sword left
if (playerX < enemyX) {

  // Draw the sword pointing left
  line(enemyX - 2, enemyY + 18,
       enemyX - 15, enemyY + 5);

} else {

  // Otherwise, point the sword right
  line(enemyX + 28, enemyY + 18,
       enemyX + 41, enemyY + 5);
}

// Stop drawing outlines on future shapes
noStroke();

// -------- ENEMY ATTACK COLLISION --------

// Check if the player is close enough to the enemy
if (
  // Player still has hearts
  lives > 0 &&

  // Horizontal overlap, including sword reach
  playerX + 32 > enemyX - 15 &&
  playerX < enemyX + 41 &&

  // Vertical overlap
  playerY + 40 > enemyY &&
  playerY < enemyY + 32
) {

  // Lose one heart
  lives = lives - 1;

  // Reset the player's score
  score = 0;

  // Send the player back to the starting position
  playerX = 100;
  playerY = 320;

  // Stop any jumping or falling
  velocityY = 0;

  // Send the enemy back to its starting position
  enemyX = 480;
  
// Bring the enemy back to life when restarting
enemyAlive = true;

}
  }
  // Set the score's text color to dark gray
  fill(40, 40, 40);

  // Make the text 20 pixels tall
  textSize(20);

  // Display the score at X = 20, Y = 35
  text("Score: " + score, 20, 35);

 // Set the heart color to red
fill(230, 50, 80);

 // Set the size of our hearts
textSize(25);

 // Display one heart for each remaining life
text("♥".repeat(lives), 490, 35);

  
//Goal 

  // -------- RETRO YOU WIN SCREEN --------

  // Check if the player has collected 5 coins
  if (score >= 5) {

    // Darken the game world with a transparent overlay
    fill(0, 0, 0, 180);
    rect(0, 0, width, height);

    // Draw a dark rectangular message box
    fill(20, 20, 40);
    stroke(255, 210, 100);
    strokeWeight(5);
    rect(125, 115, 350, 170);

    // Turn off outlines for the text
    noStroke();

    // Choose a retro-style font
    textFont("monospace");

    // Center our text horizontally and vertically
    textAlign(CENTER, CENTER);

    // Set the title size
    textSize(40);

    // Draw a dark shadow behind the title
    fill(110, 70, 20);
    text("YOU WIN!", width / 2 + 3, 168);

    // Draw the golden title
    fill(255, 215, 90);
    text("YOU WIN!", width / 2, 165);

    // Set a smaller size for the message
    textSize(17);

    // Display a celebratory message
    fill(255, 255, 255);
    text("LEVEL COMPLETE!", width / 2, 215);

    // Display the restart instruction
    textSize(12);
    text("PRESS RESTART TO PLAY AGAIN", width / 2, 250);

    // Stop updating the game
    noLoop();
  }


 
  // -------- PIXEL-STYLE GAME OVER --------

  // Check whether the player has lost all hearts
  if (lives === 0) {

    // Draw a dark transparent overlay over the whole screen
    fill(0, 0, 0, 180);
    rect(0, 0, width, height);

    // Use a monospace font for a retro feel
    textFont("monospace");

    // Center text horizontally
    textAlign(CENTER, CENTER);

    // Make the main text large
    textSize(40);

    // Draw a dark shadow behind the text
    fill(60, 0, 0);
    text("GAME OVER", width / 2 + 3, height / 2 - 27);

    // Draw the main red text
    fill(255, 60, 60);
    text("GAME OVER", width / 2, height / 2 - 30);

    // Smaller restart instruction
    textSize(16);

    // Draw shadow for the small text
    fill(30, 30, 30);
    text("PRESS RESTART", width / 2 + 2, height / 2 + 32);

    // Draw main small text
    fill(255, 255, 255);
    text("PRESS RESTART", width / 2, height / 2 + 30);

    // Stop the game
    noLoop();
  }
}

// This function restarts our game
function restartGame() 
{

  // Return the player to the starting X position
  playerX = 180;

  // Return the player to the ground
  playerY = 320;

  // Reset the player's vertical speed
  velocityY = 0;

  // Reset the score to zero
  score = 0;

 // Restore all three hearts when restarting
lives = 3;



  // Place the coin at a random position
  coinX = random(20, width - 20);

// Reset the enemy to its starting position
enemyX = 480;

 // Reset the sword animation when restarting the game
attackFrames = 0;

  // Resume the draw() function
  loop();
}



function drawTree(x, y) {

  // -------- TREE TRUNK --------

  // Choose brown for the trunk
  fill(120, 75, 55);

  // Draw the trunk
  rect(x, y, 16, 85);


  // -------- PIXEL BLOSSOMS --------

  // Choose our main cherry blossom pink
  fill(255, 150, 190);

  // Draw the wide middle part of the canopy
  rect(x - 30, y - 30, 75, 50);

  // Draw the smaller upper part
  rect(x - 20, y - 50, 55, 25);

  // Draw the very top of the tree
  rect(x - 10, y - 60, 35, 18);


  // -------- BLOSSOM HIGHLIGHTS --------

  // Choose a lighter shade of pink
  fill(255, 205, 225);

  // Add little patches of light pink
  rect(x - 24, y - 24, 15, 14);
  rect(x + 18, y - 45, 18, 12);
  rect(x + 30, y - 20, 12, 11);
}

 // This function runs when a keyboard key is pressed
function keyPressed()
{

  // Check whether SPACE was pressed
  // Also check that the player isn't already attacking
  // and still has lives remaining
  if (keyCode === 32 && attackFrames === 0 && lives > 0)
  {
    // Start a new sword attack
    attackFrames = 12;
  }

  // Prevent Space from scrolling the webpage
  if (keyCode === 32) {
    return false;
  }
}
