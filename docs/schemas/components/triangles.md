---
seoTitle: triangles Component for Evo Schemas | Seequent Developer Portal
description: Review the triangles component schema for Geoscience Objects, supporting consistent data structures and reliable Seequent Evo workflows.
---

import SchemaUri from '@theme/SchemaUri';
import FlatProperties from '../generated/flatmd/components/triangles-1.2.0.md';

# triangles

<SchemaUri uri="schema/components/triangles/1.2.0/triangles.schema.json" />

The `triangles` component defines a set of triangles by their vertices and connectivity.

* `vertices` — An array of 3D coordinates.
* `indices` — An index array of vertex triplets (i, j, k), each defining a triangle. Indices are 0-based.

The vertex coordinate columns follow the axis order declared in the object's `coordinate_reference_system` — see [Coordinate reference systems and axis order](../../understanding-schemas/coordinate-reference-systems.md).

An optional attribute list can be associated with both vertices and indices.

**Used by:** [triangle-mesh](../objects/triangle-mesh.md).

**See also:** [quadrilaterals](quadrilaterals.md), [hexahedrons](hexahedrons.md), [tetrahedra](tetrahedra.md), [segments](segments.md) (other cell types).

## Properties

<FlatProperties />
