import { it, expect } from "vitest";
import { mishap } from "./mishap";
import { hints, type Food } from "./engine";
for (const food of Object.keys(hints) as Food[]) {
  it(food + " peaks during rising and settles before the golden window", () => {
    expect(mishap(food, 0.51).sound).toBeNull();
    expect(mishap(food, 0.7).sound).toBeTruthy();
    expect(mishap(food, 0.7).burst).toBeGreaterThan(0);
    expect(mishap(food, 0.76)).toMatchObject({
      sx: 1,
      sy: 1,
      burst: 1,
      reveal: 1,
      sound: null,
    });
  });
}
