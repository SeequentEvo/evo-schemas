---
seoTitle: base-category-attribute Component for Evo Schemas
description: The base-category-attribute component extends base-attribute with an optional attribute_description property (via category-attribute-description) that provides metadata such as discipline and type.
---

import SchemaUri from '@theme/SchemaUri';
import FlatProperties from '../generated/flatmd/components/base-category-attribute-1.0.0.md';

# base-category-attribute

<SchemaUri uri="schema/components/base-category-attribute/1.0.0/base-category-attribute.schema.json" />

The `base-category-attribute` component extends [base-attribute](base-attribute.md) with an optional
`attribute_description` property (via [category-attribute-description](category-attribute-description.md))
that provides metadata such as discipline and type.

This is the base for categorical attribute types including [category-attribute](category-attribute.md)
and [bool-attribute](bool-attribute.md).

**Used by:** [block-model-category-attribute](block-model-category-attribute.md), [bool-attribute](bool-attribute.md), [category-attribute](category-attribute.md), [category-ensemble](category-ensemble.md), [category-time-series](category-time-series.md).

**See also:** [base-continuous-attribute](base-continuous-attribute.md) (continuous counterpart).

## Properties

<FlatProperties />
