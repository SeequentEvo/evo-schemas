---
seoTitle: planar-data-pointset Object for Evo Schemas | Seequent Developer Portal
description: Review the planar data pointset object schema for Geoscience Objects, supporting consistent data structures and reliable Seequent Evo workflows.
---

import OverlineWithVersion from '@theme/OverlineWithVersion';
import SchemaUri from '@theme/SchemaUri';
import FlatProperties from '../generated/flatmd/objects/planar-data-pointset-1.3.0.md';

<OverlineWithVersion title="Geoscience Objects" version="1.3.0" badge="supported" />

# planar-data-pointset

<SchemaUri uri="schema/objects/planar-data-pointset/1.3.0/planar-data-pointset.schema.json" />

**See also:** [pointset](pointset.md) (base schema), [lineations-data-pointset](lineations-data-pointset.md) (lineation measurements).

## Overview

The `planar-data-pointset` schema is a variant of the generic [pointset](pointset.md) schema. See that schema for general information.

It enhances the base pointset by allowing planar data to be associated with each point.

## Planar data

The planar data is specified using two angles and a boolean flag.  The angles are the same as the first two used for specifying [rotations](../components/rotation.md).

 * *dip_azimuth* angle.  The azimuth of the dip direction.
 * *dip* angle. The dip below horizontal.
 * *polarity*.  A boolean flag, `True` indicates positive polarity.

## Locations

To define a pointset, the object requires a `locations` property.

This property has four sub-properties, two for the planar data and two from the generic pointset schema.

* `plane_orientations` - a two column float array with the *dip_azimuth* and *dip* angles.
* `plane_polarity` - a boolean array with the *polarity* flags.
* `coordinates` - an array property with the coordinates (xyz) of each point. The x, y, z columns follow the axis order declared in the object's `coordinate_reference_system` — see [Coordinate reference systems and axis order](../../understanding-schemas/coordinate-reference-systems.md).
* An optional [attribute list.](../../understanding-schemas/understanding-attributes.md)

## Properties

<FlatProperties />

::mermaid[../generated/uml/planar-data-pointset-1.3.0.mmd]
