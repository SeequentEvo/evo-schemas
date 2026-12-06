---
seoTitle: pointset Object for Evo Schemas | Seequent Developer Portal
description: Review the pointset object schema for Geoscience Objects, supporting consistent data structures and reliable Seequent Evo workflows.
---

import OverlineWithVersion from '@theme/OverlineWithVersion';
import SchemaUri from '@theme/SchemaUri';
import FlatProperties from '../generated/flatmd/objects/pointset-1.3.0.md';

<OverlineWithVersion title="Geoscience Objects" version="1.3.0" badge="supported" />

# pointset

<SchemaUri uri="schema/objects/pointset/1.3.0/pointset.schema.json" />

**See also:** [lineations-data-pointset](lineations-data-pointset.md) (lineation measurements), [planar-data-pointset](planar-data-pointset.md) (planar orientation measurements) — derived schemas for storing specific data at the locations.

## Overview

The pointset object captures a set of points in space and their associated attributes. This object is widely used in earth sciences for various applications such as geological mapping, geostatistical analysis, and environmental monitoring.

A pointset can represent different types of spatial data, including:
* Sampling locations for mineral exploration
* Monitoring stations for environmental studies
* Observation points for geological surveys

Each point in the pointset is defined by its spatial coordinates and can have multiple associated attributes, such as:
* Mineral grade
* Contaminant concentration
* Temperature

## Locations

To define a pointset, the object requires a `locations` property.

This property has two sub-properties

* `coordinates` - an array property with the coordinates (xyz) of each point. The x, y, z columns follow the axis order declared in the object's `coordinate_reference_system` — see [Coordinate reference systems and axis order](../../understanding-schemas/coordinate-reference-systems.md).
* An optional [attribute list.](../../understanding-schemas/understanding-attributes.md)


## Properties

<FlatProperties />

::mermaid[../generated/uml/pointset-1.3.0.mmd]
