import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
// @ts-expect-error a plain .mjs script without types
import { render } from "../scripts/package-manifests.mjs";

// The seed files for the tap and the bucket are this script's output for 0.1.0.
const v010 = {
  version: "0.1.0",
  tarballSha256: "0c13af756834ce8f07027592a0ba2ec16a0ead8ee11ac5a1a1cfd20a62276773",
  dmgSha256: "b92c8b35d36c708c25fe9c72f3b87b74b65d9458c5450c30c2577f4e6deb3f0d",
  portableSha256: "359eb1b40da4102d1746ceadc8d3aac86be1b49db98c882879896ebe94083986",
};

describe("package manager manifests", () => {
  const files = render(v010) as Record<string, string>;

  it.each(Object.keys(files))("packaging/%s is the script's output", async (path) => {
    expect(await readFile(join("packaging", path), "utf8")).toBe(files[path]);
  });

  it("the Scoop manifests are valid JSON with the release's files", () => {
    const cli = JSON.parse(files["scoop/bucket/rivet.json"]!);
    expect(cli.url).toBe("https://registry.npmjs.org/rivet-code/-/rivet-code-0.1.0.tgz#/rivet-code.npm");
    expect(cli.depends).toBe("nodejs-lts");
    expect(cli.installer.script.join("\n")).toContain("RIVET_MANAGED_BY=scoop");
    const desktop = JSON.parse(files["scoop/bucket/rivet-desktop.json"]!);
    expect(desktop.architecture["64bit"].url).toBe("https://github.com/kartikg-gk/rivetcode/releases/download/v0.1.0/Rivet-0.1.0-portable.exe#/Rivet.exe");
  });

  it("the formula tells Rivet that Homebrew owns it", () => {
    expect(files["homebrew/Formula/rivet.rb"]).toContain('RIVET_MANAGED_BY: "brew"');
    expect(files["homebrew/Casks/rivet-desktop.rb"]).toContain("Rivet-#{version}-arm64.dmg");
  });
});
