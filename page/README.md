# Shapes for describing web pages in RDF Link

SHACL shapes that check web pages, their authors and the collections they show.

- [`shapes.trig`](shapes.trig): the shapes `https://shape.rdf.link/page/`, version `https://shape.rdf.link/page/0.1.0`.
- [Ontology](https://ontology.rdf.link/page/page.trig): the ontology they check, `https://ns.rdf.link/page/`, version `https://ns.rdf.link/page/0.1.0`.
- [`example`](example/) and [`test-manifest.trig`](test-manifest.trig): examples checked against these shapes, and the tests that check them, `https://test.rdf.link/page/0.1.0`.

Validate the pages of a site together. An article refers to its authors and series, which other pages describe, so on its own it can fail.

`page:Article`, `page:Documentation` and `page:FeedPage` have no property of their own, so they have no shape of their own either: those of pages and collection pages target them.

## Shapes

### `AuthorShape`

Targets `page:Author`, and the subject of any property whose domain is `page:Author`.

| Property | Constraint |
|---|---|
| `authorName` | exactly one `xsd:string` |
| `authorBio` | language-tagged strings, at most one per language tag |
| `authorLink` | any number, each an IRI |
| `authorOf` | any number, each an IRI or blank node |
| `authorPicture` | at most one IRI |


### `CollectionPageShape`

Targets `page:CollectionPage` and `page:FeedPage`, and the subject of any property whose domain is `page:CollectionPage`.

It has at most one `collection`, unless it is a `page:FeedPage`.

| Property | Constraint |
|---|---|
| `collection` | any number, each an IRI of a `page:Collection` or `page:PageSeries` |
| `pageSize` | at most one `xsd:positiveInteger` |


### `CollectionShape`

Targets `page:Collection` and `page:PageSeries`, and the subject of any property whose domain is `page:Collection` or `page:PageSeries`.

It has at least one `memberType`, unless it is a series.

| Property | Constraint |
|---|---|
| `title` | at least one language-tagged string, at most one per language tag |
| `description` | language-tagged strings, at most one per language tag |
| `member` | any number, each an IRI or blank node |
| `memberType` | at most one IRI |


### `LinkShape`

Targets `page:Link`.

| Property | Constraint |
|---|---|
| `url` | exactly one `xsd:anyURI` |


### `PageContributionShape`

Targets `page:PageContribution`.

| Property | Constraint |
|---|---|
| `author` | exactly one IRI of a `page:Author` |
| `description` | at least one language-tagged string, at most one per language tag |


### `PageSeriesShape`

Targets `page:PageSeries`, and the subject of any property whose domain is `page:PageSeries`.

| Property | Constraint |
|---|---|
| `page` | at most one list, whose members are each an IRI |


### `PageShape`

Targets `page:Article`, `page:CollectionPage`, `page:Documentation`, `page:FeedPage`, `page:Link`, `page:Page` and `page:RobotsPage`, and the subject of any property whose domain is `page:Page`.

| Property | Constraint |
|---|---|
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
| `file:format` | any number, one of `file:Html`, `file:Markdown`, `file:Text`, `file:Turtle`, `file:Xml` |
| `about` | any number, each a full web address, starting with `http://` or `https://` |
| `bookmarked` | at most one `xsd:boolean` |
| `citation` | any number, each an IRI |
| `content` | at most one IRI |
| `contribution` | any number, each an IRI or blank node conforming to `PageContributionShape` |
| `dateCreated` | at most one `xsd:date` or `xsd:dateTime` |
| `dateIssued` | at most one `xsd:date` or `xsd:dateTime` |
| `dateModified` | at most one `xsd:date` or `xsd:dateTime` |
| `dateReferenced` | at most one `xsd:date` or `xsd:dateTime` |
| `icon` | at most one IRI |
| `image` | at most one IRI |
| `imageDescription` | language-tagged strings, at most one per language tag |
| `isReplacedBy` | at most one IRI |
| `parent` | at most one list, whose members are each an IRI |
| `priorVersion` | any number, each an IRI |
| `related` | any number, each an IRI |
| `script` | any number, each an IRI |
| `series` | any number, each an IRI of a `page:PageSeries` |
| `tag` | any number, each an `rdf:langString` |
| `template` | at most one `xsd:string` |
| `translation` | any number, each an IRI of a page that states its `language` |
| `url` | at most one `xsd:anyURI`, a path on the site, such as `/articles`, a place in the page that shows a link, such as `#body`, or a full address |
| `version` | at most one `xsd:string` |


### `PageTitleShape`

Targets `page:Article`, `page:CollectionPage`, `page:Documentation`, `page:FeedPage`, `page:Page` and `page:RobotsPage`.

It has at least one `title`, unless it is also a `page:Link`.


### `RobotsPageShape`

Targets `page:RobotsPage`, and the subject of any property whose domain is `page:RobotsPage`.

| Property | Constraint |
|---|---|
| `allowedUserAgent` | any number, each an `xsd:string` |
| `disallowedUserAgent` | any number, each an `xsd:string` |
