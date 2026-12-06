---
seoTitle: category-attribute-description Component for Evo Schemas | Seequent Developer Portal
description: Review the category attribute description component schema for Geoscience Objects, supporting consistent data structures and reliable Seequent Evo workflows.
---

import SchemaUri from '@theme/SchemaUri';
import FlatProperties from '../generated/flatmd/components/category-attribute-description-1.0.1.md';

# category-attribute-description

<SchemaUri uri="schema/components/category-attribute-description/1.0.1/category-attribute-description.schema.json" />

The `category-attribute-description` component provides general metadata for a categorical attribute:

* `discipline` — The scientific discipline.
* `type` — The type of categorisation.
* `extensions` — An optional map for application-specific metadata.
* `tags` — An optional list of tags.

This is the categorical counterpart to [attribute-description](attribute-description.md), without `unit`
and `scale` fields (which are not meaningful for categories).

**Used by:** [base-category-attribute](base-category-attribute.md), [bool-attribute](bool-attribute.md), [category-attribute](category-attribute.md), [category-ensemble](category-ensemble.md), [category-time-series](category-time-series.md).

## Properties

<FlatProperties />
