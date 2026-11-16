// SPDX-License-Identifier: CC-BY-4.0
// SPDX-FileCopyrightText: 2026 Matthieu Bosquet

// Shared by check.js, release.js and publish.js. Run them from the repository root.

const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { Parser } = require("n3");

const OWL = "http://www.w3.org/2002/07/owl#";
const LINK = "https://ns.rdf.link/ontology/";
const VERSIONINFO = LINK + "versionInfo";
const NS = "https://ns.rdf.link/";

const parsed = {};
const parse = file => parsed[file] ??=
    new Parser({ format: "TriG" }).parse(fs.readFileSync(file, "utf8"));

// Every top-level folder <name>/ holding a shapes.trig.
const folders = () => fs.readdirSync(".", { withFileTypes: true })
    .filter(d => d.isDirectory() && !d.name.startsWith(".") && d.name !== "node_modules")
    .map(d => d.name)
    .filter(name => fs.existsSync(path.join(name, "shapes.trig")))
    .sort();

const value = (quads, predicate) => quads.find(q => q.predicate.value === predicate)?.object.value;

// The IRIs of version <version> of the ontology <name>, its shapes and example data.
const iris = (name, version) => ({
    ontology: `${NS}${name}/${version}`,
    shapes: `${NS}${name}/shapes/${version}`,
    example: `${NS}${name}/example/${version}`,
});

// The tag, and release branch, of a version: <name>/<version>, for example ontology/1.0.0.
const tagOf = (name, version) => `${name}/${version}`;

// .version/<name>/shapes/<version>.trig, mirroring the graph name.
const snapshotOf = graph => path.join(".version", graph.slice(NS.length) + ".trig");

// The two files released for a folder, with the graph each must hold.
const files = (name, version) => [
    { source: path.join(name, "shapes.trig"), graph: iris(name, version).shapes },
    { source: path.join(name, "example.trig"), graph: iris(name, version).example },
];

const git = (...args) => execFileSync("git", args, { encoding: "utf8" });

const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const compare = (a, b) => {
    const x = a.split(".").map(Number), y = b.split(".").map(Number);
    return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
};

// The released versions of <name>, from its tags, oldest first.
const releases = name => git("tag", "--list", `${name}/*`).split("\n").filter(Boolean)
    .map(tag => tag.slice(name.length + 1)).filter(v => SEMVER.test(v)).sort(compare);

// The latest release of <name> before <version>, or undefined.
const priorOf = (name, version) => releases(name).filter(v => compare(v, version) < 0).pop();

// The branch being checked: the pull request's head, the pushed branch, or the local one.
const currentBranch = () => process.env.GITHUB_HEAD_REF || process.env.GITHUB_REF_NAME
    || git("branch", "--show-current").trim();

// The release a branch prepares, { name, version }, or null if it is not a release branch.
const releaseOf = branch => {
    const m = /^([^/]+)\/([^/]+)$/.exec(branch ?? "");
    return m && SEMVER.test(m[2]) ? { name: m[1], version: m[2] } : null;
};

module.exports = {
    OWL, LINK, VERSIONINFO, NS, parse, folders, value, iris, tagOf, snapshotOf, files, git,
    SEMVER, compare, releases, priorOf, currentBranch, releaseOf,
};
