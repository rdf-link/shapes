// SPDX-License-Identifier: CC-BY-4.0
// SPDX-FileCopyrightText: 2026 Matthieu Bosquet

// Prepares a release on its branch <name>/<version>, run by the Release
// workflow on every push to that branch:
// 1. <version> must be a semantic version, later than every release of <name>,
//    and not tagged yet.
// 2. Sets <name>/shapes.trig and <name>/example.trig to <version>: versionInfo,
//    owl:versionIRI, owl:imports, graph names and modified, plus priorVersion
//    and a compatibility link to the previous release, if any. A new major
//    version is incompatibleWith it, any other backwardCompatibleWith.
// 3. Copies both files to .version/<name>/shapes/<version>.trig and
//    example/<version>.trig, replacing any earlier copy: the version is not
//    released until the branch is merged.
//
// Usage, from the repository root: node .github/scripts/release.js [<name>/<version>]
// Defaults to the current branch.

const fs = require("fs");
const path = require("path");
const { NS, folders, iris, tagOf, snapshotOf, files, git, compare, releases, priorOf, currentBranch, releaseOf } = require("./shapes");

const die = message => { console.error(`FAIL ${message}`); process.exit(1); };

const branch = process.argv[2] ?? currentBranch();
const release = releaseOf(branch);
if (!release) die(`${branch} is not a release branch: name it <name>/<version>, for example ontology/1.1.0.`);
const { name, version } = release;
if (!folders().includes(name)) die(`${name}/shapes.trig does not exist.`);
if (git("tag", "--list", tagOf(name, version)).trim()) die(`${tagOf(name, version)} is already released.`);
const latest = releases(name).pop();
if (latest && compare(version, latest) <= 0) die(`${version} is not later than ${tagOf(name, latest)}.`);

const now = iris(name, version);
const prior = priorOf(name, version);
const today = new Date().toISOString().slice(0, 10);
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Replaces exactly one match of each pattern, or fails.
const edit = (file, replacements) => {
    let text = fs.readFileSync(file, "utf8");
    for (const [pattern, replacement] of replacements) {
        const matches = text.match(new RegExp(pattern.source, pattern.flags + "g"))?.length ?? 0;
        if (matches !== 1) die(`${file}: expected one match of ${pattern}, found ${matches}.`);
        text = text.replace(pattern, replacement);
    }
    return text;
};

const shapesFile = path.join(name, "shapes.trig"), exampleFile = path.join(name, "example.trig");
const base = esc(NS + name + "/");

let shapes = edit(shapesFile, [
    [new RegExp(`^<${base}shapes/[^>]*> \\{`, "m"), `<${now.shapes}> {`],
    [new RegExp(`owl:imports <${base}[^>]*>`), `owl:imports <${now.ontology}>`],
    [/owl:versionIRI <[^>]*>/, `owl:versionIRI <${now.shapes}>`],
    [/ontology:versionInfo "[^"]*"/, `ontology:versionInfo "${version}"`],
    [/ontology:modified "[^"]*"\^\^xsd:date/, `ontology:modified "${today}"^^xsd:date`],
]);
shapes = shapes.replace(/^[ \t]*ontology:(priorVersion|backwardCompatibleWith|incompatibleWith) <[^>]*> ;\n/gm, "");
if (prior) {
    const priorIRI = iris(name, prior).shapes;
    const compatibility = version.split(".")[0] === prior.split(".")[0] ? "backwardCompatibleWith" : "incompatibleWith";
    shapes = shapes.replace(/^([ \t]*)(ontology:versionInfo "[^"]*" ;\n)/m,
        (_, indent, line) => `${indent}${line}${indent}ontology:priorVersion <${priorIRI}> ;\n${indent}ontology:${compatibility} <${priorIRI}> ;\n`);
}
const example = edit(exampleFile, [
    [new RegExp(`^<${base}example/[^>]*> \\{`, "m"), `<${now.example}> {`],
]);

fs.writeFileSync(shapesFile, shapes);
fs.writeFileSync(exampleFile, example);
for (const { source, graph } of files(name, version)) {
    const snapshot = snapshotOf(graph);
    fs.mkdirSync(path.dirname(snapshot), { recursive: true });
    fs.copyFileSync(source, snapshot);
    console.log(`     ${source} -> ${snapshot}`);
}
console.log(`Prepared ${tagOf(name, version)}${prior ? `, after ${tagOf(name, prior)}` : ""}`);
