// SPDX-License-Identifier: CC-BY-4.0
// SPDX-FileCopyrightText: 2026 Matthieu Bosquet

// Repository check, run in CI on every push and pull request, and before
// every release:
// 1. Every RDF file is TriG and parses.
// 2. For every <name>/ folder, at version <version> of its shapes:
//    - shapes.trig is a single graph named by its version IRI,
//      https://ns.rdf.link/<name>/<version>-shapes, and imports the
//      ontology's version IRI https://ns.rdf.link/<name>/<version>;
//    - after a first release, shapes.trig links to the previous release with
//      priorVersion and backwardCompatibleWith or incompatibleWith;
//    - example.trig is a single graph named https://ns.rdf.link/<name>/<version>-example;
//    - the example data and the shapes' own header conform to the shapes;
//    - if the version has snapshots, both files match them.
// 3. On a release branch <name>/<version>: <name> is at <version>, which is
//    not tagged yet and has its snapshots.
// 4. Every release tag's snapshots are unchanged in the working tree.
//    Needs the full git history and tags.
//
// Usage, from the repository root: node .github/scripts/check.js

const fs = require("fs");
const path = require("path");
const rdf = require("@zazuko/env-node").default;
const SHACLValidator = require("rdf-validate-shacl").default;
const { OWL, LINK, VERSIONINFO, parse, folders, value, iris, tagOf, snapshotOf, files, git, priorOf, currentBranch, releaseOf } = require("./shapes");

let failures = 0;
const fail = (file, message) => { failures++; console.error(`FAIL ${file}: ${message}`); };
const ok = message => console.log(`OK   ${message}`);

