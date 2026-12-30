import { readdirSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";

const skills = new URL("../../../pwnanything-plugin/skills/", import.meta.url);

it("exposes the pwn command family with matching folder and skill names", () => {
  const names = readdirSync(skills, { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(entry => entry.name);
  expect(names.sort()).toEqual([
    "pwn", "pwn-chat", "pwn-dashboard", "pwn-diff", "pwn-domain", "pwn-explain",
    "pwn-figma", "pwn-knowledge", "pwn-onboard", "pwn-publish",
  ]);
  for (const name of names) {
    const source = readFileSync(new URL(`${name}/SKILL.md`, skills), "utf8");
    expect(source.match(/^name:\s*(\S+)/m)?.[1]).toBe(name);
    expect(source).not.toMatch(/(?:\/|\$|pwnanything:)understand\b/);
  }
});
