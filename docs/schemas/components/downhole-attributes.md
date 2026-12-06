---
seoTitle: downhole-attributes Component for Evo Schemas | Seequent Developer Portal
description: Review the downhole attributes component schema for Geoscience Objects, supporting consistent data structures and reliable Seequent Evo workflows.
---

import SchemaUri from '@theme/SchemaUri';
import FlatProperties from '../generated/flatmd/components/downhole-attributes-1.0.0.md';

# downhole-attributes

<SchemaUri uri="schema/components/downhole-attributes/1.0.0/downhole-attributes.schema.json" />

The `downhole-attributes` component represents attributes associated with downhole locations, including
the indices, counts, and offsets into locations and attribute tables.

This is used by schemas that store data along drillhole traces.

**Used by:** [drilling-campaign](../objects/drilling-campaign.md), [downhole-collection](../objects/downhole-collection.md).

**See also:** [hole-chunks](hole-chunks.md), [downhole-direction-vector](downhole-direction-vector.md), [data-table](data-table.md), [interval-table](interval-table.md), [distance-table](distance-table.md).

## Properties

<FlatProperties />
