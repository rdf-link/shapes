# RDF Link Shapes

[![npm version](https://img.shields.io/npm/v/@rdf-link/shapes)](https://www.npmjs.com/package/@rdf-link/shapes)
[![CI](https://github.com/rdf-link/shapes/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/rdf-link/shapes/actions/workflows/ci.yml?query=branch%3Amain)
[![CC BY 4.0 license](https://img.shields.io/npm/l/@rdf-link/shapes)](https://github.com/rdf-link/shapes/blob/main/LICENSE)

[SHACL](https://www.w3.org/TR/shacl/) shapes, examples and tests for the [RDF Link ontologies](https://ontology.rdf.link/). The shapes for an ontology `https://ns.rdf.link/<name>/` form an ontology of their own, `https://shape.rdf.link/<name>/`, documented at `https://shapes.rdf.link/<name>/`.

| | Base URL | Repository | Documentation |
|---|---|---|---|
| Ontologies | `https://ns.rdf.link/` | [rdf-link/ontology](https://github.com/rdf-link/ontology) | `https://ontology.rdf.link/` |
| Shapes | `https://shape.rdf.link/` | [rdf-link/shapes](https://github.com/rdf-link/shapes) | `https://shapes.rdf.link/` |

Examples are named in `https://example.rdf.link/`, and test manifests in `https://test.rdf.link/`.


## Shapes

Only ontologies that define classes and properties have shapes.

| Folder | Shapes graph | Validates | Shapes | Examples | Tests |
|---|---|---|---|---|---|
| [`file/`](file/README.md) | `https://shape.rdf.link/file/0.1.0` | [`https://ns.rdf.link/file/`](https://ontology.rdf.link/file/file.trig) | [`shapes.trig`](file/shapes.trig) | [`example/`](file/example/) | [`test-manifest.trig`](file/test-manifest.trig) |
| [`ontology/`](ontology/README.md) | `https://shape.rdf.link/ontology/0.1.0` | [`https://ns.rdf.link/ontology/`](https://ontology.rdf.link/ontology/) | [`shapes.trig`](ontology/shapes.trig) | [`example/`](ontology/example/) | [`test-manifest.trig`](ontology/test-manifest.trig) |
| [`page/`](page/README.md) | `https://shape.rdf.link/page/0.1.0` | [`https://ns.rdf.link/page/`](https://ontology.rdf.link/page/page.trig) | [`shapes.trig`](page/shapes.trig) | [`example/`](page/example/) | [`test-manifest.trig`](page/test-manifest.trig) |
| [`resource/`](resource/README.md) | `https://shape.rdf.link/resource/0.1.0` | [`https://ns.rdf.link/resource/`](https://ontology.rdf.link/resource/resource.trig) | [`shapes.trig`](resource/shapes.trig) | [`example/`](resource/example/) | [`test-manifest.trig`](resource/test-manifest.trig) |
| [`site/`](site/README.md) | `https://shape.rdf.link/site/0.1.0` | [`https://ns.rdf.link/site/`](https://ontology.rdf.link/site/site.trig) | [`shapes.trig`](site/shapes.trig) | [`example/`](site/example/) | [`test-manifest.trig`](site/test-manifest.trig) |
| [`validation/`](validation/README.md) | `https://shape.rdf.link/validation/0.1.0` | [`https://ns.rdf.link/validation/`](https://ontology.rdf.link/validation/validation.trig) | [`shapes.trig`](validation/shapes.trig) | [`example/`](validation/example/) | [`test-manifest.trig`](validation/test-manifest.trig) |


## Use

The npm package `@rdf-link/shapes` has the shapes of each ontology, by its name, as TriG files:

```js
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { Parser } from 'n3'

const file = fileURLToPath(import.meta.resolve('@rdf-link/shapes/page'))
const quads = new Parser().parse(readFileSync(file, 'utf8'))
```

The quads are in a named graph. A validator that reads the default graph needs them there. Examples and tests are only in this repository.


## File layout

Each folder mirrors an ontology folder in [rdf-link/ontology](https://github.com/rdf-link/ontology) and holds these TriG files:

- `shapes.trig`: the shapes, in a named graph `https://shape.rdf.link/<name>/<version>`, which is also their version IRI. Shapes are named in the namespace `https://shape.rdf.link/<name>/`, bound to `:`. The ontology's namespace is bound to its preferred prefix.
- `example/<example-id>.trig`: [examples](#examples), each in a named graph `https://example.rdf.link/<name>-examples/<example-id>/<version>`.
- `test-manifest.trig`: the [tests](#tests), in a named graph `https://test.rdf.link/<name>/<version>`.

Each file follows the layout of an ontology: an SPDX header, a `## Namespaces` section, then a `## Graph` section holding the named graph, indented by four spaces. Inside the shapes graph come these sections:

1. `## Ontology`: the header, described with the RDF Link ontology terms, so the shapes graph conforms to its own shapes.
1. `## Shapes`: one `sh:NodeShape` per class, named `<Class>Shape`, alphabetical.

Each node shape:

- targets its class, and the subjects of every property whose domain is that class, since the data may not state the class;
- has an `rdfs:label` and `rdfs:comment` in English, French, Spanish and Portuguese;
- has one property shape per property, each with an `sh:name` in the same four languages.

A class with no property of its own has no shape of its own: the shape of its superclass targets it too, as `PageShape` does `page:Article`. A subclass is always targeted by name, since the data may not come with the ontology that says it is one.

A standard class can have a shape too, named the same way: `ClassShape` checks every `owl:Class`. Never target `rdfs:Class` or `rdf:Property`, since RDFS inference gives those types to every standard term the ontology specialises.

### Examples

`<name>/example/<example-id>.trig` holds one example, named for what it shows, such as `recipe` or `menu-missing-title`. Its graph first names the shapes it is checked against, then describes an ontology in the same sections as any ontology file:

```trig
## Graph
<https://example.rdf.link/ontology-examples/recipe/0.1.0> {
    <https://example.rdf.link/ontology-examples/recipe/0.1.0>
        sh:shapesGraph <https://shape.rdf.link/ontology/0.1.0> .

    ## Ontology
    ...
}
```

An example that fails its shapes says so in its graph heading, naming the shape and the reason: `## Graph: fails PropertyShape, as its property has no range`. The ontology links its conforming examples with `:example`.


### Tests

`<name>/test-manifest.trig` holds a test manifest, described with the [validation ontology](https://ontology.rdf.link/validation/validation.trig), whose namespace `https://ns.rdf.link/validation/` it binds to `:`. Inside the graph come `## Manifest`, a `:Manifest` listing every test in `:entries`, then the tests, grouped by what they check: `## Ontologies`, `## Shapes` and `## Examples`.

Each test has an `rdfs:label`, a `:validation` naming its `:dataGraph` and `:shapesGraph`, and the `sh:ValidationReport` it expects as `:result`. Data and shapes graphs are named by their version IRIs, the graph names in the files of this repository and of rdf-link/ontology. Add a test, and a failing example, with every new constraint. The ontology links its test manifest with `:testManifest`.

The tests validate the ontology, its shapes and every example against the shapes.


## Versioning

Shapes, examples and tests share their ontology's version. For version `<version>` of `https://ns.rdf.link/<name>/`:

- `owl:versionInfo` is `"<version>"`, the ontology's `owl:versionInfo`;
- `owl:imports` is the ontology's version IRI, `https://ns.rdf.link/<name>/<version>`;
- the version IRI and graph name are `https://shape.rdf.link/<name>/<version>`;
- the examples' graph names are `https://example.rdf.link/<name>-examples/<example-id>/<version>`;
- the test manifest's graph name is `https://test.rdf.link/<name>/<version>`.

Bumping an ontology's version therefore means bumping its shapes, examples and tests to the same version, even when they don't change. The ontology's new version has to be on the `main` branch of rdf-link/ontology first, as the tests read it from there.


## Automated checks

[`parse.mjs`](.github/scripts/parse.mjs) and [`validate.mjs`](.github/scripts/validate.mjs) run on every push and pull request ([`ci.yml`](.github/workflows/ci.yml)). To run them locally, with a copy of rdf-link/ontology next to this repository:

```sh
npm install
npm test
```

`parse.mjs` checks that every RDF file Git tracks parses.

`validate.mjs` runs every test manifest that an ontology links with `testManifest`, with [`shacl-engine`](https://github.com/rdf-ext/shacl-engine). It also runs in the CI of rdf-link/ontology.

Each script exits with status 1 if a check fails.

Publishing a GitHub release runs the same checks, then publishes the package to npm and GitHub Packages ([`cd.yml`](.github/workflows/cd.yml)). Set the `version` in `package.json` first.


## Licence

[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [`LICENSE`](LICENSE).
