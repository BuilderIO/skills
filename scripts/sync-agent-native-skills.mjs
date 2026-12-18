#!/usr/bin/env node
import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptPath = fileURLToPath(import.meta.url);
const repoRoot = path.resolve(path.dirname(scriptPath), "..");
const defaultFrameworkPath = path.resolve(
  repoRoot,
  "../agent-native/framework",
);

const args = process.argv.slice(2);
const check = args.includes("--check");
const sourceArg = args.find((arg) => arg !== "--check");

const requestedSource =
  sourceArg ||
  process.env.AGENT_NATIVE_SKILLS_SOURCE ||
  process.env.AGENT_NATIVE_PLAN_SKILLS_SOURCE ||
  process.env.AGENT_NATIVE_FRAMEWORK_PATH ||
  defaultFrameworkPath;

const destinationRoot = path.join(repoRoot, "skills");
// Turn Into App is also listed on its own in Anthropic's plugin directory, from
// this plugin folder, so the folder carries its own copy of the skill.
const turnIntoAppPluginSkill = "plugins/turn-into-app/skills/turn-into-app";
const publicDocOverlays = new Set(["README.md"]);

function hasSkill(dir) {
  return existsSync(path.join(dir, "SKILL.md"));
}

function resolveSources(sourcePath) {
  const source = path.resolve(sourcePath);
  const candidates = [
    {
      label: "direct skills directory",
      visualPlan: path.join(source, "visual-plan"),
      visualRecap: path.join(source, "visual-recap"),
      visualEdit: path.join(source, "visual-edit"),
      remix: path.join(source, "remix"),
      an: path.join(source, "an"),
      turnIntoApp: path.join(source, "turn-into-app"),
    },
    {
      label: "repo skills directory",
      visualPlan: path.join(source, "skills", "visual-plan"),
      visualRecap: path.join(source, "skills", "visual-recap"),
      visualEdit: path.join(source, "skills", "visual-edit"),
      remix: path.join(source, "skills", "remix"),
      an: path.join(source, "skills", "an"),
      turnIntoApp: path.join(source, "skills", "turn-into-app"),
    },
    {
      label: "Agent-Native app plugins",
      visualPlan: path.join(
        source,
        ".agents/plugins/agent-native-visual-plans/skills/visual-plan",
      ),
      visualRecap: path.join(
        source,
        ".agents/plugins/agent-native-visual-plans/skills/visual-recap",
      ),
      visualEdit: path.join(
        source,
        ".agents/plugins/agent-native-design/skills/visual-edit",
      ),
      remix: path.join(
        source,
        ".agents/plugins/agent-native-design/skills/remix",
      ),
      an: path.join(source, ".agents/plugins/agent-native/skills/an"),
      turnIntoApp: path.join(
        source,
        ".agents/plugins/agent-native-turn-into-app/skills/turn-into-app",
      ),
    },
    {
      label: "legacy framework skills",
      visualPlan: path.join(source, "skills", "visual-plans"),
      visualRecap: path.join(source, "skills", "visual-recap"),
      visualEdit: path.join(source, "skills", "visual-edit"),
      remix: path.join(source, "skills", "remix"),
      an: path.join(source, "skills", "an"),
      turnIntoApp: path.join(source, "skills", "turn-into-app"),
    },
  ];

  const match = candidates.find(
    (candidate) =>
      hasSkill(candidate.an) &&
      hasSkill(candidate.visualPlan) &&
      hasSkill(candidate.visualRecap) &&
      hasSkill(candidate.visualEdit) &&
      hasSkill(candidate.remix) &&
      hasSkill(candidate.turnIntoApp),
  );

  if (!match) {
    const checked = candidates
      .map(
        (candidate) =>
          `- ${candidate.label}: ${candidate.an}, ${candidate.visualPlan}, ${candidate.visualRecap}, ${candidate.visualEdit}, ${candidate.remix}, and ${candidate.turnIntoApp}`,
      )
      .join("\n");

    throw new Error(
      `Could not find an, visual-plan, visual-recap, visual-edit, remix, and turn-into-app skills from ${source}.\nChecked:\n${checked}`,
    );
  }

  return match;
}

async function readRewindSkill(sourcePath) {
  const rewindSource = path.join(
    path.resolve(sourcePath),
    "packages/core/src/cli/skills-content/rewind-skill.ts",
  );
  if (!existsSync(rewindSource)) {
    throw new Error(`Could not find canonical Rewind skill at ${rewindSource}`);
  }

  const source = await readFile(rewindSource, "utf8");
  const match = /export const REWIND_SKILL_MD = `([\s\S]*?)`;\s*$/.exec(source);
  if (!match) {
    throw new Error(`Could not read REWIND_SKILL_MD from ${rewindSource}`);
  }

  return {
    source: rewindSource,
    content: decodeStaticTemplateLiteral(match[1], rewindSource),
  };
}

