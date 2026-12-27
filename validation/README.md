# Shapes for describing data validation in RDF Link

SHACL shapes that check test manifests: their tests, and the validation report each test expects.

- [`shapes.trig`](shapes.trig): the shapes `https://shape.rdf.link/validation/`, version `https://shape.rdf.link/validation/0.1.0`.
- [Ontology](https://ontology.rdf.link/validation/validation.trig): the ontology they check, `https://ns.rdf.link/validation/`, version `https://ns.rdf.link/validation/0.1.0`.
- [`example`](example/) and [`test-manifest.trig`](test-manifest.trig): examples checked against these shapes, and the tests that check them, `https://test.rdf.link/validation/0.1.0`.


## Shapes

Each shape targets its class, and the subjects of every property whose domain is that class.


### `ManifestShape`

| Property | Constraint |
|---|---|
| `entries` | exactly one list, whose members conform to `TestShape` |


### `TestShape`

| Property | Constraint |
|---|---|
| `validation` | exactly one, conforming to `ValidationShape` |
| `result` | exactly one IRI or blank node |


### `ValidationShape`

| Property | Constraint |
|---|---|
| `dataGraph` | exactly one IRI |
| `shapesGraph` | exactly one IRI |
