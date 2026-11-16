// SPDX-License-Identifier: CC-BY-4.0
// SPDX-FileCopyrightText: 2026 Matthieu Bosquet

// Publishes merged releases, run by the Publish workflow on every push to main.
// For every <name>/ whose current version has its snapshots in .version/ but
// no tag yet: tags HEAD <name>/<version>, pushes the tag and creates the
// GitHub release, with notes since the previous release of <name>.
// Does nothing when there is nothing new.
//
// Usage, from the repository root, with GH_TOKEN set: node .github/scripts/publish.js

const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { VERSIONINFO, parse, folders, value, tagOf, snapshotOf, files, git, priorOf } = require("./shapes");

let published = 0;
for (const name of folders()) {
    const version = value(parse(path.join(name, "shapes.trig")), VERSIONINFO);
    const tag = tagOf(name, version);
    if (git("tag", "--list", tag).trim()) continue;
    if (!files(name, version).every(f => fs.existsSync(snapshotOf(f.graph)))) continue;

    const prior = priorOf(name, version);
    git("tag", "-a", tag, "-m", `Release ${tag}`);
    git("push", "origin", `refs/tags/${tag}`);
    execFileSync("gh", ["release", "create", tag, "--verify-tag", "--title", tag, "--generate-notes",
        ...(prior ? ["--notes-start-tag", tagOf(name, prior)] : [])], { stdio: "inherit" });
    console.log(`Published ${tag}`);
    published++;
}
if (!published) console.log("Nothing to publish");
