# Shapes for defining ontologies in RDF Link

SHACL shapes that check the description of an [RDF Link ontology](https://ontology.rdf.link/ontology/): its title, creator, version, licence and languages.

- [`shapes.trig`](shapes.trig): the shapes graph `https://ns.rdf.link/ontology/1.0.0-shapes`.
- [`example.trig`](example.trig): a conforming ontology description, in the graph `https://ns.rdf.link/ontology/1.0.0-example`.

## `OntologyShape`

Targets `ontology:Ontology` and the subject of any property whose domain it is.

| Property | Constraint |
|---|---|
| `rdf:type` | includes `owl:Ontology` |
| `owl:imports` | IRIs |
| `owl:versionIRI` | exactly one IRI |
| `title`, `description` | at least one language-tagged string, at most one per language |
| `creator` | at least one, an IRI or blank node conforming to `OntologyCreatorShape` |
| `issued` | exactly one `xsd:date`, no later than `modified` |
| `modified` | exactly one `xsd:date` |
| `versionInfo` | exactly one semantic version, such as `1.0.0` |
| `license` | exactly `<https://creativecommons.org/licenses/by/4.0/>` |
| `language` | at least one IRI matching the [EU language authority](http://publications.europa.eu/resource/authority/language) pattern `…/language/<CODE>` |
| `preferredNamespacePrefix` | exactly one `xsd:string` usable as a Turtle prefix |
| `preferredNamespaceUri` | exactly one `xsd:anyURI` ending in `/` or `#` |
| `priorVersion` | at most one IRI. If present, the ontology also needs `backwardCompatibleWith` or `incompatibleWith` |
| `backwardCompatibleWith` | IRIs, never also `incompatibleWith` |
| `incompatibleWith` | IRIs |
| `rdfs:seeAlso` | at least one IRI |


## `OntologyCreatorShape`

Targets `ontology:OntologyCreator` and the subject of `creatorName`.

| Property | Constraint |
|---|---|
| `creatorName` | exactly one non-empty `xsd:string` |
