# 뽀득뽀득! 동물 목욕탕 — 그림 프롬프트 (12장)

지금 게임 속 그림은 모두 코드로 그린 그림이에요. 아래 그림을 **정해진 경로·이름 그대로** 넣으면 Claude가 확인하고 게임에 연결합니다 (일부만 넣어도 됨).
작업 순서는 `docs/CODEX.md`.

| # | 그림 | 저장 경로 | 크기 | 게임에서 |
|---|---|---|---|---|
| 1 | 동물 시트 1: 곰·고양이·강아지 | `assets/art/animals-1.png` | 1536×1024 투명 | 씻길 손님 |
| 2 | 동물 시트 2: 오리·코끼리·여우 | `assets/art/animals-2.png` | 1536×1024 투명 | 씻길 손님 |
| 3 | 동물 시트 3: 개구리·염소·하마 | `assets/art/animals-3.png` | 1536×1024 투명 | 씻길 손님 |
| 4 | 동물 시트 4: 코알라·사자·원숭이 | `assets/art/animals-4.png` | 1536×1024 투명 | 씻길 손님 |
| 5 | 동물 시트 5: 부엉이·돼지·토끼 | `assets/art/animals-5.png` | 1536×1024 투명 | 씻길 손님 |
| 6 | 동물 시트 6: 양·호랑이·얼룩말 | `assets/art/animals-6.png` | 1536×1024 투명 | 씻길 손님 |
| 7 | 목욕탕 안 배경 | `assets/art/bath.png` | 1536×1024 꽉 참 | 씻기는 곳 |
| 8 | 탈의실 배경 | `assets/art/lobby.png` | 1536×1024 꽉 참 | 알파벳 보고 손님 고르는 곳 |
| 9 | 빨간 바가지 | `assets/art/bucket.png` | 1024×1024 투명 | 물 붓기 |
| 10 | 초록 때수건 | `assets/art/mitt.png` | 1024×1024 투명 | 내 손 표시 |
| 11 | 양머리 수건 | `assets/art/towel.png` | 1024×1024 투명 | 탕에 들어간 동물 머리 위 |
| 12 | 앱 아이콘 | `art/icon.png` | 1024×1024 꽉 참 | 무브잼 게임팩·홈 화면 |

1번을 먼저 그리고, 2~6번과 12번은 1번을 참고 이미지로 넣어 **같은 그림체**로 맞춰 주세요.

## 게임이 그림을 쓰는 방식 (꼭 지킬 것)

- 진흙·거품·물줄기·알파벳은 **게임이 그 위에 덧그려요.** 동물은 반드시 **깨끗한 모습**으로, 배에 글자·무늬 없이
- 동물 시트는 정확히 **가로 3칸 × 세로 2칸**(칸 하나 512×512). 칸 하나에 동물 하나, 옆 칸과 안 닿게, 칸 사이 선 없음
  - **윗줄 = 눈 뜬 모습, 아랫줄 = 같은 동물이 눈을 감고(^^) 활짝 웃는 모습.** 위아래 두 칸은 눈과 입만 다르고 몸·머리·팔·발의 위치와 크기가 똑같아야 해요 (게임이 두 그림을 번갈아 보여 줌)
  - 자세: 정면을 보고 두 발로 선(앉은) 통통한 몸, 좌우 대칭. 머리가 크고(전체 키의 45%쯤), 두 팔은 몸 옆으로 살짝 벌림
  - **배에 크고 둥근 밝은색 자리**가 있고, 거기에는 아무것도 없음 (지름이 칸 너비의 40%쯤, 가운데가 칸 위에서 66%쯤). 팔·코끼리 코·수염이 배를 가리면 안 됨
  - 발바닥은 칸 아래에서 4% 위에 닿고, 귀·뿔까지 칸 위에서 3% 아래에 들어옴. 여섯 시트 모두 같은 크기
- 투명 배경 PNG. 안 되면 아주 깨끗한 흰색 단색(그림자·바닥·회색 없음)
- 글자·숫자·로고·워터마크 없음. 실제 만화·게임 캐릭터나 상표와 닮지 않게. 적십자(흰 바탕 빨간 십자) 없음. 목욕탕 물건도 실제 제품(음료·샴푸 상표) 모양을 따라 하지 않기

## 공통 스타일 (모든 그림 앞에 붙이기)

```
Bright, cheerful children's game illustration for ages 5-7. Clean vector-like shapes with soft cel shading, thick smooth outlines in a darker tone of each object's own color, rounded chubby proportions, friendly faces with simple dark dot eyes. Palette: mint green, coral red, warm yellow, sky blue. High polish like a premium family console game. No purple/pink gradients, no neon, no glassmorphism. No text, no letters, no numbers, no logos, no watermark. Not resembling any existing cartoon, game or brand character. No red cross symbols.
```

