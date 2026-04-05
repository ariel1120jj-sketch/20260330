/**
 * 不規則曲線電流急急棒 (p5.js)
 */
let gameState = 0; // 遊戲狀態：0: 等待開始, 1: 遊戲中, 2: 失敗重來, 3: 成功抵達
let upperPoints = []; // 儲存上邊界頂點座標的陣列 (PVectors)
let lowerPoints = []; // 儲存下邊界頂點座標的陣列 (PVectors)
const pathResolution = 30; // 頂點間距，數值越小曲線越細緻
const pathGap = 90;        // 軌道上下邊界間的空白間隙
let startY;                // 起始點的垂直中心位置

function setup() {
  createCanvas(windowWidth, windowHeight);
  generatePath();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  generatePath();
}

// 軌道生成邏輯：使用 Perlin Noise 產生平滑的不規則路徑
function generatePath() {
  upperPoints = [];
  lowerPoints = [];
  let noiseSeedVal = random(1000);
  
  // 從畫面最左側 (x=0) 到最右側繪製頂點
  for (let x = 0; x <= width + pathResolution; x += pathResolution) {
    // 計算該點的垂直偏移量，height * 0.6 決定了軌道起伏的最大幅度
    let yOffset = (noise(x * 0.003, noiseSeedVal) - 0.5) * height * 0.6;
    let centerY = height / 2 + yOffset;
    
    // 儲存為 p5.Vector，方便後續進行座標檢測
    // upperPoints 為上邊界，lowerPoints 為下邊界
    upperPoints.push(createVector(x, centerY - pathGap / 2));
    lowerPoints.push(createVector(x, centerY + pathGap / 2));
  }
  // 設定起始圓圈的垂直高度
  startY = (upperPoints[0].y + lowerPoints[0].y) / 2;
}

function draw() {
  background(15); // 深色背景

  if (gameState === 0) {
    drawTrack();
    drawStartScreen();
  } else if (gameState === 1) {
    drawTrack();
    updateGameLogic();
  } else if (gameState === 2) {
    // 失敗提示：畫面閃爍紅色
    if (frameCount % 20 < 10) background(80, 0, 0);
    drawTrack();
    showStatusOverlay("GAME OVER", color(255, 50, 50));
  } else if (gameState === 3) {
    drawTrack();
    showStatusOverlay("SUCCESS!", color(50, 255, 50));
  }
}

// 繪製不規則軌道
function drawTrack() {
  noFill();
  strokeWeight(5);
  
  // 繪製上邊界：電力感螢光藍
  stroke(0, 255, 255);
  beginShape();
  curveVertex(upperPoints[0].x, upperPoints[0].y); // 控制點
  for (let p of upperPoints) {
    curveVertex(p.x, p.y); // curveVertex 座標計算邏輯：利用陣列中的 PVector 繪製平滑曲線
  }
  curveVertex(upperPoints[upperPoints.length - 1].x, upperPoints[upperPoints.length - 1].y); // 控制點
  endShape();

  // 繪製下邊界：閃電黃
  stroke(255, 255, 0);
  beginShape();
  curveVertex(lowerPoints[0].x, lowerPoints[0].y);
  for (let p of lowerPoints) {
    curveVertex(p.x, p.y);
  }
  curveVertex(lowerPoints[lowerPoints.length - 1].x, lowerPoints[lowerPoints.length - 1].y);
  endShape();

  // 繪製終點線區域
  fill(255, 255, 255, 30);
  noStroke();
  rect(width - 50, 0, 50, height);
}

function updateGameLogic() {
  // 碰撞判定：找出滑鼠當前 X 座標對應的頂點索引
  let idx = floor(mouseX / pathResolution);
  if (idx >= 0 && idx < upperPoints.length - 1) {
    // 使用 lerp (線性插值) 計算滑鼠當前 X 位置對應的精確上下邊界 Y 值
    let t = (mouseX % pathResolution) / pathResolution;
    let currentUpperY = lerp(upperPoints[idx].y, upperPoints[idx + 1].y, t);
    let currentLowerY = lerp(lowerPoints[idx].y, lowerPoints[idx + 1].y, t);

    // 碰撞檢查：滑鼠座標 (mouseX, mouseY) 觸碰或越過邊界
    if (mouseY <= currentUpperY || mouseY >= currentLowerY) {
      gameState = 2;
    }
  }

  // 勝利條件：成功移動至最右側結束區
  if (mouseX > width - 50) {
    gameState = 3;
  }

  // 繪製當前位置提示
  fill(255);
  noStroke();
  ellipse(mouseX, mouseY, 10, 10);
}

function drawStartScreen() {
  // 起始圓圈
  fill(0, 255, 100);
  ellipse(40, startY, 60, 60);
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(14);
  text("START", 40, startY);
  
  textSize(24);
  text("點擊綠色圓圈開始挑戰", width / 2, 60);
}

function showStatusOverlay(msg, col) {
  fill(col);
  textSize(60);
  textAlign(CENTER, CENTER);
  text(msg, width / 2, height / 2);
  fill(255);
  textSize(20);
  text("點擊任何地方重新開始挑戰", width / 2, height / 2 + 60);
}

function mousePressed() {
  if (gameState === 0) {
    // 判斷是否點擊了起始圓圈
    if (dist(mouseX, mouseY, 40, startY) < 30) {
      gameState = 1;
    }
  } else if (gameState === 2 || gameState === 3) {
    // 重置遊戲並重新生成軌道
    gameState = 0;
    generatePath();
  }
}
