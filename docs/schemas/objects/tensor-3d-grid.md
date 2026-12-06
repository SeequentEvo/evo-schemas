---
seoTitle: tensor-3d-grid Object for Evo Schemas | Seequent Developer Portal
description: Review the tensor 3d grid object schema for Geoscience Objects, supporting consistent data structures and reliable Seequent Evo workflows.
---

import OverlineWithVersion from '@theme/OverlineWithVersion';
import SchemaUri from '@theme/SchemaUri';
import FlatProperties from '../generated/flatmd/objects/tensor-3d-grid-1.3.0.md';

<OverlineWithVersion title="Geoscience Objects" version="1.3.0" badge="supported" />

# tensor-3d-grid

<SchemaUri uri="schema/objects/tensor-3d-grid/1.3.0/tensor-3d-grid.schema.json" />

Represents a three-dimensional tensor grid where cells may have different sizes. Tensor grids allow variable cell dimensions along each axis, making them suitable for problems that require local refinement (e.g., finer cells near a feature of interest) or stretched grids for geophysical modelling. For uniform cell sizes, use a [regular-3d-grid](regular-3d-grid.md) instead.

The grid implements spatial properties including a coordinate reference system and bounding box in world coordinates.

The grid origin is defined in three dimensions, along with `rotation` (defined per the Rotation schema component). The origin coordinates are expressed in the axes of the object's `coordinate_reference_system`, following that CRS's declared axis order — see [Coordinate reference systems and axis order](../../understanding-schemas/coordinate-reference-systems.md).

The size of the grid is specified in cells (see `size`), with each cell potentially having different dimensions along the x, y, and z axes (see `grid_cells_3d`).

Fields `cell_attributes` and `vertex_attributes` accept a variety of scalar values (see One of Attribute component), attached to either the cells (of length `grid_size_x * grid_size_y * grid_size_z`) or vertices (of length `[grid_size_x + 1] * [grid_size_y + 1] * [grid_size_z + 1]`).

**See also:** [tensor-2d-grid](tensor-2d-grid.md) (2D counterpart), [regular-3d-grid](regular-3d-grid.md) (equal cell sizes).

## Properties

<FlatProperties />

::mermaid[../generated/uml/tensor-3d-grid-1.3.0.mmd]