## 1~6. 동물 시트 (공통 스타일 다음에 붙이기)

```
Character sprite sheet on a transparent background, an exact grid of 3 columns x 2 rows of equal 512x512 cells, one full-body animal per cell, centered, never touching the cell edges. Each animal is clean, standing upright facing the viewer, symmetrical, big round head (about 45% of the height), arms held slightly out from the body, small feet, and a LARGE EMPTY round light-colored belly patch with nothing on it (no letters, no marks). TOP ROW: eyes open, gentle smile. BOTTOM ROW: the exact same three animals in the exact same pose, size and position, but with happy closed eyes (^ ^) and a big open laughing mouth. No ground, no shadow, no props.
```

각 시트의 왼쪽 → 가운데 → 오른쪽:

1. `animals-1` — brown **bear** (round ears, light muzzle) / orange tabby **cat** (pointed ears, pink nose, whiskers) / cream **dog** (floppy brown ears, one brown eye patch, short tail)
2. `animals-2` — yellow **duck** (orange beak and webbed feet, small head tuft, wings as arms) / blue-gray **elephant** (huge ears with pink inside, SHORT trunk curling to one side so it does not cover the belly) / orange **fox** (white cheeks, dark ear tips, bushy tail with white tip)
3. `animals-3` — green **frog** (big eyes on top of the head, wide mouth) / white **goat** (two small curved horns, sideways ears, tiny beard that does not cover the belly) / soft lavender-gray **hippo** (huge round muzzle, tiny ears, two little teeth)
4. `animals-4` — gray **koala** (big fluffy ears, large dark nose) / golden **lion** (fluffy orange-brown mane, tail tuft) / brown **monkey** (round side ears, light heart-shaped face, curly tail)
5. `animals-5` — brown **owl** (big round eye discs, small yellow beak, ear tufts, wings as arms) / pink **pig** (snout, folded ears) / white **rabbit** (long upright ears with peach inside)
6. `animals-6` — cream **sheep** (cloud-like wool, tan face, sideways ears) / orange **tiger** (dark stripes on head, arms and sides, NOT on the belly) / white **zebra** (dark stripes on head, arms and sides, NOT on the belly, dark muzzle, short mane)

## 7. 목욕탕 안 배경 — `assets/art/bath.png`

```
Inside a cozy, sunny Korean neighborhood public bathhouse, straight-on front view. Upper 75%: wall of glossy mint-green square tiles with white grout and one decorative row of yellow and coral diamond tiles near the top, a small round frosted window with soft daylight on the far left, a brass shower tap and a small wooden shelf with two plain bottles and stacked yellow towels on the far right. Lower 25%: wet sky-blue tiled floor seen slightly from above, soft reflections. The middle of the picture is completely empty. No people, no animals, no bathtub (the game draws the tub), no text.
```

큰 물건은 양쪽 끝에만. 세로 폰에서는 가운데 1/3만 보여요. 바닥 선은 위에서 75% 높이.

## 8. 탈의실 배경 — `assets/art/lobby.png`

```
The changing room of a cozy Korean neighborhood bathhouse, straight-on front view. Warm cream wall at the top 30%, a long row of honey-colored wooden lockers with small round colored tags (NO numbers) in the middle, warm wooden floor in the lower 28%. A low wooden bench at the far left, a basket of rolled yellow towels at the far right. The center and the top center are empty. No people, no animals, no text.
```

위 가운데에는 게임이 알파벳 간판을 걸고, 바닥에는 동물 셋이 서요.

## 9. 빨간 바가지 — `assets/art/bucket.png`

```
One glossy coral-red plastic Korean bath dipper (a round scoop bowl with a short handle pointing to the RIGHT), side view slightly from above, filled with clear blue water, centered, upright, filling 80% of the image. Transparent background, no shadow, no text.
```

## 10. 초록 때수건 — `assets/art/mitt.png`

```
One green rectangular Korean exfoliating bath mitt with thin darker vertical stripes and a yellow band at the wrist opening at the bottom, front view, upright, thick white outline around it, a few white soap bubbles clinging to its edges, centered, filling 85% of the image. Transparent background, no text.
```

## 11. 양머리 수건 — `assets/art/towel.png`

```
A pale-yellow towel folded into the Korean "sheep head" sauna style: a headband shape with a round rolled spiral bun on the left and on the right, one thin coral stripe, front view, symmetrical, as if worn on an invisible head (nothing inside), wide and low, centered. Transparent background, no head, no text.
```

## 12. 앱 아이콘 — `art/icon.png`

```
App icon, full-bleed square. The happy cream dog with floppy brown ears from sheet 1, laughing with closed eyes, sitting in a bath full of big white soap bubbles, wearing the pale-yellow sheep-head towel, one paw up holding the green bath mitt. Mint-green tile background. Very simple, readable at small size, main subject inside the central 80%. No text, no letters.
```
