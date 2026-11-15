# RDF Link Shapes

[SHACL](https://www.w3.org/TR/shacl/) shapes and example data for the [RDF Link ontologies](https://ontology.rdf.link/). The shapes for an ontology `https://ns.rdf.link/<name>/` form an ontology of their own, `https://ns.rdf.link/<name>/shapes`, documented at `https://shapes.rdf.link/<name>/`.

## Shapes

Only ontologies that define classes and properties have shapes.

| Folder | Shapes graph | Validates | Shapes | Example |
|---|---|---|---|---|
| [`ontology/`](ontology/README.md) | `https://ns.rdf.link/ontology/1.0.0-shapes` | [`https://ns.rdf.link/ontology/`](https://ontology.rdf.link/ontology/) | [`shapes.trig`](ontology/shapes.trig) | [`example.trig`](ontology/example.trig) |


## File layout

Each folder mirrors an ontology folder in [rdf-link/ontology](https://github.com/rdf-link/ontology) and holds two TriG files:

- `shapes.trig`: the shapes, in a named graph `https://ns.rdf.link/<name>/<version>-shapes`, which is also their version IRI. Shapes are named in the namespace `https://ns.rdf.link/<name>/shapes#`.
- `example.trig`: data that conforms to the shapes, in a named graph `https://ns.rdf.link/<name>/<version>-example`.

Each file follows the layout of an ontology's `ontology.trig`: an SPDX header, a `## Namespaces` section, then a `## Graph` section holding the named graph, indented by four spaces. Inside the shapes graph come these sections:

1. `## Ontology`: the header, described with the RDF Link ontology terms, so the shapes graph conforms to its own shapes.
2. `## Shapes`: one `sh:NodeShape` per class, named `<Class>Shape`, alphabetical.

Each node shape:

- targets its class, and the subjects of every property whose domain is that class, since the data may not state the class;
- has an `rdfs:label` and `rdfs:comment` in English, French, Spanish and Portuguese;
- has one property shape per property, each with an `sh:name` in the same four languages.


## Versioning

The shapes for an ontology share its version. For version `<version>` of `https://ns.rdf.link/<name>/`:

- `versionInfo` is `"<version>"`, the ontology's `versionInfo`;
- `owl:imports` is the ontology's version IRI, `https://ns.rdf.link/<name>/<version>`;
- the version IRI and graph name are `https://ns.rdf.link/<name>/<version>-shapes`;
- the example data's graph name is `https://ns.rdf.link/<name>/<version>-example`.

Releasing a new version of an ontology therefore means releasing its shapes and example data at the same version, even when they don't change.

### Releases

A release is a version of one folder's shapes and example data. It is tagged `<name>/<version>`, for example `ontology/1.0.0`.

To release:

1. Bump `versionInfo`, `owl:versionIRI`, `owl:imports`, both graph names and `modified` to the ontology's new version.
2. Merge to `main` with the [automated checks](#automated-checks) passing.
3. Run the **Release** workflow ([`.github/workflows/release.yml`](.github/workflows/release.yml)) from the Actions tab.

The workflow copies every folder whose version has no snapshot yet to `.version/`, where the path mirrors the graph name:

| Graph name | Snapshot |
|---|---|
| `https://ns.rdf.link/<name>/<version>-shapes` | `.version/<name>/<version>-shapes.trig` |
| `https://ns.rdf.link/<name>/<version>-example` | `.version/<name>/<version>-example.trig` |

Then it commits the snapshots to `main`, tags that commit `<name>/<version>` for each new version and publishes a GitHub release per tag. It refuses a version that is already tagged, and fails if there is nothing new to release.

Never write or edit `.version/` by hand. Once a version is released, its files must keep matching their snapshots, so any later edit needs a new version.

### Automated checks

[`check.js`](.github/scripts/check.js) runs in CI on every push and pull request ([`.github/workflows/check.yml`](.github/workflows/check.yml)), and before every release. To run it locally:

```sh
npm install --no-save n3@2 rdf-validate-shacl@0.6 @zazuko/env-node@3
node .github/scripts/check.js
```

It checks that:

1. **Every RDF file is TriG and parses.**
2. **Every folder is its current version.** For every `<name>/`:
   - `shapes.trig` holds a single graph named by its version IRI, which matches `<name>` and `versionInfo`;
   - `shapes.trig` imports the ontology at the same version;
   - `example.trig` holds a single graph named `https://ns.rdf.link/<name>/<version>-example`;
   - the example data and the shapes' own header conform to the shapes;
   - if the version is already released, both files hold exactly their snapshots' quads.
3. **Releases are never edited.** For every tag, no file in `.version/` at that tag has since been modified, deleted or renamed. This reads the tags, so CI checks out with `fetch-depth: 0`.

It prints any differences and exits with status 1 if a check fails.


## Licence

[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [`LICENSE`](LICENSE).
