---
seoTitle: from-to Component for Evo Schemas | Seequent Developer Portal
description: Review the from to component schema for Geoscience Objects, supporting consistent data structures and reliable Seequent Evo workflows.
---

import SchemaUri from '@theme/SchemaUri';
import FlatProperties from '../generated/flatmd/components/from-to-1.0.1.md';

# from-to

<SchemaUri uri="schema/components/from-to/1.0.1/from-to.schema.json" />

The `from-to` component describes a from-to depth range, commonly used in drillhole data to define intervals
along a hole trace. Each interval is defined by a `from` depth (top) and a `to` depth (bottom), both
measured as distances along the drillhole from the collar. The `from` value must be less than or equal
to the corresponding `to` value.

**Used by:** [downhole-intervals](../objects/downhole-intervals.md).

**See also:** [intervals](intervals.md), [interval-table](interval-table.md), [lengths](lengths.md).

## Properties

<FlatProperties />
