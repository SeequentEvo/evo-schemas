---
seoTitle: polyline-3d Component for Evo Schemas | Seequent Developer Portal
description: Review the polyline 3d component schema for Geoscience Objects, supporting consistent data structures and reliable Seequent Evo workflows.
---

import SchemaUri from '@theme/SchemaUri';
import FlatProperties from '../generated/flatmd/components/polyline-3d-1.0.1.md';

# polyline-3d

<SchemaUri uri="schema/components/polyline-3d/1.0.1/polyline-3d.schema.json" />

The `polyline-3d` component describes a 3D polyline, defined as a contiguous sequence of vertices.

* `begin` — The starting index into the parent vertex array.
* `count` — The number of vertices in the polyline.
* `closed` — Whether the polyline forms a closed loop.

The referenced vertex coordinates follow the axis order declared in the object's `coordinate_reference_system` — see [Coordinate reference systems and axis order](../../understanding-schemas/coordinate-reference-systems.md).

**Used by:** [geometry-composite](geometry-composite.md).

**See also:** [polyline-2d](polyline-2d.md) (2D counterpart).

## Properties

<FlatProperties />
