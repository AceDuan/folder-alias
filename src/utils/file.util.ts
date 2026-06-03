import type { RecordConfig } from "../typings/common.typing";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { destr } from "destr";
import { join } from "pathe";

type ConfigLocation = "auto" | "vscode" | "root";

function readConfig(configPath: string): RecordConfig {
  return destr(readFileSync(configPath).toString());
}

function readConfigWithVscodePriority(basePath: string, fileName: string): RecordConfig {
  // 先检查 .vscode 目录下是否有配置文件
  const vscodeConfigPath = join(basePath, ".vscode", fileName);
  if (existsSync(vscodeConfigPath)) {
    return readConfig(vscodeConfigPath);
  }

  // 如果没有，则使用原来的路径
  const defaultConfigPath = join(basePath, fileName);
  if (existsSync(defaultConfigPath)) {
    return readConfig(defaultConfigPath);
  }

  // 如果两个路径都不存在，返回空对象
  return {};
}

function resolveConfigPath(basePath: string, fileName: string, configLocation: ConfigLocation): string {
  const vscodeConfigPath = join(basePath, ".vscode", fileName);
  const rootConfigPath = join(basePath, fileName);

  if (configLocation === "vscode") {
    mkdirSync(join(basePath, ".vscode"), { recursive: true });
    return vscodeConfigPath;
  }

  if (configLocation === "root") {
    return rootConfigPath;
  }

  if (existsSync(vscodeConfigPath)) {
    return vscodeConfigPath;
  }

  return rootConfigPath;
}

function writeConfig(configPath: string, config: RecordConfig): void {
  writeFileSync(configPath, JSON.stringify(config, null, 4));
}

export type { ConfigLocation };
export { readConfig, readConfigWithVscodePriority, resolveConfigPath, writeConfig };
