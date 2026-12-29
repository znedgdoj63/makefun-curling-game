// Headless tests for the pure game core embedded in index.html.
// Extracts <script id="game-core"> from game/index.html so the tested code is the shipped code.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(join(here, "game", "index.html"), "utf8");
const match = html.match(/<script id="game-core">([\s\S]*?)<\/script>/);
if (!match) { console.error("FAIL: game-core script not found"); process.exit(1); }
const Core = new Function(match[1] + "\nreturn Core;")();

let passed = 0, failed = 0;
function check(name, cond, detail = "") {
  if (cond) { passed++; console.log("  ok  " + name); }
  else { failed++; console.log("FAIL  " + name + (detail ? " — " + detail : "")); }
}
const near = (a, b, tol) => Math.abs(a - b) <= tol;

// 1. Friction: a stone thrown at v0 stops after v0^2 / (2a) px.
{
  const s = Core.makeStone("red", 260, 688);
  s.vy = -300; s.moving = true;
  let t = 0;
  while (Core.stepStone(s, 1 / 240, false) && t < 30) t += 1 / 240;
  const travelled = 688 - s.y;
  check("friction stopping distance", near(travelled, Core.stoppingDistance(300), 6),
        `travelled ${travelled.toFixed(1)} vs predicted ${Core.stoppingDistance(300).toFixed(1)}`);
  check("stone fully stops", Core.speed(s) === 0 && !s.moving);
}

// 2. Sweeping carries the stone further.
{
  const run = sweeping => {
    const s = Core.makeStone("red", 260, 688); s.vy = -300; s.moving = true;
    let t = 0; while (Core.stepStone(s, 1 / 240, sweeping) && t < 30) t += 1 / 240;
    return 688 - s.y;
  };
  check("sweeping extends the slide", run(true) > run(false) * 1.3,
        `swept ${run(true).toFixed(0)} vs plain ${run(false).toFixed(0)}`);
}

// 3. Curl bends the stone sideways in the spin direction.
{
  const run = spin => {
    const s = Core.makeStone("red", 260, 688); s.vy = -320; s.spin = spin; s.moving = true;
    let t = 0; while (Core.stepStone(s, 1 / 240, false) && t < 30) t += 1 / 240;
    return s.x - 260;
  };
  check("right spin curls right", run(1) > 8, `dx=${run(1).toFixed(1)}`);
  check("left spin curls left", run(-1) < -8, `dx=${run(-1).toFixed(1)}`);
  check("no spin goes straight", near(run(0), 0, 0.5), `dx=${run(0).toFixed(2)}`);
}

// 4. Collision: head-on equal masses exchange (most of) their velocity.
{
  const a = Core.makeStone("red", 260, 300); a.vy = -200; a.moving = true;
  const b = Core.makeStone("yellow", 260, 300 - Core.R * 2 + 1);
  const hit = Core.collide(a, b);
  check("collision registers impact", hit > 150, `hit=${hit.toFixed(0)}`);
  check("struck stone takes off", b.vy < -170, `b.vy=${b.vy.toFixed(0)}`);
  check("striker nearly stops (restitution)", Math.abs(a.vy) < 25, `a.vy=${a.vy.toFixed(0)}`);
  const px = a.vx + b.vx, py = a.vy + b.vy;
  check("momentum ~conserved", near(py, -200, 1) && near(px, 0, 1), `p=(${px.toFixed(1)},${py.toFixed(1)})`);
}

// 5. Scoring: closest team counts stones nearer than opponent's best.
{
  const H = Core.HOUSE;
  const at = (team, dx, dy = 0) => Core.makeStone(team, H.x + dx, H.y + dy);
  let r = Core.scoreEnd([]);
  check("empty house scores 0", r.team === null && r.points === 0);
  r = Core.scoreEnd([at("red", 0)]);
  check("stone on the button scores 1", r.team === "red" && r.points === 1);
  r = Core.scoreEnd([at("red", 10), at("red", 30), at("yellow", 50), at("yellow", 20)]);
  check("only stones inside opp best count", r.team === "red" && r.points === 1, JSON.stringify(r));
  r = Core.scoreEnd([at("yellow", 5), at("yellow", 15), at("yellow", 25), at("red", 60)]);
  check("three counters score 3", r.team === "yellow" && r.points === 3, JSON.stringify(r));
  r = Core.scoreEnd([at("red", 300)]);
  check("stone outside house cannot score", r.team === null && r.points === 0);
  const out = at("red", 0); out.out = true;
  r = Core.scoreEnd([out, at("yellow", 40)]);
  check("removed stones are ignored", r.team === "yellow" && r.points === 1);
}

// 6. AI aiming helper: speedForDistance inverts stoppingDistance.
{
  const v = Core.speedForDistance(538); // hack to button
  check("draw weight reaches the button", near(Core.stoppingDistance(v), 538, 1),
        `v=${v.toFixed(1)}`);
}

// 7. Full simulated end: 8 AI-weight draws all come to rest in/near the house.
{
  const stones = [];
  for (let i = 0; i < 8; i++) {
    const team = i % 2 ? "yellow" : "red";
    const s = Core.makeStone(team, 260 + (Math.random() - .5) * 30, 688);
    const dx = Core.HOUSE.x - s.x, dy = Core.HOUSE.y - s.y;
    const d = Math.hypot(dx, dy), v = Core.speedForDistance(d) * (1 + (Math.random() - .5) * .06);
    s.vx = dx / d * v; s.vy = dy / d * v; s.moving = true;
    stones.push(s);
    let t = 0;
    while (stones.some(x => Core.speed(x) > 0) && t < 30) {
      for (const x of stones) Core.stepStone(x, 1 / 240, false);
      for (let a = 0; a < stones.length; a++)
        for (let b = a + 1; b < stones.length; b++) Core.collide(stones[a], stones[b]);
      t += 1 / 240;
    }
  }
  check("simulated end settles", stones.every(s => Core.speed(s) === 0));
  const r = Core.scoreEnd(stones);
  check("simulated end produces a score", r.team !== null && r.points >= 1, JSON.stringify(r));
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
