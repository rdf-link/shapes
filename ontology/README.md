# Shapes for defining ontologies in RDF Link

SHACL shapes that check an RDF Link ontology: its description, its classes and properties, and its shapes.

- [`shapes.trig`](shapes.trig): the shapes `https://shape.rdf.link/ontology/`, version `https://shape.rdf.link/ontology/0.1.0`.
- [Ontology](https://ontology.rdf.link/ontology/): the ontology they check, `https://ns.rdf.link/ontology/`, version `https://ns.rdf.link/ontology/0.1.0`.
- [`example`](example/) and [`test-manifest.trig`](test-manifest.trig): examples checked against these shapes, and the tests that check them, `https://test.rdf.link/ontology/0.1.0`.


## Shapes

SHACL shapes that check an RDF Link ontology: its description, its classes and properties, and its shapes. The root ontology, the `ontology` and `validation` ontologies, and the shapes in this repository conform to them, as the tests check.

Text in all four languages means exactly one language-tagged string in each of `en`, `fr`, `es` and `pt`.


### `ClassShape`

Targets `owl:Class`.

| Property | Constraint |
|---|---|
| `rdfs:subClassOf` | at least one IRI |
| `rdfs:isDefinedBy` | exactly one IRI |
| `rdfs:label`, `rdfs:comment` | text in all four languages |
| `owl:deprecated` | at most one `xsd:boolean` |


### `DeclaredLanguageTextShape`

Targets the subject of `language`.

A [SHACL-SPARQL](https://www.w3.org/TR/shacl/#sparql-constraints) constraint, so it needs a validator that supports SHACL-SPARQL, such as [`shacl-engine`](https://github.com/rdf-ext/shacl-engine) with its SPARQL plugin. Validators that only support SHACL Core skip it.

| Property | Constraint |
|---|---|
| `title`, `description` | at least one string in each declared `language`, tagged with its ISO 639-1 code or a subtag of it, such as `pt` or `pt-BR` |

The constraint maps each of these [EU language authority](http://publications.europa.eu/resource/authority/language) entries, such as `<http://publications.europa.eu/resource/authority/language/POR>`, to its tag, such as `pt`, taken from the entry's ISO 639-1 notation:

- the 24 official EU languages: Bulgarian, Croatian, Czech, Danish, Dutch, English, Estonian, Finnish, French, German, Greek, Hungarian, Irish, Italian, Latvian, Lithuanian, Maltese, Polish, Portuguese, Romanian, Slovak, Slovenian, Spanish and Swedish;
- 33 of the most spoken other languages: Amharic, Arabic, Bengali, Burmese, Chinese, Filipino (`fil`, which has no ISO 639-1 code), Gujarati, Hausa, Hindi, Indonesian, Japanese, Javanese, Kannada, Korean, Malay, Malayalam, Marathi, Odia, Pashto, Persian, Punjabi, Russian, Swahili, Tagalog, Tamil, Telugu, Thai, Turkish, Ukrainian, Urdu, Uzbek, Vietnamese and Yoruba.

Declared languages outside that mapping are not checked.


### `DeprecatedOntologyShape`

Targets `owl:Ontology`.

| Property | Constraint |
|---|---|
| `isReplacedBy` | at least one when `owl:deprecated` is `true` |


### `NodeShapeShape`

Targets `sh:NodeShape`.

| Property | Constraint |
|---|---|
| `rdfs:isDefinedBy` | exactly one IRI |
| `rdfs:label`, `rdfs:comment` | text in all four languages |


### `OntologyShape`

Targets `o:Ontology` and the subject of any property whose domain it is.

| Property | Constraint |
|---|---|
| `rdf:type` | includes `owl:Ontology` |
| `owl:imports` | IRIs |
| `owl:versionIRI` | exactly one IRI |
| `owl:deprecated` | exactly one `xsd:boolean` |
| `hasCurrentVersion` | exactly one IRI |
| `title`, `description` | at least one language-tagged string, at most one per language tag |
| `creator` | at least one, an IRI or blank node conforming to `OntologyCreatorShape` |
| `contributor` | IRIs or blank nodes conforming to `OntologyContributorShape` |
| `publisher` | IRIs or blank nodes conforming to `OntologyPublisherShape` |
| `created` | at most one `xsd:date`, no later than `issued` |
| `issued` | exactly one `xsd:date`, no later than `modified` |
| `modified` | exactly one `xsd:date` |
| `owl:versionInfo` | exactly one semantic version, such as `0.1.0` |
| `license` | exactly `<https://creativecommons.org/licenses/by/4.0/>` |
| `copyrightNotice` | at most one `xsd:string` |
| `language` | at least one IRI matching the [EU language authority](http://publications.europa.eu/resource/authority/language) pattern `…/language/<CODE>` |
| `preferredNamespacePrefix` | exactly one `xsd:string` usable as a Turtle prefix |
| `preferredNamespaceUri` | exactly one `xsd:anyURI` ending in `/` |
| `priorVersion` | at most one IRI. If present, the ontology also needs `backwardCompatibleWith` or `incompatibleWith` |
| `backwardCompatibleWith` | IRIs, never also `incompatibleWith` |
| `incompatibleWith` | IRIs |
| `testManifest` | IRIs |
| `isReplacedBy` | IRIs |
| `replaces` | IRIs |
| `citation` | IRIs |
| `rdfs:seeAlso` | at least one IRI |


### `OntologyContributorShape`

Targets `o:OntologyContributor` and the subject of `contributorName`.

| Property | Constraint |
|---|---|
| `contributorName` | exactly one non-empty `xsd:string` |


### `OntologyCreatorShape`

Targets `o:OntologyCreator` and the subject of `creatorName`.

| Property | Constraint |
|---|---|
| `creatorName` | exactly one non-empty `xsd:string` |


### `OntologyPublisherShape`

Targets `o:OntologyPublisher` and the subject of `publisherName`.

| Property | Constraint |
|---|---|
| `publisherName` | exactly one non-empty `xsd:string` |


### `PropertyShape`

Targets `owl:AnnotationProperty`, `owl:DatatypeProperty` and `owl:ObjectProperty`.

| Property | Constraint |
|---|---|
| `rdfs:subPropertyOf` | at least one IRI |
| `rdfs:range` | at least one IRI |
| `rdfs:isDefinedBy` | exactly one IRI |
| `rdfs:label`, `rdfs:comment` | text in all four languages |
| `owl:deprecated` | at most one `xsd:boolean` |


### `PropertyShapeShape`

Targets `sh:PropertyShape` and the object of `sh:property`.

| Property | Constraint |
|---|---|
| `sh:path` | exactly one |
| `sh:name` | text in all four languages |
