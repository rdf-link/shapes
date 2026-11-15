// SPDX-License-Identifier: CC-BY-4.0
// SPDX-FileCopyrightText: 2026 Matthieu Bosquet

// Shared by check.js and release.js. Run both from the repository root.

const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { Parser } = require("n3");

const OWL = "http://www.w3.org/2002/07/owl#";
const VERSIONINFO = "https://ns.rdf.link/ontology/versionInfo";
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
    shapes: `${NS}${name}/${version}-shapes`,
    example: `${NS}${name}/${version}-example`,
});

// The tag of a release, for example ontology/1.0.0.
const tagOf = (name, version) => `${name}/${version}`;

// .version/<name>/<version>-shapes.trig, mirroring the graph name.
const snapshotOf = graph => path.join(".version", graph.slice(NS.length) + ".trig");

// The two files released for a folder, with the graph each must hold.
const files = (name, version) => [
    { source: path.join(name, "shapes.trig"), graph: iris(name, version).shapes },
    { source: path.join(name, "example.trig"), graph: iris(name, version).example },
];

const git = (...args) => execFileSync("git", args, { encoding: "utf8" });

module.exports = { OWL, VERSIONINFO, NS, parse, folders, value, iris, tagOf, snapshotOf, files, git };
