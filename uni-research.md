# Uni research notes

## What existing tools demonstrate

| Example | Documented behavior | Possible use in Uni |
| --- | --- | --- |
| [Nomic Atlas](https://docs.nomic.ai/atlas/datasets/data-maps) | Groups records by meaning. Zooming reveals [more specific topics](https://docs.nomic.ai/atlas/datasets/data-maps/topic-modeling). | Let readers expand a topic until they can inspect individual posts. |
| [Connected Papers](https://www.connectedpapers.com/about) | Places similar papers close together even when neither cites the other. Its [homepage](https://www.connectedpapers.com/) offers example graphs. | Label suggested similarities separately from links people added. |
| [Kialo Edu](https://support.kialo-edu.com/en/hc/moving-linking-a-claim/) | Contributors can link a claim into multiple branches. Edits appear everywhere it is linked. | Let one idea belong to several categories while retaining one edit history. |
| [Xmind](https://xmind.com/user-guide/export-new) | Exports mind maps as OPML or Markdown, among other formats. | Test an authorized export against the original map for lost nesting, notes and links. |

## A test for switching views

Use a small set of original posts with known dates and a contributor's own mind map. Pick one post that fits two branches. Switch from topic to time and back. Can a reader still find the same post, its source and both branches? Keep undated ideas visibly undated so import time cannot be mistaken for publication time.

## Reddit access

Reddit's [Responsible Builder Policy](https://support.reddithelp.com/hc/en-us/articles/42728983564564-Responsible-Builder-Policy) requires approval before programmatic access and explicit written approval for commercial use. Its [Data API Terms §2.4](https://redditinc.com/policies/data-api-terms) limit modifications of user content to display formatting. [Developer Terms §3.3](https://redditinc.com/policies/developer-terms) require handling changes and removals, including related app content where applicable.

Whether Uni has permission to store posts, compute embeddings, generate summaries or display derived clusters remains unverified. Describe each intended use when requesting access and confirm how deletions must propagate to any derived data. The view-switching test can run independently of Reddit access.
