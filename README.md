# RDF Link Shapes

[SHACL](https://www.w3.org/TR/shacl/) shapes and example data for the [RDF Link ontologies](https://ontology.rdf.link/). The shapes for an ontology `https://ns.rdf.link/<name>/` form an ontology of their own, `https://ns.rdf.link/<name>/shapes`, documented at `https://shapes.rdf.link/<name>/`.

## Shapes

Only ontologies that define classes and properties have shapes.

| Folder | Shapes graph | Validates | Shapes | Example |
|---|---|---|---|---|
| [`ontology/`](ontology/README.md) | `https://ns.rdf.link/ontology/shapes/1.0.0` | [`https://ns.rdf.link/ontology/`](https://ontology.rdf.link/ontology/) | [`shapes.trig`](ontology/shapes.trig) | [`example.trig`](ontology/example.trig) |


## File layout

Each folder mirrors an ontology folder in [rdf-link/ontology](https://github.com/rdf-link/ontology) and holds two TriG files:

- `shapes.trig`: the shapes, in a named graph `https://ns.rdf.link/<name>/shapes/<version>`, which is also their version IRI. Shapes are named in the namespace `https://ns.rdf.link/<name>/shapes/`.
- `example.trig`: data that conforms to the shapes, in a named graph `https://ns.rdf.link/<name>/example/<version>`.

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
- the version IRI and graph name are `https://ns.rdf.link/<name>/shapes/<version>`;
- the example data's graph name is `https://ns.rdf.link/<name>/example/<version>`.

Releasing a new version of an ontology therefore means releasing its shapes and example data at the same version, even when they don't change.

### Releases

A release is a version of one folder's shapes and example data, tagged `<name>/<version>`, for example `ontology/1.1.0`. It goes through a pull request:

1. **Branch.** Create a branch named after the release, `<name>/<version>`, from `main`, make any changes to `<name>/shapes.trig` and `<name>/example.trig`, and push it.
2. **Prepare.** On every push to the branch, the **Release** workflow ([`release.yml`](.github/workflows/release.yml)) runs [`release.js`](.github/scripts/release.js), commits the result to the branch and opens a pull request to `main` if there is none. It:
   - refuses a version that is already tagged, or not later than the latest release of `<name>`;
   - sets `versionInfo`, `owl:versionIRI`, `owl:imports`, both graph names and `modified` to the version;
   - from the second release, sets `priorVersion` and a compatibility link to the previous release: `incompatibleWith` for a new major version, `backwardCompatibleWith` otherwise;
   - copies both files to `.version/`, replacing any earlier copy from the same branch.
3. **Check.** The pull request can be merged once the [automated checks](#automated-checks) pass. Commits made by a workflow don't trigger other workflows, so Release runs the checks on its own commit and reports them as the `check` status.
4. **Publish.** Merging to `main` triggers the **Publish** workflow ([`publish.yml`](.github/workflows/publish.yml)). For every version merged with its snapshots but not tagged yet, it tags the merge commit `<name>/<version>` and creates the GitHub release, with notes since the previous release of `<name>`.

Snapshot paths mirror graph names:

| Graph name | Snapshot |
|---|---|
| `https://ns.rdf.link/<name>/shapes/<version>` | `.version/<name>/shapes/<version>.trig` |
| `https://ns.rdf.link/<name>/example/<version>` | `.version/<name>/example/<version>.trig` |

Never write or edit `.version/` by hand. Once a version is tagged, its files must keep matching their snapshots, so any later edit needs a new release.

For this to work, the repository needs:

- **Workflow permissions** set to read and write, with **Allow GitHub Actions to create and approve pull requests** on (Settings → Actions → General);
- a **branch protection rule** on `main` requiring pull requests and the `check` status.


### Automated checks

[`check.js`](.github/scripts/check.js) runs on every push and pull request ([`check.yml`](.github/workflows/check.yml)), on every prepared release, and before publishing. To run it locally:

```sh
npm install --no-save n3@2 rdf-validate-shacl@0.6 @zazuko/env-node@3
node .github/scripts/check.js
```

It checks that:

1. **Every RDF file is TriG and parses.**
2. **Every folder is its current version.** For every `<name>/`:
   - `shapes.trig` holds a single graph named by its version IRI, which matches `<name>` and `versionInfo`;
   - `shapes.trig` imports the ontology at the same version;
   - after a first release, `shapes.trig` links to the previous release with `priorVersion` and a compatibility link;
   - `example.trig` holds a single graph named `https://ns.rdf.link/<name>/example/<version>`;
   - the example data and the shapes' own header conform to the shapes;
   - if the version has snapshots, both files hold exactly their quads.
3. **A release branch is prepared.** On `<name>/<version>`, `<name>` is at `<version>`, which is not tagged yet and has its snapshots.
4. **Releases are never edited.** For every tag, no file in `.version/` at that tag has since been modified, deleted or renamed. This reads the tags, so CI checks out with `fetch-depth: 0`.

It prints any differences and exits with status 1 if a check fails.


## Licence

[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [`LICENSE`](LICENSE).
