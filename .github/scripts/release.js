// SPDX-License-Identifier: CC-BY-4.0
// SPDX-FileCopyrightText: 2026 Matthieu Bosquet

// Prepares a release, run by the Release workflow:
// 1. For every <name>/shapes.trig, the version is its versionInfo.
// 2. Every folder whose version has no snapshot yet has its shapes.trig and
//    example.trig copied to .version/<name>/<version>-shapes.trig and
//    .version/<name>/<version>-example.trig. Its tag <name>/<version> must
//    not exist yet. Folders already released are left alone: check.js then
//    makes sure they still match their snapshots.
// Writes the new tags, space-separated, to $GITHUB_OUTPUT as `tags`.
//
// Usage, from the repository root: node .github/scripts/release.js

const fs = require("fs");
const path = require("path");
const { VERSIONINFO, parse, folders, value, tagOf, snapshotOf, files, git } = require("./shapes");

const tags = [];
for (const name of folders()) {
    const version = value(parse(path.join(name, "shapes.trig")), VERSIONINFO);
    const tag = tagOf(name, version);
    const released = files(name, version).map(f => ({ ...f, snapshot: snapshotOf(f.graph) }));

    if (released.every(f => fs.existsSync(f.snapshot))) { console.log(`     ${tag} already released`); continue; }
    if (git("tag", "--list", tag).trim()) {
        console.error(`FAIL ${tag} is already tagged but not snapshotted.`);
        process.exit(1);
    }
    for (const { source, snapshot } of released) {
        if (fs.existsSync(snapshot)) { console.error(`FAIL ${snapshot} exists but ${tag} is incomplete.`); process.exit(1); }
        fs.mkdirSync(path.dirname(snapshot), { recursive: true });
        fs.copyFileSync(source, snapshot);
        console.log(`NEW  ${source} -> ${snapshot}`);
    }
    tags.push(tag);
}

if (!tags.length) {
    console.error("FAIL nothing to release: bump the version of a folder's shapes.");
    process.exit(1);
}
if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `tags=${tags.join(" ")}\n`);
console.log(`Release ${tags.join(", ")}`);
