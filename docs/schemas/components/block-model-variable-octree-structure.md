---
seoTitle: block-model-variable-octree-structure Component for Evo Schemas | Seequent Developer Portal
description: Review the block model variable octree structure component schema for Geoscience Objects, supporting consistent data structures and reliable Seequent Evo workflows.
---

import SchemaUri from '@theme/SchemaUri';
import FlatProperties from '../generated/flatmd/components/block-model-variable-octree-structure-1.0.0.md';

# block-model-variable-octree-structure

<SchemaUri uri="schema/components/block-model-variable-octree-structure/1.0.0/block-model-variable-octree-structure.schema.json" />

The `block-model-variable-octree-structure` component defines the structure of a variable-octree subblocked model.

Subblocking repeatedly splits blocks along each axis until there are a maximum of `n_subblocks_per_parent`
subblocks. The number of splits can differ per axis, allowing anisotropic refinement — for example,
finer vertical resolution than horizontal. This is the most flexible subblocking strategy and is
well suited to models that need multi-scale resolution adapted to complex geological boundaries.

**Used by:** block-model.

**See also:** [block-model-regular-structure](block-model-regular-structure.md), [block-model-flexible-structure](block-model-flexible-structure.md), [block-model-fully-subblocked-structure](block-model-fully-subblocked-structure.md) (alternative structures).

## Properties

<FlatProperties />
