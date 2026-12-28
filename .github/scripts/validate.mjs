// SPDX-License-Identifier: CC-BY-4.0
// SPDX-FileCopyrightText: 2026 Matthieu Bosquet

// Runs the test manifests of the RDF Link ontologies, with @rdf-link/shacl-test.
//
// Reads every RDF file in this repository and in the folders given, finds the ontologies in
// them, and runs the test manifests in the named graphs that they link with o:testManifest.
// Other manifests, such as the examples of the validation ontology, are not run.
//
// Usage, from the repository root, with a copy of rdf-link/ontology next to it:
// node .github/scripts/validate.mjs ../ontology

import { existsSync, readFileSync } from "node:fs";
import { join, sep } from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { DataFactory, Parser, Store } from "n3";
import { OntologyDataset } from "@rdf-link/object/ontology";

// The formats that shacl-test reads
const extensions = [".ttl", ".trig", ".nt", ".nq"];
const isSnapshot = file => file.split(sep).includes(".version");

// Released versions come last, as they are only for the graphs that no current file has
const found = [".", ...process.argv.slice(2)]
    .flatMap(folder => execFileSync("git", ["-C", folder, "ls-files", "--cached", "--others", "--exclude-standard"], { encoding: "utf8" })
        .split("\n").map(file => join(folder, file)))
    .filter(file => extensions.some(extension => file.endsWith(extension)) && existsSync(file))
    .sort((a, b) => Number(isSnapshot(a)) - Number(isSnapshot(b)));

// Named graphs by IRI, each as a dataset of triples
const graphs = new Map();
const files = [];
for (const file of found) {
    const quads = new Parser().parse(readFileSync(file, "utf8"));
    if (isSnapshot(file) && quads.some(({ graph }) => graphs.has(graph.value))) continue;
    files.push(file);
    for (const { subject, predicate, object, graph } of quads) {
        if (graph.termType !== "NamedNode") continue;
        if (!graphs.has(graph.value)) graphs.set(graph.value, new Store());
        graphs.get(graph.value).add(DataFactory.quad(subject, predicate, object));
    }
}

// The test manifests of the ontologies, each read from the named graph of its version
const manifests = new Set([...graphs.values()]
    .flatMap(graph => [...new OntologyDataset(graph, DataFactory).ontologies])
    .flatMap(ontology => [...ontology.testManifests]));

if (manifests.size === 0) {
    console.error("No ontology links a test manifest");
    process.exit(1);
}

// The command line of shacl-test, next to the module that the package exports
const cli = fileURLToPath(new URL("cli.js", import.meta.resolve("@rdf-link/shacl-test")));
const { status } = spawnSync(
    process.execPath,
    [cli, ...files, ...[...manifests].flatMap(manifest => ["--manifest", manifest])],
    { stdio: "inherit" },
);
process.exit(status ?? 1);
