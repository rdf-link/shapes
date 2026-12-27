# Shapes for describing websites in RDF Link

SHACL shapes that check websites and the defaults of their pages.

- [`shapes.trig`](shapes.trig): the shapes `https://shape.rdf.link/site/`, version `https://shape.rdf.link/site/0.1.0`.
- [Ontology](https://ontology.rdf.link/site/site.trig): the ontology they check, `https://ns.rdf.link/site/`, version `https://ns.rdf.link/site/0.1.0`.
- [`example`](example/) and [`test-manifest.trig`](test-manifest.trig): examples checked against these shapes, and the tests that check them, `https://test.rdf.link/site/0.1.0`.

Validate a site with its authors, as `author` must be the IRI of a `page:Author`. Whether its pages and files are described is not checked, as they can be on another site. The pages themselves are checked by the [page shapes](../page/README.md), and the files by the [file shapes](../file/README.md).

## Shapes

### `PageDefaultsShape`

Targets `site:PageDefaults`, and the subject and object of `site:override`.

| Property | Constraint |
|---|---|
| `override` | any number, each with at least one `sh:targetClass` or `sh:targetNode`, and no `override` of its own |
| `sh:targetClass` | any number, each an IRI |
| `sh:targetNode` | any number, each an IRI |
| `title` | language-tagged strings, at most one per language tag |
| `description` | language-tagged strings, at most one per language tag |
| `author` | any number, each an IRI of a `page:Author` |
| `headingStyle` | at most one `page:Numbered` |
| `inFeed` | at most one `xsd:boolean` |
| `inSearch` | at most one `xsd:boolean` |
| `inSitemap` | at most one `xsd:boolean` |
| `language` | at most one language tag, such as `en` or `pt-BR` |
| `outlineMaxLevel` | at most one `xsd:integer` from 1 to 6 |
| `outlineMinLevel` | at most one `xsd:integer` from 1 to 6 |
| `published` | at most one `xsd:boolean` |
| `status` | at most one of `page:Archived`, `page:Draft`, `page:Stable` |
| `template` | at most one `xsd:string` |
| `file:format` | any number, one of `file:Html`, `file:Markdown`, `file:Text`, `file:Turtle`, `file:Xml` |


### `SiteShape`

Targets `site:Site`, and the subject of any property whose domain is `site:Site`.

| Property | Constraint |
|---|---|
| `title` | at least one language-tagged string, at most one per language tag |
| `url` | exactly one `xsd:anyURI`, a full address without a `/` at its end, such as `https://example.org` |
| `description` | language-tagged strings, at most one per language tag |
| `asset` | any number, each an IRI |
| `author` | any number, each an IRI of a `page:Author` |
| `codeLicense` | at most one IRI |
| `copyrightNotice` | at most one `xsd:string` |
| `favicon` | at most one IRI |
| `feed` | at most one IRI |
| `footerNavigation` | at most one list, whose members are each an IRI |
| `headerNavigation` | at most one list, whose members are each an IRI |
| `image` | at most one IRI |
| `imageDescription` | language-tagged strings, at most one per language tag |
| `link` | any number, each an IRI |
| `logo` | at most one IRI |
| `notFoundPage` | at most one IRI |
| `page` | any number, each an IRI |
| `pageDefaults` | at most one IRI or blank node, conforming to `PageDefaultsShape` |
| `repository` | at most one full web address, starting with `http://` or `https://` |
| `robots` | at most one IRI |
| `searchFilter` | at most one list, whose members are each one of `rdf:type`, `page:author`, `page:dateIssued`, `page:dateModified`, `page:priorVersion`, `page:series`, `page:status`, `page:tag`, `page:version` |
| `stylesheet` | any number, each an IRI |
| `themeColor` | at most one `xsd:string` |
| `touchIcon` | at most one IRI |