(async () => {

// 1. Every RDF file is TriG and parses.

console.log("## Parse");

// Every RDF file in the repository, skipping .git and node_modules.
const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(d => {
    const file = path.join(dir, d.name);
    if (d.isDirectory()) return d.name === ".git" || d.name === "node_modules" ? [] : walk(file);
    return [".trig", ".ttl", ".nt", ".nq", ".n3", ".rdf", ".jsonld"].includes(path.extname(d.name))
        ? [path.relative(".", file)] : [];
});

for (const file of walk(".").sort()) {
    if (path.extname(file) !== ".trig") { fail(file, "not TriG: every RDF file is a .trig file"); continue; }
    try { ok(`${file} (${parse(file).length} quads)`); }
    catch (e) { fail(file, e.message); }
}


// 2. Every folder's shapes and example data.

console.log("\n## Shapes");

// Names each blank node by its outgoing triples, recursively, so the same data
// parsed from two files compares equal. Turtle and TriG blank nodes, including
// nested ones such as RDF lists, form trees, so the recursion ends.
const statements = quads => {
    const out = {};
    for (const q of quads) if (q.subject.termType === "BlankNode") (out[q.subject.value] ??= []).push(q);
    const names = {};
    const name = t => t.termType === "Literal"
        ? JSON.stringify(t.value) + (t.language ? "@" + t.language : "^^" + t.datatype.value)
        : t.termType === "BlankNode"
            ? names[t.value] ??= "[" + (out[t.value] ?? []).map(q => `<${q.predicate.value}> ${name(q.object)}`).sort().join("; ") + "]"
        : t.termType === "DefaultGraph" ? "(default)" : "<" + t.value + ">";
    return new Set(quads.map(q => [name(q.subject), name(q.predicate), name(q.object), name(q.graph)].join(" ")));
};

// The quads of a file, moved to the default graph, as a dataset.
const dataset = quads => rdf.dataset(quads.map(q => rdf.quad(q.subject, q.predicate, q.object)));

for (const name of folders()) {
    let shapes, example;
    try { shapes = parse(path.join(name, "shapes.trig")); example = parse(path.join(name, "example.trig")); }
    catch { if (!fs.existsSync(path.join(name, "example.trig"))) fail(name, "no example.trig"); continue; }

    const version = value(shapes, VERSIONINFO);
    const expected = iris(name, version);
    const source = path.join(name, "shapes.trig");
    let bad = false;

    const versionIRI = value(shapes, OWL + "versionIRI");
    if (versionIRI !== expected.shapes) { bad = true; fail(source, `version IRI is ${versionIRI}, expected ${expected.shapes}`); }
    if (!shapes.some(q => q.predicate.value === OWL + "imports" && q.object.value === expected.ontology)) {
        bad = true; fail(source, `does not import ${expected.ontology}, the ontology at the same version`);
    }

    const prior = priorOf(name, version);
    const links = p => shapes.filter(q => q.predicate.value === LINK + p).map(q => q.object.value);
    const priorIRI = prior && iris(name, prior).shapes;
    const want = prior ? [priorIRI] : [];
    const got = { priorVersion: links("priorVersion"), compatibility: [...links("backwardCompatibleWith"), ...links("incompatibleWith")] };
    for (const [p, values] of Object.entries(got)) if (values.join() !== want.join()) {
        bad = true;
        fail(source, `${p} is ${values.join(", ") || "missing"}, expected ${want.join() || "none before the first release"}`);
    }

    const released = files(name, version);
    for (const [{ source, graph }, quads] of released.map((f, i) => [f, [shapes, example][i]])) {
        const graphs = new Set(quads.map(q => q.graph.value));
        if (graphs.size !== 1 || !graphs.has(graph)) {
            bad = true; fail(source, `graphs are ${[...graphs].map(g => g || "(default)").join(", ")}, expected only ${graph}`);
        }
    }

    const validator = new SHACLValidator(dataset(shapes), { factory: rdf, importGraph: async () => rdf.dataset() });
    for (const [label, quads] of [[path.join(name, "example.trig"), example], [source + " header", shapes]]) {
        const report = await validator.validate(dataset(quads));
        for (const r of report.results) {
            bad = true;
            fail(label, `${r.focusNode?.value} ${r.path?.value ?? ""} ${r.sourceConstraintComponent.value.split("#")[1]}`);
        }
        if (report.conforms) ok(`${label} conforms to ${source}`);
    }

    for (const [{ source, graph }, quads] of released.map((f, i) => [f, [shapes, example][i]])) {
        const snapshot = snapshotOf(graph);
        if (!fs.existsSync(snapshot)) { if (!bad) ok(`${source} is ${graph}, not yet released`); continue; }
        let snapshotQuads;
        try { snapshotQuads = parse(snapshot); } catch { continue; } // Reported above.
        const a = statements(quads), b = statements(snapshotQuads);
        const missing = [...a].filter(s => !b.has(s)), extra = [...b].filter(s => !a.has(s));
        for (const s of missing) fail(snapshot, `missing ${s}`);
        for (const s of extra) fail(snapshot, `extra ${s}`);
        if (missing.length || extra.length)
            console.error(`     ${source} differs from ${snapshot}: once released, a version never changes. Push to its release branch, or bump its version.`);
        else if (!bad) ok(`${source} = snapshot ${snapshot} (${a.size} quads)`);
    }
}


// 3. A release branch prepares its version.

const branch = currentBranch();
const release = releaseOf(branch);
if (release) {
    console.log(`\n## Release branch ${branch}`);
    const { name, version } = release;
    const tag = tagOf(name, version);
    const source = path.join(name, "shapes.trig");
    if (!folders().includes(name)) fail(branch, `${source} does not exist`);
    else if (git("tag", "--list", tag).trim()) fail(branch, `${tag} is already released`);
    else if (value(parse(source), VERSIONINFO) !== version) fail(source, `versionInfo is not ${version}: let the Release workflow prepare it`);
    else {
        const missing = files(name, version).map(f => snapshotOf(f.graph)).filter(s => !fs.existsSync(s));
        for (const s of missing) fail(s, "missing: let the Release workflow prepare it");
        if (!missing.length) ok(`${tag} is prepared`);
    }
}


// 4. Every release tag's snapshots are unchanged.

console.log("\n## Releases");

if (git("rev-parse", "--is-shallow-repository").trim() === "true")
    fail(".version", "shallow clone: fetch the full history and tags to check releases");

const tags = git("tag", "--list").split("\n").filter(Boolean);
for (const tag of tags) {
    const [name, version] = tag.split("/");
    const snapshot = snapshotOf(iris(name, version).shapes);
    try { git("cat-file", "-e", `refs/tags/${tag}:${snapshot}`); }
    catch { fail(tag, `tag has no snapshot ${snapshot}`); continue; }

    // Renames count as a deletion plus an addition.
    const changed = git("diff", `refs/tags/${tag}`, "--no-renames", "--diff-filter=MDT", "--name-only", "--", ".version")
        .split("\n").filter(Boolean);
    for (const file of changed) fail(file, `released in ${tag}, since modified or deleted`);
    if (!changed.length) ok(`${tag} unchanged`);
}
if (!tags.length) ok("no releases yet");

process.exit(failures ? 1 : 0);

})();
