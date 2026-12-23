import type { Food, Pan } from "./engine";
import type { BakeSpec } from "./appearance";
import type { DiscoveryId } from "./discoveries";

// Shared vector artwork for the oven, plates and recipe book.
const ink = "#78331d";
const dark = "#422033";
const path = (d: string, fill: string, stroke = "none", width = 0) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const line = (d: string, color = ink, width = 4) =>
  path(d, "none", color, width);
const oval = (
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  stroke = "none",
  width = 0,
) =>
  `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const at = (
  x: number,
  y: number,
  size: number,
  rotation: number,
  body: string,
) =>
  `<g transform="translate(${x} ${y}) rotate(${rotation}) scale(${size})">${body}</g>`;
const gradient = (id: string, ...colors: string[]) =>
  `<linearGradient id="${id}" x2="0" y2="1">${colors.map((c, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${c}"/>`).join("")}</linearGradient>`;
const fills = [
  gradient("toast", "#ee7222", "#ffb23f", "#ffd46f", "#ee8027"),
  gradient("bun", "#e96b21", "#ffae36", "#ffdc7a", "#ffa344"),
  gradient("crust", "#ffbf54", "#f28a24", "#d55717"),
  gradient("crumb", "#fff2ae", "#ffdf8b", "#ffb954"),
  gradient("chip", "#ab5a36", "#6c2f26", "#592328"),
  gradient("dough", "#ffa640", "#ffdc84", "#ffcc6f", "#ffa039"),
  gradient("sponge", "#ffe692", "#ffbb50", "#ff9b37"),
  gradient("cream", "#fff9e2", "#ffe4a6"),
  gradient("berry", "#ffacc2", "#ff7193", "#e3406e"),
  gradient("strawberry", "#ff7982", "#f4405c", "#bf214e"),
  gradient("cup", "#c575ff", "#9441d2", "#66239f"),
  gradient("ribbon", "#ffbcdf", "#ff71bc", "#cf429e"),
  gradient("sky", "#abfff6", "#45d7ed", "#3686e1"),
  gradient("lilac", "#e9cfff", "#c584fe", "#9751ee"),
  gradient("gold", "#fff484", "#ffcd43", "#fa831c"),
  gradient("eyes", "#381637", "#542037", "#914133"),
  gradient("drop", "#e8ffff", "#6debff", "#51a6ef"),
].join("");
const twinkle = (x: number, y: number, s: number) =>
  at(
    x,
    y,
    s,
    0,
    path("M0 -12 Q2 -2 10 0 Q2 1 0 12 Q-2 2 -10 0 Q-2 -2 0 -12Z", "#fffcec"),
  );
const star = (x: number, y: number, s: number, tilt = 0) =>
  at(
    x,
    y,
    s,
    tilt,
    path(
      "M-5 -17 Q0 -29 5 -17 L10 -9 L20 -8 Q30 -7 22 1 L14 9 L16 19 Q17 28 8 23 L0 18 L-10 23 Q-19 27 -16 17 L-14 8 L-22 0 Q-29 -9 -17 -9 L-9 -10Z",
      "url(#gold)",
      "#a34732",
      3.2,
    ) + line("M-4 -9 L0 -15 M-16 -4 L-11 -4", "#fffcd1", 3.6),
  );

type Mood =
  "dizzy" | "smile" | "wink" | "laugh" | "surprise" | "sparkle" | "cozy";
function face(mood: Mood) {
  let body = "";
  for (const side of [-1, 1]) {
    const shut =
      mood === "cozy" || mood === "laugh" || (mood === "wink" && side === 1);
    const eye =
      mood === "dizzy"
        ? oval(0, 0, 19, 19, "#fff2db", dark, 3) +
          line(
            "M0 0 C2 -6 10 -2 6 5 C-1 15 -17 3 -10 -9 C-5 -16 8 -16 13 -5",
            dark,
            4,
          )
        : shut
          ? line(
              mood === "wink" ? "M9 -10 L-10 0 L10 6" : "M-11 3 Q-1 -15 11 3",
              dark,
              6,
            )
          : oval(0, 0, 13.4, 16.8, "url(#eyes)", dark, 3) +
            (mood === "sparkle"
              ? twinkle(-3, -5, 0.84)
              : oval(-4, -6, 5.2, 5.6, "#fff")) +
            oval(5, 6, 2.8, 2.6, "#fff5cb");
    body += at(
      side * 65,
      15,
      1,
      side * 5,
      oval(0, 0, 17, 9, "#ff8882") +
        line("M-7 1 L-5 -2 M0 2 L2 -1 M7 2 L9 -1", "#ffbbb0", 2.7),
    );
    body += at(side * 45, 0, mood === "surprise" ? 1.09 : 1, 0, eye);
  }
  if (mood === "dizzy") body += oval(0, 16, 13, 11, "#ff899a", dark, 4);
  else if (mood === "surprise") {
    body +=
      oval(0, 16, 13, 16, "#702136", dark, 4) +
      oval(0, 22, 8, 6, "#ff8891") +
      line("M-58 -25 q5 -6 13 -5 M43 -29 q9 -2 15 5", ink, 4);
  } else if (mood === "laugh" || mood === "sparkle" || mood === "wink") {
    body +=
      path("M-16 7 Q0 11 16 7 Q15 30 0 30 Q-14 30 -16 7Z", "#762237", dark, 4) +
      path("M-10 20 Q-2 13 10 19 Q0 34 -10 20", "#ff8289");
  } else body += line("M-13 7 C-8 20 8 20 13 7", dark, 5.7);
  return at(90, 45, 1, 0, body);
}

// Bread scores curve away over the dome, with a darker heel behind the front.
function loaf() {
  const cut = (x: number, y: number) =>
    at(
      x,
      y,
      1,
      -9,
      path(
        "M-29 -21 Q-21 -31 -5 -25 C19 -16 34 1 32 23 Q29 37 20 27 Q1 -3 -27 -12Z",
        "#c45723",
      ) +
        path("M-26 -18 Q-13 -28 3 -17 Q24 -2 28 22 Q5 -3 -26 -9Z", "#fff1a1") +
        line("M-18 -17 Q-2 -14 9 -4", "#fffbe2", 5),
    );
  return (
    path(
      "M29 136 C15 99 48 69 98 53 L191 27 Q230 15 269 31 Q306 32 335 60 C364 81 366 128 346 155 L337 235 Q334 255 314 263 L220 298 L69 282Z",
      "url(#crust)",
      ink,
      7,
    ) +
    path("M176 153 L345 126 L336 224 Q335 247 318 252 L218 283Z", "#e78124") +
    path(
      "M29 161 Q2 132 27 97 Q48 64 104 48 L188 24 Q237 10 273 30 Q313 26 332 60 Q369 80 351 142 Q337 162 307 157 Q275 180 250 172 L234 185Z",
      "url(#toast)",
      ink,
      7,
    ) +
    cut(219, 74) +
    cut(285, 59) +
    twinkle(311, 115, 0.92) +
    twinkle(295, 127, 0.5) +
    path(
      "M41 174 Q16 155 25 123 Q36 77 100 73 L158 75 Q229 76 248 120 Q265 158 236 183 L229 268 Q227 297 201 300 L67 298 Q40 296 39 273Z",
      "url(#crust)",
      ink,
      7,
    ) +
    path(
      "M54 171 C31 153 39 118 68 103 Q98 86 163 94 Q223 97 237 136 Q242 161 221 175 L214 262 Q212 281 198 282 L74 281 Q55 280 55 263Z",
      "url(#crumb)",
      "#ca6522",
      4,
    ) +
    line("M58 140 Q66 113 98 110 M110 108 L120 108", "#fff9de", 9) +
    line("M330 175 L327 209", "#ffbe4a", 6) +
    oval(86, 252, 6, 5, "#f6aa46") +
    oval(100, 257, 4, 3, "#f6aa46") +
    oval(193, 142, 5, 4, "#ffc25e")
  );
}

function roll() {
  return (
    path(
      "M51 144 L69 238 Q72 259 113 266 Q165 276 212 265 Q247 257 250 236 L270 139Z",
      "url(#crumb)",
      ink,
      7,
    ) +
    path("M60 173 Q160 212 264 175 L258 203 Q161 233 66 201Z", "#e68a30") +
    line("M99 225 L101 242 M220 222 L217 241", "#f09b39", 5) +
    path(
      "M36 160 C13 121 44 42 107 26 Q166 5 226 32 Q290 58 289 130 Q289 167 254 180 Q164 205 69 179 Q45 172 36 160Z",
      "url(#bun)",
      ink,
      7,
    ) +
    path(
      "M114 28 Q157 21 198 64 Q210 79 191 75 Q150 53 114 45 Q97 34 114 28Z",
      "#c86320",
    ) +
    path("M111 34 Q138 24 186 66 Q141 48 114 44Z", "#fff4ac") +
    line("M61 93 Q66 68 86 59 M95 53 L100 51", "#fff3af", 9) +
    twinkle(238, 71, 0.85)
  );
}

const chip = (x: number, y: number, s: number, t: number) =>
  at(
    x,
    y,
    s,
    t,
    path(
      "M-16 4 Q-15 -3 -4 -12 Q3 -24 10 -9 Q25 6 14 13 Q-1 20 -14 12Z",
      "url(#chip)",
      "#60271d",
      3.7,
    ) + line("M-8 2 L-3 -4", "#db9360", 4.5),
  );

function cookie() {
  const contour =
    "M24 129 Q17 92 47 71 Q58 42 95 41 Q125 20 158 31 Q200 21 225 43 Q259 44 276 76 Q306 100 297 141 Q297 175 265 193 Q248 221 207 220 Q174 238 133 226 Q92 231 71 207 Q34 201 30 163Z";
  return (
    at(0, 19, 1, 0, path(contour, "url(#crust)", ink, 7)) +
    path(contour, "url(#dough)", ink, 7) +
    line("M42 122 Q44 95 66 83 Q78 56 103 58 M118 53 L130 49", "#fff2b6", 8) +
    chip(93, 83, 0.85, -19) +
    chip(149, 56, 0.9, 27) +
    chip(215, 71, 1, 40) +
    chip(261, 108, 0.72, 15) +
    chip(66, 177, 0.78, -24) +
    chip(226, 183, 1, 14) +
    chip(146, 201, 0.74, -20) +
    oval(170, 82, 5, 5, "#e39136") +
    oval(109, 185, 6, 4, "#e99539")
  );
}

const berry = (x: number, y: number, r: number) =>
  at(
    x,
    y,
    1,
    r,
    path(
      "M-30 1 C-37 -40 31 -41 30 0 Q28 21 3 35 Q-19 32 -30 1Z",
      "url(#strawberry)",
      "#97223e",
      4.5,
    ) +
      path(
        "M-2 -23 Q-13 -40 -25 -33 L-17 -23 Q-29 -21 -34 -12 Q-15 -9 -6 -15 Q-4 -7 4 -5 L7 -18 Q21 -13 28 -19 L13 -26 Q19 -38 10 -36Z",
        "#9ddd53",
        "#4c782c",
        3.7,
      ) +
      oval(-16, -3, 5, 7, "#ffe2be") +
      line("M0 2 l1 2 M16 -3 l-1 3 M-6 17 l1 3 M9 14 l0 2", "#ffd692", 3.5),
  );

function heartCake() {
  const heart =
    "M200 68 C147 3 22 30 22 104 C22 152 112 191 183 237 Q200 250 217 237 C298 186 378 148 378 104 C378 30 259 3 200 68Z";
  const layer =
    "M23 109 L23 170 C25 217 116 257 183 300 Q200 310 217 300 C292 252 375 211 377 171 L377 105Z";
  return (
    path(layer, "url(#sponge)", ink, 7) +
    path(
      "M26 135 C44 181 112 207 186 258 Q200 268 213 258 Q351 176 374 138 L374 157 C352 201 285 225 213 280 Q200 289 187 280 Q45 190 26 157Z",
      "#fff1c4",
      "#b75c32",
      3.5,
    ) +
    path(
      "M27 145 Q41 168 69 184 M80 190 Q151 230 187 264 Q200 275 213 265 Q251 235 292 210 M305 201 Q364 167 372 146",
      "none",
      "#f56171",
      6,
    ) +
    path(heart, "url(#berry)", ink, 7) +
    at(11, 3, 0.946, 0, path(heart, "url(#cream)", "#eb5b68", 4)) +
    at(23, 10, 0.885, 0, path(heart, "url(#sponge)", "#ea9a4c", 3)) +
    line("M61 103 Q74 75 111 70 M125 70 L130 70", "#fff6c9", 8) +
    twinkle(163, 94, 0.83) +
    twinkle(180, 103, 0.43) +
    star(108, 116, 0.56, -15) +
    star(293, 125, 0.56, 12) +
    berry(295, 58, 17) +
    berry(246, 67, -14)
  );
}

function unicorn() {
  return (
    path(
      "M64 206 L85 323 Q90 352 163 353 Q233 352 239 326 L260 202Z",
      "url(#cup)",
      "#552261",
      7,
    ) +
    line(
      "M91 241 L105 322 M119 239 L126 337 M147 234 L149 340 M177 234 L175 340 M206 238 L198 334 M235 238 L220 326",
      "#e794ff",
      8,
    ) +
    line("M95 320 Q164 351 230 321", "#ffc3f8", 4) +
    path(
      "M46 218 Q24 183 62 151 Q47 112 100 95 Q102 70 149 64 Q203 54 235 99 Q273 117 264 148 Q299 171 276 209 Q240 249 154 246 Q76 246 46 218Z",
      "url(#cream)",
      "#712051",
      7,
    ) +
    path(
      "M60 137 Q40 105 60 62 Q105 61 123 99Z M193 102 Q230 54 267 59 Q277 110 254 131Z",
      "#fffadc",
      "#752655",
      5,
    ) +
    path(
      "M69 117 Q62 99 70 77 Q90 85 100 94Z M215 99 Q235 78 256 74 Q255 98 246 112Z",
      "#ff90c3",
    ) +
    path(
      "M126 90 L162 14 Q168 3 174 15 L191 92Z",
      "url(#gold)",
      "#a7483e",
      5.5,
    ) +
    line("M144 55 Q165 55 181 37 M134 75 Q162 78 186 57", "#c46929", 4) +
    line("M164 25 L156 42", "#fffab3", 5) +
    path(
      "M61 159 Q28 144 76 110 C112 86 140 108 184 87 Q235 89 269 125 Q299 158 261 177 Q234 189 227 165 Q184 134 112 154 Q71 175 61 159Z",
      "url(#sky)",
      "#59297c",
      5.5,
    ) +
    path(
      "M85 140 C43 104 119 85 131 78 Q144 64 137 54 Q214 56 239 110 Q245 134 222 148 Q184 132 149 138 Q106 151 85 140Z",
      "url(#lilac)",
      "#692c85",
      5,
    ) +
    path(
      "M60 145 C108 119 164 137 191 89 Q209 68 231 90 C200 100 248 140 202 158 C164 174 113 144 80 163 Q57 167 60 145Z",
      "url(#ribbon)",
      "#902761",
      5,
    ) +
    line(
      "M112 111 Q131 104 141 94 M140 143 Q171 143 189 126 M241 127 L253 138",
      "#ffedf1",
      6,
    ) +
    twinkle(169, 82, 0.87) +
    twinkle(199, 109, 0.66) +
    twinkle(116, 129, 0.48) +
    star(85, 132, 0.94, -18) +
    star(229, 120, 0.74, 18) +
    star(180, 101, 0.46, 13) +
    star(162, 292, 0.92, -5) +
    twinkle(122, 278, 0.8) +
    twinkle(207, 300, 0.7)
  );
}

function balloon() {
  const puff =
    "M63 230 C16 224 11 170 33 143 Q22 81 79 69 C92 25 149 15 188 34 Q246 7 287 47 Q344 41 358 107 Q399 144 366 189 Q363 234 316 238 Q290 271 243 247 Q201 274 163 250 Q122 267 94 237 Q74 241 63 230Z";
  return (
    path(
      "M102 201 L123 286 Q128 308 193 308 Q272 309 275 288 L297 200Z",
      "url(#crust)",
      ink,
      7,
    ) +
    line("M141 275 Q187 290 258 274", "#ffc257", 8) +
    path(puff, "url(#bun)", ink, 7) +
    path(
      "M138 59 Q177 29 205 46 Q171 55 146 75 Q125 81 138 59Z M201 64 Q245 30 275 57 Q243 51 216 81 Q191 91 201 64Z",
      "#bc5826",
    ) +
    path(
      "M142 64 Q163 44 194 44 Q160 56 144 72Z M205 69 Q231 43 257 51 Q229 57 211 77Z",
      "#ffe197",
    ) +
    line("M49 133 Q49 98 90 87 M97 75 Q105 60 116 58", "#fff1a3", 10) +
    path(
      "M312 81 Q281 113 294 128 Q310 143 326 127 Q338 110 312 81Z",
      "url(#drop)",
      "#3e6594",
      4.5,
    ) +
    line("M305 106 L302 114", "white", 5) +
    line("M62 21 L77 39 M98 10 L101 27 M32 46 L56 53", "#ac4625", 10) +
    line("M62 21 L77 39 M98 10 L101 27 M32 46 L56 53", "#ffeb70", 4)
  );
}

// Shape and crumb details are independent. A heart pan still shows the
// difference between a scored crust, a cookie and a streusel muffin.
const heartTop =
  "M200 66 C145 -1 23 24 23 108 Q21 147 180 241 Q200 255 220 241 Q377 150 377 108 C377 24 255 0 200 66Z";
const wheel = "M23 138 C22 6 375 -13 377 138 C377 285 23 285 23 138Z";
const oblong =
  "M19 136 Q19 114 47 100 L148 45 Q169 33 199 39 L355 63 Q382 67 382 89 V155 Q382 170 356 185 L257 239 Q236 250 208 245 L46 216 Q19 211 19 192Z";
const square =
  "M22 101 Q22 49 74 46 L320 46 Q378 46 378 101 L378 201 Q378 237 341 237 H59 Q22 237 22 201Z";
const barTop =
  "M19 136 Q19 114 47 100 L148 45 Q169 33 199 39 L355 63 Q404 71 366 97 L255 159 Q235 171 206 165 L44 145 Q25 141 19 136Z";
const score = (x: number, y: number, r: number, s = 1) =>
  at(
    x,
    y,
    s,
    r,
    path(
      "M-45 9 Q-26 -21 39 -9 Q49 -6 41 0 Q-1 0 -32 16 Q-51 22 -45 9Z",
      "#b14d21",
    ) + path("M-42 10 Q-16 -13 35 -6 Q-15 1 -38 13Z", "#fff1ac"),
  );
const pebble = (x: number, y: number, r: number) =>
  at(
    x,
    y,
    r,
    13,
    path(
      "M-8 2 Q-8 -8 -2 -7 Q9 -8 9 1 Q8 9 -2 7 Q-9 7 -8 2Z",
      "#ffc758",
      "#c36925",
      2.4,
    ) + line("M-4 -2 L0 -4", "#fff2b0", 2.6),
  );
function streusel() {
  return (
    [
      [83, 105, 1.1],
      [106, 79, 1.3],
      [134, 77, 0.65],
      [157, 95, 1.05],
      [198, 101, 0.72],
      [240, 83, 1.1],
      [257, 69, 0.69],
      [286, 79, 1.15],
      [300, 107, 0.86],
      [108, 132, 0.55],
      [277, 123, 0.72],
    ]
      .map(([x, y, s]) => pebble(x, y, s))
      .join("") +
    line(
      "M95 115 l19 -10 5 5 14 -8 M214 72 l-10 8 -17 -12 -9 5 M274 95 l-7 14 -14 3",
      "#ab501c",
      4,
    )
  );
}
const chips = (heart = true) =>
  [
    [84, 115, -7],
    [117, 76, 32],
    [161, 97, -30],
    [237, 86, 8],
    [284, 67, 21],
    [317, 115, 18],
    ...(heart ? [[200, 200, -3]] : []),
  ]
    .map(([x, y, r]) => chip(x, y, 0.9, r))
    .join("");
const shine = line("M56 110 Q69 73 102 66 M116 65 L122 65", "#fff5bb", 8);
function crust(top: string, fill: string, depth: number) {
  return (
    at(0, depth, 1, 0, path(top, "url(#crust)", ink, 7)) +
    path(top, "url(#" + fill + ")", ink, 7)
  );
}
function breadRound() {
  return (
    path(
      "M22 158 Q21 37 177 26 C312 10 390 94 372 185 Q354 264 185 259 Q33 251 22 158Z",
      "url(#crust)",
      ink,
      7,
    ) +
    path(
      "M22 150 C26 -20 374 -27 375 151 C370 267 22 272 22 150Z",
      "url(#bun)",
      ink,
      7,
    ) +
    score(148, 73, -15, 1.1) +
    score(216, 74, -13, 1.08) +
    score(187, 75, 52, 0.96) +
    line("M52 131 Q54 112 78 95", "#fff1b0", 9) +
    twinkle(313, 96, 1)
  );
}
function flatbread() {
  const flat =
    "M15 129 Q12 83 69 65 Q123 26 190 39 Q240 22 296 54 Q377 58 386 128 Q391 173 331 185 Q288 212 233 201 Q167 224 108 198 Q30 202 15 129Z";
  return (
    crust(flat, "toast", 17) +
    [
      [70, 103],
      [125, 75],
      [176, 93],
      [243, 65],
      [294, 91],
      [336, 126],
      [298, 157],
      [75, 155],
      [139, 179],
      [241, 178],
    ]
      .map(
        ([x, y]) =>
          oval(x, y, 14, 9, "#ffde86") +
          oval(x, y - 3, 13, 7, "#c26020") +
          oval(x - 3, y - 1, 6, 3, "#eb933a"),
      )
      .join("") +
    line(
      "M47 121 L56 117 M167 60 L174 61 M264 153 L273 151 M318 101 L325 104",
      "#fff7cf",
      5,
    )
  );
}
function bar(kind: "cookies" | "muffins" | "cake") {
  const cake = kind === "cake";
  const surface = kind === "cookies" ? "dough" : cake ? "cream" : "toast";
  let detail =
    path(oblong, cake ? "url(#sponge)" : "url(#crust)", ink, 7) +
    line("M246 177 L246 218 M262 193 L266 213", "#e47c29", 5) +
    path(barTop, "url(#" + surface + ")", ink, 6) +
    line("M63 118 L151 69 M163 65 L178 64", cake ? "white" : "#fff1b8", 7);
  if (cake)
    detail +=
      path(
        "M26 139 Q66 151 105 149 Q124 183 141 154 L199 162 Q216 190 230 164 Q250 162 273 147 L276 168 Q284 185 296 165 L303 132 Q343 107 376 90",
        "url(#berry)",
        "#b34747",
        4,
      ) +
      berry(251, 77, 12) +
      berry(305, 72, -11) +
      star(178, 103, 0.57, 15);
  else if (kind === "muffins")
    detail += at(13, 29, 0.9, -4, streusel()) + pebble(205, 138, 1.05);
  else
    detail +=
      at(35, 10, 0.84, 0, chips(false)) +
      chip(317, 164, 0.85, -9) +
      chip(63, 181, 0.6, 20);
  return detail;
}
function cake(top: string) {
  return (
    at(0, 63, 1, 0, path(top, "url(#sponge)", ink, 7)) +
    at(0, 38, 1, 0, path(top, "url(#cream)", "#ba5839", 4)) +
    at(0, 28, 1, 0, path(top, "url(#berry)", "#b74839", 3)) +
    at(0, 15, 1, 0, path(top, "url(#sponge)", "#b66227", 3)) +
    path(top, "url(#berry)", ink, 7) +
    at(11, 6, 0.945, 0, path(top, "url(#cream)", "#e25874", 4)) +
    at(24, 15, 0.88, 0, path(top, "url(#sponge)", "#e79b54", 3)) +
    line("M90 104 Q105 78 152 71 M168 71 L179 71", "#fff6c6", 9) +
    star(91, 156, 0.57, -14) +
    star(313, 161, 0.6, 12) +
    berry(244, 65, -12) +
    berry(295, 86, 13) +
    twinkle(186, 102, 0.76)
  );
}
function wrapper(fill: string) {
  return (
    path(
      "M45 158 L70 267 C75 300 246 296 251 267 L275 155Z",
      "url(#" + fill + ")",
      ink,
      7,
    ) +
    line(
      "M78 192 L92 261 M115 191 L124 273 M154 198 L157 276 M195 195 L190 274 M238 189 L226 263",
      "#ffdaaa",
      6,
    ) +
    line("M98 274 Q153 291 222 275", "#fff3c0", 3)
  );
}
const cap = "M26 131 C28 -11 293 -15 296 130 C310 222 17 223 26 131Z";
const rough =
  "M25 127 Q10 93 43 74 Q40 47 78 46 Q109 16 145 32 Q179 6 205 32 Q246 22 251 59 Q295 59 291 104 Q318 140 280 158 Q260 196 210 182 Q171 207 141 186 Q100 207 73 177 Q15 171 25 127Z";
function smallBake(kind: "cake" | "cookies" | "muffins" | "tops") {
  if (kind === "cookies")
    return (
      path(
        "M31 99 L59 222 Q70 265 163 262 Q259 262 265 220 L290 98Z",
        "url(#toast)",
        ink,
        7,
      ) +
      oval(160, 96, 130, 65, "url(#dough)", ink, 7) +
      oval(160, 100, 87, 35, "url(#chip)", ink, 5) +
      chip(64, 87, 0.74, -12) +
      chip(137, 48, 0.75, 12) +
      chip(228, 61, 0.72, -20) +
      chip(231, 134, 0.7, 10) +
      line("M104 120 Q156 150 209 122", "#ffb656", 5)
    );
  if (kind === "cake")
    return (
      wrapper("berry") +
      path(cap, "url(#sponge)", ink, 7) +
      line("M57 92 Q66 65 101 56 M112 53 L123 51", "#fff5b1", 9) +
      star(166, 242, 0.7, 7) +
      twinkle(241, 80, 0.78)
    );
  return (
    (kind === "tops"
      ? at(0, 21, 1, 0, path(rough, "url(#crust)", ink, 7))
      : wrapper("sky")) +
    path(rough, "url(#toast)", ink, 7) +
    at(5, 3, 0.76, 0, streusel()) +
    pebble(251, 106, 1.05) +
    line("M55 82 Q65 64 80 65", "#ffe491", 6)
  );
}

function rainbowJet() {
  const colors = ["#ff638c", "#ffba43", "#85e49a", "#49deef", "#ac79ff"];
  return (
    colors
      .map((color, i) => {
        const dx = (i - 2) * 39;
        const y = 30 + Math.abs(i - 2) * 16;
        return (
          line(
            "M160 131 Q" +
              (159 + dx * 0.26) +
              " " +
              y +
              " " +
              (160 + dx) +
              " " +
              (y + 5),
            "#9c3d60",
            21,
          ) +
          line(
            "M160 131 Q" +
              (159 + dx * 0.26) +
              " " +
              y +
              " " +
              (160 + dx) +
              " " +
              (y + 5),
            color,
            15,
          ) +
          oval(160 + dx, y + 5, 11, 12, color) +
          oval(158 + dx, y + 2, 4, 4, "#fff4cd")
        );
      })
      .join("") +
    star(109, 41, 0.55, -24) +
    star(227, 36, 0.48, 16)
  );
}
function rainbowVolcano() {
  return (
    path(
      "M27 171 L45 292 C64 341 345 341 359 288 L373 168Z",
      "url(#sponge)",
      ink,
      7,
    ) +
    line("M59 266 L64 285 M332 210 L329 226", "#ffda70", 8) +
    oval(200, 166, 173, 55, "url(#ribbon)", ink, 7) +
    path(
      "M30 169 Q43 204 79 204 L78 226 Q94 255 108 222 L110 206 Q172 221 231 215 L238 234 Q258 251 270 222 L273 209 Q312 206 326 196 L334 266 Q349 290 361 255 L373 168",
      "url(#lilac)",
      "#892460",
      5,
    ) +
    oval(200, 149, 138, 39, "url(#sky)", "#632b81", 5) +
    at(24, 5, 1.1, 0, rainbowJet()) +
    star(92, 152, 0.93, 15) +
    star(302, 163, 0.75, -12)
  );
}
function cloud() {
  const outline =
    "M76 218 C-9 207 6 93 78 99 Q79 54 139 60 Q189 -11 247 58 Q311 45 324 109 C402 116 393 231 309 227 Q271 273 208 242 Q157 277 120 236 Q92 242 76 218Z";
  return (
    crust(outline, "crumb", 14) +
    line(
      "M78 109 Q106 115 110 145 M154 67 Q169 47 188 52 M248 70 Q235 80 235 99",
      "#f1a341",
      6,
    ) +
    score(173, 97, -12, 0.72) +
    score(221, 83, -10, 0.66) +
    star(59, 155, 0.74, -16) +
    star(322, 154, 0.79, 9) +
    twinkle(102, 183, 0.86) +
    twinkle(272, 108, 0.83) +
    at(
      117,
      72,
      0.8,
      -16,
      path(
        "M-21 -8 Q-18 -20 22 -12 L22 17 Q0 29 -22 15Z",
        "#fff8fb",
        "#ae5b72",
        4,
      ) + oval(1, -11, 21, 7, "#ffdfeb", "#ae5b72", 3),
    )
  );
}
function moon() {
  const crescent =
    "M214 35 C112 8 22 71 32 168 C45 287 234 324 295 171 Q225 209 171 155 Q125 92 214 35Z";
  return (
    at(0, 16, 1, 0, path(crescent, "url(#toast)", ink, 7)) +
    path(crescent, "url(#lilac)", "#733471", 7) +
    line("M58 114 Q69 77 109 66", "#ffe9c0", 8) +
    star(123, 87, 0.68, -7) +
    star(208, 224, 0.76, 15) +
    twinkle(244, 207, 0.9) +
    twinkle(147, 245, 0.77)
  );
}
function treasure() {
  const jewel = (x: number, y: number, fill: string, r: number) =>
    at(
      x,
      y,
      1,
      r,
      path("M-28 -7 L-13 -24 L16 -24 L31 -7 L0 29Z", fill, "#793063", 5) +
        path("M-13 -20 L12 -20 L18 -8 L-20 -8Z", "#ffffff9c") +
        path("M-12 -5 L13 -5 L0 22Z", "#fff9de77"),
    );
  return (
    at(0, 47, 1, 0, wrapper("cup")) +
    path(
      "M40 148 Q-7 39 73 22 Q61 69 120 88 M283 143 Q329 32 263 23 Q275 73 194 82",
      "url(#gold)",
      ink,
      6,
    ) +
    at(0, 47, 1, 0, path(rough, "url(#toast)", ink, 7)) +
    jewel(81, 122, "#ef448e", -23) +
    jewel(150, 90, "#58e0ea", 10) +
    jewel(237, 118, "#b65fff", 26) +
    star(158, 284, 0.99, 0) +
    twinkle(119, 121, 0.8) +
    twinkle(199, 82, 0.72)
  );
}
function crater() {
  const shell =
    "M31 119 C6 177 43 244 118 253 Q192 278 284 257 Q375 245 375 155 Q376 131 356 106Z";
  return (
    path(shell, "url(#toast)", ink, 7) +
    oval(200, 120, 174, 90, "url(#sponge)", ink, 7) +
    path(
      "M62 122 Q71 63 140 74 L166 64 Q250 47 286 89 Q321 84 337 120 Q303 141 288 127 Q222 150 152 131 Q92 151 62 122Z",
      "url(#crust)",
      "#a64f28",
      6,
    ) +
    path(
      "M90 121 Q138 89 186 117 Q252 89 315 125 Q239 149 152 131 Q112 140 90 121Z",
      "#ffc964",
    ) +
    line(
      "M116 135 l-23 22 4 9 -26 23 M272 130 l19 17 -2 9 31 14 M189 64 l13 -12 -10 -12",
      "#a6461e",
      5,
    ) +
    pebble(64, 201, 1.04) +
    pebble(79, 216, 0.78) +
    pebble(317, 208, 1.24)
  );
}
function puddle() {
  return (
    path(
      "M17 136 Q8 93 71 83 Q66 54 130 59 Q154 19 223 49 Q304 20 305 67 Q380 57 368 104 Q419 143 349 151 Q347 190 286 174 Q234 218 172 187 Q99 210 85 174 Q21 183 17 136Z",
      "url(#dough)",
      ink,
      7,
    ) +
    line("M42 119 Q54 104 76 105 M96 84 L106 79", "#fff6b9", 7) +
    chip(85, 137, 1, 20) +
    chip(152, 68, 0.85, 10) +
    chip(259, 69, 0.83, -20) +
    chip(320, 104, 0.9, 21) +
    chip(275, 155, 0.87, 17)
  );
}
function blast() {
  return (
    at(0, 55, 1, 0, wrapper("berry")) +
    at(0, 69, 1, 0, path(cap, "url(#bun)", ink, 7)) +
    rainbowJet() +
    oval(161, 128, 95, 22, "url(#ribbon)", "#923952", 5) +
    line("M78 133 Q45 145 58 190 M240 135 Q266 153 259 169", "#ff668c", 14)
  );
}
function glitter() {
  const dust = [
    [86, 65, 1],
    [127, 46, 0.69],
    [196, 54, 0.92],
    [270, 62, 0.63],
    [144, 90, 0.74],
    [56, 128, 0.6],
    [266, 144, 0.8],
  ];
  return (
    at(0, 53, 1, 0, smallBake("muffins")) +
    dust.map(([x, y, s]) => star(x, y, s, (x % 38) - 18)).join("") +
    twinkle(243, 45, 1.1) +
    twinkle(108, 116, 0.82) +
    twinkle(170, 30, 0.72)
  );
}

type Pose = [x: number, y: number, scale: number, mood: Mood, angle?: number];
export interface TreatArt {
  body: string;
  poses: Pose[];
  width: number;
  height: number;
}
function design(
  body: string,
  width: number,
  height: number,
  ...poses: Pose[]
): TreatArt {
  return { body, width, height, poses };
}
function trio(x: number, y: number, size: number, spacing: number): Pose[] {
  return [
    [x - spacing, y - 4, size * 0.91, "wink", -5],
    [x + spacing, y - 4, size * 0.91, "laugh", 5],
    [x, y, size, "smile"],
  ];
}

type Family = Exclude<Food, "cupcakes">;
const menu: Record<Family, Record<Pan, TreatArt>> = {
  bread: {
    loaf: design(loaf(), 380, 320, [137, 198, 0.93, "cozy", 1]),
    tin: design(
      roll(),
      320,
      290,
      [123, 123, 0.89, "wink", -6],
      [198, 123, 0.89, "laugh", 7],
      [160, 123, 0.99, "smile"],
    ),
    round: design(breadRound(), 400, 290, [198, 159, 1.35, "laugh"]),
    heart: design(
      crust(heartTop, "bun", 37) +
        score(156, 75, 12, 0.89) +
        score(241, 75, -13, 0.85) +
        shine,
      400,
      300,
      [200, 144, 1.12, "smile"],
    ),
    sheet: design(flatbread(), 400, 240, [197, 129, 0.91, "wink"]),
  },
  cookies: {
    loaf: design(bar("cookies"), 400, 270, [150, 191, 0.86, "wink", 8]),
    tin: design(smallBake("cookies"), 320, 280, ...trio(160, 195, 0.86, 25)),
    heart: design(crust(heartTop, "dough", 21) + chips() + shine, 400, 282, [
      200,
      141,
      0.93,
      "cozy",
    ]),
    round: design(cookie(), 320, 270, [155, 127, 1.04, "sparkle"]),
    sheet: design(
      cookie(),
      320,
      270,
      [125, 128, 0.82, "laugh", 6],
      [195, 128, 0.82, "smile", -5],
      [154, 128, 0.91, "wink", -3],
    ),
  },
  cake: {
    loaf: design(bar("cake"), 400, 270, [151, 195, 0.84, "smile", 7]),
    round: design(cake(wheel), 400, 335, [198, 151, 1.18, "laugh"]),
    heart: design(heartCake(), 400, 320, [200, 145, 1.02, "sparkle"]),
    sheet: design(cake(square), 400, 319, [203, 154, 1.12, "wink"]),
    tin: design(smallBake("cake"), 320, 310, ...trio(160, 124, 0.94, 40)),
  },
  muffins: {
    loaf: design(bar("muffins"), 400, 270, [151, 193, 0.92, "laugh", 8]),
    round: design(crust(wheel, "toast", 46) + streusel() + shine, 400, 320, [
      201,
      168,
      1.1,
      "smile",
    ]),
    heart: design(crust(heartTop, "toast", 44) + streusel() + shine, 400, 311, [
      195,
      152,
      0.94,
      "laugh",
    ]),
    tin: design(smallBake("muffins"), 320, 320, ...trio(160, 125, 0.81, 33)),
    sheet: design(smallBake("tops"), 320, 235, ...trio(160, 125, 0.84, 34)),
  },
};
const secrets: Record<DiscoveryId, TreatArt> = {
  cloud: design(cloud(), 400, 285, [190, 161, 1.13, "cozy"]),
  moonlight: design(
    moon(),
    320,
    308,
    [94, 154, 0.63, "wink", -17],
    [117, 185, 0.66, "laugh", 12],
    [116, 171, 0.72, "cozy", 22],
  ),
  volcano: design(rainbowVolcano(), 400, 350, [174, 263, 1.12, "laugh"]),
  galaxy: design(unicorn(), 330, 370, [162, 200, 1.02, "sparkle"]),
  treasure: design(treasure(), 330, 355, [162, 180, 0.94, "wink"]),
};
const disasters: Record<Food, TreatArt> = {
  cake: design(crater(), 400, 290, [200, 205, 1.19, "surprise"]),
  bread: design(balloon(), 400, 320, [196, 161, 1.32, "surprise", -4]),
  cookies: design(puddle(), 400, 225, [196, 117, 1.02, "dizzy"]),
  cupcakes: design(
    blast(),
    320,
    365,
    [123, 204, 0.82, "surprise", -6],
    [197, 204, 0.82, "surprise", 6],
    [160, 205, 1, "surprise"],
  ),
  muffins: design(glitter(), 320, 370, [158, 186, 0.9, "surprise"]),
};

export function treatFor(
  bake: Pick<BakeSpec, "food" | "pan" | "disaster" | "discovery">,
) {
  if (bake.disaster) return disasters[bake.food];
  if (bake.discovery) return secrets[bake.discovery];
  return menu[bake.food === "cupcakes" ? "cake" : bake.food][bake.pan];
}
const expressions = new Map<Mood, HTMLImageElement>();
const bodies = new Map<TreatArt, HTMLImageElement>();

async function decode(body: string, w: number, h: number) {
  const image = new Image();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 2}" height="${h * 2}">
    <defs>${fills}</defs><g stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;
  image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  await image.decode();
  return image;
}

export async function loadTreats() {
  const items = [
    ...Object.values(menu).flatMap((f) => Object.values(f)),
    ...Object.values(secrets),
    ...Object.values(disasters),
  ];
  const moods = new Set<Mood>([
    "dizzy",
    ...items.flatMap((item) => item.poses.map((p) => p[3])),
  ]);
  await Promise.all(
    [...moods].map(async (mood) =>
      expressions.set(mood, await decode(face(mood), 180, 90)),
    ),
  );
  await Promise.all(
    items.map(async (item) =>
      bodies.set(item, await decode(item.body, item.width, item.height)),
    ),
  );
}

export function treatCanvas(item: TreatArt) {
  const image = bodies.get(item);
  if (!image) return;
  const canvas = document.createElement("canvas");
  canvas.width = image.width;
  canvas.height = image.height;
  canvas.getContext("2d")!.drawImage(image, 0, 0);
  return canvas;
}

// Stamp the face above mix-ins, below player icing. Locations are in the
// original SVG space, before trimming, scaling and arranging portions.
export function paintFace(
  ctx: CanvasRenderingContext2D,
  item: TreatArt,
  index: number,
  burnt: boolean,
) {
  const [x, y, scale, mood, angle = 0] = item.poses[index] ?? item.poses[0];
  const image = expressions.get(burnt ? "dizzy" : mood);
  if (!image) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((angle * Math.PI) / 180);
  ctx.scale(scale, scale);
  ctx.drawImage(image, -90, -45, 180, 90);
  ctx.restore();
}
