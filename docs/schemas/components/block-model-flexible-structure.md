---
seoTitle: block-model-flexible-structure Component for Evo Schemas | Seequent Developer Portal
description: Review the block model flexible structure component schema for Geoscience Objects, supporting consistent data structures and reliable Seequent Evo workflows.
---

import SchemaUri from '@theme/SchemaUri';
import FlatProperties from '../generated/flatmd/components/block-model-flexible-structure-1.0.0.md';

# block-model-flexible-structure

<SchemaUri uri="schema/components/block-model-flexible-structure/1.0.0/block-model-flexible-structure.schema.json" />

The `block-model-flexible-structure` component defines the structure of a flexibly-subblocked block model.

Subblocking divides each parent block into a fixed grid defined by `n_subblocks_per_parent`, then recombines
subblocks into larger cuboid chunks. The resulting subblocks can have different sizes within the same parent
block, but must remain cuboid and completely fill the parent block. This structure is suited to models that
need variable resolution (e.g., finer blocks near geological boundaries) while retaining efficient storage
through subblock recombination.

**Used by:** block-model.

**See also:** [block-model-regular-structure](block-model-regular-structure.md), [block-model-fully-subblocked-structure](block-model-fully-subblocked-structure.md), [block-model-variable-octree-structure](block-model-variable-octree-structure.md) (alternative structures).

## Properties

<FlatProperties />
