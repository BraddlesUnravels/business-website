import { accessSync, constants } from "node:fs";
import { delimiter, isAbsolute, join } from "node:path";

type IsolationCommand = { executable: string; args: string[] };

function executableInPath(name: string): string | undefined {
  for (const directory of (process.env.PATH ?? "").split(delimiter)) {
    if (!isAbsolute(directory)) continue;
    const candidate = join(directory, name);
    try {
      accessSync(candidate, constants.X_OK);
      return candidate;
    } catch {
      // Check the next absolute PATH entry.
    }
  }
}

export function isolationCommand(): IsolationCommand {
  if (process.platform === "darwin") {
    const executable = "/usr/bin/sandbox-exec";
    try {
      accessSync(executable, constants.X_OK);
    } catch {
      throw new Error(
        "The unconfigured demo check requires macOS sandbox-exec",
      );
    }
    return {
      executable,
      args: ["-p", "(version 1)(allow default)(deny network-outbound)"],
    };
  }
  if (process.platform === "linux") {
    const executable = executableInPath("bwrap");
    if (!executable)
      throw new Error("The unconfigured demo check requires Linux bubblewrap");
    return {
      executable,
      args: [
        "--unshare-user",
        "--unshare-net",
        "--die-with-parent",
        "--bind",
        "/",
        "/",
        "--",
      ],
    };
  }
  throw new Error("The unconfigured demo check requires macOS or Linux");
}

export function headlessShellPath(chromiumPath: string): string {
  const mac = chromiumPath.replace(
    /chromium-(\d+)\/chrome-mac(-arm64|-x64)?\/Google Chrome for Testing\.app\/Contents\/MacOS\/Google Chrome for Testing$/,
    "chromium_headless_shell-$1/chrome-headless-shell-mac$2/chrome-headless-shell",
  );
  const linux = mac.replace(
    /chromium-(\d+)\/chrome-linux(64|-arm64)\/chrome$/,
    "chromium_headless_shell-$1/chrome-headless-shell-linux$2/chrome-headless-shell",
  );
  if (linux === chromiumPath)
    throw new Error("The isolated Chromium headless shell path is unsupported");
  try {
    accessSync(linux, constants.X_OK);
  } catch {
    throw new Error("The isolated Chromium headless shell is unavailable");
  }
  return linux;
}
