import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "pathe";
import { describe, expect, it } from "vitest";
import { resolveConfigPath } from "./file.util";

describe("resolveConfigPath", () => {
  function createWorkspace() {
    return mkdtempSync(join(tmpdir(), "folder-alias-"));
  }

  it("uses the root path in auto mode when .vscode config does not exist", () => {
    const workspace = createWorkspace();

    try {
      expect(resolveConfigPath(workspace, "folder-alias.json", "auto")).toBe(join(workspace, "folder-alias.json"));
    }
    finally {
      rmSync(workspace, { recursive: true, force: true });
    }
  });

  it("uses the .vscode path in auto mode when .vscode config exists", () => {
    const workspace = createWorkspace();
    const vscodeConfigPath = join(workspace, ".vscode", "folder-alias.json");

    try {
      mkdirSync(join(workspace, ".vscode"));
      writeFileSync(vscodeConfigPath, "{}", { flag: "wx" });

      expect(resolveConfigPath(workspace, "folder-alias.json", "auto")).toBe(vscodeConfigPath);
    }
    finally {
      rmSync(workspace, { recursive: true, force: true });
    }
  });

  it("creates .vscode and uses it in vscode mode", () => {
    const workspace = createWorkspace();

    try {
      const configPath = resolveConfigPath(workspace, "private-folder-alias.json", "vscode");

      expect(configPath).toBe(join(workspace, ".vscode", "private-folder-alias.json"));
      expect(existsSync(join(workspace, ".vscode"))).toBe(true);
    }
    finally {
      rmSync(workspace, { recursive: true, force: true });
    }
  });

  it("uses the root path in root mode", () => {
    const workspace = createWorkspace();

    try {
      expect(resolveConfigPath(workspace, "private-folder-alias.json", "root")).toBe(join(workspace, "private-folder-alias.json"));
    }
    finally {
      rmSync(workspace, { recursive: true, force: true });
    }
  });
});
