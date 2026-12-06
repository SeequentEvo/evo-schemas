---
seoTitle: category-data Component for Evo Schemas | Seequent Developer Portal
description: Review the category data component schema for Geoscience Objects, supporting consistent data structures and reliable Seequent Evo workflows.
---

import SchemaUri from '@theme/SchemaUri';
import FlatProperties from '../generated/flatmd/components/category-data-1.0.1.md';

# category-data

<SchemaUri uri="schema/components/category-data/1.0.1/category-data.schema.json" />

The `category-data` component defines the lookup-table structure used by [category-attribute](category-attribute.md):

* `table` — A lookup table (using the `lookup-table` element) mapping integer keys to category names.
* `values` — An integer array storing the category index for each geometric element.

**Used by:** [downhole-collection](../objects/downhole-collection.md), [downhole-intervals](../objects/downhole-intervals.md), [drilling-campaign](../objects/drilling-campaign.md), [geophysical-records-1d](../objects/geophysical-records-1d.md).

## Properties

<FlatProperties />