function decodeStaticTemplateLiteral(content, source) {
  if (content.includes("${")) {
    throw new Error(`Rewind skill interpolation is not supported in ${source}`);
  }
  if (/\\(?![\\`$])/.test(content)) {
    throw new Error(`Rewind skill contains an unsupported escape in ${source}`);
  }
  return content.replace(/\\([\\`$])/g, "$1");
}

async function copySkill(
  name,
  sourceDir,
  destination = path.join(destinationRoot, name),
) {
  const preservedDocs = [];

  for (const rel of publicDocOverlays) {
    const docPath = path.join(destination, rel);
    if (existsSync(docPath)) {
      preservedDocs.push([rel, await readFile(docPath, "utf8")]);
    }
  }

  await rm(destination, { recursive: true, force: true });
  await mkdir(path.dirname(destination), { recursive: true });
  await cp(sourceDir, destination, { recursive: true });

  for (const [rel, body] of preservedDocs) {
    await mkdir(path.dirname(path.join(destination, rel)), { recursive: true });
    await rm(path.join(destination, rel), { force: true });
    await writeFile(path.join(destination, rel), body);
  }

  console.log(`Synced ${name}`);
  console.log(`  from ${sourceDir}`);
  console.log(`  to   ${destination}`);
}

async function copyGeneratedSkill(name, source) {
  const destination = path.join(destinationRoot, name);
  const preservedDocs = [];

  for (const rel of publicDocOverlays) {
    const docPath = path.join(destination, rel);
    if (existsSync(docPath)) {
      preservedDocs.push([rel, await readFile(docPath, "utf8")]);
    }
  }

  await rm(destination, { recursive: true, force: true });
  await mkdir(destination, { recursive: true });
  await writeFile(path.join(destination, "SKILL.md"), source.content);

  for (const [rel, body] of preservedDocs) {
    await writeFile(path.join(destination, rel), body);
  }

  console.log(`Synced ${name}`);
  console.log(`  from ${source.source}`);
  console.log(`  to   ${destination}`);
}

async function listFiles(dir, prefix = "") {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    const abs = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...(await listFiles(abs, rel)));
    } else if (entry.isFile()) {
      out.push(rel);
    }
  }
  return out.sort();
}

async function assertSkillCurrent(
  name,
  sourceDir,
  destination = path.join(destinationRoot, name),
) {
  if (!existsSync(destination)) {
    throw new Error(`${name} is missing at ${destination}`);
  }

  const sourceFiles = (await listFiles(sourceDir)).filter(
    (rel) => !publicDocOverlays.has(rel),
  );
  const destinationFiles = (await listFiles(destination)).filter(
    (rel) => !publicDocOverlays.has(rel),
  );
  if (sourceFiles.join("\n") !== destinationFiles.join("\n")) {
    throw new Error(`${name} file list is out of sync`);
  }

  for (const rel of sourceFiles) {
    const [sourceBody, destinationBody] = await Promise.all([
      readFile(path.join(sourceDir, rel), "utf8"),
      readFile(path.join(destination, rel), "utf8"),
    ]);
    if (sourceBody !== destinationBody) {
      throw new Error(`${name}/${rel} is out of sync`);
    }
  }
  console.log(`${name} is current`);
}

async function assertGeneratedSkillCurrent(name, source) {
  const destination = path.join(destinationRoot, name, "SKILL.md");
  if (!existsSync(destination)) {
    throw new Error(`${name} is missing at ${destination}`);
  }
  if ((await readFile(destination, "utf8")) !== source.content) {
    throw new Error(`${name}/SKILL.md is out of sync`);
  }
  console.log(`${name} is current`);
}

try {
  const sources = resolveSources(requestedSource);
  const rewind = await readRewindSkill(requestedSource);

  console.log(`Using ${sources.label}`);
  for (const name of ["install-app", "find-mods", "apply-mod", "publish-mod"]) {
    const source = path.resolve(requestedSource, "packages/mods/skills", name);
    if (check) await assertSkillCurrent(name, source);
    else await copySkill(name, source);
  }
  if (check) {
    await assertSkillCurrent("an", sources.an);
    await assertSkillCurrent("visual-plan", sources.visualPlan);
    await assertSkillCurrent("visual-recap", sources.visualRecap);
    await assertSkillCurrent("visual-edit", sources.visualEdit);
    await assertSkillCurrent("remix", sources.remix);
    await assertSkillCurrent("turn-into-app", sources.turnIntoApp);
    await assertSkillCurrent(
      turnIntoAppPluginSkill,
      sources.turnIntoApp,
      path.join(repoRoot, turnIntoAppPluginSkill),
    );
    await assertGeneratedSkillCurrent("rewind", rewind);
  } else {
    await copySkill("an", sources.an);
    await copySkill("visual-plan", sources.visualPlan);
    await copySkill("visual-recap", sources.visualRecap);
    await copySkill("visual-edit", sources.visualEdit);
    await copySkill("remix", sources.remix);
    await copySkill("turn-into-app", sources.turnIntoApp);
    await copySkill(
      turnIntoAppPluginSkill,
      sources.turnIntoApp,
      path.join(repoRoot, turnIntoAppPluginSkill),
    );
    await copyGeneratedSkill("rewind", rewind);
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
