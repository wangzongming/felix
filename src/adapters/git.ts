import fs from "node:fs";
import path from "node:path";
import { execa } from "execa";

async function git(cwd: string, args: string[]): Promise<string> {
  const { stdout } = await execa("git", args, { cwd });
  return stdout.trim();
}

export async function fetchBranch(
  localPath: string,
  remote: string,
  branch: string,
): Promise<void> {
  await git(localPath, ["fetch", remote, branch]);
}

export async function addWorktree(
  localPath: string,
  worktreePath: string,
  remote: string,
  branch: string,
): Promise<void> {
  fs.mkdirSync(path.dirname(worktreePath), { recursive: true });
  if (fs.existsSync(worktreePath)) {
    await removeWorktree(localPath, worktreePath);
  }
  await git(localPath, [
    "worktree",
    "add",
    "--detach",
    worktreePath,
    `${remote}/${branch}`,
  ]);
}

export async function checkoutNewBranch(
  worktreePath: string,
  branchName: string,
): Promise<void> {
  await git(worktreePath, ["checkout", "-b", branchName]);
}

export async function hasChanges(worktreePath: string): Promise<boolean> {
  const status = await git(worktreePath, ["status", "--porcelain"]);
  return status.length > 0;
}

export async function commitAll(
  worktreePath: string,
  message: string,
): Promise<void> {
  await git(worktreePath, ["add", "-A"]);
  await git(worktreePath, ["commit", "-m", message]);
}

export async function pushBranch(
  worktreePath: string,
  remote: string,
  branchName: string,
): Promise<void> {
  await git(worktreePath, ["push", "-u", remote, branchName]);
}

export async function removeWorktree(
  localPath: string,
  worktreePath: string,
): Promise<void> {
  try {
    await git(localPath, ["worktree", "remove", "--force", worktreePath]);
  } catch {
    fs.rmSync(worktreePath, { recursive: true, force: true });
    try {
      await git(localPath, ["worktree", "prune"]);
    } catch {
      /* ignore */
    }
  }
}

export async function inferGitlabPath(
  localPath: string,
  remote: string,
): Promise<string | null> {
  try {
    const url = await git(localPath, ["remote", "get-url", remote]);
    // git@host:group/repo.git 或 https://host/group/repo.git
    const ssh = url.match(/[:/]([^/]+\/[^/]+?)(?:\.git)?$/);
    return ssh?.[1] ?? null;
  } catch {
    return null;
  }
}
